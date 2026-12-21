import { createContext, useContext } from 'react';
import { Text, View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { type BadgeAnchor, badgeStyles, badgeText, showsBadge } from './style.ts';

export const BadgeAnchorContext = createContext<BadgeAnchor | undefined>(undefined);

export interface BadgeProps {
  readonly count?: number | undefined;
  readonly max?: number;
  readonly testID?: string;
}

export function Badge({ count, max = 99, testID }: BadgeProps) {
  const anchor = useContext(BadgeAnchorContext);
  const styles = badgeStyles(useTokens(), {
    kind: count === undefined ? 'dot' : 'count',
    anchor,
  });
  if (!showsBadge(count)) {
    return null;
  }
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={styles.holder}
    >
      <View style={styles.badge} {...(testID === undefined ? {} : { testID })}>
        {count === undefined ? null : <Text style={styles.label}>{badgeText(count, max)}</Text>}
      </View>
    </View>
  );
}
