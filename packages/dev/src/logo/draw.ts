export interface Paint {
  readonly tile: string;
  readonly ink: string;
}

export const corner = 10.8;
export const homeScale = 0.64;
export const tabScale = 0.74;
export const androidScale = (homeScale * 72) / 108;

function number(value: number): string {
  return String(Number(value.toFixed(4)));
}

function frame(size: number | undefined, width = 48, height = 48): string {
  const box = `viewBox="0 0 ${width} ${height}"`;
  return size === undefined
    ? `<svg xmlns="http://www.w3.org/2000/svg" ${box}>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${number((size * height) / width)}" ${box}>`;
}

function shape(inner: string, ink: string, scale: number, x: number, y: number): string {
  return `<g transform="translate(${number(x)} ${number(y)}) scale(${number(scale)})" color="${ink}" fill="currentColor">${inner}</g>`;
}

function centred(inner: string, ink: string, scale: number): string {
  return shape(inner, ink, scale, 24 - 24 * scale, 24 - 24 * scale);
}

export function onTile(
  inner: string,
  paint: Paint,
  options: { readonly size?: number; readonly scale: number; readonly radius: number }
): string {
  return `${frame(options.size)}<rect width="48" height="48" rx="${number(options.radius)}" fill="${paint.tile}"/>${centred(inner, paint.ink, options.scale)}</svg>`;
}

export function alone(inner: string, ink: string, size: number, scale: number): string {
  return `${frame(size)}${centred(inner, ink, scale)}</svg>`;
}

export function banner(inner: string, paint: Paint, width: number, height: number): string {
  const side = (height * 4) / 7;
  const scale = side / 48;
  return `${frame(width, width, height)}<rect width="${width}" height="${height}" fill="${paint.tile}"/>${shape(inner, paint.ink, scale, (width - side) / 2, (height - side) / 2)}</svg>`;
}

export function icon(pictures: readonly { readonly size: number; readonly png: Buffer }[]): Buffer {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let offset = head.length;
  pictures.forEach(({ size, png }, index) => {
    const entry = 6 + 16 * index;
    head.writeUInt8(size >= 256 ? 0 : size, entry);
    head.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    head.writeUInt8(0, entry + 2);
    head.writeUInt8(0, entry + 3);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(png.length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...pictures.map(({ png }) => png)]);
}
