import type { Authenticate } from '@zigordev/api';
import type { AuthEmail, AuthEmailSender } from '@zigordev/auth';
import {
  accountExists,
  deleteAccount,
  deleteAccountCode,
  type Email,
  type EmailProduct,
  type Language,
  languages,
  resetPassword,
  resetPasswordCode,
  verifyEmail,
  verifyEmailCode,
} from '@zigordev/email';
import { addToOutbox, type Database } from '@zigordev/events';
import { type EmailRequest, emailRequested } from '@zigordev/notifications-events';
import type { Logger } from '@zigordev/otel';
import { firstLanguage } from '../product.ts';
import { recipientOf, requestIdOf } from './emails.ts';

export function anyOf(...ways: readonly Authenticate[]): Authenticate {
  return async (request) => {
    for (const way of ways) {
      const principal = await way(request);
      if (principal !== undefined) {
        return principal;
      }
    }
    return undefined;
  };
}

export function languageFrom(acceptLanguage: string | null | undefined): Language {
  const asked = (acceptLanguage ?? '')
    .split(',')
    .map((part) => part.split(';')[0]?.trim().split('-')[0]?.toLowerCase() ?? '');
  return (
    asked.find((tag): tag is Language => (languages as readonly string[]).includes(tag)) ??
    firstLanguage
  );
}

export function languageOf(request: Request | undefined): Language {
  return languageFrom(request?.headers.get('accept-language'));
}

const linkEmails = {
  'verify-email': { withLink: verifyEmail, withCode: verifyEmailCode },
  'reset-password': { withLink: resetPassword, withCode: resetPasswordCode },
  'delete-account': { withLink: deleteAccount, withCode: deleteAccountCode },
} as const;

export function emailOf(message: AuthEmail, product: EmailProduct): Email {
  const lang = languageOf(message.request);
  if (message.kind === 'account-exists') {
    return accountExists({ lang, product });
  }
  const { withLink, withCode } = linkEmails[message.kind];
  return message.code === undefined
    ? withLink({ lang, product, link: message.url })
    : withCode({ lang, product, code: message.code });
}

export function authEmailRequest(message: AuthEmail, product: EmailProduct): EmailRequest {
  const email = emailOf(message, product);
  return {
    to: recipientOf(message.to, message.name),
    subject: email.subject,
    html: email.html,
    text: email.text,
    tags: { template: message.kind, locale: languageOf(message.request) },
  };
}

export interface AuthEmailsOptions {
  readonly db: Database;
  readonly app: string;
  readonly topic: string;
  readonly product: EmailProduct;
  readonly logger: Logger;
}

export function sendAuthEmails(options: AuthEmailsOptions): AuthEmailSender {
  const { db, app, topic, product, logger } = options;
  return async (message) => {
    const request = await addToOutbox(db, {
      topic,
      event: emailRequested,
      data: authEmailRequest(message, product),
      id: requestIdOf(app, message.idempotencyKey),
    });
    logger.info({ event: 'email.requested', requestId: request.id, template: message.kind });
  };
}
