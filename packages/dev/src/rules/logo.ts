import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { appsOf, hash, maker, nameOf, outputs } from '../logo/run.ts';
import type { Finding, Rule } from '../rule.ts';

export const sample = '8c0a983532a4835fee630051aeb0034710db470c3358911bf97f313bce334fe3';

const mark = 'logo/mark.svg';
const record = 'logo/made.json';

interface Made {
  readonly maker: number;
  readonly mark: string;
  readonly files: Readonly<Record<string, string>>;
}

function folderOf(file: string): string | undefined {
  const parts = file.split('/').slice(0, -1);
  const at = parts.findIndex((part) => part === 'apps' || part === 'logo');
  return at === -1 ? undefined : parts.slice(0, at).join('/');
}

function read(path: string): Buffer | undefined {
  return existsSync(path) ? readFileSync(path) : undefined;
}

function parse(source: Buffer): Made | undefined {
  try {
    const made = JSON.parse(source.toString('utf8')) as Partial<Made> | null;
    return typeof made?.maker === 'number' &&
      typeof made.mark === 'string' &&
      typeof made.files === 'object' &&
      made.files !== null
      ? (made as Made)
      : undefined;
  } catch {
    return undefined;
  }
}

function check(root: string, folder: string): Finding[] {
  const base = join(root, folder);
  const apps = appsOf(base);
  if (apps.length === 0) {
    return [];
  }
  const finding = (path: string, message: string, level?: 'warning'): Finding => ({
    rule: 'logo',
    path: folder === '' ? path : `${folder}/${path}`,
    message,
    ...(level === undefined ? {} : { level }),
  });
  const shape = read(join(base, mark));
  if (shape === undefined) {
    return [
      finding(
        mark,
        "the product has no logo. Draw its one shape here, as the handbook's page on logos says, and run zigordev logo"
      ),
    ];
  }
  if (hash(shape) === sample && nameOf(base) !== 'template') {
    return [
      finding(
        mark,
        "this is the template's sample shape. Draw the product's own, and run zigordev logo"
      ),
    ];
  }
  const source = read(join(base, record));
  if (source === undefined) {
    return [
      finding(
        record,
        'the file is missing. Run zigordev logo, which makes the logo and records it'
      ),
    ];
  }
  const made = parse(source);
  if (made === undefined) {
    return [finding(record, 'this is not the record that zigordev logo writes. Run it again')];
  }
  if (made.mark !== hash(shape)) {
    return [finding(mark, 'the shape changed after the logo was made from it. Run zigordev logo')];
  }
  const findings = Object.entries(made.files).flatMap(([path, was]) => {
    const data = read(join(base, path));
    if (data === undefined) {
      return [finding(path, 'the file is missing. Run zigordev logo')];
    }
    return hash(data) === was
      ? []
      : [finding(path, 'this is not the file that zigordev logo made. Run it again')];
  });
  if (made.maker !== maker) {
    return [
      ...findings,
      finding(
        record,
        'another version of zigordev logo made these files. Run it again, and look at what changed',
        'warning'
      ),
    ];
  }
  const missing = apps
    .flatMap((app) => outputs(base, app))
    .filter(({ path }) => !Object.hasOwn(made.files, path))
    .map(({ path }) => finding(path, 'zigordev logo has not made this file yet. Run it'));
  return [...findings, ...missing];
}

export const logo: Rule = {
  name: 'logo',
  summary: "every web and phone app shows the product's own logo, as made from its shape",
  run({ root, files }) {
    const folders = new Set(files.map(folderOf).filter((folder) => folder !== undefined));
    return [...folders].sort().flatMap((folder) => check(root, folder));
  },
};
