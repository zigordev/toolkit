import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type Sharp from 'sharp';
import {
  alone,
  androidScale,
  banner,
  corner,
  homeScale,
  icon,
  onTile,
  type Paint,
  tabScale,
} from './draw.ts';
import { area, readMark } from './mark.ts';

export const maker = 1;

export type SharpModule = typeof Sharp;

export interface Tools {
  readonly sharp: SharpModule;
  readonly knows: (product: string) => boolean;
  readonly paint: (product: string | undefined) => Paint;
}

interface TokensModule {
  readonly nativeTokens: Readonly<Record<string, unknown>>;
  readonly nativeTheme: (theme: {
    mode: 'light';
    product?: string;
  }) => Readonly<Record<string, string | undefined>>;
}

export interface App {
  readonly dir: string;
  readonly kind: 'web' | 'mobile';
}

interface Drawing {
  readonly inner: string;
  readonly paint: Paint;
  readonly png: (svg: string, solid?: boolean) => Promise<Buffer>;
}

export interface Output {
  readonly path: string;
  readonly make: (drawing: Drawing) => Promise<Buffer>;
}

function installed(root: string, name: string): boolean {
  for (let folder = root; ; folder = dirname(folder)) {
    if (existsSync(join(folder, 'node_modules', name, 'package.json'))) {
      return true;
    }
    if (dirname(folder) === folder) {
      return false;
    }
  }
}

export async function tools(root: string): Promise<Tools> {
  const require = createRequire(join(root, 'package.json'));
  const find = (name: string, entry: string): string | undefined =>
    installed(root, name) ? require.resolve(entry) : undefined;
  const sharpPath = find('sharp', 'sharp');
  const tokensPath = find('@zigordev/tokens', '@zigordev/tokens/native');
  if (sharpPath === undefined || tokensPath === undefined) {
    const missing = [
      sharpPath === undefined ? 'sharp' : '',
      tokensPath === undefined ? '@zigordev/tokens' : '',
    ];
    throw new Error(
      `it needs ${missing.filter(Boolean).join(' and ')} among this folder's devDependencies`
    );
  }
  const sharp = ((await import(pathToFileURL(sharpPath).href)) as { default: SharpModule }).default;
  const tokens = (await import(pathToFileURL(tokensPath).href)) as TokensModule;
  const knows = (product: string): boolean => Object.hasOwn(tokens.nativeTokens, product);
  return {
    sharp,
    knows,
    paint: (product) => {
      if (product !== undefined && !knows(product)) {
        throw new Error(
          `logo/logo.json names the product "${product}", and @zigordev/tokens has no colours for it`
        );
      }
      const theme = tokens.nativeTheme(
        product === undefined ? { mode: 'light' } : { mode: 'light', product }
      );
      const tile = theme['color-accent-solid'];
      const ink = theme['color-accent-on'];
      if (tile === undefined || ink === undefined) {
        throw new Error('@zigordev/tokens gives no accent colours');
      }
      return { tile, ink };
    },
  };
}

export function nameOf(root: string): string | undefined {
  const path = join(root, 'package.json');
  if (!existsSync(path)) {
    return undefined;
  }
  return (JSON.parse(readFileSync(path, 'utf8')) as { readonly name?: string }).name;
}

function productOf(root: string, knows: Tools['knows']): string | undefined {
  const path = join(root, 'logo', 'logo.json');
  if (!existsSync(path)) {
    const name = nameOf(root);
    return name !== undefined && knows(name) ? name : undefined;
  }
  let settings: { readonly product?: unknown };
  try {
    settings = JSON.parse(readFileSync(path, 'utf8')) as { readonly product?: unknown };
  } catch {
    throw new Error('logo/logo.json is not valid JSON');
  }
  if (settings.product !== undefined && typeof settings.product !== 'string') {
    throw new Error('logo/logo.json has to name the product as text, as in { "product": "gpool" }');
  }
  return settings.product;
}

export function appsOf(root: string): App[] {
  const folder = join(root, 'apps');
  if (!existsSync(folder)) {
    return [];
  }
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(folder, entry.name, 'package.json')))
    .map((entry) => entry.name)
    .sort()
    .flatMap((name) => {
      const manifest = JSON.parse(readFileSync(join(folder, name, 'package.json'), 'utf8')) as {
        readonly dependencies?: Readonly<Record<string, string>>;
        readonly devDependencies?: Readonly<Record<string, string>>;
      };
      const needs = { ...manifest.dependencies, ...manifest.devDependencies };
      const dir = `apps/${name}`;
      return [
        ...('next' in needs ? [{ dir, kind: 'web' as const }] : []),
        ...('expo' in needs ? [{ dir, kind: 'mobile' as const }] : []),
      ];
    });
}

async function bounds(sharp: SharpModule, inner: string): Promise<void> {
  const scale = 10;
  const size = 48 * scale;
  const alpha = await sharp(Buffer.from(alone(inner, '#000000', size, 1)))
    .ensureAlpha()
    .extractChannel(3)
    .raw()
    .toBuffer();
  let [first, last, high, low] = [size, -1, size, -1];
  alpha.forEach((value, index) => {
    if (value > 0) {
      const [x, y] = [index % size, Math.floor(index / size)];
      [first, last, high, low] = [
        Math.min(first, x),
        Math.max(last, x),
        Math.min(high, y),
        Math.max(low, y),
      ];
    }
  });
  if (last < 0) {
    throw new Error('logo/mark.svg draws nothing');
  }
  const [left, right, top, bottom] = [
    first / scale,
    (last + 1) / scale,
    high / scale,
    (low + 1) / scale,
  ];
  const slack = 0.25;
  if (
    left < area.from - slack ||
    top < area.from - slack ||
    right > area.to + slack ||
    bottom > area.to + slack
  ) {
    const span = (from: number, to: number) => `${from.toFixed(1)} to ${to.toFixed(1)}`;
    throw new Error(
      `logo/mark.svg reaches from ${span(left, right)} across and ${span(top, bottom)} down. Keep it inside ${area.from} to ${area.to}, so it fits every tile and Android's safe zone`
    );
  }
}

function tab({ inner, paint }: Drawing, size?: number): string {
  return onTile(
    inner,
    paint,
    size === undefined
      ? { scale: tabScale, radius: corner }
      : { size, scale: tabScale, radius: corner }
  );
}

export function outputs(root: string, app: App): Output[] {
  if (app.kind === 'web') {
    const pages = existsSync(join(root, app.dir, 'src', 'app'))
      ? `${app.dir}/src/app`
      : `${app.dir}/app`;
    return [
      { path: `${pages}/icon.svg`, make: async (drawing) => Buffer.from(`${tab(drawing)}\n`) },
      {
        path: `${pages}/favicon.ico`,
        make: async (drawing) =>
          icon(
            await Promise.all(
              [16, 32, 48].map(async (size) => ({
                size,
                png: await drawing.png(tab(drawing, size)),
              }))
            )
          ),
      },
      {
        path: `${pages}/apple-icon.png`,
        make: ({ inner, paint, png }) =>
          png(onTile(inner, paint, { size: 180, scale: homeScale, radius: 0 }), true),
      },
      {
        path: `${pages}/opengraph-image.png`,
        make: ({ inner, paint, png }) => png(banner(inner, paint, 1200, 630), true),
      },
      {
        path: `${app.dir}/public/logo/email.png`,
        make: ({ inner, paint, png }) =>
          png(onTile(inner, paint, { size: 144, scale: homeScale, radius: corner })),
      },
    ];
  }
  const assets = `${app.dir}/assets/logo`;
  return [
    {
      path: `${assets}/icon.png`,
      make: ({ inner, paint, png }) =>
        png(onTile(inner, paint, { size: 1024, scale: homeScale, radius: 0 }), true),
    },
    {
      path: `${assets}/adaptive-icon.png`,
      make: ({ inner, paint, png }) => png(alone(inner, paint.ink, 1024, androidScale)),
    },
    {
      path: `${assets}/monochrome-icon.png`,
      make: ({ inner, png }) => png(alone(inner, '#ffffff', 1024, androidScale)),
    },
    {
      path: `${assets}/splash-icon.png`,
      make: ({ inner, paint, png }) => png(alone(inner, paint.ink, 1024, 1)),
    },
    {
      path: `${assets}/notification-icon.png`,
      make: ({ inner, png }) => png(alone(inner, '#ffffff', 96, 1)),
    },
    {
      path: `${assets}/colours.json`,
      make: async ({ paint }) => Buffer.from(`${JSON.stringify(paint, null, 2)}\n`),
    },
  ];
}

export function hash(data: Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

export async function makeLogo(
  root: string,
  tools: Tools,
  write: (text: string) => void
): Promise<void> {
  const markPath = join(root, 'logo', 'mark.svg');
  if (!existsSync(markPath)) {
    throw new Error(
      "logo/mark.svg is missing. It holds the product's shape: see the handbook's page on logos"
    );
  }
  const source = readFileSync(markPath);
  const inner = readMark(source.toString('utf8'));
  const product = productOf(root, tools.knows);
  const paint = tools.paint(product);
  await bounds(tools.sharp, inner);
  const apps = appsOf(root);
  if (apps.length === 0) {
    throw new Error(
      'found no app to make it for. It looks for apps/*/package.json that need next or expo'
    );
  }
  const drawing: Drawing = {
    inner,
    paint,
    png: (svg, solid = false) => {
      const picture = tools.sharp(Buffer.from(svg));
      return (solid ? picture.removeAlpha() : picture)
        .png({ compressionLevel: 9, adaptiveFiltering: false })
        .toBuffer();
    },
  };
  if (product === undefined) {
    write(
      `zigordev logo: @zigordev/tokens has no colours for ${nameOf(root) ?? 'this product'}, so the logo wears the default ones\n`
    );
  }
  write(`zigordev logo: logo/mark.svg in ${paint.ink}, on ${paint.tile}\n`);
  const files: Record<string, string> = {};
  for (const app of apps) {
    for (const output of outputs(root, app)) {
      const data = await output.make(drawing);
      const path = join(root, output.path);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, data);
      files[output.path] = hash(data);
      write(`  ${output.path}\n`);
    }
  }
  const record = {
    maker,
    mark: hash(source),
    ...(product === undefined ? {} : { product }),
    tile: paint.tile,
    ink: paint.ink,
    files,
  };
  writeFileSync(join(root, 'logo', 'made.json'), `${JSON.stringify(record, null, 2)}\n`);
  const count = Object.keys(files).length;
  write(
    `zigordev logo: ${count} ${count === 1 ? 'file' : 'files'} written, and logo/made.json records them\n`
  );
}
