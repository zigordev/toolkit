import type { NativeTokens } from '@zigordev/tokens/native';
import type { ViewStyle } from 'react-native';

export type SwitchPlatform = 'ios' | 'android';

export interface SwitchLook {
  readonly checked: boolean;
  readonly disabled: boolean;
}

export interface SwitchStyles {
  readonly box: ViewStyle;
  readonly trackColor: { readonly false: string; readonly true: string };
  readonly backgroundColor: string;
  readonly thumbColor: string;
}

function thumbFill(tokens: NativeTokens, look: SwitchLook, platform: SwitchPlatform): string {
  if (look.disabled) {
    return tokens['color-fg-disabled'];
  }
  if (!look.checked) {
    return tokens['color-fg-muted'];
  }
  return platform === 'android' ? tokens['color-accent-text'] : tokens['color-accent-on'];
}

export function switchStyles(
  tokens: NativeTokens,
  look: SwitchLook,
  platform: SwitchPlatform
): SwitchStyles {
  const target = tokens['size-control-lg'];
  return {
    box: { minWidth: target, minHeight: target, alignItems: 'center', justifyContent: 'center' },
    trackColor: {
      false: look.disabled ? tokens['color-border-subtle'] : tokens['color-border-field'],
      true: look.disabled ? tokens['color-bg-disabled'] : tokens['color-accent-border-strong'],
    },
    backgroundColor: look.disabled ? tokens['color-bg-disabled'] : tokens['color-bg-sunken'],
    thumbColor: thumbFill(tokens, look, platform),
  };
}
