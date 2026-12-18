import type { ThemeMode } from '@zigordev/ui-native';
import type { ComponentType } from 'react';

export interface Part {
  readonly name: string;
  readonly Sample: ComponentType;
}

export function partsScreenOn(
  flag: string | undefined = process.env.EXPO_PUBLIC_PARTS_SCREEN
): boolean {
  return flag === '1';
}

export function modeOf(param: string | readonly string[] | undefined): ThemeMode {
  return param === 'light' || param === 'dark' ? param : 'system';
}

function byName(one: { readonly name: string }, other: { readonly name: string }): number {
  if (one.name === other.name) {
    return 0;
  }
  return one.name < other.name ? -1 : 1;
}

export function inOrder<T extends { readonly name: string }>(parts: readonly T[]): T[] {
  return [...parts].sort(byName);
}

export function nextPart(current: number, count: number): number {
  return count > 0 ? (current + 1) % count : 0;
}
