import type { NativeTokens } from '@zigordev/tokens/native';
import { type ButtonSize, type ButtonStyles, buttonStyles } from '../button/style.ts';

export interface GoogleButtonLook {
  readonly size: ButtonSize;
  readonly disabled: boolean;
  readonly pressed: boolean;
}

export interface GoogleButtonStyles extends ButtonStyles {
  readonly mark: number;
}

export function googleButtonStyles(
  tokens: NativeTokens,
  look: GoogleButtonLook
): GoogleButtonStyles {
  const { container, label, ...rest } = buttonStyles(tokens, {
    ...look,
    variant: 'outline',
    tone: 'neutral',
    iconOnly: false,
  });
  const height = tokens[`size-control-${look.size}`];
  const background = look.pressed ? 'color-google-bg-hover' : 'color-google-bg';
  return {
    ...rest,
    container: {
      ...container,
      gap: height / 4,
      ...(look.disabled
        ? {}
        : { backgroundColor: tokens[background], borderColor: tokens['color-google-border'] }),
    },
    label: look.disabled ? label : { ...label, color: tokens['color-google-fg'] },
    mark: height / 2,
  };
}
