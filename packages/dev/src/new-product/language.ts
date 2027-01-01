import { once } from './root.ts';

export const firstLanguages = ['en', 'es'] as const;

export type FirstLanguage = (typeof firstLanguages)[number];

type Change = readonly [says: string, instead: string];

export const languageName = { en: 'English', es: 'Spanish' } as const;

export function addressesIn(first: FirstLanguage): string {
  const other = first === 'en' ? 'es' : 'en';
  return `${languageName[first]} at \`/notes\`, ${languageName[other]} at \`/${other}/notes\``;
}

const addresses: Change = [addressesIn('en'), addressesIn('es')];

const spanishFirst: Readonly<Record<string, readonly Change[]>> = {
  'README.md': [addresses],
  'docs/user-manual.md': [addresses],
  'apps/template-web/src/i18n/locales.ts': [["['en', 'es']", "['es', 'en']"]],
  'apps/template-web/project.inlang/settings.json': [
    ['"baseLocale": "en"', '"baseLocale": "es"'],
    ['"locales": ["en", "es"]', '"locales": ["es", "en"]'],
  ],
  'apps/template-api/src/product.ts': [
    ["firstLanguage: Language = 'en'", "firstLanguage: Language = 'es'"],
  ],
  'apps/template-mobile/app.json': [
    ['"CFBundleLocalizations": ["en", "es"]', '"CFBundleLocalizations": ["es", "en"]'],
  ],
};

export function startingIn(first: FirstLanguage, path: string, text: string): string {
  const changes = first === 'es' ? (spanishFirst[path] ?? []) : [];
  return changes.reduce((now, [says, instead]) => once(now, says, instead, path), text);
}
