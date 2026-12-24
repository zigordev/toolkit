import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { buttonStyles } from '../button/style.ts';
import {
  currentName,
  groupRowLabel,
  groupRowStyles,
  groupSwitcherStyles,
  switcherButton,
  switcherLabel,
} from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const plain = { chosen: false, pressed: false, wide: false };

describe('groupSwitcherStyles', () => {
  it('fits the button to a short name, in a row of 256 points at most, as on the web', () => {
    expect(groupSwitcherStyles(light, false).holder).toEqual({
      flexDirection: 'row',
      flexShrink: 1,
      maxWidth: light['size-column-md'],
    });
  });

  it('shrinks the button and a long name with the room that is left', () => {
    const { fit, name } = groupSwitcherStyles(light, false);

    expect(fit).toEqual({ flexDirection: 'column', alignItems: 'stretch', flexShrink: 1 });
    expect(name.flexShrink).toBe(1);
  });

  it('writes the name as any button of its look writes its words', () => {
    const look = { ...switcherButton, iconOnly: false, disabled: false, pressed: false };

    expect(groupSwitcherStyles(dark, false).name).toMatchObject(buttonStyles(dark, look).label);
  });

  it('runs the rows from one side of the sheet to the other, past its padding, as on the web', () => {
    expect(groupSwitcherStyles(light, false).list.marginHorizontal).toBe(-light['space-4']);
    expect(groupSwitcherStyles(light, true).list.marginHorizontal).toBe(-light['space-5']);
  });

  it('shares the foot of the sheet between the actions', () => {
    expect(groupSwitcherStyles(light, false).action).toEqual({
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 'auto',
    });
  });
});

describe('groupRowStyles', () => {
  it('gives each row 56 points of height, a hairline above it and the padding of the sheet', () => {
    const { row } = groupRowStyles(light, plain);

    expect(row.minHeight).toBe(light['size-control-lg'] + light['space-2']);
    expect(row.gap).toBe(light['space-3']);
    expect(row.borderTopWidth).toBe(light['border-width-hairline']);
    expect(row.borderTopColor).toBe(light['color-border-subtle']);
    expect(row.paddingHorizontal).toBe(light['space-4']);
    expect(groupRowStyles(light, { ...plain, wide: true }).row.paddingHorizontal).toBe(
      light['space-5']
    );
  });

  it('fills the current group with the soft accent, and a pressed one with the colour of a hover', () => {
    expect(groupRowStyles(light, plain).row.backgroundColor).toBe('transparent');
    expect(groupRowStyles(light, { ...plain, pressed: true }).row.backgroundColor).toBe(
      light['color-bg-hover']
    );
    expect(groupRowStyles(light, { ...plain, chosen: true }).row.backgroundColor).toBe(
      light['color-accent-soft']
    );
  });

  it('draws the initials in a 32-point tile in the soft accent, and in the solid accent for the current group', () => {
    const quiet = groupRowStyles(light, plain);
    const chosen = groupRowStyles(light, { ...plain, chosen: true });

    expect(quiet.tile).toMatchObject({
      width: light['size-control-sm'],
      height: light['size-control-sm'],
      borderRadius: light['radius-md'],
      backgroundColor: light['color-accent-soft'],
    });
    expect(quiet.initials.color).toBe(light['color-accent-text']);
    expect(quiet.initials.fontWeight).toBe(light['font-weight-bold']);
    expect(chosen.tile.backgroundColor).toBe(light['color-accent-solid']);
    expect(chosen.initials.color).toBe(light['color-accent-on']);
  });

  it('writes the name in semibold over the detail in the muted colour, and checks the current group in the accent', () => {
    const { label, detail, checkColor } = groupRowStyles(light, plain);

    expect(label.fontWeight).toBe(light['font-weight-semibold']);
    expect(label.fontSize).toBe(light['font-size-md']);
    expect(detail.color).toBe(light['color-fg-muted']);
    expect(detail.fontSize).toBe(light['font-size-sm']);
    expect(checkColor).toBe(light['color-accent-text']);
  });

  it('never shrinks the status, so a long name gives way to it, as on the web', () => {
    const { text, status } = groupRowStyles(light, plain);

    expect(status.flexShrink).toBe(0);
    expect(text).toMatchObject({ flexShrink: 1, minWidth: 0 });
  });

  it('takes the dark colours in dark mode', () => {
    const { tile, checkColor } = groupRowStyles(dark, { ...plain, chosen: true });

    expect(tile.backgroundColor).toBe(dark['color-accent-solid']);
    expect(checkColor).toBe(dark['color-accent-text']);
  });
});

describe('currentName', () => {
  const groups = [
    { href: '/groups/olaso', label: 'Casa Olaso' },
    { href: '/groups/lonja', label: 'Lonja' },
  ];

  it('shows the name of the current group on the button', () => {
    expect(currentName(groups, '/groups/lonja', 'Your homes')).toBe('Lonja');
  });

  it('shows the title while no group is the current one, as on the web', () => {
    expect(currentName(groups, '/groups/gone', 'Your homes')).toBe('Your homes');
    expect(currentName([], '', 'Your homes')).toBe('Your homes');
  });
});

describe('switcherLabel', () => {
  it('says what the button switches before the name it shows', () => {
    expect(switcherLabel('Home', 'Casa Olaso')).toBe('Home: Casa Olaso');
  });
});

describe('groupRowLabel', () => {
  it('reads the name, the detail and the status of a group, and leaves its initials out', () => {
    expect(
      groupRowLabel({
        href: '/groups/olaso',
        label: 'Casa Olaso',
        detail: '4 members',
        status: { label: 'Owner', tone: 'accent' },
      })
    ).toBe('Casa Olaso, 4 members, Owner');
    expect(groupRowLabel({ href: '/groups/lonja', label: 'Lonja', detail: '' })).toBe('Lonja');
  });
});
