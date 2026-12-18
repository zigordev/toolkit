import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, type PressableProps, Text, View } from 'react-native';
import { BadgeAnchorContext } from '../badge/badge.native.tsx';
import { useTokens } from '../theme.native.tsx';
import { type ButtonSize, type ButtonTone, type ButtonVariant, buttonStyles } from './style.ts';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  readonly children: ReactNode;
  readonly variant?: ButtonVariant;
  readonly tone?: ButtonTone;
  readonly size?: ButtonSize;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly iconOnly?: boolean;
  readonly startIcon?: ReactNode;
  readonly endIcon?: ReactNode;
}

export function Button({
  children,
  variant = 'solid',
  tone = 'accent',
  size = 'md',
  disabled = false,
  loading = false,
  iconOnly = false,
  startIcon,
  endIcon,
  ...pressable
}: ButtonProps) {
  const tokens = useTokens();
  const inactive = disabled || loading;
  const look = (pressed: boolean) =>
    buttonStyles(tokens, { variant, tone, size, iconOnly, disabled: inactive, pressed });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      hitSlop={look(false).hitSlop}
      {...pressable}
      style={({ pressed }) => look(pressed).container}
    >
      {({ pressed }) => {
        const { label, icon } = look(pressed);
        const spinner = <ActivityIndicator color={label.color} size="small" />;
        const content =
          typeof children === 'string' ? <Text style={label}>{children}</Text> : children;
        if (iconOnly) {
          return loading ? (
            spinner
          ) : (
            <BadgeAnchorContext value="button">
              <View style={icon}>{content}</View>
            </BadgeAnchorContext>
          );
        }
        return (
          <>
            {loading ? spinner : startIcon}
            {content}
            {endIcon}
          </>
        );
      }}
    </Pressable>
  );
}
