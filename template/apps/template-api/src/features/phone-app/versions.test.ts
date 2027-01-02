import { describe, expect, it } from 'vitest';
import { isSupported, oldestVersions } from './versions.ts';

const oldest = { android: '1.9.0', ios: '2.0.10' };

describe('isSupported', () => {
  it.each([
    ['android', '1.9.0'],
    ['android', '1.9.1'],
    ['android', '1.10.0'],
    ['android', '2.0.0'],
    ['ios', '2.0.10'],
    ['ios', '2.0.11'],
    ['ios', '10.0.0'],
  ] as const)(
    'takes %s %s, which is the oldest version that works or a newer one',
    (platform, version) => {
      expect(isSupported(platform, version, oldest)).toBe(true);
    }
  );

  it.each([
    ['android', '1.8.99'],
    ['android', '0.10.0'],
    ['ios', '2.0.9'],
    ['ios', '1.10.0'],
  ] as const)('refuses %s %s, which is older', (platform, version) => {
    expect(isSupported(platform, version, oldest)).toBe(false);
  });

  it('asks the versions in this file when it is given no others', () => {
    expect(isSupported('ios', oldestVersions.ios)).toBe(true);
    expect(isSupported('android', oldestVersions.android)).toBe(true);
    expect(isSupported('android', '0.0.1')).toBe(false);
  });
});
