export interface StepperBounds {
  readonly min?: number | undefined;
  readonly max?: number | undefined;
  readonly step: number;
}

export type StepDirection = 1 | -1;

const wholeNumbers: Intl.NumberFormatOptions = { maximumFractionDigits: 0 };

export function clamp(value: number, bounds: StepperBounds): number {
  const low = bounds.min ?? Number.NEGATIVE_INFINITY;
  const high = bounds.max ?? Number.POSITIVE_INFINITY;
  return Math.min(Math.max(value, low), high);
}

export function stepped(
  value: number | null,
  direction: StepDirection,
  bounds: StepperBounds
): number {
  if (value === null) {
    return clamp(bounds.min ?? 0, bounds);
  }
  return clamp(value + direction * bounds.step, bounds);
}

export function canStep(
  value: number | null,
  direction: StepDirection,
  bounds: StepperBounds
): boolean {
  if (value === null) {
    return true;
  }
  const edge = direction === 1 ? bounds.max : bounds.min;
  return edge === undefined || (direction === 1 ? value < edge : value > edge);
}

export function parsed(text: string, bounds: StepperBounds): number | null | undefined {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  if (!/^-?\d+$/.test(trimmed)) {
    return undefined;
  }
  return clamp(Number(trimmed), bounds);
}

export function shown(
  value: number | null,
  format: Intl.NumberFormatOptions | undefined,
  locale: string | undefined
): string {
  if (value === null) {
    return '';
  }
  return new Intl.NumberFormat(locale, format ?? wholeNumbers).format(value);
}
