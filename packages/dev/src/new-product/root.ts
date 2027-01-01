export interface Manifest {
  readonly name?: string;
  readonly private?: boolean;
  readonly engines?: Readonly<Record<string, string>>;
  readonly packageManager?: string;
  readonly scripts?: Readonly<Record<string, string>>;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
}

export interface Pin {
  readonly release: string;
  readonly commit: string;
}

const ours = '@zigordev/';
const catalogRef = /^catalog:(.*)$/;
const pin = /(?<=zigordev\/toolkit\/[\w./-]+@)[0-9a-f]{40} # v\S+/g;

export function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function once(text: string, part: string, to: string, path?: string): string {
  const pieces = text.split(part);
  if (pieces.length !== 2) {
    const where = path === undefined ? '' : ` in ${path}`;
    throw new Error(
      `"${part.trim()}" stands ${pieces.length - 1} times${where} where it should stand once`
    );
  }
  return pieces.join(to);
}

function sorted(entries: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(entries).sort(([left], [right]) => (left < right ? -1 : 1))
  );
}

function fromNpm(needs: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(needs).map(([name, version]) => [
      name,
      name.startsWith(ours) && version === 'workspace:*' ? 'catalog:' : version,
    ])
  );
}

export function appManifest(text: string): string {
  const manifest = JSON.parse(text) as Manifest;
  return json({
    ...manifest,
    ...(manifest.dependencies === undefined
      ? {}
      : { dependencies: fromNpm(manifest.dependencies) }),
    ...(manifest.devDependencies === undefined
      ? {}
      : { devDependencies: fromNpm(manifest.devDependencies) }),
  });
}

export function rootManifest(
  toolkit: Manifest,
  template: Manifest,
  product: { readonly name: string; readonly description: string }
): string {
  const { typecheck: _, ...scripts } = template.scripts ?? {};
  const { 'semantic-release': __, ...tools } = toolkit.devDependencies ?? {};
  return json({
    name: product.name,
    version: '0.0.0',
    private: true,
    description: product.description,
    license: 'UNLICENSED',
    type: 'module',
    packageManager: toolkit.packageManager,
    engines: toolkit.engines,
    scripts: {
      ...toolkit.scripts,
      lint: once(toolkit.scripts?.lint ?? '', ' . template ', ' . '),
      ...scripts,
    },
    devDependencies: sorted(fromNpm({ ...tools, ...template.devDependencies })),
  });
}

function blockOf(yaml: string, key: string): string {
  const block = new RegExp(`^${key}:\\n(?: .*\\n)+`, 'm').exec(yaml)?.[0];
  if (block === undefined) {
    throw new Error(`toolkit's pnpm-workspace.yaml holds no ${key}`);
  }
  return block;
}

function versionsIn(block: string, indent: number): Map<string, string> {
  const entry = new RegExp(`^ {${indent}}"?([^\\s":]+)"?: (\\S+)$`, 'gm');
  return new Map([...block.matchAll(entry)].map(([, name = '', version = '']) => [name, version]));
}

function entry(name: string, version: string): string {
  return `${name.startsWith('@') ? `"${name}"` : name}: ${version}\n`;
}

export function workspaceFile(
  yaml: string,
  manifests: readonly Manifest[],
  release: string,
  onNpm: (name: string) => boolean
): string {
  const taken = new Map<string, Set<string>>();
  for (const manifest of manifests) {
    for (const [name, version] of Object.entries({
      ...manifest.dependencies,
      ...manifest.devDependencies,
    })) {
      const catalog = catalogRef.exec(version)?.[1];
      if (catalog !== undefined) {
        taken.set(catalog, (taken.get(catalog) ?? new Set()).add(name));
      }
    }
  }
  const named = blockOf(yaml, 'catalogs');
  const versionsOf = (catalog: string): Map<string, string> =>
    catalog === ''
      ? versionsIn(blockOf(yaml, 'catalog'), 2)
      : versionsIn(new RegExp(`^ {2}${catalog}:\\n(?: {4}.*\\n)+`, 'm').exec(named)?.[0] ?? '', 4);
  const entries = (catalog: string, indent: string): string => {
    const versions = versionsOf(catalog);
    return [...(taken.get(catalog) ?? [])]
      .sort((left, right) => (left < right ? -1 : 1))
      .map((name) => {
        const version = versions.get(name) ?? (name.startsWith(ours) ? release : undefined);
        if (version === undefined) {
          throw new Error(`toolkit's catalog holds no ${name}`);
        }
        if (!versions.has(name) && !onNpm(name)) {
          throw new Error(
            `npm does not hold ${name} yet: toolkit still marks it private, so its first publish comes first`
          );
        }
        return `${indent}${entry(name, version)}`;
      })
      .join('');
  };
  const others = [...taken.keys()]
    .filter((catalog) => catalog !== '')
    .sort()
    .map((catalog) => `  ${catalog}:\n${entries(catalog, '    ')}`)
    .join('');
  return [
    ['packages', 'packages:\n  - apps/*\n  - packages/*\n'],
    ['catalog', `catalog:\n${entries('', '  ')}`],
    ['catalogs', others === '' ? '' : `catalogs:\n${others}`],
    ['peerDependencyRules', ''],
  ]
    .reduce(
      (changed, [key = '', block = '']) => changed.replace(blockOf(changed, key), () => block),
      yaml
    )
    .replace(/\n{3,}/g, '\n\n');
}

export function pipeline(yaml: string, { release, commit }: Pin, phoneApp?: string): string {
  const [checked, deploy] = yaml.split('\n  deploy:\n');
  if (checked === undefined || deploy === undefined) {
    throw new Error("the template's ci.yml holds no Deploy job at its end");
  }
  const pinned = `${checked.trimEnd()}\n`.replace(pin, `${commit} # v${release}`);
  return phoneApp === undefined
    ? pinned
    : once(
        pinned,
        '      journeys: true\n',
        `      journeys: true\n      mobile-app: ${phoneApp}\n`
      );
}

export function testConfig(name: string, phone: boolean): string {
  const left = [
    '**/*.test.{js,ts,tsx}',
    '**/*.client.{ts,tsx}',
    ...(phone ? ['**/*.native.{ts,tsx}'] : []),
    '**/*.d.ts',
    '**/src/generated/**',
  ];
  return `import { defineConfig } from 'vitest/config';

const floor = 90;

export default defineConfig({
  test: {
    projects: [
      'apps/*/vitest.config.ts',
      'apps/*/vitest.db.config.ts',
      'packages/*/vitest.config.ts',
      'packages/*/vitest.db.config.ts',
      { test: { name: '${name}', include: ['*.test.ts'] } },
    ],
    coverage: {
      provider: 'v8',
      include: ['apps/*/src/**/*.{ts,tsx}', 'packages/*/src/**/*.{ts,tsx}'],
      exclude: [
${left.map((pattern) => `        '${pattern}',\n`).join('')}      ],
      reporter: ['text'],
      thresholds: { lines: floor, functions: floor, branches: floor, statements: floor },
    },
  },
});
`;
}
