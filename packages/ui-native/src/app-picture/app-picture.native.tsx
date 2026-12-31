import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { written } from '../written.native.tsx';
import { appPictureStyles } from './style.ts';

export interface AppPictureProps {
  readonly label: string;
  readonly start: ReactNode;
  readonly end?: ReactNode;
  readonly title?: ReactNode;
  readonly children?: ReactNode;
  readonly testID?: string;
}

export function AppPicture({ label, start, end, title, children, testID }: AppPictureProps) {
  const styles = appPictureStyles(useTokens());
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      pointerEvents="none"
      style={styles.window}
      {...(testID === undefined ? {} : { testID })}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.screen}
      >
        <View style={styles.bar}>
          <View style={styles.start}>{written(start, styles.name)}</View>
          {end}
        </View>
        <View style={styles.page}>
          {title ? written(title, styles.title) : null}
          {children}
        </View>
      </View>
    </View>
  );
}
