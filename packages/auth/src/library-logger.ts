import { errorFields, type Logger } from '@zigordev/otel';

export type LibraryLogLevel = 'debug' | 'info' | 'success' | 'warn' | 'error';

export interface MaskedError {
  readonly name: string;
  readonly message: string;
  readonly stack?: string;
}

const inAddress = String.raw`[^\s@<>()[\]"',;:]`;
const emailAddress = new RegExp(
  String.raw`(?<!${inAddress})${inAddress}+@${inAddress}+\.${inAddress}+`,
  'g'
);

const keptAtEachEnd = 4096;

export function maskEmails(text: string): string {
  return text.replace(emailAddress, '[email]');
}

function loggedText(text: string): string {
  const masked = maskEmails(text);
  const cut = masked.length - 2 * keptAtEachEnd;
  if (cut <= 0) {
    return masked;
  }
  const beginning = masked.slice(0, keptAtEachEnd);
  const end = masked.slice(-keptAtEachEnd);
  return `${beginning}[${cut} characters cut]${end}`.toWellFormed();
}

export function maskedError(error: unknown): MaskedError {
  if (error instanceof Error) {
    const { name, message, stack } = errorFields(error);
    return {
      name,
      message: loggedText(message),
      ...(stack === undefined ? {} : { stack: loggedText(stack) }),
    };
  }
  return { name: 'Error', message: loggedText(String(error)) };
}

function fieldsOf(message: unknown, args: readonly unknown[]) {
  if (typeof message !== 'string') {
    const error = maskedError(message);
    return { message: error.name, error };
  }
  const cause = args.find((arg) => arg instanceof Error);
  return {
    message: loggedText(message),
    ...(cause === undefined ? {} : { error: maskedError(cause) }),
  };
}

export function libraryLogger(logger: Logger) {
  return {
    level: 'debug' as const,
    log(level: LibraryLogLevel, message: unknown, ...args: unknown[]): void {
      const fields = fieldsOf(message, args);
      if (level === 'error') {
        logger.error({ event: 'auth.library_error', ...fields });
      } else if (level === 'warn') {
        logger.warn({ event: 'auth.library_warning', ...fields });
      } else {
        logger.debug({ event: 'auth.library_debug', ...fields });
      }
    },
  };
}
