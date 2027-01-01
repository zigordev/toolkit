import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, symlinkSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { square } from '../../test/logo.ts';
import { sandbox } from '../../test/sandbox.ts';
import { repoFiles } from '../files.ts';
import { comments } from '../rules/comments.ts';
import { docs } from '../rules/docs.ts';
import { flags } from '../rules/flags.ts';
import { links } from '../rules/links.ts';
import { texts } from '../rules/texts.ts';
import { sync } from '../shared.ts';
import { copyOf } from './copy.ts';
import type { FirstLanguage } from './language.ts';
import { namesOf } from './names.ts';
import { json, type Manifest } from './root.ts';
import type { Product } from './texts.ts';

const toolkit = fileURLToPath(new URL('../../../../', import.meta.url));
const shared = join(toolkit, 'packages/dev/shared');
const pin = { release: '1.114.0', commit: 'a'.repeat(40) };
const record = 'docs/adr/0001-my-shop-starts-from-the-product-template.md';
const web = 'apps/my-shop-web';
const messages = [`${web}/messages/en.json`, `${web}/messages/es.json`];

function anchorsOf(markdown: string): Set<string> {
  const anchors = new Set<string>();
  let code = false;
  for (const line of markdown.split('\n')) {
    if (/^\s*```/.test(line)) {
      code = !code;
    }
    const title = code ? undefined : /^#+ (.*)$/.exec(line)?.[1];
    if (title !== undefined) {
      anchors.add(
        title
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s-]/gu, '')
          .replaceAll(' ', '-')
      );
    }
  }
  return anchors;
}

function catalogsIn(yaml: string): Map<string, string[]> {
  const catalogs = new Map<string, string[]>();
  let catalog: string | undefined;
  let named = false;
  for (const line of yaml.split('\n')) {
    const entry = /^( +)"?([^\s":]+)"?:/.exec(line);
    if (/^\S/.test(line)) {
      named = line === 'catalogs:';
      catalog = line === 'catalog:' ? '' : undefined;
    } else if (named && entry?.[1]?.length === 2) {
      catalog = entry[2];
    } else if (catalog !== undefined && entry?.[2] !== undefined) {
      catalogs.set(catalog, [...(catalogs.get(catalog) ?? []), entry[2]]);
    }
  }
  return catalogs;
}

describe.each<{ kind: string; phone: boolean; firstLanguage: FirstLanguage }>([
  { kind: 'an API and a web app', phone: false, firstLanguage: 'en' },
  { kind: 'a phone app too', phone: true, firstLanguage: 'en' },
  { kind: 'a phone app too, and Spanish first', phone: true, firstLanguage: 'es' },
])("a product made from this checkout's template, with $kind", ({ phone, firstLanguage }) => {
  const other = firstLanguage === 'en' ? 'es' : 'en';
  const product: Product = {
    names: namesOf('my-shop', 'My shop'),
    description: 'A shop for hand-made goods',
    port: 5437,
    phone,
    firstLanguage,
    date: '2026-12-26',
    from: pin,
  };
  const files = copyOf(toolkit, product, square);
  const box = sandbox(Object.fromEntries(files));
  const paths = [...files.keys()];
  const pages = [...files].filter(([path]) => path.endsWith('.md'));
  const text = (path: string): string => files.get(path) ?? '';
  const manifests = [...files]
    .filter(([path]) => path.endsWith('package.json'))
    .map(([, manifest]) => JSON.parse(manifest) as Manifest);
  const installed = (path: string, from: string): void => {
    mkdirSync(join(box.root, dirname(path)), { recursive: true });
    symlinkSync(join(toolkit, from), join(box.root, path), 'dir');
  };
  installed('node_modules/@zigordev/dev', 'packages/dev');
  installed(`${web}/node_modules/@inlang`, 'packages/dev/node_modules/@inlang');
  sync(box.root, shared);

  afterAll(() => {
    box.remove();
  });

  it('has its own name in every path', () => {
    expect(paths.filter((path) => path.toLowerCase().includes('template'))).toEqual([record]);
    expect(paths).toContain('apps/my-shop-api/package.json');
    expect(paths).toContain('packages/my-shop-api-client/package.json');
  });

  it(
    phone ? 'has the phone app, in its code and its docs' : 'has no phone app, and no word of one',
    () => {
      expect(paths.some((path) => path.startsWith('apps/my-shop-mobile/'))).toBe(phone);
      expect(text('README.md').includes('## The mobile app')).toBe(phone);
      expect(text('README.md').includes('| `apps/my-shop-mobile` ')).toBe(phone);
      expect(text('docs/user-manual.md').includes('### On the phone app')).toBe(phone);
      expect(text('.github/workflows/ci.yml').includes('mobile-app: apps/my-shop-mobile')).toBe(
        phone
      );
      expect(text('pnpm-workspace.yaml').includes('\n  expo: ')).toBe(phone);
      for (const group of ['phone', 'push']) {
        expect(messages.map((path) => group in JSON.parse(text(path)))).toEqual([phone, phone]);
      }
    }
  );

  it("leaves toolkit's own parts behind: the parts screen, the sample logo and what holds only there", () => {
    expect(paths.filter((path) => /\/parts\b|photograph-parts/.test(path))).toEqual([]);
    expect(paths.filter((path) => path.startsWith('logo/'))).toEqual(['logo/mark.svg']);
    expect(paths.filter((path) => /\.(?:png|ico)$|icon\.svg$/.test(path))).toEqual([]);
    expect(text('logo/mark.svg')).toBe(square);
    expect(pages.filter(([, page]) => page.includes('In toolkit,')).map(([path]) => path)).toEqual(
      []
    );
  });

  it('tells its API its own name, which its emails take their colours and their logo from', () => {
    expect(text('apps/my-shop-api/src/product.ts')).toContain(
      "export const product = { name: 'my-shop', displayName: 'My shop' } as const;\n"
    );
  });

  it('starts in its first language in every app', () => {
    const both = [firstLanguage, other];

    expect(text(`${web}/src/i18n/locales.ts`)).toContain(
      `export const locales = ['${firstLanguage}', '${other}'] as const;\n`
    );
    expect(JSON.parse(text(`${web}/project.inlang/settings.json`))).toMatchObject({
      baseLocale: firstLanguage,
      locales: both,
    });
    expect(text('apps/my-shop-api/src/product.ts')).toContain(
      `export const firstLanguage: Language = '${firstLanguage}';\n`
    );
    if (phone) {
      expect(JSON.parse(text('apps/my-shop-mobile/app.json'))).toMatchObject({
        expo: { ios: { infoPlist: { CFBundleLocalizations: both } } },
      });
    }
  });

  it('gives each page its address in both languages, the first one without a prefix', () => {
    const named = (address: string): string[] =>
      pages.filter(([, page]) => page.includes(address)).map(([path]) => path);

    expect(named(`\`/${other}/notes\``)).toEqual(
      expect.arrayContaining(['README.md', 'docs/user-manual.md', 'CLAUDE.md', record])
    );
    expect(named(`/${firstLanguage}/`)).toEqual([]);
  });

  it('listens on its own port on the laptop, wherever the port stands', () => {
    expect(text('compose.local.yaml')).toContain('- 127.0.0.1:5437:5432');
    expect(
      [...files]
        .filter(([path, file]) => path !== 'pnpm-lock.yaml' && file.includes('5433'))
        .map(([path]) => path)
    ).toEqual([]);
  });

  it('builds its images from its own folder', () => {
    expect(text('compose.local.yaml').match(/context: .*/g)).toEqual(['context: .', 'context: .']);
    expect(text('compose.local.yaml')).toContain('dockerfile: apps/my-shop-api/Dockerfile');
  });

  it('takes our packages from npm, and holds exactly the versions that it uses', () => {
    const used = new Map<string, Set<string>>();
    const inside: string[] = [];
    for (const { dependencies, devDependencies } of manifests) {
      for (const [name, version] of Object.entries({ ...dependencies, ...devDependencies })) {
        const catalog = /^catalog:(.*)$/.exec(version)?.[1];
        if (catalog === undefined) {
          inside.push(name);
        } else {
          used.set(catalog, (used.get(catalog) ?? new Set()).add(name));
        }
      }
    }

    expect(inside.filter((name) => !name.startsWith('my-shop-'))).toEqual([]);
    expect(catalogsIn(text('pnpm-workspace.yaml'))).toEqual(
      new Map([...used].map(([catalog, names]) => [catalog, [...names].sort()]))
    );
    expect(text('pnpm-workspace.yaml')).toContain('"@zigordev/api": 1.114.0\n');
  });

  it("installs what toolkit has tested, because it starts from toolkit's lockfile", () => {
    expect(text('pnpm-lock.yaml')).toBe(readFileSync(join(toolkit, 'pnpm-lock.yaml'), 'utf8'));
  });

  it('is checked by the pipeline of the release, and deploys nothing yet', () => {
    const pins = text('.github/workflows/ci.yml').match(/@[0-9a-f]{40} # v\S+/g) ?? [];

    expect(new Set(pins)).toEqual(new Set([`@${pin.commit} # v1.114.0`]));
    expect(text('.github/workflows/ci.yml')).not.toMatch(/deploy/i);
  });

  it('says where it comes from, and what is missing until it is live', () => {
    expect(text('README.md')).toMatch(/^# My shop\n\nA shop for hand-made goods\.\n/);
    expect(text(record)).toContain('made on 2026-12-26 by `zigordev new-product`');
    expect(text(record)).toContain("the template at v1.114.0, toolkit's commit aaaaaaa");
    expect(text('docs/cloud-first-deploy.md')).toContain('| Not yet |');
    expect(text('CLAUDE.md')).toContain('`127.0.0.1:5437`');
  });

  it('keeps the rules that read its files', () => {
    const context = { root: box.root, files: repoFiles(box.root), env: {} };

    expect([links, docs, comments, flags, texts].flatMap((rule) => rule.run(context))).toEqual([]);
  });

  it('passes the linter before anybody has touched it', () => {
    const biome = join(toolkit, 'node_modules/.bin/biome');
    const { status, stderr } = spawnSync(biome, ['lint', '.'], { cwd: box.root, encoding: 'utf8' });

    expect(status, stderr).toBe(0);
  });

  it('fails on a text that no code uses', () => {
    const context = { root: box.root, files: [`${web}/project.inlang/settings.json`], env: {} };
    for (const path of messages) {
      box.write(path, json({ ...JSON.parse(text(path)), unused: 'Nobody reads this' }));
    }
    const found = texts.run(context);
    for (const path of messages) {
      box.write(path, text(path));
    }

    expect(found).toEqual([
      {
        rule: 'texts',
        path: `${web}/messages/${firstLanguage}.json`,
        line: expect.any(Number),
        message: 'no code uses the text "unused": use it, or remove it from every language',
      },
    ]);
  });

  it('leads each link to a heading that exists, and each link into toolkit to a file of it', () => {
    const broken: string[] = [];
    for (const [path, page] of pages) {
      for (const [, target = '', anchor] of page.matchAll(/\]\(([^)\s#]*)(?:#([^)\s]*))?\)/g)) {
        const inToolkit =
          /^https:\/\/github\.com\/zigordev\/toolkit\/(blob|tree)\/main\/(.*)$/.exec(target);
        const file = inToolkit
          ? join(toolkit, inToolkit[2] ?? '')
          : join(box.root, target === '' ? path : posix.join(dirname(path), target));
        if (!inToolkit && /^[a-z]+:/.test(target)) {
          continue;
        }
        if (!existsSync(file) || statSync(file).isDirectory() !== (inToolkit?.[1] === 'tree')) {
          broken.push(`${path}: ${target}`);
        } else if (
          anchor !== undefined &&
          file.endsWith('.md') &&
          !anchorsOf(readFileSync(file, 'utf8')).has(anchor)
        ) {
          broken.push(`${path}: ${target}#${anchor}`);
        }
      }
    }

    expect(broken).toEqual([]);
  });
});

describe('the page on how a product reaches production', () => {
  it('shows the Deploy job that a copy starts without, as the template has it', () => {
    const workflow = readFileSync(join(toolkit, 'template/.github/workflows/ci.yml'), 'utf8');
    const page = readFileSync(join(toolkit, 'template/docs/cloud-first-deploy.md'), 'utf8');
    const job = workflow
      .slice(workflow.indexOf('  deploy:\n'))
      .replace(/@[0-9a-f]{40} # v\S+/, '@<commit> # <version>');

    expect(page).toContain(`\`\`\`yaml\njobs:\n${job}\`\`\``);
  });
});
