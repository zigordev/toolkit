import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { repoFiles } from '../files.ts';
import { appsOf } from '../logo/run.ts';
import type { Finding, Rule } from '../rule.ts';

const settingsFile = /(^|\/)project\.inlang\/settings\.json$/;
const codeFile = /\.(?:[cm]?[jt]sx?|mdx)$/;
const testFile = /\.test\.[cm]?[jt]sx?$/;
const typedMessages = 'src/i18n/messages.ts';
const patience = 120_000;

export type FindCli = (folder: string) => string | undefined;

export interface TextDiagnostic {
  readonly checkId: string;
  readonly bundleId?: string;
  readonly locale?: string;
  readonly message: string;
}

interface ProjectError {
  readonly name?: string;
  readonly message?: string;
}

interface Obstacle {
  readonly reason?: string;
  readonly path?: string;
  readonly start?: { readonly line: number };
}

interface TextCheck {
  readonly id: string;
  readonly status: string;
  readonly reason?: string;
  readonly issues?: readonly Obstacle[];
}

interface Report {
  readonly errors?: readonly ProjectError[];
  readonly checks?: readonly TextCheck[];
  readonly diagnostics?: readonly TextDiagnostic[];
}

interface Project {
  readonly root: string;
  readonly settings: string;
  readonly folder: string;
  readonly baseLocale: string | undefined;
  readonly pathPattern: string | undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function inlangCli(folder: string): string | undefined {
  let current = resolve(folder);
  for (;;) {
    const candidate = join(current, 'node_modules', '@inlang', 'cli', 'bin', 'run.js');
    if (existsSync(candidate)) {
      return candidate;
    }
    const parent = dirname(current);
    if (parent === current) {
      return undefined;
    }
    current = parent;
  }
}

export function lineOfKey(text: string, key: string): number | undefined {
  const lines = text.split('\n');
  let from = 0;
  let found = -1;
  for (const segment of key.split('.')) {
    const name = `${JSON.stringify(segment)}:`;
    found = lines.findIndex((line, index) => index >= from && line.includes(name));
    if (found === -1) {
      return undefined;
    }
    from = found + 1;
  }
  return found + 1;
}

function projectOf(root: string, settings: string): Project {
  const folder = posix.dirname(posix.dirname(settings));
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(join(root, settings), 'utf8'));
  } catch {
    parsed = undefined;
  }
  const plugin = isRecord(parsed) ? parsed['plugin.inlang.nextIntl'] : undefined;
  const pattern = isRecord(plugin) ? plugin.pathPattern : undefined;
  const base = isRecord(parsed) ? parsed.baseLocale : undefined;
  return {
    root,
    settings,
    folder,
    baseLocale: typeof base === 'string' ? base : undefined,
    pathPattern: typeof pattern === 'string' ? pattern : undefined,
  };
}

function messagesFile(project: Project, locale: string | undefined): string | undefined {
  if (project.pathPattern === undefined || locale === undefined) {
    return undefined;
  }
  const relative = project.pathPattern.replaceAll(/\{(?:locale|languageTag)\}/g, locale);
  return posix.normalize(posix.join(project.folder, relative));
}

function messageOf(diagnostic: TextDiagnostic, locale: string | undefined): string {
  const text = `the text "${diagnostic.bundleId ?? ''}"`;
  switch (diagnostic.checkId) {
    case 'missing-translation':
      return `${text} is missing in ${locale}: add it to this file`;
    case 'empty-translation':
      return `${text} is empty in ${locale}: fill it in`;
    case 'unused-message':
      return `no code uses ${text}: use it, or remove it from every language`;
    default:
      return `${diagnostic.message} (inlang's ${diagnostic.checkId})`;
  }
}

function findingOf(project: Project, diagnostic: TextDiagnostic): Finding {
  const locale = diagnostic.locale ?? project.baseLocale;
  const file = messagesFile(project, locale);
  const path = file !== undefined && existsSync(join(project.root, file)) ? file : project.settings;
  const line =
    path === project.settings ||
    diagnostic.checkId === 'missing-translation' ||
    diagnostic.bundleId === undefined
      ? undefined
      : lineOfKey(readFileSync(join(project.root, path), 'utf8'), diagnostic.bundleId);
  return {
    rule: 'texts',
    path,
    ...(line === undefined ? {} : { line }),
    message: messageOf(diagnostic, locale),
  };
}

function problem(project: Project, message: string): Finding {
  return { rule: 'texts', path: project.settings, message };
}

function unfinished(project: Project, check: TextCheck): Finding[] {
  const obstacles: readonly Obstacle[] = check.issues?.length ? check.issues : [{}];
  return obstacles.map(({ path, start, reason = check.reason }) => ({
    rule: 'texts',
    path: path === undefined ? project.settings : posix.join(project.folder, path),
    ...(start === undefined ? {} : { line: start.line }),
    message: `inlang could not finish its ${check.id} check, so what it looks for goes unreported: ${reason}`,
    level: 'warning',
  }));
}

function codeIn(files: readonly string[], folder: string): string[] {
  const start = folder === '.' ? '' : `${folder}/`;
  return files.filter(
    (path) => path.startsWith(start) && codeFile.test(path) && !testFile.test(path)
  );
}

function sourcesOf(project: Project, files: readonly string[]): string[] {
  const src = posix.join(project.folder, 'src');
  return codeIn(files, existsSync(join(project.root, src)) ? src : project.folder)
    .map((path) => posix.relative(project.folder, path))
    .filter((path) => path !== typedMessages);
}

function namedByPhones(project: Project, files: readonly string[]): (name: string) => boolean {
  const product = posix.dirname(posix.dirname(project.folder));
  const code = appsOf(join(project.root, product))
    .filter(({ kind }) => kind === 'mobile')
    .flatMap(({ dir }) => codeIn(files, posix.join(product, dir)))
    .map((path) => readFileSync(join(project.root, path), 'utf8'))
    .join('\n');
  return (name) => ["'", '"', '`'].some((quote) => code.includes(`${quote}${name}${quote}`));
}

function reportOf(output: string): Report | undefined {
  try {
    const parsed: unknown = JSON.parse(output);
    return isRecord(parsed) ? (parsed as Report) : undefined;
  } catch {
    return undefined;
  }
}

function lineIn(text: string, pick: 'first' | 'last'): string {
  const lines = text.split('\n').filter((line) => line.trim() !== '');
  return (pick === 'first' ? lines[0] : lines.at(-1))?.trim() ?? 'it printed nothing';
}

function checkProject(project: Project, findCli: FindCli): Finding[] {
  const folder = join(project.root, project.folder);
  const cli = findCli(folder);
  if (cli === undefined) {
    return [
      problem(
        project,
        `the inlang command line is not installed in ${project.folder}: add @inlang/cli and the plugin that settings.json names to the devDependencies there`
      ),
    ];
  }
  const files = repoFiles(project.root);
  const sources = sourcesOf(project, files);
  const run = spawnSync(
    process.execPath,
    [
      cli,
      'check',
      '--project',
      join(project.root, posix.dirname(project.settings)),
      ...(sources.length === 0 ? [] : ['--source', ...sources]),
      '--format',
      'json',
    ],
    {
      cwd: folder,
      encoding: 'utf8',
      timeout: patience,
      env: { ...process.env, NO_COLOR: '1' },
    }
  );
  const report = run.status === 0 || run.status === 1 ? reportOf(run.stdout) : undefined;
  if (report === undefined) {
    return [
      problem(
        project,
        `inlang check did not answer: ${lineIn(`${run.stdout ?? ''}\n${run.stderr ?? ''}`, 'last')}`
      ),
    ];
  }
  const { errors = [], checks = [], diagnostics = [] } = report;
  const named = namedByPhones(project, files);
  return [
    ...errors.map((error) =>
      problem(
        project,
        `inlang cannot read the project: ${error.name ?? 'Error'}: ${lineIn(error.message ?? '', 'first')}`
      )
    ),
    ...checks
      .filter(({ status }) => errors.length === 0 && status !== 'complete')
      .flatMap((check) => unfinished(project, check)),
    ...diagnostics
      .filter(({ checkId, bundleId = '' }) => checkId !== 'unused-message' || !named(bundleId))
      .map((diagnostic) => findingOf(project, diagnostic)),
  ];
}

export function textsRule(findCli: FindCli = inlangCli): Rule {
  return {
    name: 'texts',
    summary:
      'every text of an inlang project exists, filled in, in every language, with the same variables, and code uses it',
    run({ root, files }) {
      return files
        .filter((path) => settingsFile.test(path))
        .flatMap((settings) => checkProject(projectOf(root, settings), findCli));
    },
  };
}

export const texts = textsRule();
