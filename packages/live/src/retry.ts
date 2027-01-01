export interface LiveRetry {
  readonly firstMs: number;
  readonly maxMs: number;
}

export const defaultRetry: LiveRetry = { firstMs: 1_000, maxMs: 30_000 };

export function nextDelay(retry: LiveRetry, attempt: number, random: number): number {
  const ceiling = Math.min(retry.maxMs, retry.firstMs * 2 ** attempt);
  return Math.round(ceiling / 2 + (ceiling / 2) * random);
}
