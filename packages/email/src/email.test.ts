import { readFileSync } from 'node:fs';
import { products } from '@zigordev/tokens';
import { createElement as h, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { messagesModule, renderSavedMessages } from '../scripts/generate.ts';
import {
  EmailButton,
  EmailCode,
  EmailFooter,
  EmailHeading,
  EmailLayout,
  EmailText,
  renderStandardMessages,
  renderTemplate,
  theme,
} from './build.ts';
import { colorsOf, inColors } from './colors.ts';
import { messages, messagesWithLogo } from './generated/messages.ts';
import {
  accountExists,
  deleteAccount,
  deleteAccountCode,
  type Email,
  type EmailProduct,
  fillEmail,
  type Language,
  languages,
  placeholdersOf,
  resetPassword,
  resetPasswordCode,
  verifyEmail,
  verifyEmailCode,
} from './index.ts';

const link = 'https://notes.zigordev.com/verify?token=abc';
const code = '048151';

const standard: Record<
  keyof typeof messages,
  (lang: Language, product: string | EmailProduct) => Email
> = {
  verifyEmail: (lang, product) => verifyEmail({ lang, product, link }),
  resetPassword: (lang, product) => resetPassword({ lang, product, link }),
  accountExists: (lang, product) => accountExists({ lang, product }),
  deleteAccount: (lang, product) => deleteAccount({ lang, product, link }),
  verifyEmailCode: (lang, product) => verifyEmailCode({ lang, product, code }),
  resetPasswordCode: (lang, product) => resetPasswordCode({ lang, product, code }),
  deleteAccountCode: (lang, product) => deleteAccountCode({ lang, product, code }),
};

const withLink = ['verifyEmail', 'resetPassword', 'deleteAccount'] as const;
const withCode = ['verifyEmailCode', 'resetPasswordCode', 'deleteAccountCode'] as const;

const everyMessage = Object.entries(standard).flatMap(([message, send]) =>
  languages.map((lang) => ({ message: message as keyof typeof messages, lang, send }))
);

function isIn<T extends string>(names: readonly T[], name: string): name is T {
  return names.some((candidate) => candidate === name);
}

function valuesOf(message: keyof typeof messages, product: string): Record<string, string> {
  return {
    product,
    ...(isIn(withLink, message) ? { link } : {}),
    ...(isIn(withCode, message) ? { code } : {}),
  };
}

const lineOfReactEmail = '#eaeaea';

function coloursIn(html: string): Set<string> {
  const colours = new Set(html.match(/#[0-9a-f]{6}\b/g));
  colours.delete(lineOfReactEmail);
  return colours;
}

describe('the standard messages', () => {
  it('match their saved copies, in English and in Spanish', async () => {
    const rendered = await renderSavedMessages();
    const saved = readFileSync(new URL('./generated/messages.ts', import.meta.url), 'utf8');

    expect(rendered).toEqual({ messages, messagesWithLogo });
    expect(saved).toBe(messagesModule(rendered));
    for (const templates of [messages, messagesWithLogo]) {
      expect(Object.keys(templates)).toEqual([
        'verifyEmail',
        'resetPassword',
        'accountExists',
        'deleteAccount',
        'verifyEmailCode',
        'resetPasswordCode',
        'deleteAccountCode',
      ]);
      for (const byLanguage of Object.values(templates)) {
        expect(Object.keys(byLanguage)).toEqual([...languages]);
      }
    }
  });

  it('keep the values for the send as places to fill, never as filled text', () => {
    for (const name of withLink) {
      for (const lang of languages) {
        for (const template of [messages[name][lang], messagesWithLogo[name][lang]]) {
          expect(template.html).toContain('href="{{link}}"');
          expect(template.text).toContain('{{link}}');
          expect(template.subject).toContain('{{product}}');
        }
      }
    }
  });

  it('give the notice of a second sign-up and a message with a code no link at all', () => {
    for (const name of ['accountExists', ...withCode] as const) {
      for (const lang of languages) {
        for (const template of [messages[name][lang], messagesWithLogo[name][lang]]) {
          expect(template.html).not.toContain('{{link}}');
          expect(template.html).not.toContain('<a ');
          expect(template.subject).toContain('{{product}}');
        }
      }
    }
  });

  it('show a code in the body and in the preview, and never in the subject', () => {
    for (const name of withCode) {
      for (const lang of languages) {
        for (const template of [messages[name][lang], messagesWithLogo[name][lang]]) {
          expect(template.html).toMatch(/<p [^>]*>\{\{code\}\}<\/p>/);
          expect(template.html).toMatch(/data-skip-in-text="true">\{\{code\}\} /);
          expect(template.text).toMatch(/^\{\{code\}\}$/m);
          expect(template.subject).not.toContain('{{code}}');
        }
      }
    }
  });

  it('keep their colours as places too, so a new product adds no copy', () => {
    for (const { message, lang } of everyMessage) {
      for (const template of [messages[message][lang], messagesWithLogo[message][lang]]) {
        expect(coloursIn(template.html)).toEqual(new Set());
        expect(template.html).toContain('{{colors.page}}');
      }
    }
  });
});

describe('a standard message of a product given by its name alone', () => {
  it("stays as it was: the template's colours and no logo", async () => {
    const plain = await renderStandardMessages();

    for (const { message, lang, send } of everyMessage) {
      const email = send(lang, 'gpool');

      expect(email).toEqual(fillEmail(plain[message][lang], valuesOf(message, 'gpool')));
      expect(email.html).toContain(theme.colors.page);
      expect(email.html).not.toContain('<img');
    }
  });
});

describe.each([
  { name: 'template', displayName: 'Template', colors: theme.colors },
  ...products.map((name) => ({ name, displayName: `The ${name} app`, colors: colorsOf(name) })),
])('a standard message of the product $name', ({ name, displayName, colors }) => {
  const site = `https://${name}.zigordev.com`;
  const product = { name, displayName, site };

  it.each(everyMessage)('wears its colours and shows its logo, $message in $lang', (every) => {
    const { message, lang, send } = every;
    const { subject, html, text } = send(lang, product);

    const { accentOn, accentText, ...worn } = colors;
    if (isIn(withLink, message)) {
      expect(coloursIn(html)).toEqual(new Set([...Object.values(worn), accentOn]));
      expect(html).toContain(`background-color:${worn.accent};color:${accentOn}`);
      expect(html).toContain(`href="${link}"`);
    } else {
      expect(coloursIn(html)).toEqual(new Set(Object.values(worn)));
    }
    expect(text.includes(code)).toBe(isIn(withCode, message));
    expect(html).toContain(`<img alt="" height="48" src="${site}/logo/email.png"`);
    expect(html).toContain(`>${displayName}</td>`);
    expect(text.startsWith(`${displayName}\n`)).toBe(true);
    expect(subject).toContain(displayName);
    expect(`${subject}${html}${text}`).not.toContain('{{');
    expect(html).toContain(`<html dir="ltr" lang="${lang}">`);
    expect(html).toContain(`<body lang="${lang}" dir="ltr"`);
    expect(html).not.toContain(`lang="${lang === 'en' ? 'es' : 'en'}"`);
  });
});

describe('a product given with its site', () => {
  const gpool: EmailProduct = {
    name: 'gpool',
    displayName: 'Gpool',
    site: 'https://gpool.zigordev.com',
  };

  it("keeps the template's colours while the tokens hold none for its name", () => {
    const { html } = verifyEmail({ lang: 'en', product: { ...gpool, name: 'notes' }, link });

    expect(html).toContain(
      `background-color:${theme.colors.accent};color:${theme.colors.accentOn}`
    );
    expect(html).toContain('src="https://gpool.zigordev.com/logo/email.png"');
  });

  it('is written as it is shown, with no markup of its own', () => {
    const { subject, html, text } = accountExists({
      lang: 'en',
      product: { ...gpool, displayName: 'Tom & <b>Jerry</b>' },
    });

    expect(html).toContain('>Tom &amp; &lt;b&gt;Jerry&lt;/b&gt;</td>');
    expect(html).not.toContain('<b>');
    expect(subject).toBe('Someone tried to sign up to Tom & <b>Jerry</b> with your address');
    expect(text).toContain('Tom & <b>Jerry</b>');
  });

  it('fails the send when its site is no origin', () => {
    expect(() =>
      accountExists({ lang: 'en', product: { ...gpool, site: 'https://zigordev.com/gpool' } })
    ).toThrow('The site of an email is an origin');
  });
});

describe('verifyEmail', () => {
  it('fills in the product and the link, in English', () => {
    const email = verifyEmail({ lang: 'en', product: 'Notes', link });

    expect(email.subject).toBe('Confirm your email address for Notes');
    expect(email.html).toContain('<html dir="ltr" lang="en">');
    expect(email.html).toContain(`href="${link}"`);
    expect(email.html).toContain('Confirm email address');
    expect(email.text).toContain(link);
    expect(email.html).not.toContain('{{');
  });

  it('speaks Spanish when asked to', () => {
    const email = verifyEmail({ lang: 'es', product: 'Notes', link });

    expect(email.subject).toBe('Confirma tu dirección de correo para Notes');
    expect(email.html).toContain('lang="es"');
    expect(email.html).toContain('Confirmar dirección de correo');
  });

  it('wears the brand: the lavender button and the precise corners', () => {
    const { html } = verifyEmail({ lang: 'en', product: 'Notes', link });

    expect(html).toContain(`background-color:${theme.colors.accent}`);
    expect(html).toContain(`border-radius:${theme.radius.button}`);
  });
});

describe('the sign-in messages', () => {
  it('send a link to choose a new password, valid for an hour', () => {
    const email = resetPassword({ lang: 'en', product: 'Notes', link });

    expect(email.subject).toBe('Choose a new password for Notes');
    expect(email.html).toContain(`href="${link}"`);
    expect(email.text).toContain('The link works for one hour.');
    expect(resetPassword({ lang: 'es', product: 'Notes', link }).subject).toBe(
      'Elige una contraseña nueva para Notes'
    );
  });

  it('tell the owner of an address that someone tried to sign up with it, with no link', () => {
    const email = accountExists({ lang: 'en', product: 'Notes' });

    expect(email.subject).toBe('Someone tried to sign up to Notes with your address');
    expect(email.html).not.toContain('href="http');
    expect(accountExists({ lang: 'es', product: 'Notes' }).html).toContain('Ya tienes una cuenta');
  });

  it('ask the user to confirm the deletion while signed in', () => {
    const email = deleteAccount({ lang: 'en', product: 'Notes', link });

    expect(email.subject).toBe('Confirm that you want to delete your Notes account');
    expect(email.html).toContain('Delete my account');
    expect(email.html).toContain(`href="${link}"`);
    expect(deleteAccount({ lang: 'es', product: 'Notes', link }).html).toContain(
      'Eliminar mi cuenta'
    );
  });
});

describe('the messages with a code for the app', () => {
  it.each([
    {
      send: verifyEmailCode,
      en: 'Your code to sign up to Notes',
      es: 'Tu código para registrarte en Notes',
    },
    {
      send: resetPasswordCode,
      en: 'Your code to choose a new password for Notes',
      es: 'Tu código para elegir una contraseña nueva en Notes',
    },
    {
      send: deleteAccountCode,
      en: 'Your code to delete your Notes account',
      es: 'Tu código para eliminar tu cuenta de Notes',
    },
  ])('say what the code is for, where it goes and how long it works: $en', ({ send, en, es }) => {
    const english = send({ lang: 'en', product: 'Notes', code });
    const spanish = send({ lang: 'es', product: 'Notes', code });

    expect(english.subject).toBe(en);
    expect(english.text).toContain('Type this code in the Notes app');
    expect(english.text).toContain('The code works for one hour.');
    expect(english.text).toContain('Never share this code.');
    expect(spanish.subject).toBe(es);
    expect(spanish.text).toContain('Escribe este código en la app de Notes');
    expect(spanish.text).toContain('El código funciona durante una hora.');
    expect(spanish.text).toContain('No compartas este código con nadie.');
  });

  it('keep the six digits together, so that a phone finds them and a copy takes them whole', () => {
    const { html, text } = verifyEmailCode({ lang: 'en', product: 'Notes', code });

    expect(html).toContain(`>${code}</p>`);
    expect(text).toMatch(new RegExp(`^${code}$`, 'm'));
  });
});

describe('renderTemplate', () => {
  it('refuses a message whose plain text would lose a place to fill', async () => {
    await expect(
      renderTemplate(h(EmailLayout, null, h('img', { src: '{{picture}}', alt: '' })), 'A picture')
    ).rejects.toThrow('The plain text of the email lost the places for picture');
  });

  it("renders a product's own message, with muted text and no preview", async () => {
    const template = await renderTemplate(
      h(
        EmailLayout,
        { lang: 'es' },
        h(EmailHeading, null, 'Hola {{name}}'),
        h(EmailText, { tone: 'muted' }, 'Una nota nueva'),
        h(EmailButton, { href: '{{link}}' }, 'Abrir la nota')
      ),
      'Nota nueva'
    );

    expect(template.subject).toBe('Nota nueva');
    expect(template.html).toContain(`color:${theme.colors.muted}`);
    expect(template.html).not.toContain('<img');
    expect(template.text).toContain('Hola {{name}}');
  });
});

describe("a product's own message", () => {
  const product = { name: 'gpool', displayName: 'Gpool' } as const;
  const message = (...children: ReactNode[]) =>
    renderTemplate(
      h(
        EmailLayout,
        { lang: 'es', product, footer: h(EmailFooter, null, 'Un saludo') },
        h(EmailHeading, null, 'Hola {{name}}'),
        h(EmailText, null, 'Tienes una solicitud nueva'),
        h(EmailText, { tone: 'muted' }, 'De la porra del Mundial'),
        ...children
      ),
      'Solicitud nueva'
    );

  it('wears the colours of the product that its layout names, in every part', async () => {
    const { html } = await message(h(EmailButton, { href: '{{link}}' }, 'Abrir la porra'));
    const { accentText, ...worn } = colorsOf('gpool');

    expect(coloursIn(html)).toEqual(new Set(Object.values(worn)));
    expect(html).toContain(`background-color:${worn.accent};color:${worn.accentOn}`);
    expect(html).toContain('<body lang="es" dir="ltr"');
  });

  it('shows a code in its colours too', async () => {
    const { html, text } = await message(h(EmailCode, null, '{{code}}'));
    const { page, text: ink } = colorsOf('gpool');

    expect(html).toContain(`background-color:${page};color:${ink};font-weight:600`);
    expect(html).toContain('font-size:30px');
    expect(text).toMatch(/^\{\{code\}\}$/m);
  });

  it('shows the logo and the name, with the address of the site as a place to fill', async () => {
    const template = await message(h(EmailButton, { href: '{{link}}' }, 'Abrir la porra'));

    expect(placeholdersOf(template)).toEqual(['link', 'name', 'site']);
    expect(template.html).toContain('<img alt="" height="48" src="{{site}}/logo/email.png"');
    expect(template.html).toContain('>Gpool</td>');
    expect(template.text.startsWith('Gpool\n')).toBe(true);

    const email = fillEmail(template, {
      name: 'Ada',
      link: 'https://gpool.zigordev.com/pools/1',
      site: 'https://gpool.zigordev.com/',
    });
    expect(email.html).toContain('src="https://gpool.zigordev.com/logo/email.png"');
    expect(`${email.subject}${email.html}${email.text}`).not.toContain('{{');
  });

  it('still fails to render when its plain text loses the site anywhere else', async () => {
    await expect(message(h('img', { src: '{{site}}/picture.png', alt: '' }))).rejects.toThrow(
      'The plain text of the email lost the places for site'
    );
  });

  it("looks like the standard messages: one header, in the product's colours", async () => {
    const header = (html: string) =>
      /<table[^>]*role="presentation"><tbody style="width:100%">.*?<\/table>/.exec(html)?.[0];
    const own = header((await message()).html);
    const standardOne = messagesWithLogo.accountExists.es;

    expect(own).toBeDefined();
    expect(own).toBe(
      header(inColors(standardOne, colorsOf('gpool')).html)?.replace('{{product}}', 'Gpool')
    );
  });
});
