import { appendFileSync, existsSync, lstatSync, readFileSync, statSync } from 'node:fs';
import { basename, relative, resolve } from 'node:path';
import { affected } from './affected.ts';
import { contract } from './contract/run.ts';
import { repoFiles } from './files.ts';
import { firstPublish, type Interact } from './first-publish.ts';
import { makeLogo, tools } from './logo/run.ts';
import { newProduct, wantedFrom } from './new-product/run.ts';
import { pack, plan, type Run } from './release.ts';
import type { Finding, Rule } from './rule.ts';
import { rulesWith } from './rules/index.ts';
import { sharedFiles, sync } from './shared.ts';

export interface Io {
  readonly cwd: string;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly shared: string;
  readonly run: Run;
  readonly interact: Interact;
  readonly atTerminal: boolean;
  readonly write: (text: string) => void;
  readonly sleep: (milliseconds: number) => void;
  readonly now: () => number;
  readonly agentScript: string;
  readonly node: string;
}

function usage(rules: readonly Rule[]): string {
  return [
    'Usage: zigordev check [rule...] [file...]',
    '       zigordev sync',
    '       zigordev release plan [--settle <seconds>]',
    '       zigordev release pack <folder> <version>',
    '       zigordev first-publish [--dry-run] <package...>',
    '       zigordev contract',
    '       zigordev affected --base <commit> <folder...>',
    '       zigordev logo',
    '       zigordev new-product <folder> --shown-name <name> --description <line> --logo <mark.svg>',
    '                            [--phone] [--port <port>] [--first-language <en|es>]',
    '',
    'check          With no rule, every rule runs. With files, the rules that read files read only those.',
    'sync           Links the shared rules and skills of @zigordev/dev into this repo, and copies',
    '               its other shared files.',
    'release        plan says which public packages are missing on npm at the latest tagged version.',
    '               With --settle it first gives npm that long to show a version it is still working on.',
    '               pack writes the tarballs of the missing ones into a folder, at the version given.',
    'first-publish  Puts an empty first version of a new package on npm and ties its name to this repo.',
    '               Only the owner of the npm account runs it. With --dry-run it changes nothing.',
    'contract       Starts the product of this folder from its built images, beside a stand-in for the',
    '               telemetry agent, and holds each app to promises 1 to 6 of the platform contract.',
    'affected       Says whether the changes since a commit reach the projects in the folders: their',
    '               files, the files they import from outside, the workspace packages they ship with,',
    '               mise.toml, or the packages they resolve to. A folder that holds no project counts',
    '               as itself. The last line, affected=true or affected=false, is for the pipeline.',
    "logo           Makes every size of the product's logo from logo/mark.svg, in the colours that",
    "               @zigordev/tokens holds for the package's name: the browser tab, link preview and",
    '               email header of each web app, and the icons and splash of each phone app.',
    '               logo/made.json records what it wrote, and the logo rule reads that record.',
    "new-product    Makes a new product in the folder, named after it: toolkit's template under the",
    "               product's own name, with its root files, its docs and its logo's shape. Only a",
    '               toolkit checkout that stands at a release runs it. --phone keeps the phone app.',
    '               Without --port it takes the first one that no product beside the folder uses.',
    '               --first-language says which language has the addresses without a prefix, /notes:',
    '               English, unless it says es.',
    '',
    'Rules:',
    ...rules.map((rule) => `  ${rule.name.padEnd(13)}${rule.summary}`),
    '',
  ].join('\n');
}

function place(finding: Finding): string {
  return finding.line === undefined ? finding.path : `${finding.path}:${finding.line}`;
}

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

function isLinkedFolder(path: string): boolean {
  return existsSync(path) && lstatSync(path).isSymbolicLink() && statSync(path).isDirectory();
}

function check(args: readonly string[], rules: readonly Rule[], io: Io): number {
  const names = new Set(rules.map((rule) => rule.name));
  const chosen = args.filter((arg) => names.has(arg));
  const given = args.filter((arg) => !names.has(arg));
  const paths = given.filter((path) => !isLinkedFolder(resolve(io.cwd, path)));
  const unknown = paths.find((path) => !isFile(resolve(io.cwd, path)));
  if (unknown !== undefined) {
    io.write(`zigordev check: "${unknown}" is neither a rule nor a file\n\n${usage(rules)}`);
    return 2;
  }
  const active = chosen.length === 0 ? rules : rules.filter((rule) => chosen.includes(rule.name));
  const files =
    given.length === 0
      ? repoFiles(io.cwd)
      : paths.map((path) => relative(io.cwd, resolve(io.cwd, path)));
  const findings = active
    .flatMap((rule) => rule.run({ root: io.cwd, files, env: io.env }))
    .sort(
      (left, right) => left.path.localeCompare(right.path) || (left.line ?? 0) - (right.line ?? 0)
    );
  const ran = active.map((rule) => rule.name).join(', ');
  const warnings = findings.filter((finding) => finding.level === 'warning');
  const errors = findings.filter((finding) => finding.level !== 'warning');
  for (const finding of warnings) {
    io.write(`${place(finding)}  ${finding.rule}  warning: ${finding.message}\n`);
  }
  if (errors.length === 0) {
    io.write(`zigordev check: no findings (${ran})\n`);
    return 0;
  }
  for (const finding of errors) {
    io.write(`${place(finding)}  ${finding.rule}  ${finding.message}\n`);
  }
  io.write(
    `zigordev check: ${errors.length} ${errors.length === 1 ? 'finding' : 'findings'} (${ran})\n`
  );
  return 1;
}

function copy(io: Io): number {
  if (sharedFiles(io.shared).length === 0) {
    io.write(`zigordev sync: the package holds no shared files in ${io.shared}\n`);
    return 1;
  }
  let written: string[];
  try {
    written = sync(io.cwd, io.shared);
  } catch (error) {
    io.write(`zigordev sync: ${(error as Error).message}\n`);
    return 1;
  }
  for (const path of written) {
    io.write(`updated  ${path}\n`);
  }
  io.write(
    written.length === 0
      ? 'zigordev sync: every shared file is up to date\n'
      : `zigordev sync: ${written.length} ${written.length === 1 ? 'file' : 'files'} updated\n`
  );
  return 0;
}

function count(amount: number, noun: string): string {
  return `${amount} ${noun}${amount === 1 ? '' : 's'}`;
}

function settleOf(args: readonly string[]): number | undefined {
  if (args.length === 0) {
    return 0;
  }
  const [flag, seconds, ...rest] = args;
  return flag === '--settle' && seconds !== undefined && /^\d+$/.test(seconds) && rest.length === 0
    ? Number(seconds)
    : undefined;
}

function planRelease(io: Io, settle: number): number {
  const first = plan(io.cwd, io.run);
  if (first.missing.length > 0 && settle > 0) {
    io.write(
      `zigordev release: npm lacks ${count(first.missing.length, 'package')} at ${first.version}. An earlier run may have handed them in, so npm gets up to ${settle} seconds to show them\n`
    );
  }
  const { packages, version, missing } =
    first.missing.length > 0 && settle > 0 ? plan(io.cwd, io.run, settle) : first;
  if (io.env.GITHUB_OUTPUT !== undefined) {
    appendFileSync(
      io.env.GITHUB_OUTPUT,
      `public=${packages.length}\nversion=${version ?? ''}\npublish=${missing.length > 0}\n`
    );
  }
  if (packages.length === 0) {
    io.write('zigordev release: no package is public, so nothing is released\n');
  } else if (version === undefined) {
    io.write(
      `zigordev release: ${count(packages.length, 'public package')}, and no version is tagged yet\n`
    );
  } else if (missing.length === 0) {
    io.write(`zigordev release: every public package is on npm at ${version}\n`);
  } else {
    for (const pkg of missing) {
      io.write(`missing  ${pkg.name}@${version}\n`);
    }
    io.write(`zigordev release: ${count(missing.length, 'package')} to publish at ${version}\n`);
  }
  return 0;
}

function packRelease(folder: string, version: string, io: Io): number {
  const tarballs = pack(io.cwd, folder, version, io.run);
  for (const tarball of tarballs) {
    io.write(`packed  ${basename(tarball)}\n`);
  }
  io.write(
    tarballs.length === 0
      ? `zigordev release: every public package is on npm at ${version}, so nothing was packed\n`
      : `zigordev release: ${count(tarballs.length, 'package')} packed into ${folder}\n`
  );
  return 0;
}

function release(args: readonly string[], io: Io): number | undefined {
  const [action, ...rest] = args;
  const [folder, version, ...more] = rest;
  try {
    const settle = settleOf(rest);
    if (action === 'plan' && settle !== undefined) {
      return planRelease(io, settle);
    }
    if (action === 'pack' && folder !== undefined && version !== undefined && more.length === 0) {
      return packRelease(folder, version, io);
    }
  } catch (error) {
    io.write(`zigordev release: ${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
  return undefined;
}

function publishFirst(args: readonly string[], io: Io): number | undefined {
  const dryRun = args[0] === '--dry-run';
  const names = dryRun ? args.slice(1) : args;
  if (names.length === 0 || names.some((name) => name.startsWith('-'))) {
    return undefined;
  }
  try {
    firstPublish(io.cwd, names, dryRun, io);
  } catch (error) {
    io.write(`zigordev first-publish: ${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
  io.write(
    dryRun
      ? 'zigordev first-publish: this was a dry run, so nothing was changed\n'
      : `zigordev first-publish: ${count(names.length, 'package')} tied. The pipeline has to publish within 2 days, or the tie expires\n`
  );
  return 0;
}

function reach(args: readonly string[], io: Io): number | undefined {
  const [flag, base, ...paths] = args;
  if (flag !== '--base' || base === undefined || paths.length === 0) {
    return undefined;
  }
  if (paths.some((path) => path.startsWith('-'))) {
    return undefined;
  }
  try {
    return affected(paths, base, io);
  } catch (error) {
    io.write(`zigordev affected: ${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}

function copyTemplate(args: readonly string[], io: Io): number | undefined {
  const wanted = wantedFrom(args);
  if (wanted === undefined) {
    return undefined;
  }
  try {
    newProduct(wanted, io);
    return 0;
  } catch (error) {
    io.write(`zigordev new-product: ${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}

async function drawLogo(io: Io): Promise<number> {
  try {
    await makeLogo(io.cwd, await tools(io.cwd), io.write);
    return 0;
  } catch (error) {
    io.write(`zigordev logo: ${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}

export function main(argv: readonly string[], io: Io): number | Promise<number> {
  const [command, ...rest] = argv;
  const rules = rulesWith(io.shared);
  if (command === 'check') {
    return check(rest, rules, io);
  }
  if (command === 'sync' && rest.length === 0) {
    return copy(io);
  }
  if (command === 'release') {
    const code = release(rest, io);
    if (code !== undefined) {
      return code;
    }
  }
  if (command === 'first-publish') {
    const code = publishFirst(rest, io);
    if (code !== undefined) {
      return code;
    }
  }
  if (command === 'affected') {
    const code = reach(rest, io);
    if (code !== undefined) {
      return code;
    }
  }
  if (command === 'logo' && rest.length === 0) {
    return drawLogo(io);
  }
  if (command === 'new-product') {
    const code = copyTemplate(rest, io);
    if (code !== undefined) {
      return code;
    }
  }
  if (command === 'contract' && rest.length === 0) {
    return contract({
      ...io,
      read: (file) => {
        const path = resolve(io.cwd, file);
        return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
      },
    });
  }
  io.write(usage(rules));
  return command === undefined || command === 'help' || command === '--help' ? 0 : 2;
}
