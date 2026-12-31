import type { FastifyRequest } from 'fastify';
import type { validatorCompiler } from 'fastify-type-provider-zod';
import { type FieldError, invalidFields } from './problems.ts';

type ValidatorCompiler = typeof validatorCompiler;

const mostNamed = 20;
const zeroByteRefusals = new Set<unknown>(['22021', '22P05']);

function holdsZeroByte(value: unknown): boolean {
  return typeof value === 'string' && value.includes('\0');
}

function entriesOf(value: unknown): Iterable<[string | number, unknown]> {
  if (Array.isArray(value)) {
    return value.entries();
  }
  return typeof value === 'object' && value !== null && !ArrayBuffer.isView(value)
    ? Object.entries(value)
    : [];
}

function zeroBytesIn(location: FieldError['in'], data: unknown): FieldError[] {
  const pointers = holdsZeroByte(data) ? [''] : [];
  const insides = new Map<unknown, string>([[data, '']]);
  for (const [inside, pointer] of insides) {
    for (const [key, value] of entriesOf(inside)) {
      const place = `${pointer}/${key}`;
      if (holdsZeroByte(key) || holdsZeroByte(value)) {
        pointers.push(place);
      } else if (typeof value === 'object') {
        insides.set(value, place);
      }
    }
  }
  return pointers.slice(0, mostNamed).map((pointer) => ({
    in: location,
    pointer,
    code: 'zero_byte',
    detail: 'holds a zero byte (U+0000), which no text may hold',
  }));
}

export function refuseZeroBytes(compile: ValidatorCompiler): ValidatorCompiler {
  return (route) => {
    const validate = compile(route);
    return (data) => {
      const result = validate(data);
      if (typeof result !== 'object' || !('value' in result)) {
        return result;
      }
      const errors = zeroBytesIn(route.httpPart as FieldError['in'], result.value);
      return errors.length === 0 ? result : { error: invalidFields(errors) };
    };
  };
}

function isZeroByteRefusal(error: unknown): boolean {
  return (
    error instanceof Error &&
    (zeroByteRefusals.has(Reflect.get(error, 'code')) || isZeroByteRefusal(error.cause))
  );
}

export function zeroBytesBehind(error: unknown, request: FastifyRequest): FieldError[] {
  if (!isZeroByteRefusal(error)) {
    return [];
  }
  return [
    ...zeroBytesIn('params', request.params),
    ...zeroBytesIn('querystring', request.query),
    ...zeroBytesIn('body', request.body),
  ].slice(0, mostNamed);
}
