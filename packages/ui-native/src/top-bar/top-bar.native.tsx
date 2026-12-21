import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTokens } from '../theme.native.tsx';
import { topBarStyles } from './style.ts';

export interface TopBarProps {
  readonly start: ReactNode;
  readonly nav?: ReactNode;
  readonly end?: ReactNode;
  readonly testID?: string;
}

export function TopBar({ start, nav, end, testID }: TopBarProps) {
  const styles = topBarStyles(useTokens(), useSafeAreaInsets());
  return (
    <View
      accessibilityRole="toolbar"
      style={styles.bar}
      {...(testID === undefined ? {} : { testID })}
    >
      <View style={styles.start}>{start}</View>
      {nav ? <View style={styles.nav}>{nav}</View> : null}
      {end ? <View style={styles.end}>{end}</View> : null}
    </View>
  );
}
