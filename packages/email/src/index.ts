import { colorsOf, inColors } from './colors.ts';
import { type Email, fillEmail, type Language, type StandardMessage } from './fill.ts';
import { messages, messagesWithLogo } from './generated/messages.ts';
import { theme } from './generated/theme.ts';
import type { EmailProduct } from './product.ts';

export type {
  Email,
  EmailTemplate,
  Language,
  StandardMessage,
  StandardTemplates,
} from './fill.ts';
export { fillEmail, languages, placeholdersOf } from './fill.ts';
export type { EmailProduct } from './product.ts';

interface StandardOptions {
  readonly lang: Language;
  readonly product: string | EmailProduct;
  readonly link?: string;
}

function standardEmail(message: StandardMessage, { lang, product, link }: StandardOptions): Email {
  const values: Readonly<Record<string, string>> = link === undefined ? {} : { link };
  if (typeof product === 'string') {
    return fillEmail(inColors(messages[message][lang], theme.colors), { ...values, product });
  }
  const { name, displayName, site } = product;
  return fillEmail(inColors(messagesWithLogo[message][lang], colorsOf(name)), {
    ...values,
    product: displayName,
    site,
  });
}

export interface VerifyEmailOptions {
  readonly lang: Language;
  readonly product: string | EmailProduct;
  readonly link: string;
}

export function verifyEmail(options: VerifyEmailOptions): Email {
  return standardEmail('verifyEmail', options);
}

export interface ResetPasswordOptions {
  readonly lang: Language;
  readonly product: string | EmailProduct;
  readonly link: string;
}

export function resetPassword(options: ResetPasswordOptions): Email {
  return standardEmail('resetPassword', options);
}

export interface AccountExistsOptions {
  readonly lang: Language;
  readonly product: string | EmailProduct;
}

export function accountExists(options: AccountExistsOptions): Email {
  return standardEmail('accountExists', options);
}

export interface DeleteAccountOptions {
  readonly lang: Language;
  readonly product: string | EmailProduct;
  readonly link: string;
}

export function deleteAccount(options: DeleteAccountOptions): Email {
  return standardEmail('deleteAccount', options);
}
