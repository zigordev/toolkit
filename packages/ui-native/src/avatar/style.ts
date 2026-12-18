import type { NativeTokens } from '@zigordev/tokens/native';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export type AvatarSize = 'sm' | 'md' | 'lg';

export type AvatarShape = 'round' | 'square';

export type AvatarGroupSurface = 'raised' | 'page';

export interface AvatarInGroup {
  readonly surface: AvatarGroupSurface;
  readonly first: boolean;
}

export interface AvatarLook {
  readonly size: AvatarSize;
  readonly shape: AvatarShape;
  readonly group?: AvatarInGroup | undefined;
}

export interface AvatarStyles {
  readonly avatar: ViewStyle;
  readonly initials: TextStyle;
  readonly photo: ImageStyle;
}

export interface AvatarGroupStyles {
  readonly holder: ViewStyle;
  readonly group: ViewStyle;
}

const sides = { sm: 'size-icon-lg', md: 'size-control-sm', lg: 'size-control-lg' } as const;

const overlaps = { sm: 'space-1', md: 'space-2', lg: 'space-3' } as const;

function ringOf(tokens: NativeTokens, look: AvatarLook, radius: number): ViewStyle {
  if (look.group === undefined) {
    return { borderRadius: radius };
  }
  const ring = tokens['border-width-thick'];
  return {
    borderRadius: radius + ring,
    borderWidth: ring,
    borderColor:
      look.group.surface === 'page' ? tokens['color-bg-page'] : tokens['color-bg-raised'],
    ...(look.group.first ? {} : { marginInlineStart: -(tokens[overlaps[look.size]] + 2 * ring) }),
  };
}

export function avatarStyles(tokens: NativeTokens, look: AvatarLook): AvatarStyles {
  const ring = look.group === undefined ? 0 : tokens['border-width-thick'];
  const side = tokens[sides[look.size]] + 2 * ring;
  const text = look.size === 'lg' ? tokens['font-size-lg'] : tokens['font-size-xs'];
  const radius = look.shape === 'square' ? tokens['radius-md'] : tokens['radius-full'];
  return {
    avatar: {
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      width: side,
      height: side,
      backgroundColor: tokens['color-accent-soft'],
      ...ringOf(tokens, look, radius),
    },
    initials: {
      color: tokens['color-accent-text'],
      fontSize: text,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(text, tokens['font-line-height-tight']),
      includeFontPadding: false,
    },
    photo: { position: 'absolute', inset: 0 },
  };
}

export function avatarGroupStyles(): AvatarGroupStyles {
  return {
    holder: { flexDirection: 'row', alignItems: 'center' },
    group: { flexDirection: 'row', alignItems: 'center' },
  };
}
