import { createElement as h, type ReactElement } from 'react';
import { EmailCode, EmailFooter, EmailFrame, EmailHeading, EmailText } from '../components.ts';
import type { Language } from '../fill.ts';
import type { StandardMessageProps } from './props.ts';

interface CodeTexts {
  readonly subject: string;
  readonly preview: string;
  readonly heading: string;
  readonly body: string;
  readonly footer: string;
}

export const verifyEmailCodeTexts: Record<Language, CodeTexts> = {
  en: {
    subject: 'Your code to sign up to {{product}}',
    preview: '{{code}} is your code to finish signing up to {{product}}',
    heading: 'Confirm your email address',
    body: 'Type this code in the {{product}} app to confirm that this address is yours, and finish signing up. The code works for one hour.',
    footer: 'Never share this code. If you did not ask for it, you can ignore this email.',
  },
  es: {
    subject: 'Tu código para registrarte en {{product}}',
    preview: '{{code}} es tu código para terminar de registrarte en {{product}}',
    heading: 'Confirma tu dirección de correo',
    body: 'Escribe este código en la app de {{product}} para confirmar que esta dirección es tuya y terminar de registrarte. El código funciona durante una hora.',
    footer: 'No compartas este código con nadie. Si no lo has pedido, puedes ignorar este correo.',
  },
};

export const resetPasswordCodeTexts: Record<Language, CodeTexts> = {
  en: {
    subject: 'Your code to choose a new password for {{product}}',
    preview: '{{code}} is your code to choose a new password for {{product}}',
    heading: 'Choose a new password',
    body: 'Type this code in the {{product}} app to choose a new password. The code works for one hour.',
    footer:
      'Never share this code. If you did not ask for it, you can ignore this email. Your password stays the same.',
  },
  es: {
    subject: 'Tu código para elegir una contraseña nueva en {{product}}',
    preview: '{{code}} es tu código para elegir una contraseña nueva en {{product}}',
    heading: 'Elige una contraseña nueva',
    body: 'Escribe este código en la app de {{product}} para elegir una contraseña nueva. El código funciona durante una hora.',
    footer:
      'No compartas este código con nadie. Si no lo has pedido, puedes ignorar este correo. Tu contraseña no cambia.',
  },
};

export const deleteAccountCodeTexts: Record<Language, CodeTexts> = {
  en: {
    subject: 'Your code to delete your {{product}} account',
    preview: '{{code}} is your code to delete your {{product}} account for good',
    heading: 'Delete your account',
    body: 'Type this code in the {{product}} app to delete your account and everything in it, at once and for good. The code works for one hour.',
    footer:
      'Never share this code. If you did not ask for it, ignore this email, and your account stays as it is.',
  },
  es: {
    subject: 'Tu código para eliminar tu cuenta de {{product}}',
    preview: '{{code}} es tu código para eliminar tu cuenta de {{product}} para siempre',
    heading: 'Elimina tu cuenta',
    body: 'Escribe este código en la app de {{product}} para eliminar tu cuenta y todo lo que contiene, al momento y para siempre. El código funciona durante una hora.',
    footer:
      'No compartas este código con nadie. Si no lo has pedido, ignora este correo y tu cuenta seguirá como está.',
  },
};

function messageWith(texts: Record<Language, CodeTexts>) {
  return ({ lang, name }: StandardMessageProps): ReactElement => {
    const { preview, heading, body, footer } = texts[lang];
    return h(
      EmailFrame,
      { lang, name, preview, footer: h(EmailFooter, null, footer) },
      h(EmailHeading, null, heading),
      h(EmailText, null, body),
      h(EmailCode, null, '{{code}}')
    );
  };
}

export const VerifyEmailCode = messageWith(verifyEmailCodeTexts);

export const ResetPasswordCode = messageWith(resetPasswordCodeTexts);

export const DeleteAccountCode = messageWith(deleteAccountCodeTexts);
