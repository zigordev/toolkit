import { TraceFlags, trace } from '@opentelemetry/api';
import { type DestinationStream, destination, type Logger, pino } from 'pino';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LoggerOptions {
  readonly service: string;
  readonly release?: string | undefined;
  readonly level?: LogLevel | undefined;
  readonly destination?: DestinationStream;
}

export type { Logger };

const redactedPaths = [
  'password',
  'token',
  'secret',
  'authorization',
  'cookie',
  '*.password',
  '*.token',
  '*.secret',
  '*.authorization',
  '*.cookie',
  'headers.authorization',
  'headers.cookie',
];

function traceFields(): Record<string, string> {
  const span = trace.getActiveSpan();
  if (span === undefined) {
    return {};
  }
  const context = span.spanContext();
  if ((context.traceFlags & TraceFlags.SAMPLED) === 0) {
    return {};
  }
  return { traceId: context.traceId, spanId: context.spanId };
}

export interface ErrorFields {
  readonly name: string;
  readonly message: string;
  readonly stack?: string;
}

const queryMark = 'Failed query: ';
const valuesMark = 'params: ';
const frameMark = '\n    at ';

export function withoutQueryValues(text: string): string {
  const query = text.indexOf(queryMark);
  const values = query === -1 ? -1 : text.indexOf(valuesMark, query);
  return values === -1 ? text : `${text.slice(0, values)}${valuesMark}[redacted]`;
}

function stackWithout(stack: unknown, original: string, redacted: string): string | undefined {
  if (typeof stack !== 'string') {
    return undefined;
  }
  const start = stack.indexOf(original);
  if (start === -1) {
    return undefined;
  }
  const rest = stack.slice(start + original.length);
  return rest === '' || rest.startsWith(frameMark)
    ? `${stack.slice(0, start)}${redacted}${rest}`
    : undefined;
}

export function errorFields(error: Error): ErrorFields {
  const { name, message, stack } = error;
  const redacted = typeof message === 'string' ? withoutQueryValues(message) : message;
  if (redacted === message) {
    return stack === undefined ? { name, message } : { name, message, stack };
  }
  const kept = stackWithout(stack, message, redacted);
  return kept === undefined
    ? { name, message: redacted }
    : { name, message: redacted, stack: kept };
}

function serializeError(value: unknown): unknown {
  return value instanceof Error ? errorFields(value) : value;
}

function serializeMessage(value: unknown): unknown {
  return typeof value === 'string' ? withoutQueryValues(value) : value;
}

export function createLogger(options: LoggerOptions): Logger {
  return pino(
    {
      level: options.level ?? 'info',
      messageKey: 'message',
      errorKey: 'error',
      base: options.release
        ? { service: options.service, release: options.release }
        : { service: options.service },
      timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
      formatters: { level: (label) => ({ level: label }) },
      serializers: { error: serializeError, err: serializeError, message: serializeMessage },
      mixin: traceFields,
      redact: { paths: redactedPaths, censor: '[redacted]' },
    },
    options.destination ?? destination({ fd: 1, sync: true })
  );
}

export function createProcessLogger(): Logger {
  return createLogger({
    service: process.env.OTEL_SERVICE_NAME || 'unknown_service',
    release: process.env.OTEL_SERVICE_VERSION || undefined,
    level: 'debug',
  });
}
