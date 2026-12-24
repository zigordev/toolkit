import type { ViewProps } from 'react-native';
import { Bar } from './bar.native.tsx';
import { shareOf } from './style.ts';

export interface MeterProps extends Omit<ViewProps, 'children' | 'style'> {
  readonly value: number;
  readonly max?: number;
  readonly target?: number;
}

export function Meter({ value, max = 100, target, ...view }: MeterProps) {
  return (
    <Bar
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: value }}
      {...view}
      share={shareOf(value, max)}
      {...(target === undefined ? {} : { target: shareOf(target, max) })}
    />
  );
}
