import { describe, expect, it } from 'vitest';
import { readMark } from './mark.ts';

const svg = (
  inner: string,
  open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'
) => `${open}${inner}</svg>\n`;

describe('readMark', () => {
  it('returns the drawing inside the svg element, with black turned into the colour the command paints', () => {
    expect(
      readMark(
        svg(
          '\n  <path d="M6 6h36v36H6z" fill="#000"/>\n  <circle cx="24" cy="24" r="4" style="stroke:black"/>\n'
        )
      )
    ).toBe(
      '<path d="M6 6h36v36H6z" fill="currentColor"/>\n  <circle cx="24" cy="24" r="4" style="stroke:currentColor"/>'
    );
  });

  it('accepts none, currentColor, cut-outs, full opacity and links inside the drawing', () => {
    const inner =
      '<defs><path id="a" d="M6 6h4v4H6z"/></defs><use href="#a"/><path d="M6 6h36v36H6z" fill-rule="evenodd" fill="currentColor" stroke="none" opacity="1"/>';
    expect(readMark(svg(inner))).toBe(inner);
  });

  it('accepts a view box written with commas', () => {
    expect(readMark(svg('<path d="M6 6h4v4H6z"/>', '<svg viewBox="0,0,48,48">'))).toBe(
      '<path d="M6 6h4v4H6z"/>'
    );
  });

  it("keeps how the svg element paints, as a design tool's export sets it, and drops its size", () => {
    expect(
      readMark(
        svg(
          '<path d="M6 6h36v36H6z"/>',
          '<svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="black" stroke-width="2.5" stroke-linejoin=\'round\'>'
        )
      )
    ).toBe(
      '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin=\'round\'><path d="M6 6h36v36H6z"/></g>'
    );
  });

  it('holds the svg element to the same colours as the drawing', () => {
    expect(() =>
      readMark(svg('<path d="M6 6h4v4H6z"/>', '<svg viewBox="0 0 48 48" fill="red">'))
    ).toThrow('logo/mark.svg paints in red');
  });

  it('refuses a file that is not an svg drawing', () => {
    expect(() => readMark('<html></html>')).toThrow('logo/mark.svg is not an SVG drawing');
  });

  it('refuses a drawing on another grid, or with none', () => {
    expect(() => readMark(svg('', '<svg viewBox="0 0 24 24">'))).toThrow(
      'logo/mark.svg has to use viewBox "0 0 48 48", not "0 0 24 24"'
    );
    expect(() => readMark(svg('', '<svg width="48" height="48">'))).toThrow(
      'logo/mark.svg has to use viewBox "0 0 48 48", not none'
    );
  });

  it('refuses text, pictures, scripts and styles', () => {
    expect(() => readMark(svg('<text x="6" y="30">Kini</text>'))).toThrow(
      'logo/mark.svg holds a <text> element'
    );
    expect(() => readMark(svg('<style>path{fill:red}</style>'))).toThrow(
      'logo/mark.svg holds a <style> element'
    );
  });

  it('refuses a link to another file', () => {
    expect(() => readMark(svg('<use href="shapes.svg#a"/>'))).toThrow(
      'logo/mark.svg links to another file'
    );
  });

  it('refuses a second colour, a gradient and a see-through part', () => {
    expect(() => readMark(svg('<path d="M6 6h4v4H6z" fill="#de1e1a"/>'))).toThrow(
      'logo/mark.svg paints in #de1e1a'
    );
    expect(() => readMark(svg('<path d="M6 6h4v4H6z" fill="url(#g)"/>'))).toThrow(
      'logo/mark.svg paints in url(#g)'
    );
    expect(() => readMark(svg('<path d="M6 6h4v4H6z" fill-opacity="0.5"/>'))).toThrow(
      'logo/mark.svg sets an opacity of 0.5'
    );
  });
});
