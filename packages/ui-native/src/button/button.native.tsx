import type { ReactNode } from 'react';
import type { PressableProps } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { ButtonFrame } from './button-frame.native.tsx';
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
  return (
    <ButtonFrame
      {...pressable}
      stylesOf={(pressed) =>
        buttonStyles(tokens, { variant, tone, size, iconOnly, disabled: inactive, pressed })
      }
      inactive={inactive}
      loading={loading}
      iconOnly={iconOnly}
      startIcon={startIcon}
      endIcon={endIcon}
    >
      {children}
    </ButtonFrame>
  );
}
