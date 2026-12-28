import { rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { type Sandbox, sandbox } from '../../test/sandbox.ts';
import { inlangCli, lineOfKey, textsRule } from './texts.ts';

const here = createRequire(import.meta.url);
const plugin = here.resolve('@inlang/plugin-next-intl');
const packageFolder = fileURLToPath(new URL('../..', import.meta.url));
const settings = 'app/project.inlang/settings.json';

let box: Sandbox | undefined;

afterEach(() => {
  box?.remove();
  box = undefined;
});

function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function project(options: {
  readonly en: unknown;
  readonly es: unknown;
  readonly source: string;
  readonly modules?: readonly string[];
  readonly files?: Readonly<Record<string, string>>;
}): Sandbox {
  box = sandbox({
    [settings]: json({
      $schema: 'https://inlang.com/schema/project-settings',
      baseLocale: 'en',
      locales: ['en', 'es'],
      modules: options.modules ?? [plugin],
      'plugin.inlang.nextIntl': { pathPattern: './messages/{locale}.json' },
    }),
    'app/messages/en.json': json(options.en),
    'app/messages/es.json': json(options.es),
    'app/src/page.tsx': options.source,
    ...options.files,
  });
  return box;
}

const source = [
  "import { useTranslations } from 'next-intl';",
  '',
  'export function Page() {',
  "  const t = useTranslations('notes');",
  "  return <h1>{t('title')} {t('count', { count: 2 })} {t('greeting', { name: 'Ada' })}</h1>;",
  '}',
  '',
].join('\n');

const english = {
  notes: {
    title: 'Notes',
    count: '{count, plural, one {# note} other {# notes}}',
    greeting: 'Hello {name}',
  },
};

function run(where: Sandbox, findCli = () => inlangCli(packageFolder)) {
  return textsRule(findCli).run({ root: where.root, files: [settings], env: {} });
}

describe('lineOfKey', () => {
  const text = json({ notes: { title: 'Notes', list: { title: 'All notes' } }, title: 'Top' });

  it('finds a nested key under its parents, not an earlier key of the same name', () => {
    expect(lineOfKey(text, 'notes.list.title')).toBe(5);
    expect(lineOfKey(text, 'notes.title')).toBe(3);
    expect(lineOfKey(text, 'title')).toBe(3);
  });

  it('gives nothing for a key the file lacks', () => {
    expect(lineOfKey(text, 'notes.missing')).toBeUndefined();
  });
});

describe('inlangCli', () => {
  it('finds the command line installed for a folder, and nothing where none is', () => {
    expect(inlangCli(join(packageFolder, 'src'))).toBe(
      join(packageFolder, 'node_modules', '@inlang', 'cli', 'bin', 'run.js')
    );
    expect(inlangCli(tmpdir())).toBeUndefined();
  });
});

describe('the texts rule', () => {
  it('passes a project whose every text is in both languages, filled in and used', () => {
    const where = project({
      en: english,
      es: {
        notes: {
          title: 'Notas',
          count: '{count, plural, one {# nota} other {# notas}}',
          greeting: 'Hola {name}',
        },
      },
      source,
    });

    expect(run(where)).toEqual([]);
  });

  it('names each text that is missing, empty, short of a variable or unused, at its file and line', () => {
    const where = project({
      en: { notes: { ...english.notes, unused: 'Nobody reads this' } },
      es: { notes: { title: '', greeting: 'Hola', unused: 'Nadie lee esto' } },
      source,
    });

    expect(run(where)).toEqual(
      expect.arrayContaining([
        {
          rule: 'texts',
          path: 'app/messages/es.json',
          message: 'the text "notes.count" is missing in es: add it to this file',
        },
        {
          rule: 'texts',
          path: 'app/messages/es.json',
          line: 3,
          message: 'the text "notes.title" is empty in es: fill it in',
        },
        {
          rule: 'texts',
          path: 'app/messages/es.json',
          line: 4,
          message: expect.stringMatching(/notes\.greeting.*\{name\}.*missing-variable/),
        },
        {
          rule: 'texts',
          path: 'app/messages/en.json',
          line: 6,
          message: 'no code uses the text "notes.unused": use it, or remove it from every language',
        },
      ])
    );
    expect(run(where)).toHaveLength(4);
  });

  it('finds an unused text in an app that types its texts from the messages, as the template does', () => {
    const texts = { notes: { ...english.notes, unused: 'Nobody reads this' } };
    const where = project({
      en: texts,
      es: texts,
      source,
      files: {
        'app/src/i18n/messages.ts': [
          "import en from '../../messages/en.json' with { type: 'json' };",
          "import es from '../../messages/es.json' with { type: 'json' };",
          '',
          'export type Messages = typeof en;',
          '',
          'const byLocale = { en, es } satisfies Record<string, Messages>;',
          '',
          'export function messagesOf(locale: keyof typeof byLocale): Messages {',
          '  return byLocale[locale];',
          '}',
          '',
        ].join('\n'),
      },
    });

    expect(run(where)).toEqual([
      {
        rule: 'texts',
        path: 'app/messages/en.json',
        line: 6,
        message: 'no code uses the text "notes.unused": use it, or remove it from every language',
      },
    ]);
  });

  it('does not take a test for code that uses a text', () => {
    const texts = { notes: { ...english.notes, unused: 'Only a test reads this' } };
    const where = project({
      en: texts,
      es: texts,
      source,
      files: { 'app/src/page.test.tsx': source.replace("t('title')", "t('unused')") },
    });

    expect(run(where).map(({ message }) => message)).toEqual([
      'no code uses the text "notes.unused": use it, or remove it from every language',
    ]);
  });

  it('lets a text pass that only the phone app beside it names, in full and not in a test', () => {
    const texts = { ...english, push: { title: 'Notifications', on: 'They are on', off: 'Off' } };
    const where = project({
      en: texts,
      es: texts,
      source,
      files: {
        'apps/notes-mobile/package.json': json({ dependencies: { expo: '1.0.0' } }),
        'apps/notes-mobile/app/account.tsx': "export const title = 'push.title';\n",
        'apps/notes-mobile/src/push.ts':
          "export const textOf = (state: string) => 'push.' + state;\n",
        'apps/notes-mobile/src/push.test.ts': "expect(textOf('on')).toBe('push.on');\n",
        'apps/notes-api/package.json': json({ dependencies: { fastify: '1.0.0' } }),
        'apps/notes-api/src/push.ts': "export const topic = 'push.off';\n",
      },
    });

    expect(run(where).map(({ message }) => message)).toEqual([
      'no code uses the text "push.off": use it, or remove it from every language',
      'no code uses the text "push.on": use it, or remove it from every language',
    ]);
  });

  it('warns at each line that keeps inlang from telling which texts the code uses', () => {
    const texts = { notes: { ...english.notes, unused: 'Nobody reads this' } };
    const where = project({
      en: texts,
      es: texts,
      source: source.replace("t('title')", 't(name)'),
      files: {
        'app/src/lib/type.ts': [
          "import type { useTranslations } from 'next-intl';",
          '',
          "export type Translate = ReturnType<typeof useTranslations<'notes'>>;",
          '',
        ].join('\n'),
      },
    });

    expect(run(where)).toEqual([
      {
        rule: 'texts',
        path: 'app/src/lib/type.ts',
        line: 3,
        message: expect.stringMatching(
          /^inlang could not finish its unused-message check, so .+: A type depends on message keys/
        ),
        level: 'warning',
      },
      {
        rule: 'texts',
        path: 'app/src/page.tsx',
        line: 5,
        message: expect.stringMatching(/^inlang could not finish its unused-message check, so /),
        level: 'warning',
      },
    ]);
  });

  it('warns at the settings when inlang names no line, as in an app with no code', () => {
    const where = project({ en: english, es: english, source });
    rmSync(join(where.root, 'app/src'), { recursive: true });

    expect(run(where)).toEqual([
      {
        rule: 'texts',
        path: settings,
        message: expect.stringMatching(/^inlang could not finish its unused-message check, so /),
        level: 'warning',
      },
    ]);
  });

  it('says so when the project names a plugin it cannot load', () => {
    const where = project({ en: english, es: english, source, modules: ['./missing/index.js'] });

    expect(run(where)).toEqual([
      {
        rule: 'texts',
        path: settings,
        message: expect.stringMatching(/^inlang cannot read the project: PluginImportError: /),
      },
    ]);
  });

  it('asks for the command line when the folder does not have it', () => {
    const where = project({ en: english, es: english, source });

    expect(run(where, () => undefined)).toEqual([
      {
        rule: 'texts',
        path: settings,
        message:
          'the inlang command line is not installed in app: add @inlang/cli and the plugin that settings.json names to the devDependencies there',
      },
    ]);
  });

  it('says so when the command line gives no report', () => {
    const where = project({ en: english, es: english, source });
    where.write('broken-cli.js', "process.stderr.write('something broke\\n');\nprocess.exit(2);\n");

    expect(run(where, () => join(where.root, 'broken-cli.js'))).toEqual([
      { rule: 'texts', path: settings, message: 'inlang check did not answer: something broke' },
    ]);
  });

  it('reads only the settings of an inlang project', () => {
    const where = project({ en: english, es: {}, source });

    expect(textsRule().run({ root: where.root, files: ['app/messages/es.json'], env: {} })).toEqual(
      []
    );
  });
});
