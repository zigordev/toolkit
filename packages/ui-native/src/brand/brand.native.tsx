import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { type BrandSize, brandStyles } from './style.ts';

export interface BrandProps {
  readonly logo: ReactNode;
  readonly name: string;
  readonly size?: BrandSize;
  readonly testID?: string;
}

export function Brand({ logo, name, size = 'md', testID }: BrandProps) {
  const styles = brandStyles(useTokens(), size);
  return (
    <View style={styles.brand} {...(testID === undefined ? {} : { testID })}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {logo}
      </View>
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
    </View>
  );
}
