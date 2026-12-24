import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { lineHeight } from '../theme.ts';
import { emptyStateStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('emptyStateStyles', () => {
  const styles = emptyStateStyles(light);

  it('centres everything, 8 points apart, with 32 points above and below', () => {
    expect(styles.box).toEqual({
      alignItems: 'center',
      gap: light['space-2'],
      paddingVertical: light['space-8'],
      paddingHorizontal: light['space-4'],
    });
  });

  it('sets the icon in a sunken circle of 48 points, in the muted colour', () => {
    expect(styles.icon).toEqual({
      alignItems: 'center',
      justifyContent: 'center',
      width: light['size-control-lg'],
      height: light['size-control-lg'],
      marginBottom: light['space-2'],
      borderRadius: light['radius-full'],
      backgroundColor: light['color-bg-sunken'],
    });
    expect(light['size-control-lg']).toBe(48);
    expect(styles.iconColor).toBe(light['color-fg-muted']);
  });

  it('writes the title in semibold and the line under it small and muted, both centred', () => {
    const title = light['font-size-md'];
    const small = light['font-size-sm'];
    expect(styles.title).toEqual({
      color: light['color-fg-default'],
      fontSize: title,
      fontWeight: light['font-weight-semibold'],
      lineHeight: lineHeight(title, light['font-line-height-snug']),
      textAlign: 'center',
    });
    expect(styles.description).toEqual({
      maxWidth: light['size-measure'],
      color: light['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, light['font-line-height-normal']),
      textAlign: 'center',
    });
  });

  it('centres the actions in a row that wraps, 16 points under the line', () => {
    expect(styles.actions).toEqual({
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: light['space-2'],
      marginTop: light['space-2'],
    });
  });

  it('takes its colours from the dark tokens in dark', () => {
    const night = emptyStateStyles(dark);
    expect(night.icon.backgroundColor).toBe(dark['color-bg-sunken']);
    expect(night.iconColor).toBe(dark['color-fg-muted']);
    expect(night.title.color).toBe(dark['color-fg-default']);
    expect(night.description.color).toBe(dark['color-fg-muted']);
  });
});
