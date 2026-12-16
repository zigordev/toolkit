import { describe, expect, it } from 'vitest';
import { alone, androidScale, banner, corner, homeScale, icon, onTile, tabScale } from './draw.ts';

const paint = { tile: '#b7a1f5', ink: '#0b181c' };
const shape = '<path d="M6 6h36v36H6z"/>';

describe('the drawings', () => {
  it('puts the shape on a rounded tile, scaled about the middle', () => {
    expect(onTile(shape, paint, { scale: homeScale, radius: corner })).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10.8" fill="#b7a1f5"/><g transform="translate(8.64 8.64) scale(0.64)" color="#0b181c" fill="currentColor"><path d="M6 6h36v36H6z"/></g></svg>'
    );
  });

  it('gives the tile a size in pixels when asked, and square corners for the phones to round', () => {
    expect(onTile(shape, paint, { size: 180, scale: tabScale, radius: 0 })).toContain(
      'width="180" height="180" viewBox="0 0 48 48"><rect width="48" height="48" rx="0"'
    );
  });

  it("draws the shape alone, smaller for Android's safe zone", () => {
    expect(androidScale).toBeCloseTo(0.4267, 4);
    expect(alone(shape, '#ffffff', 96, androidScale)).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48"><g transform="translate(13.76 13.76) scale(0.4267)" color="#ffffff" fill="currentColor"><path d="M6 6h36v36H6z"/></g></svg>'
    );
  });

  it('centres the shape on a wide banner, four sevenths of its height', () => {
    expect(banner(shape, paint, 1200, 630)).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#b7a1f5"/><g transform="translate(420 135) scale(7.5)" color="#0b181c" fill="currentColor"><path d="M6 6h36v36H6z"/></g></svg>'
    );
  });
});

describe('icon', () => {
  it('packs the pictures into one icon file, each after the directory', () => {
    const file = icon([
      { size: 16, png: Buffer.from([1, 2, 3]) },
      { size: 256, png: Buffer.from([4, 5]) },
    ]);
    expect(file.readUInt16LE(0)).toBe(0);
    expect(file.readUInt16LE(2)).toBe(1);
    expect(file.readUInt16LE(4)).toBe(2);
    expect([
      file.readUInt8(6),
      file.readUInt8(7),
      file.readUInt16LE(10),
      file.readUInt16LE(12),
    ]).toEqual([16, 16, 1, 32]);
    expect([file.readUInt32LE(14), file.readUInt32LE(18)]).toEqual([3, 38]);
    expect([
      file.readUInt8(22),
      file.readUInt8(23),
      file.readUInt32LE(30),
      file.readUInt32LE(34),
    ]).toEqual([0, 0, 2, 41]);
    expect([...file.subarray(38)]).toEqual([1, 2, 3, 4, 5]);
  });
});
