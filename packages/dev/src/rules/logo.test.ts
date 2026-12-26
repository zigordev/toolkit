import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { square, webApp } from '../../test/logo.ts';
import { type Sandbox, sandbox } from '../../test/sandbox.ts';
import { repoFiles } from '../files.ts';
import { hash, maker } from '../logo/run.ts';
import type { Finding } from '../rule.ts';
import { logo, sample } from './logo.ts';

const template = new URL('../../../../template/logo/mark.svg', import.meta.url);
const pictures = [
  'apps/web/src/app/icon.svg',
  'apps/web/src/app/favicon.ico',
  'apps/web/src/app/apple-icon.png',
  'apps/web/src/app/opengraph-image.png',
  'apps/web/public/logo/email.png',
];

let box: Sandbox;

function record(changes: Readonly<Record<string, unknown>> = {}): string {
  return JSON.stringify({
    maker,
    mark: hash(Buffer.from(square)),
    files: Object.fromEntries(pictures.map((path) => [path, hash(Buffer.from(path))])),
    ...changes,
  });
}

function product(
  changes: Readonly<Record<string, string | undefined>> = {},
  folder = ''
): Record<string, string> {
  const files: Record<string, string | undefined> = {
    'package.json': JSON.stringify({ name: 'my-shop' }),
    'apps/web/package.json': webApp,
    'logo/mark.svg': square,
    'logo/made.json': record(),
    ...Object.fromEntries(pictures.map((path) => [path, path])),
    ...changes,
  };
  return Object.fromEntries(
    Object.entries(files).flatMap(([path, content]) =>
      content === undefined ? [] : [[`${folder}${path}`, content]]
    )
  );
}

function check(files: Readonly<Record<string, string>>): Finding[] {
  box = sandbox(files);
  return logo.run({ root: box.root, files: repoFiles(box.root), env: {} });
}

afterEach(() => {
  box?.remove();
});

describe('logo', () => {
  it('accepts a product whose files all match its shape', () => {
    expect(check(product())).toEqual([]);
  });

  it('asks nothing of a repo without a web app or a phone app', () => {
    const api = JSON.stringify({ name: 'api', dependencies: { fastify: '5.12.10' } });

    expect(check({ 'apps/api/package.json': api, 'src/logo/draw.ts': '' })).toEqual([]);
  });

  it('knows the sample shape of the template, which only the template may show', () => {
    const shape = readFileSync(template);
    expect(hash(shape)).toBe(sample);

    const files = {
      'logo/mark.svg': shape.toString('utf8'),
      'logo/made.json': record({ mark: sample }),
    };
    expect(check(product(files))).toEqual([
      {
        rule: 'logo',
        path: 'logo/mark.svg',
        message:
          "this is the template's sample shape. Draw the product's own, and run zigordev logo",
      },
    ]);
    box.remove();
    const own = { ...files, 'package.json': JSON.stringify({ name: 'template' }) };
    expect(check(product(own, 'template/'))).toEqual([]);
  });

  it.each([
    [
      'a product with no shape',
      { 'logo/mark.svg': undefined },
      'logo/mark.svg',
      'the product has no logo',
    ],
    [
      'a logo that was never made',
      { 'logo/made.json': undefined },
      'logo/made.json',
      'the file is missing. Run zigordev logo',
    ],
    [
      'a record that is not JSON',
      { 'logo/made.json': '{ maker: 1 }' },
      'logo/made.json',
      'this is not the record that zigordev logo writes',
    ],
    [
      'a record without its files',
      { 'logo/made.json': '{ "maker": 1, "mark": "0" }' },
      'logo/made.json',
      'this is not the record that zigordev logo writes',
    ],
    [
      'a shape that changed after the logo was made',
      { 'logo/mark.svg': square.replace('M6 6h36v36H6z', 'M8 8h32v32H8z') },
      'logo/mark.svg',
      'the shape changed after the logo was made from it',
    ],
    [
      'a file that is gone',
      { 'apps/web/public/logo/email.png': undefined },
      'apps/web/public/logo/email.png',
      'the file is missing. Run zigordev logo',
    ],
    [
      'a file changed by hand',
      { 'apps/web/src/app/icon.svg': square },
      'apps/web/src/app/icon.svg',
      'this is not the file that zigordev logo made',
    ],
  ])('refuses %s', (_name, changes, path, message) => {
    expect(check(product(changes))).toEqual([
      { rule: 'logo', path, message: expect.stringContaining(message) as string },
    ]);
  });

  it('refuses an app that came after the logo was made', () => {
    const phone = JSON.stringify({ name: 'mobile', dependencies: { expo: '58.1.4' } });
    const found = check(product({ 'apps/mobile/package.json': phone }));

    expect(found.map(({ path }) => path)).toEqual([
      'apps/mobile/assets/logo/icon.png',
      'apps/mobile/assets/logo/adaptive-icon.png',
      'apps/mobile/assets/logo/monochrome-icon.png',
      'apps/mobile/assets/logo/splash-icon.png',
      'apps/mobile/assets/logo/notification-icon.png',
      'apps/mobile/assets/logo/colours.json',
    ]);
    expect(new Set(found.map(({ message }) => message))).toEqual(
      new Set(['zigordev logo has not made this file yet. Run it'])
    );
  });

  it('only warns when another version of the command made the files', () => {
    const older = record({ maker: maker - 1, files: {} });

    expect(check(product({ 'logo/made.json': older }))).toEqual([
      {
        rule: 'logo',
        path: 'logo/made.json',
        message:
          'another version of zigordev logo made these files. Run it again, and look at what changed',
        level: 'warning',
      },
    ]);
  });
});
