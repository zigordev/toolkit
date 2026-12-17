export function widthOf(value: number, max: number): string {
  const share = value / max;
  return `${share > 0 ? Math.round(Math.min(share, 1) * 10000) / 100 : 0}%`;
}
