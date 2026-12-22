import { context, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { AlwaysOffSampler, AlwaysOnSampler, TracerProvider } from '@opentelemetry/sdk-trace';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createLogger, errorFields, type LoggerOptions } from './index.ts';
import { createProcessLogger } from './logger.ts';

interface LineStream {
  readonly lines: string[];
  write(line: string): void;
}

function lineStream(): LineStream {
  const lines: string[] = [];
  return {
    lines,
    write(line: string) {
      lines.push(line);
    },
  };
}

function records(stream: LineStream): Record<string, unknown>[] {
  return stream.lines.map((line) => JSON.parse(line) as Record<string, unknown>);
}

function setup(options: Partial<LoggerOptions> = {}) {
  const output = lineStream();
  const logger = createLogger({
    service: 'toolkit-test',
    release: '1.2.3',
    destination: output,
    ...options,
  });
  return { logger, output };
}

beforeAll(() => {
  context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
});

afterAll(() => {
  context.disable();
});

describe('createLogger', () => {
  it('writes one JSON record per line in the agreed shape', () => {
    const { logger, output } = setup();

    logger.info('hello');

    const [record] = records(output);
    expect(record).toEqual({
      level: 'info',
      timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/),
      service: 'toolkit-test',
      release: '1.2.3',
      message: 'hello',
    });
    expect(output.lines[0]?.endsWith('\n')).toBe(true);
  });

  it('puts the fields it is given at the top level', () => {
    const { logger, output } = setup();

    logger.info({ event: 'pool.created', poolId: 'p1', context: 'PoolService' });

    expect(records(output)[0]).toMatchObject({
      event: 'pool.created',
      poolId: 'p1',
      context: 'PoolService',
    });
  });

  it('leaves release out when it is unknown', () => {
    const { logger, output } = setup({ release: undefined });

    logger.info('hello');

    expect(records(output)[0]).not.toHaveProperty('release');
  });

  it('filters below the configured level and defaults to info', () => {
    const quiet = setup({ level: 'warn' });
    quiet.logger.info('dropped');
    quiet.logger.warn('kept');
    const normal = setup({ level: undefined });
    normal.logger.debug('dropped');
    normal.logger.info('kept');

    expect(records(quiet.output).map((record) => record.message)).toEqual(['kept']);
    expect(records(normal.output).map((record) => record.message)).toEqual(['kept']);
  });

  it('writes every level to the one stream, in order', () => {
    const { logger, output } = setup({ level: 'debug' });

    logger.debug('a');
    logger.info('b');
    logger.warn('c');
    logger.error('d');

    expect(records(output).map((record) => [record.level, record.message])).toEqual([
      ['debug', 'a'],
      ['info', 'b'],
      ['warn', 'c'],
      ['error', 'd'],
    ]);
  });

  it('serializes an error as name, message and stack', () => {
    const { logger, output } = setup();

    logger.error({ event: 'payment.failed', error: new TypeError('boom') });

    expect(records(output)[0]).toMatchObject({
      event: 'payment.failed',
      error: {
        name: 'TypeError',
        message: 'boom',
        stack: expect.stringContaining('TypeError: boom'),
      },
    });
  });

  it('writes the values of a failed query as redacted, in the message and in the stack', () => {
    const { logger, output } = setup();
    const query = 'insert into "messages" ("name", "body") values ($1, $2)';

    logger.error({
      event: 'request.failed',
      error: new Error(`Failed query: ${query}\nparams: Ada Lovelace,a first line\na second line`),
    });

    expect(output.lines[0]).not.toMatch(/Ada Lovelace|a first line|a second line/);
    expect(records(output)[0]).toMatchObject({
      error: {
        name: 'Error',
        message: `Failed query: ${query}\nparams: [redacted]`,
        stack: expect.stringMatching(
          /^Error: Failed query: insert into .+\nparams: \[redacted\]\n {4}at /
        ),
      },
    });
  });

  it('redacts the values of a failed query that another error quotes', () => {
    const { logger, output } = setup();

    logger.error({
      error: new Error('Could not save the message. Failed query: select $1\nparams: Ada Lovelace'),
    });

    expect(output.lines[0]).not.toContain('Ada Lovelace');
    expect(records(output)[0]).toMatchObject({
      error: { message: 'Could not save the message. Failed query: select $1\nparams: [redacted]' },
    });
  });

  it('redacts the values of a failed query in the message of the line, and nothing else', () => {
    const { logger, output } = setup();

    logger.warn('Failed query: select $1\nparams: Ada Lovelace');
    logger.error({ message: 'Failed query: select $1\nparams: Grace Hopper' });
    logger.info('Saved the message');
    logger.info({ message: 42 });

    expect(records(output).map((record) => record.message)).toEqual([
      'Failed query: select $1\nparams: [redacted]',
      'Failed query: select $1\nparams: [redacted]',
      'Saved the message',
      42,
    ]);
  });

  it('writes an error under err as it writes one under error, without its other fields', () => {
    const { logger, output } = setup();
    const failure = Object.assign(new Error('Failed query: select $1\nparams: Ada Lovelace'), {
      query: 'select $1',
      params: ['Ada Lovelace'],
    });

    logger.error({ err: failure }, 'Request errored');

    expect(output.lines[0]).not.toContain('Ada Lovelace');
    expect(records(output)[0]).toMatchObject({
      message: 'Request errored',
      err: { name: 'Error', message: 'Failed query: select $1\nparams: [redacted]' },
    });
    expect(records(output)[0]?.err).not.toHaveProperty('params');
  });

  it.each([
    [
      'holds only the message',
      'Error: Failed query: select $1\nparams: Ada Lovelace',
      'Error: Failed query: select $1\nparams: [redacted]',
    ],
    [
      'no longer holds the message',
      'Error: an older text on Ada Lovelace\n    at somewhere',
      undefined,
    ],
    [
      'holds more than the message',
      'Error: Failed query: select $1\nparams: Ada Lovelace,Grace Hopper\n    at somewhere',
      undefined,
    ],
    ['is missing', undefined, undefined],
  ])(
    'keeps the stack of a failed query only where it can redact it, when the stack %s',
    (_, stack, kept) => {
      const failure = new Error('Failed query: select $1\nparams: Ada Lovelace');
      failure.stack = stack;

      expect(errorFields(failure)).toEqual({
        name: 'Error',
        message: 'Failed query: select $1\nparams: [redacted]',
        ...(kept === undefined ? {} : { stack: kept }),
      });
    }
  );

  it('leaves an error as it is when it holds no values of a failed query', () => {
    const plain = new Error('Failed query: select 1');
    const bare = new Error('no stack');
    bare.stack = undefined;
    const odd = new Error('placeholder');
    Reflect.set(odd, 'message', 42);

    expect(errorFields(plain)).toEqual({
      name: 'Error',
      message: 'Failed query: select 1',
      stack: plain.stack,
    });
    expect(errorFields(bare)).toEqual({ name: 'Error', message: 'no stack' });
    expect(errorFields(odd)).toMatchObject({ name: 'Error', message: 42 });
  });

  it('passes a non-error value under error through unchanged', () => {
    const { logger, output } = setup();

    logger.error({ error: 'plain text' });

    expect(records(output)[0]).toMatchObject({ error: 'plain text' });
  });

  it('blanks the fields that are named like a secret', () => {
    const { logger, output } = setup();

    logger.info({
      password: 'p',
      user: { token: 't', name: 'kept' },
      headers: { authorization: 'Bearer x', cookie: 'c' },
    });

    expect(records(output)[0]).toMatchObject({
      password: '[redacted]',
      user: { token: '[redacted]', name: 'kept' },
      headers: { authorization: '[redacted]', cookie: '[redacted]' },
    });
  });

  it('names the trace and span of a sampled active span', () => {
    const { logger, output } = setup();
    const span = new TracerProvider({ sampler: new AlwaysOnSampler() })
      .getTracer('test')
      .startSpan('work');

    context.with(trace.setSpan(context.active(), span), () => logger.info('inside'));
    logger.info('outside');
    span.end();

    const [inside, outside] = records(output);
    expect(inside).toMatchObject({
      traceId: span.spanContext().traceId,
      spanId: span.spanContext().spanId,
    });
    expect(outside).not.toHaveProperty('traceId');
  });

  it('leaves the trace out when the span was not sampled', () => {
    const { logger, output } = setup();
    const span = new TracerProvider({ sampler: new AlwaysOffSampler() })
      .getTracer('test')
      .startSpan('work');

    context.with(trace.setSpan(context.active(), span), () => logger.info('inside'));
    span.end();

    expect(records(output)[0]).not.toHaveProperty('traceId');
  });

  it('writes to standard output when no stream is given', () => {
    const logger = createLogger({ service: 'toolkit-test', level: 'error' });

    expect(() => logger.info('filtered out')).not.toThrow();
  });
});

describe('createProcessLogger', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('names the service and its version from the environment, and lets every level through', () => {
    vi.stubEnv('OTEL_SERVICE_NAME', 'gpool-api');
    vi.stubEnv('OTEL_SERVICE_VERSION', '1f3a9c2');

    const logger = createProcessLogger();

    expect(logger.bindings()).toEqual({ service: 'gpool-api', release: '1f3a9c2' });
    expect(logger.level).toBe('debug');
  });

  it('still makes a logger when the service has no name and no version', () => {
    vi.stubEnv('OTEL_SERVICE_NAME', '');
    vi.stubEnv('OTEL_SERVICE_VERSION', '');

    expect(createProcessLogger().bindings()).toEqual({ service: 'unknown_service' });
  });
});
