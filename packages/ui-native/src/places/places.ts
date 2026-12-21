import type { PlatformOSType } from 'react-native';
import type { IconName } from '../icon/names.ts';

export interface PageLink {
  readonly href: string;
  readonly label: string;
}

export interface PlaceBadge {
  readonly count?: number | undefined;
  readonly label: string;
}

export interface Place extends PageLink {
  readonly icon: IconName;
  readonly badge?: PlaceBadge | undefined;
}

export function tabRole(os: PlatformOSType): 'tab' | 'button' {
  return os === 'ios' ? 'button' : 'tab';
}

export function isCurrentPlace(href: string, pathname: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function currentHref(hrefs: readonly string[], pathname: string): string | undefined {
  let current: string | undefined;
  for (const href of hrefs) {
    if (isCurrentPlace(href, pathname) && href.length > (current?.length ?? -1)) {
      current = href;
    }
  }
  return current;
}
