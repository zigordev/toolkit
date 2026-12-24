import type { ReactNode } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { isWide } from '../sheet/style.ts';
import { useTokens } from '../theme.native.tsx';
import { written } from '../written.native.tsx';
import {
  type PageHeaderSize,
  type PageSectionVariant,
  pageHeaderStyles,
  pageSectionStyles,
} from './style.ts';

export interface PageHeaderProps {
  readonly title: ReactNode;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly status?: ReactNode;
  readonly end?: ReactNode;
  readonly size?: PageHeaderSize;
  readonly testID?: string;
}

export interface PageSectionProps {
  readonly title: ReactNode;
  readonly variant?: PageSectionVariant;
  readonly end?: ReactNode;
  readonly children?: ReactNode;
  readonly testID?: string;
}

export function PageHeader({
  title,
  label,
  description,
  status,
  end,
  size = 'md',
  testID,
}: PageHeaderProps) {
  const wide = isWide(useWindowDimensions().width);
  const styles = pageHeaderStyles(useTokens(), { size, wide });
  const heading = (
    <Text accessibilityRole="header" style={styles.title}>
      {title}
    </Text>
  );
  return (
    <View style={styles.header} {...(testID === undefined ? {} : { testID })}>
      <View style={styles.heading}>
        {label ? written(label, styles.label) : null}
        {status ? (
          <View style={styles.titleRow}>
            {heading}
            <View style={styles.status}>{written(status, styles.text)}</View>
          </View>
        ) : (
          heading
        )}
        {description ? written(description, styles.description) : null}
      </View>
      {end ? <View style={styles.end}>{written(end, styles.text)}</View> : null}
    </View>
  );
}

export function PageSection({ title, variant = 'title', end, children, testID }: PageSectionProps) {
  const styles = pageSectionStyles(useTokens(), variant);
  return (
    <View style={styles.section} {...(testID === undefined ? {} : { testID })}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {end ? <View style={styles.end}>{written(end, styles.endText)}</View> : null}
      </View>
      {written(children, styles.text)}
    </View>
  );
}
