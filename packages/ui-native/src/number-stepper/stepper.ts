export interface StepperBounds {
  readonly min?: number | undefined;
  readonly max?: number | undefined;
  readonly step: number;
}

export type StepDirection = 1 | -1;

const wholeNumbers: Intl.NumberFormatOptions = { maximumFractionDigits: 0 };

const readable = /^-?(?:\d+[.,]?\d*|[.,]\d+)$/;

export function numberFormat(
  step: number,
  format: Intl.NumberFormatOptions | undefined,
  locale: string | undefined
): Intl.NumberFormat {
  const shape = format ?? (Number.isInteger(step) ? wholeNumbers : undefined);
  return new Intl.NumberFormat(locale, shape);
}

export function decimalsOf(numbers: Intl.NumberFormat): number {
  const { style, maximumFractionDigits = 3 } = numbers.resolvedOptions();
  return style === 'percent' ? maximumFractionDigits + 2 : maximumFractionDigits;
}

export function clamp(value: number, bounds: StepperBounds): number {
  const low = bounds.min ?? Number.NEGATIVE_INFINITY;
  const high = bounds.max ?? Number.POSITIVE_INFINITY;
  return Math.min(Math.max(value, low), high);
}

function placesOf(value: number): number {
  return String(value).split('.')[1]?.length ?? 0;
}

export function stepped(
  value: number | null,
  direction: StepDirection,
  bounds: StepperBounds
): number {
  if (value === null) {
    return clamp(bounds.min ?? 0, bounds);
  }
  const places = Math.max(placesOf(value), placesOf(bounds.step));
  return clamp(Number((value + direction * bounds.step).toFixed(places)), bounds);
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

export function parsed(
  text: string,
  bounds: StepperBounds,
  decimals: number
): number | null | undefined {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  if (!readable.test(trimmed)) {
    return undefined;
  }
  const number = Number(trimmed.replace(',', '.'));
  return clamp(Number(number.toFixed(decimals)), bounds);
}

export function shown(value: number | null, numbers: Intl.NumberFormat): string {
  return value === null ? '' : numbers.format(value);
}

export function plain(value: number | null, numbers: Intl.NumberFormat): string {
  if (value === null) {
    return '';
  }
  return numbers.format(1.1).includes(',') ? String(value).replace('.', ',') : String(value);
}
