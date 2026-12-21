import type { ReactNode } from 'react';

export interface SearchMatchProps {
  readonly text: string;
  readonly terms: readonly string[];
}

interface Folded {
  readonly text: string;
  readonly starts: readonly number[];
  readonly ends: readonly number[];
}

function fold(text: string): Folded {
  let folded = '';
  const starts: number[] = [];
  const ends: number[] = [];
  let index = 0;
  for (const character of text) {
    const plain = character.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
    for (let position = 0; position < plain.length; position += 1) {
      starts.push(index);
      ends.push(index + character.length);
    }
    folded += plain;
    index += character.length;
  }
  return { text: folded, starts, ends };
}

export function foldForSearch(text: string): string {
  return fold(text).text;
}

export function foundRanges(text: string, terms: readonly string[]): (readonly [number, number])[] {
  const folded = fold(text);
  const ranges: [number, number][] = [];
  for (const term of terms) {
    const needle = foldForSearch(term.trim());
    if (needle === '') continue;
    let at = folded.text.indexOf(needle);
    while (at !== -1) {
      ranges.push([folded.starts[at] ?? 0, folded.ends[at + needle.length - 1] ?? text.length]);
      at = folded.text.indexOf(needle, at + needle.length);
    }
  }
  ranges.sort((first, second) => first[0] - second[0]);
  const merged: [number, number][] = [];
  for (const [start, end] of ranges) {
    const last = merged.at(-1);
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

export function SearchMatch({ text, terms }: SearchMatchProps): ReactNode {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const [start, end] of foundRanges(text, terms)) {
    if (start > from) parts.push(text.slice(from, start));
    parts.push(<mark key={start}>{text.slice(start, end)}</mark>);
    from = end;
  }
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}
