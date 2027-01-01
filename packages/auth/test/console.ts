import { format } from 'node:util';
import { vi } from 'vitest';

export function watchConsole(): string[] {
  const printed: string[] = [];
  for (const method of ['debug', 'log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, method).mockImplementation((...values: unknown[]) => {
      printed.push(format(...values));
    });
  }
  return printed;
}
