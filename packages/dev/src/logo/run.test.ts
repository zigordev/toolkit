import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import { fakeTokens, linkSharp, square, webApp } from '../../test/logo.ts';
import { type Sandbox, sandbox } from '../../test/sandbox.ts';
import { makeLogo, maker, type Tools, tools } from './run.ts';

const paint = { tile: '#b7a1f5', ink: '#0b181c' };
const web = webApp;
const mobile = JSON.stringify({ name: 'mobile', dependencies: { expo: '58.1.3' } });
const api = JSON.stringify({ name: 'api', dependencies: { fastify: '5.12.9' } });

let box: Sandbox;
let output = '';
let asked: (string | undefined)[] = [];

const stub: Tools = {
  sharp,
  knows: (product) => product === 'gpool',
  paint: (product) => {
    asked.push(product);
    return paint;
  },
};

function write(text: string): void {
  output += text;
}

function product(files: Readonly<Record<string, string>>): string {
  box = sandbox(files);
  output = '';
  asked = [];
  return box.root;
}

function file(path: string): Buffer {
  return readFileSync(join(box.root, path));
}

async function pixel(path: string, x: number, y: number): Promise<number[]> {
  const { data, info } = await sharp(file(path))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (y * info.width + x) * 4;
  return [...data.subarray(at, at + 4)];
}

async function size(path: string): Promise<string> {
  const { width, height, hasAlpha } = await sharp(file(path)).metadata();
  return `${width}x${height}${hasAlpha ? '' : ', solid'}`;
}

afterEach(() => {
  box.remove();
});

describe('makeLogo', () => {
  it('makes every size for each web and phone app, and records them with the shape they came from', async () => {
    const root = product({
      'logo/mark.svg': square,
      'apps/web/package.json': web,
      'apps/web/src/app/layout.tsx': '',
      'apps/mobile/package.json': mobile,
      'apps/api/package.json': api,
      'apps/notes.md': '',
    });

    await makeLogo(root, stub, write);

    const made = JSON.parse(file('logo/made.json').toString('utf8')) as {
      readonly files: Readonly<Record<string, string>>;
    };
    expect(made).toEqual({
      maker,
      mark: createHash('sha256').update(square).digest('hex'),
      tile: '#b7a1f5',
      ink: '#0b181c',
      files: expect.any(Object),
    });
    expect(Object.keys(made.files)).toEqual([
      'apps/mobile/assets/logo/icon.png',
      'apps/mobile/assets/logo/adaptive-icon.png',
      'apps/mobile/assets/logo/monochrome-icon.png',
      'apps/mobile/assets/logo/splash-icon.png',
      'apps/mobile/assets/logo/notification-icon.png',
      'apps/mobile/assets/logo/colours.json',
      'apps/web/src/app/icon.svg',
      'apps/web/src/app/favicon.ico',
      'apps/web/src/app/apple-icon.png',
      'apps/web/src/app/opengraph-image.png',
      'apps/web/public/logo/email.png',
    ]);
    for (const [path, hash] of Object.entries(made.files)) {
      expect(createHash('sha256').update(file(path)).digest('hex')).toBe(hash);
    }
    expect(asked).toEqual([undefined]);
    expect(output.split('\n').slice(0, 2)).toEqual([
      'zigordev logo: @zigordev/tokens has no colours for this product, so the logo wears the default ones',
      'zigordev logo: logo/mark.svg in #0b181c, on #b7a1f5',
    ]);
    expect(output).toContain('  apps/web/src/app/icon.svg\n');
    expect(output).toContain('zigordev logo: 11 files written, and logo/made.json records them\n');
  });

  it('draws each picture at its size, on the tile or alone', async () => {
    const root = product({
      'logo/mark.svg': square,
      'apps/web/package.json': web,
      'apps/mobile/package.json': mobile,
    });

    await makeLogo(root, stub, write);

    const tile = [183, 161, 245, 255];
    const ink = [11, 24, 28, 255];
    const white = [255, 255, 255, 255];
    const clear = [0, 0, 0, 0];
    const assets = 'apps/mobile/assets/logo';
    expect(await size(`${assets}/icon.png`)).toBe('1024x1024, solid');
    expect([
      await pixel(`${assets}/icon.png`, 0, 0),
      await pixel(`${assets}/icon.png`, 512, 512),
    ]).toEqual([tile, ink]);
    expect(await size(`${assets}/adaptive-icon.png`)).toBe('1024x1024');
    expect([
      await pixel(`${assets}/adaptive-icon.png`, 300, 300),
      await pixel(`${assets}/adaptive-icon.png`, 512, 512),
    ]).toEqual([clear, ink]);
    expect(await pixel(`${assets}/monochrome-icon.png`, 512, 512)).toEqual(white);
    expect([
      await pixel(`${assets}/splash-icon.png`, 100, 100),
      await pixel(`${assets}/splash-icon.png`, 140, 140),
    ]).toEqual([clear, ink]);
    expect(await size(`${assets}/notification-icon.png`)).toBe('96x96');
    expect([
      await pixel(`${assets}/notification-icon.png`, 5, 5),
      await pixel(`${assets}/notification-icon.png`, 48, 48),
    ]).toEqual([clear, white]);
    expect(JSON.parse(file(`${assets}/colours.json`).toString('utf8'))).toEqual(paint);
    expect(await size('apps/web/app/apple-icon.png')).toBe('180x180, solid');
    expect(await pixel('apps/web/app/apple-icon.png', 0, 0)).toEqual(tile);
    expect(await size('apps/web/app/opengraph-image.png')).toBe('1200x630, solid');
    expect([
      await pixel('apps/web/app/opengraph-image.png', 10, 10),
      await pixel('apps/web/app/opengraph-image.png', 600, 315),
    ]).toEqual([tile, ink]);
    expect(await size('apps/web/public/logo/email.png')).toBe('144x144');
    expect([
      await pixel('apps/web/public/logo/email.png', 0, 0),
      await pixel('apps/web/public/logo/email.png', 72, 72),
    ]).toEqual([clear, ink]);
    expect(file('apps/web/app/icon.svg').toString('utf8')).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10.8" fill="#b7a1f5"/><g transform="translate(6.24 6.24) scale(0.74)" color="#0b181c" fill="currentColor"><path d="M6 6h36v36H6z"/></g></svg>\n'
    );
    const ico = file('apps/web/app/favicon.ico');
    expect([
      ico.readUInt16LE(2),
      ico.readUInt16LE(4),
      ico.readUInt8(6),
      ico.readUInt8(22),
      ico.readUInt8(38),
    ]).toEqual([1, 3, 16, 32, 48]);
    const first = ico.subarray(ico.readUInt32LE(18), ico.readUInt32LE(18) + ico.readUInt32LE(14));
    expect((await sharp(first).metadata()).width).toBe(16);
  });

  it('takes the colours of the product that logo/logo.json names, and records it', async () => {
    const root = product({
      'logo/mark.svg': square,
      'logo/logo.json': '{ "product": "gpool" }\n',
      'apps/web/package.json': web,
    });

    await makeLogo(root, stub, write);

    expect(asked).toEqual(['gpool']);
    expect(JSON.parse(file('logo/made.json').toString('utf8'))).toMatchObject({ product: 'gpool' });
    expect(output).toContain('zigordev logo: 5 files written');
  });

  it("takes the colours of the product by the package's name, once the tokens hold them", async () => {
    const root = product({
      'package.json': JSON.stringify({ name: 'gpool' }),
      'logo/mark.svg': square,
      'apps/web/package.json': web,
    });

    await makeLogo(root, stub, write);

    expect(asked).toEqual(['gpool']);
    expect(JSON.parse(file('logo/made.json').toString('utf8'))).toMatchObject({ product: 'gpool' });
    expect(output).not.toContain('has no colours for');
  });

  it('says that a product without colours of its own wears the default ones', async () => {
    const root = product({
      'package.json': JSON.stringify({ name: 'my-shop' }),
      'logo/mark.svg': square,
      'apps/web/package.json': web,
    });

    await makeLogo(root, stub, write);

    expect(asked).toEqual([undefined]);
    expect(output.split('\n')[0]).toBe(
      'zigordev logo: @zigordev/tokens has no colours for my-shop, so the logo wears the default ones'
    );
  });

  it('accepts a shape that reaches a quarter of a unit past the area', async () => {
    const root = product({
      'logo/mark.svg': square.replace('M6 6h36v36H6z', 'M5.8 5.8h36.4v36.4H5.8z'),
      'apps/web/package.json': web,
    });

    await expect(makeLogo(root, stub, write)).resolves.toBeUndefined();
  });

  it.each([
    ['a product with no shape', {}, 'logo/mark.svg is missing'],
    [
      'settings that are not JSON',
      { 'logo/mark.svg': square, 'logo/logo.json': '{ product: gpool }' },
      'logo/logo.json is not valid JSON',
    ],
    [
      'a product named by a number',
      { 'logo/mark.svg': square, 'logo/logo.json': '{ "product": 7 }' },
      'logo/logo.json has to name the product as text',
    ],
    ['a folder with no apps', { 'logo/mark.svg': square }, 'found no app to make it for'],
    [
      'a folder with an API alone',
      { 'logo/mark.svg': square, 'apps/api/package.json': api },
      'found no app to make it for',
    ],
    [
      'a shape that draws nothing',
      {
        'logo/mark.svg': square.replace('<path', '<path fill="none"'),
        'apps/web/package.json': web,
      },
      'logo/mark.svg draws nothing',
    ],
    [
      'a shape outside the area',
      {
        'logo/mark.svg': square.replace('M6 6h36v36H6z', 'M2 6h40v36H2z'),
        'apps/web/package.json': web,
      },
      'logo/mark.svg reaches from 2.0 to 42.0 across and 6.0 to 42.0 down. Keep it inside 6 to 42',
    ],
  ])('refuses %s', async (_name, files: Readonly<Record<string, string>>, message) => {
    const root = product(files);

    await expect(makeLogo(root, stub, write)).rejects.toThrow(message);
    expect(output).toBe('');
  });
});

describe('tools', () => {
  it("says what the product's folder lacks", async () => {
    const root = product({});
    await expect(tools(root)).rejects.toThrow(
      "it needs sharp and @zigordev/tokens among this folder's devDependencies"
    );
    mkdirSync(join(root, 'node_modules'));
    linkSharp(root);
    await expect(tools(root)).rejects.toThrow(
      "it needs @zigordev/tokens among this folder's devDependencies"
    );
  });

  it("loads sharp and the product's colours from the product's own folder", async () => {
    const root = product(fakeTokens);
    linkSharp(root);

    const found = await tools(root);

    expect(typeof found.sharp).toBe('function');
    expect(found.paint(undefined)).toEqual({ tile: '#b7a1f5', ink: '#0b181c' });
    expect(found.paint('gpool')).toEqual({ tile: '#6fd7bd', ink: '#0d1914' });
    expect([found.knows('gpool'), found.knows('kini')]).toEqual([true, false]);
    expect(() => found.paint('kini')).toThrow(
      'logo/logo.json names the product "kini", and @zigordev/tokens has no colours for it'
    );
    expect(() => found.paint('bare')).toThrow('@zigordev/tokens gives no accent colours');
  });
});
