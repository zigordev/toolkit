import type { Language } from '../fill.ts';

export interface StandardMessageProps {
  readonly lang: Language;
  readonly name?: string;
}
