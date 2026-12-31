import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { written } from '../written.native.tsx';
import { dividerStyles } from './style.ts';

export interface DividerProps {
  readonly children: ReactNode;
  readonly testID?: string;
}

export function Divider({ children, testID }: DividerProps) {
  const styles = dividerStyles(useTokens());
  return (
    <View style={styles.divider} {...(testID === undefined ? {} : { testID })}>
      <View style={styles.line} />
      {written(children, styles.word)}
      <View style={styles.line} />
    </View>
  );
}
