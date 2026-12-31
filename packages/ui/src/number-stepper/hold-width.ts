import type { PointerEvent } from 'react';

const longestTapMs = 600;

export function holdWidth({ currentTarget }: PointerEvent<HTMLElement>): void {
  const field = currentTarget.parentElement?.querySelector('.ds-number-stepper__field');
  if (!field) return;
  const { width } = getComputedStyle(field);
  field.animate({ minWidth: [width, width] }, longestTapMs);
}
