import type { NativeTokens } from '@zigordev/tokens/native';
import type { ViewStyle } from 'react-native';
import type { SafeAreaInsets } from '../insets.ts';

export interface TopBarStyles {
  readonly bar: ViewStyle;
  readonly start: ViewStyle;
  readonly nav: ViewStyle;
  readonly end: ViewStyle;
}

export function topBarStyles(tokens: NativeTokens, insets: SafeAreaInsets): TopBarStyles {
  const side: ViewStyle = {
    flexDirection: 'row',
    flexShrink: 1,
    alignItems: 'center',
    gap: tokens['space-2'],
    minWidth: 0,
  };
  return {
    bar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens['space-3'],
      paddingTop: insets.top + tokens['space-3'],
      paddingBottom: tokens['space-3'],
      paddingLeft: insets.left + tokens['space-4'],
      paddingRight: insets.right + tokens['space-4'],
      borderBottomWidth: tokens['border-width-hairline'],
      borderBottomColor: tokens['color-border-subtle'],
      backgroundColor: tokens['color-bg-page'],
    },
    start: side,
    nav: { flexDirection: 'row', flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
    end: side,
  };
}
