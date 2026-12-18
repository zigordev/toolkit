import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { type AvatarLook, avatarGroupStyles, avatarStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const base: AvatarLook = { size: 'md', shape: 'round' };

describe('avatarStyles', () => {
  it('draws every avatar in one colour: the accent text on the soft accent', () => {
    const { avatar, initials } = avatarStyles(light, base);

    expect(avatar.backgroundColor).toBe(light['color-accent-soft']);
    expect(initials.color).toBe(light['color-accent-text']);
    expect(initials.fontWeight).toBe(light['font-weight-semibold']);
  });

  it.each([
    ['sm', 'size-icon-lg', 'font-size-xs', 24],
    ['md', 'size-control-sm', 'font-size-xs', 32],
    ['lg', 'size-control-lg', 'font-size-lg', 48],
  ] as const)('makes the %s avatar as wide and as high as %s', (size, side, font, points) => {
    const { avatar, initials } = avatarStyles(light, { ...base, size });

    expect(avatar.width).toBe(light[side]);
    expect(avatar.height).toBe(light[side]);
    expect(avatar.width).toBe(points);
    expect(initials.fontSize).toBe(light[font]);
    expect(initials.lineHeight).toBe(Math.round(light[font] * light['font-line-height-tight']));
  });

  it('rounds an avatar into a circle, and a square one for a group by the small corner', () => {
    expect(avatarStyles(light, base).avatar.borderRadius).toBe(light['radius-full']);
    expect(avatarStyles(light, { ...base, shape: 'square' }).avatar.borderRadius).toBe(
      light['radius-md']
    );
  });

  it('lays the photo over the initials, edge to edge, and clips it to the shape', () => {
    const { avatar, photo } = avatarStyles(light, base);

    expect(photo).toEqual({ position: 'absolute', inset: 0 });
    expect(avatar.overflow).toBe('hidden');
  });

  it('draws no ring and no overlap for an avatar on its own', () => {
    const { avatar } = avatarStyles(light, base);

    expect(avatar.borderWidth).toBeUndefined();
    expect(avatar.marginInlineStart).toBeUndefined();
  });

  it('rings an avatar in a group in the card colour, outside its circle, so the circle keeps its size', () => {
    const ring = light['border-width-thick'];
    const { avatar } = avatarStyles(light, {
      ...base,
      group: { surface: 'raised', first: true },
    });

    expect(avatar.borderWidth).toBe(ring);
    expect(avatar.borderColor).toBe(light['color-bg-raised']);
    expect(avatar.width).toBe(light['size-control-sm'] + 2 * ring);
    expect(avatar.marginInlineStart).toBeUndefined();
  });

  it('rings it in the page colour on the page', () => {
    const { avatar } = avatarStyles(light, {
      ...base,
      group: { surface: 'page', first: true },
    });

    expect(avatar.borderColor).toBe(light['color-bg-page']);
  });

  it.each([
    ['sm', 'space-1'],
    ['md', 'space-2'],
    ['lg', 'space-3'],
  ] as const)('overlaps each later %s avatar by %s, as on the web', (size, overlap) => {
    const ring = light['border-width-thick'];
    const { avatar } = avatarStyles(light, {
      ...base,
      size,
      group: { surface: 'raised', first: false },
    });

    expect(avatar.marginInlineStart).toBe(-(light[overlap] + 2 * ring));
  });

  it('widens the corner of a square avatar by its ring, so the corner inside stays the same', () => {
    const { avatar } = avatarStyles(light, {
      ...base,
      shape: 'square',
      group: { surface: 'raised', first: true },
    });

    expect(avatar.borderRadius).toBe(light['radius-md'] + light['border-width-thick']);
  });

  it('takes the dark colours in dark mode', () => {
    const { avatar, initials } = avatarStyles(dark, {
      ...base,
      group: { surface: 'raised', first: true },
    });

    expect(avatar.backgroundColor).toBe(dark['color-accent-soft']);
    expect(avatar.borderColor).toBe(dark['color-bg-raised']);
    expect(initials.color).toBe(dark['color-accent-text']);
  });
});

describe('avatarGroupStyles', () => {
  it('lines the avatars up in a row that hugs them, in the middle of a row around it', () => {
    expect(avatarGroupStyles()).toEqual({
      holder: { flexDirection: 'row', alignItems: 'center' },
      group: { flexDirection: 'row', alignItems: 'center' },
    });
  });
});
