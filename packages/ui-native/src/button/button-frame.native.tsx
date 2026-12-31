import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, type PressableProps, View } from 'react-native';
import { BadgeAnchorContext } from '../badge/badge.native.tsx';
import { IconColorContext } from '../icon/color.ts';
import { written } from '../written.native.tsx';
import type { ButtonStyles } from './style.ts';

export interface ButtonFrameProps extends Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  readonly children: ReactNode;
  readonly stylesOf: (pressed: boolean) => ButtonStyles;
  readonly inactive: boolean;
  readonly loading: boolean;
  readonly iconOnly?: boolean;
  readonly startIcon?: ReactNode;
  readonly endIcon?: ReactNode;
}

export function ButtonFrame({
  children,
  stylesOf,
  inactive,
  loading,
  iconOnly = false,
  startIcon,
  endIcon,
  ...pressable
}: ButtonFrameProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      hitSlop={stylesOf(false).hitSlop}
      {...pressable}
      style={({ pressed }) => stylesOf(pressed).container}
    >
      {({ pressed }) => {
        const { label, icon } = stylesOf(pressed);
        const spinner = <ActivityIndicator color={label.color} size="small" />;
        const content = written(children, label);
        if (iconOnly) {
          return loading ? (
            spinner
          ) : (
            <IconColorContext value={label.color}>
              <BadgeAnchorContext value="button">
                <View style={icon}>{content}</View>
              </BadgeAnchorContext>
            </IconColorContext>
          );
        }
        return (
          <IconColorContext value={label.color}>
            {loading ? spinner : startIcon}
            {content}
            {endIcon}
          </IconColorContext>
        );
      }}
    </Pressable>
  );
}
