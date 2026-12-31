import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { written, writtenHeading } from '../written.native.tsx';
import { balanced, frontTitle } from '../written.ts';
import { signInFrameStyles } from './style.ts';

export interface SignInFrameProps {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly foot?: ReactNode;
  readonly children: ReactNode;
  readonly testID?: string;
}

export function SignInFrame({ title, description, foot, children, testID }: SignInFrameProps) {
  const styles = signInFrameStyles(useTokens());
  return (
    <View style={styles.frame} {...(testID === undefined ? {} : { testID })}>
      <View style={styles.head}>
        {writtenHeading(title, styles.title, frontTitle)}
        {description ? written(description, styles.description, balanced) : null}
      </View>
      <View style={styles.body}>{written(children, styles.text)}</View>
      {foot ? written(foot, styles.foot) : null}
    </View>
  );
}
