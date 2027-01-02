import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { square } from '../../test/logo.ts';
import { type Sandbox, sandbox } from '../../test/sandbox.ts';
import type { Run } from '../release.ts';
import { newProduct, wantedFrom } from './run.ts';

const toolkit = fileURLToPath(new URL('../../../../', import.meta.url));
const commit = 'c'.repeat(40);
const asked = ['--shown-name', 'My shop', '--description', 'A shop.', '--logo', 'mark.svg'];

let box: Sandbox;
let output = '';

function machine({
  tag = 'v1.114.0',
  changes = '',
  busy = [] as readonly number[],
  lacking = [] as readonly string[],
  withoutFile = [] as readonly string[],
  npm = '',
} = {}): Run {
  return (command, args) => {
    const answer = (stdout: string, status = 0, stderr = '') => ({ status, stdout, stderr });
    if (command === 'lsof') {
      return answer('', busy.some((port) => args.includes(`-iTCP:${port}`)) ? 0 : 1);
    }
    if (command === 'npm') {
      const [, name = '', version = ''] = /^(@zigordev\/[^@]+)@(.+)$/.exec(args[1] ?? '') ?? [];
      if (npm !== '') {
        return answer('', 1, npm);
      }
      if (lacking.includes(name)) {
        return answer('', 1, 'npm error code ETARGET');
      }
      return args[0] === 'pack' && withoutFile.includes(name)
        ? answer('', 1, 'npm error code E404')
        : answer(`${version}\n`);
    }
    if (args[0] === 'describe') {
      return tag === '' ? answer('', 128) : answer(`${tag}\n`);
    }
    return answer(args[0] === 'status' ? changes : `${commit}\n`);
  };
}

function make(
  args: readonly string[] = asked,
  files: Readonly<Record<string, string>> = {},
  run: Run = machine(),
  shared = join(toolkit, 'packages/dev/shared')
): void {
  box = sandbox({ 'mark.svg': square, ...files });
  output = '';
  const wanted = wantedFrom(['my-shop', ...args]);
  if (wanted === undefined) {
    throw new Error('the command would explain itself');
  }
  newProduct(wanted, {
    cwd: box.root,
    shared,
    run,
    now: () => Date.UTC(2026, 11, 26, 18),
    write: (text) => {
      output += text;
    },
  });
}

function made(path: string): string {
  return readFileSync(join(box.root, 'my-shop', path), 'utf8');
}

afterEach(() => {
  box.remove();
});

describe('what the command is asked for', () => {
  afterEach(() => {
    box = sandbox();
  });

  it('is a folder with the name people see, one line on it and its logo', () => {
    const more = ['--port', '5440', '--phone', '--first-language', 'es'];

    expect(wantedFrom(['products/my-shop', ...asked, ...more])).toEqual({
      folder: 'products/my-shop',
      name: 'my-shop',
      shown: 'My shop',
      description: 'A shop.',
      logo: 'mark.svg',
      port: '5440',
      phone: true,
      firstLanguage: 'es',
    });
  });

  it.each([
    ['no folder', asked],
    ['two folders', ['my-shop', 'other', ...asked]],
    ['no logo', ['my-shop', ...asked.slice(0, 4)]],
    ['no shown name', ['my-shop', ...asked.slice(2)]],
    ['an option that does not exist', ['my-shop', ...asked, '--colour', 'red']],
  ])('is not clear with %s', (_, args) => {
    expect(wantedFrom(args)).toBeUndefined();
  });
});

describe('a new product', () => {
  it('stands in its folder, and the command says what comes next', () => {
    make();

    expect(output).toContain('zigordev new-product: My shop is in ');
    expect(output).toContain(
      ' files, from toolkit v1.114.0\n  an API and a web app, with no phone app\n'
    );
    expect(output).toContain('  its pages: English at /notes, Spanish at /es/notes\n');
    expect(output).toContain('  its PostgreSQL listens on 127.0.0.1:5434 on the laptop\n');
    expect(output).toContain('@zigordev/tokens has no colours for my-shop');
    expect(output).toContain('  pnpm exec zigordev logo\n');
    expect(made('README.md')).toMatch(/^# My shop\n\nA shop\.\n\nIt was made on 2026-12-26 /);
    expect(made('package.json')).toContain('"description": "A shop"');
    expect(made('logo/mark.svg')).toBe(square);
    expect(made('docs/adr/0001-my-shop-starts-from-the-product-template.md')).toContain(
      "toolkit's commit ccccccc"
    );
  });

  it('may start in a fresh clone, whose README it replaces', () => {
    make([...asked, '--phone'], { 'my-shop/README.md': '# my-shop\n', 'my-shop/.git/HEAD': 'x' });

    expect(output).toContain('  an API, a web app and a phone app\n');
    expect(made('README.md')).toMatch(/^# My shop\n/);
    expect(made('.git/HEAD')).toBe('x');
    expect(existsSync(join(box.root, 'my-shop/apps/my-shop-mobile/app.json'))).toBe(true);
  });

  it('takes the first port that no product beside it uses and nothing listens on', () => {
    make(
      asked,
      { 'cv/compose.local.yaml': 'ports:\n  - 127.0.0.1:5434:5432\n', 'notes/README.md': '' },
      machine({ busy: [5435] })
    );

    expect(made('compose.local.yaml')).toContain('- 127.0.0.1:5436:5432');
  });

  it('puts Spanish first when it is told to', () => {
    make([...asked, '--first-language', 'es']);

    expect(output).toContain('  its pages: Spanish at /notes, English at /en/notes\n');
    expect(made('apps/my-shop-web/src/i18n/locales.ts')).toContain("['es', 'en']");
  });

  it('takes the port it is told to', () => {
    make([...asked, '--port', '5440']);

    expect(made('compose.local.yaml')).toContain('- 127.0.0.1:5440:5432');
  });
});

describe('the command refuses, and writes nothing', () => {
  const beside = { 'cv/compose.local.yaml': 'ports:\n  - 127.0.0.1:5434:5432\n' };

  it.each<[string, string, Parameters<typeof make>]>([
    [
      'a folder that holds something else',
      'already holds package.json, src',
      [asked, { 'my-shop/src/a.ts': '', 'my-shop/package.json': '{}', 'my-shop/README.md': '' }],
    ],
    ['a checkout at no release', 'does not stand at a release', [asked, {}, machine({ tag: '' })]],
    [
      'a checkout with changes of its own',
      'holds changes that no release has',
      [asked, {}, machine({ changes: ' M template/compose.yaml\n' })],
    ],
    [
      'the installed package, which holds no template',
      'it copies the template of a toolkit checkout',
      [asked, {}, machine(), '/nowhere/node_modules/@zigordev/dev/shared'],
    ],
    [
      'a description of two lines',
      'the description is one line of plain words',
      [['--shown-name', 'My shop', '--description', 'A\nshop', '--logo', 'mark.svg']],
    ],
    [
      'an empty description',
      'the description is one line of plain words',
      [['--shown-name', 'My shop', '--description', ' ', '--logo', 'mark.svg']],
    ],
    [
      'a logo that is not there',
      'A product draws its own shape first',
      [['--shown-name', 'My shop', '--description', 'A shop', '--logo', 'none.svg']],
    ],
    [
      'the sample shape of the template',
      "is the template's sample shape",
      [asked, { 'mark.svg': readFileSync(join(toolkit, 'template/logo/mark.svg'), 'utf8') }],
    ],
    ['a shape that is no drawing', 'mark', [asked, { 'mark.svg': '<html></html>' }]],
    [
      'a release whose packages npm does not list yet',
      'npm does not hand out 1.114.0 of @zigordev/tokens, @zigordev/ui yet. The packages of a release arrive there one by one',
      [asked, {}, machine({ lacking: ['@zigordev/ui', '@zigordev/tokens'] })],
    ],
    [
      'a release that npm lists before it has every file',
      'npm does not hand out 1.114.0 of @zigordev/dev yet.',
      [asked, {}, machine({ withoutFile: ['@zigordev/dev'] })],
    ],
    [
      'an npm that cannot be asked',
      'npm could not say whether it hands out @zigordev/api@1.114.0: npm error code ECONNRESET',
      [asked, {}, machine({ npm: 'npm error code ECONNRESET\n' })],
    ],
    [
      'a first language that the template does not speak',
      '"eu" is no language of the template. Use en or es',
      [[...asked, '--first-language', 'eu']],
    ],
    ['a word as the port', '"high" is no port', [[...asked, '--port', 'high']]],
    ['a port of the system', '"1000" is no port', [[...asked, '--port', '1000']]],
    ['the port of another product', 'port 5434 belongs to', [[...asked, '--port', '5434'], beside]],
    [
      'a port that something listens on',
      'something on this laptop already listens on port 5440',
      [[...asked, '--port', '5440'], {}, machine({ busy: [5440] })],
    ],
  ])('%s', (_, reason, call) => {
    expect(() => make(...call)).toThrow(reason);
    expect(output).toBe('');
    expect(existsSync(join(box.root, 'my-shop/CLAUDE.md'))).toBe(false);
  });
});
