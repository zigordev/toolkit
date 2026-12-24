import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { endRoom } from '../card/style.ts';
import { lineHeight } from '../theme.ts';
import { pageHeaderStyles, pageSectionStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('pageHeaderStyles', () => {
  it('sets the title in bold at 24 points, on tight lines', () => {
    const { title } = pageHeaderStyles(light, { size: 'md', wide: false });

    expect(title.fontSize).toBe(light['font-size-2xl']);
    expect(title.fontWeight).toBe(light['font-weight-bold']);
    expect(title.color).toBe(light['color-fg-default']);
    expect(title.lineHeight).toBe(
      lineHeight(light['font-size-2xl'], light['font-line-height-tight'])
    );
    expect(title).not.toHaveProperty('letterSpacing');
  });

  it('sets the label and the description small and muted, 4 points from the title', () => {
    const { heading, label, description } = pageHeaderStyles(light, { size: 'md', wide: false });

    for (const text of [label, description]) {
      expect(text.color).toBe(light['color-fg-muted']);
      expect(text.fontSize).toBe(light['font-size-sm']);
      expect(text.lineHeight).toBe(
        lineHeight(light['font-size-sm'], light['font-line-height-snug'])
      );
    }
    expect(heading.gap).toBe(light['space-1']);
    expect(description).not.toHaveProperty('maxWidth');
  });

  it("puts the end at the bottom of the title's line, or under the title when the two do not fit", () => {
    const { header, heading } = pageHeaderStyles(light, { size: 'md', wide: false });

    expect(header.flexDirection).toBe('row');
    expect(header.flexWrap).toBe('wrap');
    expect(header.alignItems).toBe('flex-end');
    expect(header.justifyContent).toBe('space-between');
    expect(header.rowGap).toBe(light['space-2']);
    expect(header.columnGap).toBe(light['space-4']);
    expect(heading.flexGrow).toBe(1);
    expect(heading.flexShrink).toBe(1);
    expect(heading.flexBasis).toBe('auto');
    expect(heading.minWidth).toBe(0);
  });

  it("lines the end's pills and buttons up in a row that wraps, with room for a small button's touch", () => {
    const { end } = pageHeaderStyles(light, { size: 'md', wide: false });

    expect(end.flexDirection).toBe('row');
    expect(end.flexWrap).toBe('wrap');
    expect(end.alignItems).toBe('center');
    expect(end.gap).toBe(light['space-2']);
    expect(end.padding).toBe(endRoom(light));
    expect(end.margin).toBe(-endRoom(light));
  });

  it('puts the status beside the title, or under it when the two do not fit', () => {
    const { titleRow, status } = pageHeaderStyles(light, { size: 'md', wide: false });

    expect(titleRow.flexDirection).toBe('row');
    expect(titleRow.flexWrap).toBe('wrap');
    expect(titleRow.alignItems).toBe('center');
    expect(titleRow.rowGap).toBe(light['space-2']);
    expect(titleRow.columnGap).toBe(light['space-4']);
    expect(status.flexShrink).toBe(0);
    expect(status.gap).toBe(light['space-2']);
  });

  it('writes words in the end and the status in the text of the page', () => {
    const { text } = pageHeaderStyles(light, { size: 'md', wide: false });

    expect(text.color).toBe(light['color-fg-default']);
    expect(text.fontSize).toBe(light['font-size-md']);
  });

  it("makes a site's inner page larger: a 30-point title, drawn a little tighter", () => {
    const { heading, label, title, description } = pageHeaderStyles(light, {
      size: 'lg',
      wide: false,
    });

    expect(heading.gap).toBe(light['space-2']);
    expect(label.fontSize).toBe(light['font-size-md']);
    expect(title.fontSize).toBe(light['font-size-3xl']);
    expect(title.letterSpacing).toBeCloseTo(
      light['font-tracking-tight'] * light['font-size-3xl'],
      5
    );
    expect(description.fontSize).toBe(light['font-size-lg']);
    expect(description.lineHeight).toBe(
      lineHeight(light['font-size-lg'], light['font-line-height-normal'])
    );
    expect(description.maxWidth).toBe(light['size-measure']);
    expect(description.marginTop).toBe(light['space-1']);
  });

  it('grows the large title to 36 points from 600 points wide, and leaves the others as they are', () => {
    const large = pageHeaderStyles(light, { size: 'lg', wide: true });

    expect(large.title.fontSize).toBe(light['font-size-display-min']);
    expect(large.title.letterSpacing).toBeCloseTo(
      light['font-tracking-tight'] * light['font-size-display-min'],
      5
    );
    expect(pageHeaderStyles(light, { size: 'md', wide: true }).title.fontSize).toBe(
      light['font-size-2xl']
    );
  });

  it('takes the dark colours in dark mode', () => {
    const { title, label } = pageHeaderStyles(dark, { size: 'md', wide: false });

    expect(title.color).toBe(dark['color-fg-default']);
    expect(label.color).toBe(dark['color-fg-muted']);
  });
});

describe('pageSectionStyles', () => {
  it("sets the title as bold and as large as a card's title, with a little more room under it", () => {
    const { section, header, title } = pageSectionStyles(light, 'title');

    expect(title.fontSize).toBe(light['font-size-lg']);
    expect(title.fontWeight).toBe(light['font-weight-bold']);
    expect(title.color).toBe(light['color-fg-default']);
    expect(title.lineHeight).toBe(
      lineHeight(light['font-size-lg'], light['font-line-height-snug'])
    );
    expect(section.gap).toBe(light['space-2']);
    expect(header.marginBottom).toBe(light['space-1']);
  });

  it('sets the label variant small, muted and semibold, over a group of cards', () => {
    const { header, title } = pageSectionStyles(light, 'label');

    expect(title.fontSize).toBe(light['font-size-sm']);
    expect(title.fontWeight).toBe(light['font-weight-semibold']);
    expect(title.color).toBe(light['color-fg-muted']);
    expect(header.marginBottom).toBe(0);
  });

  it('puts the end at the end of the title, small and muted', () => {
    const { header, title, end, endText } = pageSectionStyles(light, 'title');

    expect(header.flexDirection).toBe('row');
    expect(header.alignItems).toBe('center');
    expect(header.justifyContent).toBe('space-between');
    expect(header.gap).toBe(light['space-2']);
    expect(title.flexShrink).toBe(1);
    expect(end.flexShrink).toBe(0);
    expect(endText.color).toBe(light['color-fg-muted']);
    expect(endText.fontSize).toBe(light['font-size-sm']);
  });

  it("leaves the same room around the end as a card's end, for a small button's touch", () => {
    const { end } = pageSectionStyles(light, 'title');

    expect(end.padding).toBe(endRoom(light));
    expect(end.margin).toBe(-endRoom(light));
    expect(pageSectionStyles(light, 'label').end.padding).toBe(endRoom(light));
  });

  it('writes words given straight to the section in the text of the page', () => {
    const { text } = pageSectionStyles(light, 'title');

    expect(text.color).toBe(light['color-fg-default']);
    expect(text.fontSize).toBe(light['font-size-md']);
    expect(text.lineHeight).toBe(
      lineHeight(light['font-size-md'], light['font-line-height-normal'])
    );
  });

  it('takes the dark colours in dark mode', () => {
    expect(pageSectionStyles(dark, 'label').title.color).toBe(dark['color-fg-muted']);
    expect(pageSectionStyles(dark, 'title').text.color).toBe(dark['color-fg-default']);
    expect(pageSectionStyles(dark, 'title').title.color).toBe(dark['color-fg-default']);
  });
});
