import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Settings = Readonly<Record<string, unknown>>;

function read(path: string): Settings {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as Settings;
}

const preset = read('../../../renovate/default.json');
const shared = read('../shared/renovate.json');
const rules = preset.packageRules as Settings[];
const own = rules.find((rule) => rule.groupName === 'zigordev');

function names(rule: Settings): readonly string[] {
  return (rule.matchPackageNames as string[] | undefined) ?? [];
}

function ruleFor(updateType: string, packageName?: string): Settings | undefined {
  return rules.find(
    (rule) =>
      ((rule.matchUpdateTypes as string[] | undefined) ?? []).includes(updateType) &&
      (packageName === undefined ? names(rule).length === 0 : names(rule).includes(packageName))
  );
}

describe('the Renovate preset', () => {
  it('is the one preset that every repo extends', () => {
    expect(shared.extends).toEqual(['github>zigordev/toolkit//renovate/default']);
  });

  it('waits one day before it takes a new release', () => {
    expect(preset.minimumReleaseAge).toBe('1 day');
  });

  it('opens and updates its pull requests on Monday between 06:00 and 18:00, and moves nothing outside that window', () => {
    expect(preset.schedule).toEqual(['* 6-17 * * 1']);
    expect(preset.updateNotScheduled).toBe(false);
    expect(preset.timezone).toBe('Europe/Madrid');
  });

  it('merges on Monday between 08:00 and 18:00, by itself and not through GitHub', () => {
    expect(preset.automergeSchedule).toEqual(['* 8-17 * * 1']);
    expect(preset.platformAutomerge).toBe(false);
  });

  it('puts every patch and minor update of a repo in one pull request a week, as the owner chose on 2026-12-10', () => {
    const batch = rules.find((rule) => rule.groupName === 'all non-major dependencies');
    const groups = rules.filter((rule) => rule !== batch && rule !== own && 'groupName' in rule);

    expect(batch).toEqual({
      description: expect.stringContaining('0077'),
      matchUpdateTypes: ['minor', 'patch', 'pin', 'digest', 'pinDigest'],
      groupName: 'all non-major dependencies',
      groupSlug: 'all-minor-patch',
    });
    expect(groups.map((rule) => rule.groupName)).toEqual(['node', 'pnpm', 'expo']);
    for (const group of groups) {
      expect(rules.indexOf(group)).toBeLessThan(rules.indexOf(batch ?? {}));
    }
    expect(rules.indexOf(batch ?? {})).toBe(rules.length - 2);
  });

  it('opens a security fix at once, and merges it on weekdays between 08:00 and 18:00', () => {
    expect(preset.vulnerabilityAlerts).toEqual({ automergeSchedule: ['* 8-17 * * 1-5'] });
  });

  it('rebases a pull request only when it conflicts', () => {
    expect(preset.rebaseWhen).toBe('conflicted');
  });

  it('merges a patch or a minor update by itself, as a squash', () => {
    expect(ruleFor('patch')?.automerge).toBe(true);
    expect(ruleFor('minor')?.automerge).toBe(true);
    expect(preset.automergeStrategy).toBe('squash');
  });

  it('pins each image of others in a compose file by its digest, as the owner chose on 2026-11-24, and merges a new digest by itself', () => {
    const pins = rules.filter((rule) => 'pinDigests' in rule);

    expect(pins).toEqual([
      {
        description: expect.stringContaining('2026-11-24'),
        matchManagers: ['docker-compose'],
        pinDigests: true,
      },
    ]);
    expect(rules.indexOf(pins[0] ?? {})).toBeLessThan(rules.length - 1);
    expect(ruleFor('pinDigest')?.automerge).toBe(true);
    expect(ruleFor('digest')?.automerge).toBe(true);
  });

  it('holds a new major version for a month, and then for a person', () => {
    expect(ruleFor('major')).toMatchObject({ automerge: false, minimumReleaseAge: '30 days' });
  });

  it('never proposes a new major version of Node.js', () => {
    expect(ruleFor('major', 'node')?.enabled).toBe(false);
    expect(ruleFor('major', '@types/node')?.enabled).toBe(false);
  });

  it('takes our own packages and the pipeline a repo calls at once, on any day, in one pull request, and merges it on weekdays between 08:00 and 18:00', () => {
    expect(own).toMatchObject({
      matchDepNames: ['@zigordev/**', 'zigordev/toolkit'],
      groupName: 'zigordev',
      minimumReleaseAge: null,
      schedule: ['at any time'],
      automergeSchedule: ['* 8-17 * * 1-5'],
    });
  });

  it('keeps that rule last, so it lifts the weekly window and the month of a major version, and nothing else', () => {
    expect(rules.at(-1)).toBe(own);
    expect(Object.keys(own ?? {}).sort()).toEqual([
      'automergeSchedule',
      'description',
      'groupName',
      'matchDepNames',
      'minimumReleaseAge',
      'schedule',
    ]);
    expect(ruleFor('major')?.automerge).toBe(false);
  });

  it('titles a new image in the shared services as a fix, so that the bundle is released with it', () => {
    const fixes = rules.filter(
      (rule) => rule.semanticCommitType === 'fix' && rule.matchManagers !== undefined
    );

    expect(fixes).toHaveLength(1);
    expect(fixes[0]).toMatchObject({
      matchManagers: ['docker-compose'],
      matchFileNames: ['stack/**'],
    });
    expect(Object.keys(fixes[0] ?? {}).sort()).toEqual([
      'description',
      'matchFileNames',
      'matchManagers',
      'semanticCommitType',
    ]);
  });

  it('titles an update of what a published package ships as a fix, so that the package is released with it', () => {
    const shipped = rules.filter(
      (rule) => rule.semanticCommitType === 'fix' && rule.matchDepTypes !== undefined
    );

    expect(shipped).toEqual([
      {
        description: expect.stringContaining('shipped'),
        matchDepTypes: ['pnpm.catalog.shipped'],
        semanticCommitType: 'fix',
      },
    ]);
    expect(rules.indexOf(shipped[0] ?? {})).toBeLessThan(rules.length - 1);
  });

  it('keeps TypeScript below 6 in the catalog of the client generator, as record 0036 says', () => {
    const generator = rules.filter(
      (rule) =>
        Array.isArray(rule.matchDepTypes) &&
        rule.matchDepTypes.includes('pnpm.catalog.openapi-typescript')
    );

    expect(generator).toEqual([
      {
        description: expect.stringContaining('0036'),
        matchDepTypes: ['pnpm.catalog.openapi-typescript'],
        matchPackageNames: ['typescript'],
        allowedVersions: '<6',
      },
    ]);
    expect(rules.indexOf(generator[0] ?? {})).toBeLessThan(rules.length - 1);
  });

  it('moves Expo and React Native together, as one SDK', () => {
    const expo = rules.find((rule) => rule.groupName === 'expo');

    expect(expo?.matchPackageNames).toEqual([
      'expo',
      'expo-*',
      '@expo/*',
      'react-native',
      'react-native-*',
    ]);
    expect(rules.indexOf(expo ?? {})).toBeLessThan(rules.length - 1);
  });

  it('leaves React in the catalog of the mobile app where the Expo SDK puts it', () => {
    const mobile = rules.filter(
      (rule) =>
        Array.isArray(rule.matchDepTypes) && rule.matchDepTypes.includes('pnpm.catalog.mobile')
    );

    expect(mobile).toEqual([
      {
        description: expect.stringContaining('Expo'),
        matchDepTypes: ['pnpm.catalog.mobile'],
        matchPackageNames: ['react', 'react-dom'],
        enabled: false,
      },
    ]);
  });

  it('proposes the patches of React Native in the weekly batch, and leaves its new minor versions to the Expo SDK', () => {
    const native = rules.filter(
      (rule) =>
        Array.isArray(rule.matchPackageNames) &&
        rule.matchPackageNames.length === 1 &&
        rule.matchPackageNames[0] === 'react-native'
    );
    const batch = rules.find((rule) => rule.groupSlug === 'all-minor-patch');

    expect(native).toEqual([
      {
        description: expect.stringContaining('weekly batch'),
        matchPackageNames: ['react-native'],
        separateMultipleMinor: true,
      },
      {
        description: expect.stringContaining('Expo SDK'),
        matchPackageNames: ['react-native'],
        matchUpdateTypes: ['minor'],
        enabled: false,
      },
    ]);
    for (const rule of native) {
      expect(rules.indexOf(rule)).toBeLessThan(rules.indexOf(batch ?? {}));
    }
  });

  it('writes Maestro in mise.toml by the full name of its release, which mise downloads, as the owner chose on 2026-12-21', () => {
    const maestro = rules.filter(
      (rule) => Array.isArray(rule.matchDepNames) && rule.matchDepNames.includes('maestro')
    );

    expect(maestro).toEqual([
      {
        description: expect.stringContaining('2026-12-21'),
        matchManagers: ['mise'],
        matchDepNames: ['maestro'],
        extractVersion: '^(?<version>cli-\\d+\\.\\d+\\.\\d+)$',
        versioning: 'regex:^cli-(?<major>\\d+)\\.(?<minor>\\d+)\\.(?<patch>\\d+)$',
      },
    ]);

    const extract = new RegExp(String(maestro[0]?.extractVersion));
    expect(extract.exec('cli-2.14.0')?.groups?.version).toBe('cli-2.14.0');
    expect(extract.exec('2.14.0')).toBeNull();

    const versioning = new RegExp(String(maestro[0]?.versioning).replace(/^regex:/, ''));
    expect(versioning.exec('cli-2.13.0')?.groups).toEqual({ major: '2', minor: '13', patch: '0' });
    expect(versioning.exec('2.14.0')).toBeNull();
  });

  it("leaves every other title to Renovate's recommended preset, which says chore", () => {
    expect(preset.extends).toContain('config:recommended');
    expect(preset.semanticCommitType).toBeUndefined();
    expect(rules.filter((rule) => 'semanticCommitType' in rule)).toHaveLength(2);
  });

  it('pins every action to a commit, with its exact version beside it', () => {
    expect(preset.extends).toContain('helpers:pinGitHubActionDigestsToSemver');
  });

  it('writes Conventional Commits titles', () => {
    expect(preset.extends).toContain(':semanticCommits');
  });

  it('keeps release notes from elsewhere out of the pull request, and so out of the commit', () => {
    expect(preset.fetchChangeLogs).toBe('off');
    expect(preset.prBodyTemplate).toBe('{{{header}}}{{{table}}}{{{warnings}}}{{{notes}}}');
    expect(preset.prBodyColumns).toEqual(['Package', 'Type', 'Update', 'Change']);
  });

  it('switches off the badges in the repo file, where Renovate reads that for the hosted app', () => {
    expect(shared.ignorePresets).toEqual([
      'mergeConfidence:all-badges',
      'mergeConfidence:age-confidence-badges',
    ]);
    expect(preset.ignorePresets).toBeUndefined();
  });
});
