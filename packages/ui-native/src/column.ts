import type { ViewStyle } from 'react-native';

export type ColumnWidths = Readonly<Record<string, number>>;

export const measuredStyle: ViewStyle = { alignSelf: 'flex-start' };

export function widestOf(widths: ColumnWidths): number {
  return Object.values(widths).reduce((widest, width) => Math.max(widest, width), 0);
}

export function withWidth(
  widths: ColumnWidths,
  key: string,
  width: number | undefined
): ColumnWidths {
  if (width === undefined) {
    return key in widths
      ? Object.fromEntries(Object.entries(widths).filter(([name]) => name !== key))
      : widths;
  }
  return widths[key] === width ? widths : { ...widths, [key]: width };
}
