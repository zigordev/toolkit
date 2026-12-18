import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export interface SegmentLook {
  readonly current: boolean;
  readonly disabled: boolean;
  readonly pressed: boolean;
}

export interface SegmentedControlStyles {
  readonly track: ViewStyle;
  readonly options: ViewStyle;
}

export interface SegmentStyles {
  readonly segment: ViewStyle;
  readonly label: TextStyle;
  readonly hitSlop: number;
}

export function segmentedControlStyles(tokens: NativeTokens): SegmentedControlStyles {
  return {
    track: {
      flexGrow: 0,
      alignSelf: 'flex-start',
      maxWidth: '100%',
      borderRadius: tokens['radius-button'],
      backgroundColor: tokens['color-bg-sunken'],
    },
    options: {
      flexDirection: 'row',
      gap: tokens['space-1'],
      padding: tokens['space-1'],
    },
  };
}

function labelColour(tokens: NativeTokens, look: SegmentLook): string {
  if (look.disabled) {
    return tokens['color-fg-disabled'];
  }
  return look.current || look.pressed ? tokens['color-fg-default'] : tokens['color-fg-muted'];
}

export function segmentStyles(tokens: NativeTokens, look: SegmentLook): SegmentStyles {
  const fontSize = tokens['font-size-sm'];
  return {
    segment: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: tokens['size-control-lg'] - 2 * tokens['space-1'],
      minWidth: tokens['size-control-lg'],
      paddingHorizontal: tokens['space-3'],
      borderWidth: tokens['border-width-hairline'],
      borderColor: look.current ? tokens['color-border-subtle'] : 'transparent',
      borderRadius: tokens['radius-button'],
      backgroundColor: look.current ? tokens['color-bg-raised'] : 'transparent',
    },
    label: {
      color: labelColour(tokens, look),
      fontSize,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(fontSize, tokens['font-line-height-tight']),
    },
    hitSlop: tokens['space-1'],
  };
}
