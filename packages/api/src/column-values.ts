import type { AnyColumn } from 'drizzle-orm';
import type { CursorValue } from './pagination.ts';

type Check = (text: string) => boolean;

const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const whole = /^-?\d{1,19}$/;
const decimal = /^-?\d+(?:\.\d+)?(?:e[+-]?\d{1,3})?$/i;
const notFinite = new Set(['NaN', 'Infinity', '-Infinity']);

const day = String.raw`(?!0000)(\d{4,7})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])`;
const time = String.raw`(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?`;
const zone = String.raw`Z|[+-](?:0\d|1[0-5])(?::[0-5]\d){0,2}`;
const moment = new RegExp(`^${day}(?:[ T]${time}(?:${zone})?)?( BC)?$`);
const endless = new Set(['infinity', '-infinity']);

function isMoment(lastYear: number): Check {
  return (text) => {
    const [, writtenYear, month, dayOfMonth, beforeChrist] = moment.exec(text) ?? [];
    const year = beforeChrist === undefined ? Number(writtenYear) : 1 - Number(writtenYear);
    const lastDay = new Date(Date.UTC(2000 + (year % 400), Number(month), 0)).getUTCDate();
    const exists = year > -4713 && year <= lastYear && Number(dayOfMonth) <= lastDay;
    return exists || endless.has(text);
  };
}

function isWhole(bits: 16 | 32 | 64): Check {
  return (text) => whole.test(text) && BigInt.asIntN(bits, BigInt(text)) === BigInt(text);
}

function isNumeric(text: string): boolean {
  return decimal.test(text) || notFinite.has(text);
}

function isFloat(round: (value: number) => number): Check {
  return (text) => {
    const value = round(Number(text));
    const vanished = value === 0 && /^[^e]*[1-9]/i.test(text);
    return notFinite.has(text) || (decimal.test(text) && Number.isFinite(value) && !vanished);
  };
}

const checks = new Map<string, Check>([
  ['text', () => true],
  ['varchar', () => true],
  ['char', () => true],
  ['uuid', (text) => uuid.test(text)],
  ['timestamp with time zone', isMoment(294_275)],
  ['timestamp', isMoment(294_275)],
  ['date', isMoment(5_874_897)],
  ['smallint', isWhole(16)],
  ['smallserial', isWhole(16)],
  ['integer', isWhole(32)],
  ['serial', isWhole(32)],
  ['bigint', isWhole(64)],
  ['bigserial', isWhole(64)],
  ['numeric', isNumeric],
  ['real', isFloat(Math.fround)],
  ['double precision', isFloat((value) => value)],
  ['boolean', (text) => text === 'true' || text === 'false'],
]);

export function columnHolds(column: AnyColumn, value: CursorValue): boolean {
  if (value === null) {
    return true;
  }
  const text = String(value);
  if (text.includes('\0')) {
    return false;
  }
  const type = column.getSQLType().replace(/ ?\(.+?\)/, '');
  return checks.get(type)?.(text) ?? column.enumValues?.includes(text) ?? true;
}
