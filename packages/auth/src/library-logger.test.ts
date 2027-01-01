import { createLogger } from '@zigordev/otel';
import { DrizzleQueryError } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { littleWork, measured } from '../test/work.ts';
import { libraryLogger, maskEmails, maskedError } from './library-logger.ts';

function setup() {
  const records: Record<string, unknown>[] = [];
  const stream = { write: (line: string) => records.push(JSON.parse(line)) };
  const logger = createLogger({
    service: 'toolkit-auth-test',
    level: 'debug',
    destination: stream,
  });
  return { records, log: libraryLogger(logger) };
}

describe('maskEmails', () => {
  it('replaces every email address and leaves the rest', () => {
    expect(maskEmails('Sign-up attempt for existing email: Ada.L+pools@Example.co.uk')).toBe(
      'Sign-up attempt for existing email: [email]'
    );
    expect(maskEmails('Key (email)=(a@b.io) already exists, see <x@y.dev>')).toBe(
      'Key (email)=([email]) already exists, see <[email]>'
    );
    expect(maskEmails('Invalid origin: https://evil.example.net')).toBe(
      'Invalid origin: https://evil.example.net'
    );
  });

  it.each([
    ['x@ada@example.com', 'x@[email]'],
    ['ada@example.com@x', '[email]@x'],
    ['https://x.dev/?to=ada@example.com&from=a', 'https:[email]'],
    ['ada@example', 'ada@example'],
    ['ada@example.', 'ada@example.'],
    ['ada @example.com', 'ada @example.com'],
    ['Ñandú@例え.jp\u00a0and the rest', '[email]\u00a0and the rest'],
  ])('reads %s as %s', (text, masked) => {
    expect(maskEmails(text)).toBe(masked);
  });

  it.each([
    ['a long address', `https://evil.example/${'a/b.c-d_e+f%41?é=~&'.repeat(4000)}`],
    ['a long name before an @', `${'a'.repeat(80_000)}@`],
    ['a long host without a dot', `ada@${'a'.repeat(80_000)}`],
  ])('reads %s with little work', async (_shape, text) => {
    const { milliseconds } = await measured(() => maskEmails(text));

    expect(milliseconds).toBeLessThan(littleWork);
  });
});

describe('maskedError', () => {
  it('keeps the name, and masks the message and the stack', () => {
    const error = new TypeError('no user ada@example.com');

    const masked = maskedError(error);

    expect(masked.name).toBe('TypeError');
    expect(masked.message).toBe('no user [email]');
    expect(masked.stack).not.toMatch(/ada@example\.com/);
  });

  it('writes the values of a failed query as redacted', () => {
    const query = 'insert into "session" ("token", "ip_address", "user_agent") values ($1, $2, $3)';
    const error = new DrizzleQueryError(
      query,
      ['a-session-token', '203.0.113.7', 'Mozilla/5.0 of ada@example.com'],
      new Error('duplicate key value violates unique constraint "session_token_key"')
    );

    const masked = maskedError(error);

    expect(masked.message).toBe(`Failed query: ${query}\nparams: [redacted]`);
    expect(masked.stack).toContain('params: [redacted]');
    expect(JSON.stringify(masked)).not.toMatch(
      /a-session-token|203\.0\.113\.7|Mozilla|example\.com/
    );
  });

  it('leaves the stack out when the error has none', () => {
    const error = new Error('no stack');
    error.stack = undefined;

    expect(maskedError(error)).toEqual({ name: 'Error', message: 'no stack' });
  });

  it('describes a thrown value that is not an Error, and cuts it when it is long', () => {
    expect(maskedError('failed for ada@example.com')).toEqual({
      name: 'Error',
      message: 'failed for [email]',
    });
    expect(maskedError('a'.repeat(8292)).message).toMatch(/^a{4096}\[100 characters cut\]a{4096}$/);
  });

  it('cuts a long message, and keeps the calls that led to the error', () => {
    const masked = maskedError(new Error(`Unexpected type ${'a'.repeat(40_000)}`));

    expect(masked.message).toMatch(/^Unexpected type a+\[31824 characters cut\]a+$/);
    expect(masked.stack).toMatch(
      /^Error: Unexpected type a+\[\d+ characters cut\]a+\n {4}at .*library-logger\.test\.ts/
    );
    expect(masked.stack?.length).toBeLessThan(8300);
  });

  it('keeps an error of ordinary length whole', () => {
    const error = new Error(`Failed query: select ${'"a_column", '.repeat(100)}"id" from "users"`);

    expect(maskedError(error)).toEqual({
      name: 'Error',
      message: error.message,
      stack: maskEmails(error.stack ?? ''),
    });
  });
});

describe('libraryLogger', () => {
  it('maps Better Auth levels onto events and drops arguments that are not errors', () => {
    const { records, log } = setup();

    log.log('error', 'Failed to create user', new Error('dup ada@example.com'), {
      email: 'ada@example.com',
    });
    log.log('warn', 'Reset Password: User not found');
    log.log('info', 'Sign-up attempt for existing email: ada@example.com');
    log.log('success', 'done');
    log.log('debug', 'detail');

    expect(log.level).toBe('debug');
    expect(records.map((record) => [record.level, record.event])).toEqual([
      ['error', 'auth.library_error'],
      ['warn', 'auth.library_warning'],
      ['debug', 'auth.library_debug'],
      ['debug', 'auth.library_debug'],
      ['debug', 'auth.library_debug'],
    ]);
    expect(records[0]).toMatchObject({
      message: 'Failed to create user',
      error: { message: 'dup [email]' },
    });
    expect(JSON.stringify(records)).not.toMatch(/ada@example\.com/);
  });

  it('takes an error, or whatever was thrown, in the place of the message', () => {
    const { records, log } = setup();

    log.log('error', new TypeError('no sessions of ada@example.com'));
    log.log('warn', undefined);

    expect(records).toEqual([
      expect.objectContaining({
        event: 'auth.library_error',
        message: 'TypeError',
        error: {
          name: 'TypeError',
          message: 'no sessions of [email]',
          stack: expect.stringMatching(/^TypeError: no sessions of \[email\]\n {4}at /),
        },
      }),
      expect.objectContaining({
        event: 'auth.library_warning',
        message: 'Error',
        error: { name: 'Error', message: 'undefined' },
      }),
    ]);
  });

  it('keeps the beginning and the end of a long message', () => {
    const { records, log } = setup();

    log.log('error', `Invalid callbackURL: https://evil.example/${'a'.repeat(40_000)}/the-end`);
    log.log('error', 'b'.repeat(8192));

    expect(records[0]?.message).toMatch(
      /^Invalid callbackURL: https:\/\/evil\.example\/a+\[31858 characters cut\]a+\/the-end$/
    );
    expect(records[1]?.message).toBe('b'.repeat(8192));
  });

  it('masks an address before it cuts, so no piece of one is left', () => {
    const { records, log } = setup();
    const addresses = 'ada@example.com '.repeat(2000);

    for (let moved = 0; moved < 16; moved += 1) {
      log.log('error', `${'-'.repeat(moved)} ${addresses}`);
    }

    expect(records).toHaveLength(16);
    for (const { message } of records) {
      expect(message).toMatch(/characters cut/);
      expect(message).not.toMatch(/ada|example/);
    }
  });

  it('leaves no half of an emoji where it cuts', () => {
    const { records, log } = setup();

    log.log('error', '\u{1f600}'.repeat(10_000));
    log.log('error', `a${'\u{1f600}'.repeat(10_000)}`);

    expect(records.map(({ message }) => (message as string).isWellFormed())).toEqual([true, true]);
  });
});
