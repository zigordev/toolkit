import type { FastifyRequest } from 'fastify';
import type { validatorCompiler } from 'fastify-type-provider-zod';
import { type FieldError, invalidFields } from './problems.ts';

type ValidatorCompiler = typeof validatorCompiler;

interface Fault {
  readonly code: string;
  readonly detail: string;
  isIn(text: string): boolean;
  isRefusal(code: unknown, detail: unknown): boolean;
}

const mostNamed = 20;

const faults: readonly Fault[] = [
  {
    code: 'zero_byte',
    detail: 'holds a zero byte (U+0000), which no text may hold',
    isIn: (text) => text.includes('\0'),
    isRefusal: (code) => code === '22021' || code === '22P05',
  },
  {
    code: 'lone_surrogate',
    detail: 'holds half a character (a lone surrogate), which no text may hold',
    isIn: (text) => !text.isWellFormed(),
    isRefusal: (code, detail) => code === '22P02' && String(detail).includes('surrogate'),
  },
];

function faultIn(value: unknown, among: readonly Fault[]): Fault | undefined {
  return typeof value === 'string' ? among.find((fault) => fault.isIn(value)) : undefined;
}

function errorAt(location: FieldError['in'], pointer: string, { code, detail }: Fault): FieldError {
  return { in: location, pointer, code, detail };
}

function entriesOf(value: unknown): Iterable<[string | number, unknown]> {
  if (Array.isArray(value)) {
    return value.entries();
  }
  return typeof value === 'object' && value !== null && !ArrayBuffer.isView(value)
    ? Object.entries(value)
    : [];
}

function brokenTextsIn(
  location: FieldError['in'],
  data: unknown,
  among: readonly Fault[]
): FieldError[] {
  const whole = faultIn(data, among);
  const found = whole === undefined ? [] : [errorAt(location, '', whole)];
  const insides = new Map<unknown, string>([[data, '']]);
  for (const [inside, pointer] of insides) {
    for (const [key, value] of entriesOf(inside)) {
      if (found.length === mostNamed) {
        return found;
      }
      const place = `${pointer}/${key}`;
      const fault = faultIn(key, among) ?? faultIn(value, among);
      if (fault !== undefined) {
        found.push(errorAt(location, place, fault));
      } else if (typeof value === 'object') {
        insides.set(value, place);
      }
    }
  }
  return found;
}

export function refuseBrokenTexts(compile: ValidatorCompiler): ValidatorCompiler {
  return (route) => {
    const validate = compile(route);
    return (data) => {
      const result = validate(data);
      if (typeof result !== 'object' || !('value' in result)) {
        return result;
      }
      const errors = brokenTextsIn(route.httpPart as FieldError['in'], result.value, faults);
      return errors.length === 0 ? result : { error: invalidFields(errors) };
    };
  };
}

function refusedFaults(error: unknown): readonly Fault[] {
  if (!(error instanceof Error)) {
    return [];
  }
  const refused = faults.filter((fault) =>
    fault.isRefusal(Reflect.get(error, 'code'), Reflect.get(error, 'detail'))
  );
  return refused.length === 0 ? refusedFaults(error.cause) : refused;
}

export function brokenTextsBehind(error: unknown, request: FastifyRequest): FieldError[] {
  const refused = refusedFaults(error);
  if (refused.length === 0) {
    return [];
  }
  return [
    ...brokenTextsIn('params', request.params, refused),
    ...brokenTextsIn('querystring', request.query, refused),
    ...brokenTextsIn('body', request.body, refused),
  ].slice(0, mostNamed);
}
