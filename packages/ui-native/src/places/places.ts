import type { PlatformOSType } from 'react-native';
import { showsBadge } from '../badge/style.ts';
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

export function tabListRole(os: PlatformOSType): 'tablist' | 'tabbar' {
  return os === 'ios' ? 'tabbar' : 'tablist';
}

export function shownBadge({ badge }: Place): PlaceBadge | undefined {
  return badge && showsBadge(badge.count) ? badge : undefined;
}

export function placeLabel(place: Place): string {
  const badge = shownBadge(place);
  return badge ? `${place.label}, ${badge.label}` : place.label;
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
