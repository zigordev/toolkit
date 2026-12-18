import en from '../../template-web/messages/en.json';
import es from '../../template-web/messages/es.json';
import type { Locale } from './locale';

export type Messages = typeof en;

export const messages: Readonly<Record<Locale, Messages>> = { en, es };

declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
