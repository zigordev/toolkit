import type { NativeTokens } from '@zigordev/tokens/native';
import type { PlatformOSType, TextStyle, ViewStyle } from 'react-native';
import type { SafeAreaInsets } from '../insets.ts';
import { pageHeaderStyles } from '../page/style.ts';

export interface StartFrameLook {
  readonly os: PlatformOSType;
  readonly insets: SafeAreaInsets;
}

export interface StartFrameStyles {
  readonly frame: ViewStyle;
  readonly content: ViewStyle;
  readonly panel: ViewStyle;
  readonly logo: ViewStyle;
  readonly text: ViewStyle;
  readonly words: ViewStyle;
  readonly title: TextStyle;
  readonly description: TextStyle;
  readonly actions: ViewStyle;
}

export function headerHeight(os: PlatformOSType): number {
  return os === 'android' ? 56 : 44;
}

export function startFrameStyles(tokens: NativeTokens, look: StartFrameLook): StartFrameStyles {
  const { insets } = look;
  const side = tokens['space-6'];
  const { title, description } = pageHeaderStyles(tokens, { size: 'lg', wide: false });
  return {
    frame: { flex: 1, backgroundColor: tokens['color-bg-page'] },
    content: { flexGrow: 1 },
    panel: {
      flexGrow: 1,
      alignItems: 'center',
      gap: tokens['space-2'],
      minHeight: insets.top + tokens['size-column-md'],
      paddingTop: insets.top,
      overflow: 'hidden',
      borderBottomWidth: tokens['border-width-hairline'],
      borderBottomColor: tokens['color-border-subtle'],
      backgroundColor: tokens['color-accent-soft'],
    },
    logo: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      maxWidth: '100%',
      minHeight: headerHeight(look.os),
      marginBottom: 'auto',
      paddingHorizontal: side,
    },
    text: {
      alignSelf: 'center',
      gap: tokens['space-6'],
      width: '100%',
      maxWidth: tokens['size-container-xs'] + 2 * side,
      paddingTop: tokens['space-6'],
      paddingBottom: Math.max(insets.bottom, tokens['space-3']) + tokens['space-2'],
      paddingHorizontal: side,
    },
    words: { gap: tokens['space-3'] },
    title: { ...title, textAlign: 'center' },
    description: { ...description, marginTop: 0, textAlign: 'center' },
    actions: { gap: tokens['space-3'] },
  };
}
