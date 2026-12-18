export const codeLength = 6;

export function codeOf(text: string): string {
  return text.replace(/\D/g, '').slice(0, codeLength);
}
