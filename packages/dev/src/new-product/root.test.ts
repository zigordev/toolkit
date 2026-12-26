import { describe, expect, it } from 'vitest';
import { appManifest, once, pipeline, rootManifest, testConfig, workspaceFile } from './root.ts';

const workspace = `packages:
  - packages/*
  - template

catalog:
  "@types/node": 26.6.12
  "@zigordev/stack": 1.19.1
  expo: 58.1.4
  zod: 4.6.7

catalogs:
  mobile:
    react: 19.3.0
  shipped:
    "@base-ui/react": 1.10.0
    pg: 8.23.1

catalogMode: strict

peerDependencyRules:
  allowedVersions:
    "@zigordev/notifications-events>@zigordev/events": 0.0.0

minimumReleaseAge: 1440
trustPolicy: no-downgrade
`;
const onNpm = (name: string): boolean => name !== '@zigordev/new';
const pin = { release: '1.114.0', commit: 'a'.repeat(40) };

describe('the workspace file of a product', () => {
  it('takes exactly the versions its packages use, and our own at the release', () => {
    const file = workspaceFile(
      workspace,
      [
        {
          dependencies: {
            '@zigordev/api': 'catalog:',
            zod: 'catalog:',
            'my-shop-api': 'workspace:*',
          },
        },
        { devDependencies: { '@zigordev/stack': 'catalog:', pg: 'catalog:shipped' } },
      ],
      '1.114.0',
      onNpm
    );

    expect(file).toBe(`packages:
  - apps/*
  - packages/*

catalog:
  "@zigordev/api": 1.114.0
  "@zigordev/stack": 1.19.1
  zod: 4.6.7

catalogs:
  shipped:
    pg: 8.23.1

catalogMode: strict

minimumReleaseAge: 1440
trustPolicy: no-downgrade
`);
  });

  it('has no named catalogs when no package uses one', () => {
    const file = workspaceFile(workspace, [{ dependencies: { zod: 'catalog:' } }], '1.0.0', onNpm);

    expect(file).not.toContain('catalogs:');
    expect(file).not.toContain('\n\n\n');
  });

  it('refuses a dependency that the catalog lacks', () => {
    expect(() =>
      workspaceFile(workspace, [{ dependencies: { left: 'catalog:' } }], '1.0.0', onNpm)
    ).toThrow("toolkit's catalog holds no left");
  });

  it('refuses a package of ours that npm does not hold yet', () => {
    expect(() =>
      workspaceFile(workspace, [{ dependencies: { '@zigordev/new': 'catalog:' } }], '1.0.0', onNpm)
    ).toThrow('npm does not hold @zigordev/new yet');
  });

  it('refuses a workspace file of another shape', () => {
    expect(() => workspaceFile('packages: []\n', [], '1.0.0', onNpm)).toThrow(
      "toolkit's pnpm-workspace.yaml holds no catalogs"
    );
  });
});

describe('the packages of a product', () => {
  it('take ours from npm, and each other from the workspace', () => {
    const manifest = appManifest(
      JSON.stringify({
        name: 'my-shop-web',
        dependencies: { '@zigordev/ui': 'workspace:*', 'my-shop-api-client': 'workspace:*' },
      })
    );

    expect(JSON.parse(manifest)).toEqual({
      name: 'my-shop-web',
      dependencies: { '@zigordev/ui': 'catalog:', 'my-shop-api-client': 'workspace:*' },
    });
  });

  it('have a root with the scripts of toolkit and of the template, in one repo of its own', () => {
    const root = JSON.parse(
      rootManifest(
        {
          packageManager: 'pnpm@12.30.1',
          engines: { node: '>=26 <27' },
          scripts: {
            lint: 'biome ci . && zizmor --offline . template && zigordev check',
            test: 'a',
          },
          devDependencies: {
            vitest: 'catalog:',
            'semantic-release': 'catalog:',
            '@zigordev/dev': 'workspace:*',
          },
        },
        {
          scripts: { typecheck: 'tsc', dev: 'b' },
          devDependencies: { sharp: 'catalog:', '@zigordev/dev': 'workspace:*' },
        },
        { name: 'my-shop', description: 'A shop' }
      )
    );

    expect(root.name).toBe('my-shop');
    expect(root.scripts).toEqual({
      lint: 'biome ci . && zizmor --offline . && zigordev check',
      test: 'a',
      dev: 'b',
    });
    expect(Object.keys(root.devDependencies)).toEqual(['@zigordev/dev', 'sharp', 'vitest']);
    expect(root.devDependencies['@zigordev/dev']).toBe('catalog:');
  });
});

describe('the pipeline of a product', () => {
  const yaml = [
    'jobs:',
    '  pipeline:',
    `    uses: zigordev/toolkit/.github/workflows/check.yml@${'b'.repeat(40)} # v1.113.0`,
    '    with:',
    '      journeys: true',
    '',
    '  deploy:',
    '    name: Deploy',
    '',
  ].join('\n');

  it('is pinned to the release, and has no Deploy job yet', () => {
    expect(pipeline(yaml, pin)).toBe(
      [
        'jobs:',
        '  pipeline:',
        `    uses: zigordev/toolkit/.github/workflows/check.yml@${'a'.repeat(40)} # v1.114.0`,
        '    with:',
        '      journeys: true',
        '',
      ].join('\n')
    );
  });

  it('names the phone app, so that its screen tests run', () => {
    expect(pipeline(yaml, pin, 'apps/my-shop-mobile')).toContain(
      '      journeys: true\n      mobile-app: apps/my-shop-mobile\n'
    );
  });

  it('refuses a workflow without the job it takes out', () => {
    expect(() => pipeline('jobs:\n', pin)).toThrow('holds no Deploy job at its end');
  });
});

describe('the tests of a product', () => {
  it('run under its name, and leave out the native modules only with a phone app', () => {
    expect(testConfig('my-shop', false)).toContain("name: 'my-shop'");
    expect(testConfig('my-shop', false)).not.toContain('.native.');
    expect(testConfig('my-shop', true)).toContain("'**/*.native.{ts,tsx}',");
  });
});

describe('a change that has to happen once', () => {
  it('refuses a text that holds the part twice or never', () => {
    expect(once('a b', 'b', 'c')).toBe('a c');
    expect(() => once('b b', 'b', 'c')).toThrow('"b" stands 2 times where it should stand once');
    expect(() => once('a', 'b', 'c')).toThrow('"b" stands 0 times where it should stand once');
  });
});
