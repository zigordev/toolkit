import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { repoFiles } from '../files.ts';
import {
  forAProduct,
  linkedToToolkit,
  startingAt,
  withoutSection,
  withoutThePhone,
} from './docs.ts';
import { startingIn } from './language.ts';
import { leftOver, renamed } from './rename.ts';
import {
  appManifest,
  json,
  type Manifest,
  once,
  pipeline,
  rootManifest,
  testConfig,
  workspaceFile,
} from './root.ts';
import {
  claudeFile,
  firstRecord,
  type Product,
  readmeTop,
  recordOf,
  recordsIndex,
} from './texts.ts';

const folder = 'template/';
const templatePort = 5433;
const phoneFolder = 'apps/template-mobile/';
const partsScreen = [
  `${phoneFolder}app/parts.tsx`,
  `${phoneFolder}src/parts/`,
  `${phoneFolder}maestro/flows/parts.yaml`,
  `${phoneFolder}maestro/flows/steps/photograph-parts.yaml`,
];
const partsLine = '      <Stack.Screen name="parts" options={{ headerShown: false }} />\n';
const phoneWords = /\bmobile app\b|\btemplate-mobile\b|\bMaestro\b|\bExpo Router\b/;
const messagesFile = /^apps\/template-web\/messages\/[^/]+\.json$/;
const phoneTexts = ['phone', 'push'];
const replaced = new Set(['package.json', 'tsconfig.json', 'vitest.config.ts']);

function logoFiles(toolkit: string): string[] {
  const { files } = JSON.parse(readFileSync(join(toolkit, folder, 'logo/made.json'), 'utf8')) as {
    readonly files: Readonly<Record<string, string>>;
  };
  return ['logo/mark.svg', 'logo/made.json', ...Object.keys(files)];
}

function templateFiles(toolkit: string, phone: boolean): string[] {
  const left = [...logoFiles(toolkit), ...(phone ? partsScreen : [phoneFolder])];
  return repoFiles(toolkit)
    .filter((path) => path.startsWith(folder))
    .map((path) => path.slice(folder.length))
    .filter((path) => !replaced.has(path) && !left.some((start) => path.startsWith(start)));
}

function doc(toolkit: string, path: string, text: string, phone: boolean): string {
  const isFolder = (there: string): boolean =>
    existsSync(join(toolkit, there)) && statSync(join(toolkit, there)).isDirectory();
  const kept = forAProduct(text);
  const own =
    path === 'README.md'
      ? withoutSection(startingAt(kept, '## What it is'), '## Why it exists')
      : kept;
  const phoneSections: Readonly<Record<string, string>> = {
    'README.md': '## The mobile app',
    'docs/user-manual.md': '### On the phone app',
  };
  const section = phoneSections[path];
  const forApps = phone
    ? own
    : withoutThePhone(section === undefined ? own : withoutSection(own, section));
  if (!phone) {
    const about = forApps.split('\n').find((line) => phoneWords.test(line));
    if (about !== undefined) {
      throw new Error(`${path} still speaks of the phone app: ${about.slice(0, 160)}`);
    }
  }
  return linkedToToolkit(forApps, `${folder}${path}`, isFolder);
}

export function copyOf(toolkit: string, product: Product, mark: string): Map<string, string> {
  const { names, port, phone, firstLanguage, from: pin } = product;
  const read = (path: string): string => readFileSync(join(toolkit, path), 'utf8');
  const parsed = (path: string): Manifest => JSON.parse(read(path)) as Manifest;
  const files = new Map<string, string>();
  const left: string[] = [];
  for (const path of templateFiles(toolkit, phone)) {
    const to = renamed(path, names);
    let text = startingIn(firstLanguage, path, read(`${folder}${path}`));
    if (path.endsWith('.md')) {
      text = doc(toolkit, path, text, phone);
    } else if (path.endsWith('/package.json')) {
      text = appManifest(text);
    } else if (path === '.github/workflows/ci.yml') {
      text = pipeline(text, pin, phone ? `apps/${names.name}-mobile` : undefined);
    } else if (path === 'compose.local.yaml') {
      text = text.replaceAll('context: ..\n', 'context: .\n');
    } else if (path === `${phoneFolder}app/_layout.tsx`) {
      text = once(text, partsLine, '', path);
    } else if (!phone && messagesFile.test(path)) {
      const groups = Object.entries(JSON.parse(text) as Record<string, unknown>);
      text = json(Object.fromEntries(groups.filter(([name]) => !phoneTexts.includes(name))));
    }
    text = renamed(text, names).replaceAll(`${templatePort}`, `${port}`);
    left.push(...leftOver(to, to), ...leftOver(to, text));
    files.set(to, text);
  }
  if (left.length > 0) {
    throw new Error(
      `these lines still name the template, and the copy cannot tell what they should say:\n${left.join('\n')}`
    );
  }
  files.set('README.md', `${readmeTop(product)}${files.get('README.md') ?? ''}`);
  files.set('CLAUDE.md', claudeFile(product));
  files.set('docs/adr/README.md', recordsIndex(product));
  files.set(`docs/adr/${recordOf(product)}`, firstRecord(product));
  files.set('logo/mark.svg', mark);
  files.set('.gitignore', read('.gitignore'));
  files.set('mise.toml', read('mise.toml'));
  files.set('pnpm-lock.yaml', read('pnpm-lock.yaml'));
  const { overrides: _, ...biome } = JSON.parse(read('biome.json')) as Record<string, unknown>;
  files.set('biome.json', json(biome));
  files.set(
    'tsconfig.json',
    json({ ...JSON.parse(read('tsconfig.json')), include: ['*.ts', 'apps/*/*.ts'] })
  );
  files.set('vitest.config.ts', testConfig(names.name, phone));
  const template = JSON.parse(renamed(read(`${folder}package.json`), names)) as Manifest;
  files.set(
    'package.json',
    rootManifest(parsed('package.json'), template, {
      name: names.name,
      description: product.description,
    })
  );
  const packages = new Map(
    repoFiles(toolkit)
      .filter((path) => /^packages\/[^/]+\/package\.json$/.test(path))
      .map((path) => parsed(path))
      .map(({ name, private: hidden }) => [name, hidden === true])
  );
  files.set(
    'pnpm-workspace.yaml',
    workspaceFile(
      read('pnpm-workspace.yaml'),
      [...files]
        .filter(([path]) => path.endsWith('package.json'))
        .map(([, text]) => JSON.parse(text) as Manifest),
      pin.release,
      (name) => packages.get(name) === false
    )
  );
  return files;
}
