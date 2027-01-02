export type PhonePlatform = 'android' | 'ios';

export type Versions = Readonly<Record<PhonePlatform, string>>;

export const oldestVersions: Versions = { android: '1.0.0', ios: '1.0.0' };

const inOrder = new Intl.Collator('en', { numeric: true });

export function isSupported(
  platform: PhonePlatform,
  version: string,
  oldest: Versions = oldestVersions
): boolean {
  return inOrder.compare(version, oldest[platform]) >= 0;
}
