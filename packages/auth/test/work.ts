export interface Measured<T> {
  readonly result: T;
  readonly milliseconds: number;
}

export const littleWork = 500;

export async function measured<T>(work: () => T | Promise<T>): Promise<Measured<T>> {
  const before = process.threadCpuUsage();
  const result = await work();
  const { user, system } = process.threadCpuUsage(before);
  return { result, milliseconds: (user + system) / 1000 };
}
