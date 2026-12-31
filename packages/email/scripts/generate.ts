import { writeFileSync } from 'node:fs';
import type { StandardTemplates } from '../src/fill.ts';
import { themeModule, tokensCss } from './theme.ts';

const generated = new URL('../src/generated/', import.meta.url);

export interface SavedMessages {
  readonly messages: StandardTemplates;
  readonly messagesWithLogo: StandardTemplates;
}

export function messagesModule({ messages, messagesWithLogo }: SavedMessages): string {
  return [
    "import type { StandardTemplates } from '../fill.ts';",
    '',
    `export const messages: StandardTemplates = ${JSON.stringify(messages, null, 2)};`,
    '',
    `export const messagesWithLogo: StandardTemplates = ${JSON.stringify(messagesWithLogo, null, 2)};`,
    '',
  ].join('\n');
}

export async function renderSavedMessages(): Promise<SavedMessages> {
  const { renderStandardMessages, theme } = await import('../src/build.ts');
  const { placesForColors } = await import('../src/colors.ts');
  const withPlaces = { ...theme, colors: placesForColors };
  return {
    messages: await renderStandardMessages({ theme: withPlaces }),
    messagesWithLogo: await renderStandardMessages({ theme: withPlaces, name: '{{product}}' }),
  };
}

if (import.meta.main) {
  writeFileSync(new URL('theme.ts', generated), themeModule(tokensCss()));
  writeFileSync(new URL('messages.ts', generated), messagesModule(await renderSavedMessages()));
}
