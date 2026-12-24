import type { ViewProps } from 'react-native';
import { Bar } from './bar.native.tsx';
import { shareOf } from './style.ts';

export interface ProgressBarProps extends Omit<ViewProps, 'children' | 'style'> {
  readonly value: number;
  readonly max?: number;
}

export function ProgressBar({ value, max = 100, ...view }: ProgressBarProps) {
  return (
    <Bar
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: value }}
      {...view}
      share={shareOf(value, max)}
    />
  );
}
