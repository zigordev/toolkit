import type { NativeEasing, NativeTokens } from '@zigordev/tokens/native';
import type { ViewStyle } from 'react-native';

export interface ProgressStyles {
  readonly bar: ViewStyle;
  readonly track: ViewStyle;
  readonly value: ViewStyle;
  readonly target: ViewStyle;
}

export interface ProgressMotion {
  readonly duration: number;
  readonly easing: NativeEasing;
}

export interface ProgressValue {
  readonly min: number;
  readonly max: number;
  readonly now: number;
}

export function shareOf(value: number, max: number): number {
  const share = value / max;
  return share > 0 ? Math.round(Math.min(share, 1) * 10000) / 10000 : 0;
}

export function progressValue(value: number, max: number): ProgressValue {
  return { min: 0, max: 100, now: Math.round(shareOf(value, max) * 100) };
}

export function progressStyles(tokens: NativeTokens): ProgressStyles {
  const thick = tokens['border-width-thick'];
  const reach = tokens['space-1'];
  return {
    bar: { width: '100%', flexShrink: 1, minWidth: 0, height: tokens['space-2'] },
    track: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      overflow: 'hidden',
      borderRadius: tokens['radius-full'],
      backgroundColor: tokens['color-bg-sunken'],
    },
    value: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      borderRadius: tokens['radius-full'],
      backgroundColor: tokens['color-chart-highlight'],
    },
    target: {
      position: 'absolute',
      top: -reach,
      bottom: -reach,
      width: thick,
      marginLeft: -thick / 2,
      backgroundColor: tokens['color-fg-default'],
    },
  };
}

export function progressMotion(tokens: NativeTokens, reduced: boolean): ProgressMotion {
  return {
    duration: reduced ? 0 : tokens['duration-slow'],
    easing: tokens['easing-standard'],
  };
}
