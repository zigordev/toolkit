import { cloneElement, isValidElement, type ReactNode } from 'react';
import { View } from 'react-native';
import { IconColorContext } from '../icon/color.ts';
import { Icon, type IconProps } from '../icon/icon.native.tsx';
import { useTokens } from '../theme.native.tsx';
import { written, writtenTitle } from '../written.native.tsx';
import { emptyStateStyles } from './style.ts';

export interface EmptyStateProps {
  readonly title: ReactNode;
  readonly icon?: ReactNode;
  readonly description?: ReactNode;
  readonly actions?: ReactNode;
  readonly testID?: string;
}

function large(icon: ReactNode): ReactNode {
  if (isValidElement<IconProps>(icon) && icon.type === Icon && icon.props.size === undefined) {
    return cloneElement(icon, { size: 'lg' });
  }
  return icon;
}

export function EmptyState({ title, icon, description, actions, testID }: EmptyStateProps) {
  const styles = emptyStateStyles(useTokens());
  return (
    <View style={styles.box} {...(testID === undefined ? {} : { testID })}>
      {icon ? (
        <View style={styles.icon}>
          <IconColorContext value={styles.iconColor}>{large(icon)}</IconColorContext>
        </View>
      ) : null}
      {writtenTitle(title, styles.title)}
      {description ? written(description, styles.description) : null}
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}
