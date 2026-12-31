import type { ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTokens } from '../theme.native.tsx';
import { written, writtenHeading } from '../written.native.tsx';
import { balanced, frontTitle } from '../written.ts';
import { startFrameStyles } from './style.ts';

export interface StartFrameProps {
  readonly title: ReactNode;
  readonly logo?: ReactNode;
  readonly media?: ReactNode;
  readonly description?: ReactNode;
  readonly actions?: ReactNode;
  readonly testID?: string;
}

export function StartFrame({ title, logo, media, description, actions, testID }: StartFrameProps) {
  const insets = useSafeAreaInsets();
  const styles = startFrameStyles(useTokens(), { os: Platform.OS, insets });
  return (
    <ScrollView
      style={styles.frame}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="never"
      alwaysBounceVertical={false}
      {...(testID === undefined ? {} : { testID })}
    >
      <View style={styles.panel}>
        <View style={styles.logo}>{logo}</View>
        {media}
      </View>
      <View style={styles.text}>
        <View style={styles.words}>
          {writtenHeading(title, styles.title, frontTitle)}
          {description ? written(description, styles.description, balanced) : null}
        </View>
        {actions ? <View style={styles.actions}>{actions}</View> : null}
      </View>
    </ScrollView>
  );
}
