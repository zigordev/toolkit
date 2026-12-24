import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { buttonStyles } from '../button/style.ts';
import type { PillTone } from '../pill/style.ts';
import type { PageLink } from '../places/places.ts';
import { sheetEdge } from '../sheet/style.ts';
import { lineHeight } from '../theme.ts';

export interface SwitcherStatus {
  readonly label: string;
  readonly tone?: PillTone;
}

export interface SwitcherGroup extends PageLink {
  readonly detail?: string;
  readonly status?: SwitcherStatus;
}

export interface GroupSwitcherStyles {
  readonly holder: ViewStyle;
  readonly fit: ViewStyle;
  readonly name: TextStyle;
  readonly list: ViewStyle;
  readonly action: ViewStyle;
}

export interface GroupRowLook {
  readonly chosen: boolean;
  readonly pressed: boolean;
  readonly wide: boolean;
}

export interface GroupRowStyles {
  readonly row: ViewStyle;
  readonly tile: ViewStyle;
  readonly initials: TextStyle;
  readonly text: ViewStyle;
  readonly label: TextStyle;
  readonly detail: TextStyle;
  readonly status: ViewStyle;
  readonly checkColor: string;
}

export const switcherButton = { variant: 'outline', tone: 'neutral', size: 'md' } as const;

export function groupSwitcherStyles(tokens: NativeTokens, wide: boolean): GroupSwitcherStyles {
  const { label } = buttonStyles(tokens, {
    ...switcherButton,
    iconOnly: false,
    disabled: false,
    pressed: false,
  });
  return {
    holder: { flexDirection: 'row', flexShrink: 1, maxWidth: tokens['size-column-md'] },
    fit: { flexDirection: 'column', alignItems: 'stretch', flexShrink: 1 },
    name: { ...label, flexShrink: 1 },
    list: { marginHorizontal: -sheetEdge(tokens, wide) },
    action: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto' },
  };
}

function fillOf(tokens: NativeTokens, { chosen, pressed }: GroupRowLook): string {
  if (chosen) {
    return tokens['color-accent-soft'];
  }
  return pressed ? tokens['color-bg-hover'] : 'transparent';
}

export function groupRowStyles(tokens: NativeTokens, look: GroupRowLook): GroupRowStyles {
  const name = tokens['font-size-md'];
  const detail = tokens['font-size-sm'];
  const initials = tokens['font-size-xs'];
  return {
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens['space-3'],
      minHeight: tokens['size-control-lg'] + tokens['space-2'],
      paddingVertical: tokens['space-2'],
      paddingHorizontal: sheetEdge(tokens, look.wide),
      borderTopWidth: tokens['border-width-hairline'],
      borderTopColor: tokens['color-border-subtle'],
      backgroundColor: fillOf(tokens, look),
    },
    tile: {
      alignItems: 'center',
      justifyContent: 'center',
      width: tokens['size-control-sm'],
      height: tokens['size-control-sm'],
      borderRadius: tokens['radius-md'],
      backgroundColor: look.chosen ? tokens['color-accent-solid'] : tokens['color-accent-soft'],
    },
    initials: {
      color: look.chosen ? tokens['color-accent-on'] : tokens['color-accent-text'],
      fontSize: initials,
      fontWeight: tokens['font-weight-bold'],
      lineHeight: lineHeight(initials, tokens['font-line-height-tight']),
    },
    text: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
    label: {
      color: tokens['color-fg-default'],
      fontSize: name,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(name, tokens['font-line-height-snug']),
    },
    detail: {
      color: tokens['color-fg-muted'],
      fontSize: detail,
      lineHeight: lineHeight(detail, tokens['font-line-height-snug']),
    },
    status: { flexShrink: 0 },
    checkColor: tokens['color-accent-text'],
  };
}

export function currentName(
  groups: readonly SwitcherGroup[],
  current: string,
  title: string
): string {
  return groups.find((group) => group.href === current)?.label ?? title;
}

export function switcherLabel(label: string, name: string): string {
  return `${label}: ${name}`;
}

export function groupRowLabel(group: SwitcherGroup): string {
  return [group.label, group.detail, group.status?.label]
    .filter((part) => part !== undefined && part !== '')
    .join(', ');
}
