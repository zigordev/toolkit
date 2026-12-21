import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { type PillTone, pillStyles } from './style.ts';

export interface PillProps {
  readonly children: ReactNode;
  readonly tone?: PillTone;
  readonly testID?: string;
}

export function Pill({ children, tone = 'accent', testID }: PillProps) {
  const styles = pillStyles(useTokens(), tone);
  return (
    <View style={styles.holder}>
      <View style={styles.pill} {...(testID === undefined ? {} : { testID })}>
        {typeof children === 'string' || typeof children === 'number' ? (
          <Text numberOfLines={1} style={styles.label}>
            {children}
          </Text>
        ) : (
          children
        )}
      </View>
    </View>
  );
}
