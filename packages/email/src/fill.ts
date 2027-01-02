export const languages = ['en', 'es'] as const;

export type Language = (typeof languages)[number];

export interface EmailTemplate {
  readonly subject: string;
  readonly html: string;
  readonly text: string;
}

export type Email = EmailTemplate;

export type StandardMessage =
  | 'verifyEmail'
  | 'resetPassword'
  | 'accountExists'
  | 'deleteAccount'
  | 'verifyEmailCode'
  | 'resetPasswordCode'
  | 'deleteAccountCode';

export type StandardTemplates = Record<StandardMessage, Record<Language, EmailTemplate>>;

export const logoPlace = '{{site}}/logo/email.png';

const placeholder = /\{\{([a-z][a-zA-Z0-9]*)\}\}/g;

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function originOf(site: string): string {
  const url = URL.parse(site);
  const alone = url?.pathname === '/' && url.search === '' && url.hash === '';
  if (!alone || !/^https?:$/.test(url.protocol)) {
    throw new Error('The site of an email is an origin such as https://app.example.com');
  }
  return url.origin;
}

export function placeholdersOf(template: EmailTemplate): string[] {
  const names = new Set<string>();
  for (const part of [template.subject, template.html, template.text]) {
    for (const [, name = ''] of part.matchAll(placeholder)) {
      names.add(name);
    }
  }
  return [...names].sort();
}

export function fillEmail(
  template: EmailTemplate,
  values: Readonly<Record<string, string>>
): Email {
  const asked = placeholdersOf(template);
  const missing = asked.filter((name) => values[name] === undefined);
  if (missing.length > 0) {
    throw new Error(`The email needs a value for ${missing.join(', ')}`);
  }
  const extra = Object.keys(values).filter((name) => !asked.includes(name));
  if (extra.length > 0) {
    throw new Error(`The email has no place for ${extra.join(', ')}`);
  }
  const { link, site } = values;
  if (link !== undefined && !/^https?:\/\//.test(link)) {
    throw new Error('The link of an email starts with https:// or http://');
  }
  const given = site === undefined ? values : { ...values, site: originOf(site) };
  const fill = (text: string, encode: (value: string) => string) =>
    text.replace(placeholder, (_, name: string) => encode(given[name] ?? ''));
  return {
    subject: fill(template.subject, (value) => value),
    html: fill(template.html, escapeHtml),
    text: fill(template.text, (value) => value),
  };
}
