import type { paths } from 'template-api-client';

type Route = paths['/api/v1/phone-app']['get'];

export type Question = Route['parameters']['query'];

export type Answer = Route['responses'][200]['content']['application/json'];

export type Features = Partial<Answer['features']>;

export interface AppSettings {
  readonly version?: string;
  readonly ios?: { readonly appStoreUrl?: string };
  readonly android?: { readonly playStoreUrl?: string };
}

export function questionOf(settings: AppSettings | null, os: string): Question {
  return { platform: os === 'ios' ? 'ios' : 'android', version: settings?.version ?? '' };
}

export function storeOf(settings: AppSettings | null, os: string): string | undefined {
  return os === 'ios' ? settings?.ios?.appStoreUrl : settings?.android?.playStoreUrl;
}

export interface AnswerMemory {
  read(): string | null;
  write(text: string): void;
}

function isAnswer(value: unknown): value is Answer {
  const { supported, features } = (value ?? {}) as Partial<Answer>;
  return typeof supported === 'boolean' && typeof features === 'object' && features !== null;
}

export function lastAnswer(memory: AnswerMemory, version: string): Answer | undefined {
  try {
    const kept = JSON.parse(memory.read() ?? '{}') as { version?: unknown; answer?: unknown };
    return kept.version === version && isAnswer(kept.answer) ? kept.answer : undefined;
  } catch {
    return undefined;
  }
}

export function keepAnswer(memory: AnswerMemory, version: string, answer: Answer): void {
  try {
    memory.write(JSON.stringify({ version, answer }));
  } catch {
    return;
  }
}
