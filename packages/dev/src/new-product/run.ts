import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { readMark } from '../logo/mark.ts';
import { hash } from '../logo/run.ts';
import type { Run } from '../release.ts';
import { sample } from '../rules/logo.ts';
import { copyOf } from './copy.ts';
import { addressesIn, type FirstLanguage, firstLanguages } from './language.ts';
import { namesOf } from './names.ts';
import type { Pin } from './root.ts';

export interface NewProductIo {
  readonly cwd: string;
  readonly shared: string;
  readonly run: Run;
  readonly write: (text: string) => void;
  readonly now: () => number;
}

interface Wanted {
  readonly folder: string;
  readonly name: string;
  readonly shown: string;
  readonly description: string;
  readonly logo: string;
  readonly port: string | undefined;
  readonly phone: boolean;
  readonly firstLanguage: string | undefined;
}

const templatePort = 5433;
const allowedBefore = new Set(['.git', 'README.md']);
const ourPackage = /^ +"(@zigordev\/[^"]+)": (\S+)$/gm;
const notThere = /\bE(?:404|TARGET)\b/;

export function wantedFrom(args: readonly string[]): Wanted | undefined {
  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(args);
  } catch {
    return undefined;
  }
  const [folder, ...more] = parsed.positionals;
  const {
    'shown-name': shown,
    description,
    logo,
    port,
    phone = false,
    'first-language': firstLanguage,
  } = parsed.values;
  if (
    folder === undefined ||
    more.length > 0 ||
    shown === undefined ||
    description === undefined ||
    logo === undefined
  ) {
    return undefined;
  }
  return {
    folder,
    name: basename(resolve(folder)),
    shown,
    description,
    logo,
    port,
    phone,
    firstLanguage,
  };
}

function parse(args: readonly string[]) {
  return parseArgs({
    args: [...args],
    allowPositionals: true,
    options: {
      'shown-name': { type: 'string' },
      description: { type: 'string' },
      logo: { type: 'string' },
      port: { type: 'string' },
      phone: { type: 'boolean' },
      'first-language': { type: 'string' },
    },
  });
}

function pinOf(toolkit: string, run: Run): Pin {
  const git = (...args: string[]): string | undefined => {
    const { status, stdout } = run('git', args, toolkit);
    return status === 0 ? stdout.trim() : undefined;
  };
  const tag = git('describe', '--tags', '--exact-match', '--match', 'v[0-9]*');
  const commit = git('rev-parse', 'HEAD');
  if (tag === undefined || commit === undefined) {
    throw new Error(
      `${toolkit} does not stand at a release, and a product starts from one. Clone toolkit at its newest release into a folder of its own, and run the command from there`
    );
  }
  if (git('status', '--porcelain') !== '') {
    throw new Error(`${toolkit} holds changes that no release has`);
  }
  return { release: tag.slice(1), commit };
}

function handsOut(wanted: string, toolkit: string, run: Run): boolean {
  const { status, stderr } = run('npm', ['pack', wanted, '--dry-run', '--prefer-online'], toolkit);
  if (status !== 0 && !notThere.test(stderr)) {
    const reason = stderr.trim() || `it ended with code ${status}`;
    throw new Error(`npm could not say whether it hands out ${wanted}: ${reason}`);
  }
  return status === 0;
}

function lackingOnNpm(workspace: string, release: string, toolkit: string, run: Run): string[] {
  return [...workspace.matchAll(ourPackage)]
    .filter(([, , version]) => version === release)
    .map(([, name = '']) => name)
    .filter((name) => !handsOut(`${name}@${release}`, toolkit, run));
}

function descriptionOf(text: string): string {
  const line = text.trim().replace(/\.$/, '');
  if (line === '' || /[\n"\\]/.test(line)) {
    throw new Error('the description is one line of plain words, with no double quote');
  }
  return line;
}

function markOf(path: string): string {
  if (!existsSync(path)) {
    throw new Error(`there is no logo at ${path}. A product draws its own shape first`);
  }
  const mark = readFileSync(path);
  readMark(mark.toString('utf8'));
  if (hash(mark) === sample) {
    throw new Error(`${path} is the template's sample shape. A product draws its own first`);
  }
  return mark.toString('utf8');
}

function portsBeside(folder: string): Set<number> {
  const taken = new Set([templatePort]);
  const workspace = dirname(folder);
  if (!existsSync(workspace)) {
    return taken;
  }
  for (const other of readdirSync(workspace)) {
    const compose = join(workspace, other, 'compose.local.yaml');
    if (other !== basename(folder) && existsSync(compose)) {
      for (const [, port] of readFileSync(compose, 'utf8').matchAll(/127\.0\.0\.1:(\d+):5432\b/g)) {
        taken.add(Number(port));
      }
    }
  }
  return taken;
}

function portOf(
  wanted: string | undefined,
  taken: ReadonlySet<number>,
  listens: (port: number) => boolean
): number {
  if (wanted === undefined) {
    let port = templatePort;
    while (taken.has(port) || listens(port)) {
      port += 1;
    }
    return port;
  }
  const port = /^\d{4,5}$/.test(wanted) ? Number(wanted) : 0;
  if (port < 1024 || port > 65_535) {
    throw new Error(`"${wanted}" is no port for the laptop. Use a number from 1024 to 65535`);
  }
  if (taken.has(port)) {
    throw new Error(`port ${port} belongs to the PostgreSQL of another product on this laptop`);
  }
  if (listens(port)) {
    throw new Error(`something on this laptop already listens on port ${port}`);
  }
  return port;
}

function firstLanguageOf(wanted = 'en'): FirstLanguage {
  const known = firstLanguages.find((language) => language === wanted);
  if (known === undefined) {
    throw new Error(
      `"${wanted}" is no language of the template. Use ${firstLanguages.join(' or ')}`
    );
  }
  return known;
}

function hasColours(toolkit: string, name: string): boolean {
  const { modifiers } = JSON.parse(
    readFileSync(join(toolkit, 'packages/tokens/src/tokens/resolver.json'), 'utf8')
  ) as {
    readonly modifiers: {
      readonly product: { readonly contexts: Readonly<Record<string, unknown>> };
    };
  };
  return Object.hasOwn(modifiers.product.contexts, name);
}

export function newProduct(wanted: Wanted, io: NewProductIo): void {
  const toolkit = resolve(io.shared, '../../..');
  if (!existsSync(join(toolkit, 'template/compose.yaml'))) {
    throw new Error(
      'it copies the template of a toolkit checkout, so run packages/dev/bin/zigordev.js of one'
    );
  }
  const folder = resolve(io.cwd, wanted.folder);
  const names = namesOf(wanted.name, wanted.shown);
  const description = descriptionOf(wanted.description);
  const mark = markOf(resolve(io.cwd, wanted.logo));
  const firstLanguage = firstLanguageOf(wanted.firstLanguage);
  const port = portOf(
    wanted.port,
    portsBeside(folder),
    (candidate) =>
      io.run('lsof', ['-nP', `-iTCP:${candidate}`, '-sTCP:LISTEN'], toolkit).status === 0
  );
  const inTheWay = existsSync(folder)
    ? readdirSync(folder).filter((entry) => !allowedBefore.has(entry))
    : [];
  if (inTheWay.length > 0) {
    throw new Error(`${folder} already holds ${inTheWay.sort().join(', ')}`);
  }
  const pin = pinOf(toolkit, io.run);
  const files = copyOf(
    toolkit,
    {
      names,
      description,
      port,
      phone: wanted.phone,
      firstLanguage,
      date: new Date(io.now()).toISOString().slice(0, 10),
      from: pin,
    },
    mark
  );
  const lacking = lackingOnNpm(
    files.get('pnpm-workspace.yaml') ?? '',
    pin.release,
    toolkit,
    io.run
  );
  if (lacking.length > 0) {
    throw new Error(
      `npm does not hand out ${pin.release} of ${lacking.join(', ')} yet. The packages of a release arrive there one by one, within about ten minutes, and npm may list one before it has its file. Run this again in a few minutes`
    );
  }
  for (const [path, text] of files) {
    const to = join(folder, path);
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, text);
  }
  io.write(
    [
      `zigordev new-product: ${names.shown} is in ${folder}, ${files.size} files, from toolkit v${pin.release}`,
      `  ${wanted.phone ? 'an API, a web app and a phone app' : 'an API and a web app, with no phone app'}`,
      `  its pages: ${addressesIn(firstLanguage).replaceAll('`', '')}`,
      `  its PostgreSQL listens on 127.0.0.1:${port} on the laptop`,
      ...(hasColours(toolkit, names.name)
        ? []
        : [
            `  @zigordev/tokens has no colours for ${names.name}, so it wears the default ones until a release of toolkit adds them`,
          ]),
      '',
      `Next, in ${folder}:`,
      '  mise trust && mise install',
      '  pnpm install --ignore-scripts',
      '  pnpm exec zigordev sync',
      '  pnpm run prepare',
      '  pnpm exec zigordev logo',
      '  pnpm format',
      '  git add -A',
      '  pnpm check',
      '  pnpm check:contract',
      '',
    ].join('\n')
  );
}
