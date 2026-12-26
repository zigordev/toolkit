import { posix } from 'node:path';

interface Line {
  readonly text: string;
  readonly code: boolean;
}

const toolkit = 'https://github.com/zigordev/toolkit';
const onlyInToolkit = /^\s*(?:- \*\*)?In toolkit,/;
const aboutThePhone = /^\s*(?:\||- ).*(?:\bmobile app\b|\btemplate-mobile\b)/;
const leavingLink = /\]\(((?:\.\.\/)+[^)\s#]*)(#[^)\s]*)?\)/g;

function linesOf(markdown: string): Line[] {
  let fenced = false;
  return markdown.split('\n').map((text) => {
    const fence = /^\s*(?:```|~~~)/.test(text);
    if (fence) {
      fenced = !fenced;
    }
    return { text, code: fence || fenced };
  });
}

function written(lines: readonly Line[]): string {
  const kept: string[] = [];
  for (const { text, code } of lines) {
    if (code || text !== '' || kept.at(-1) !== '') {
      kept.push(text);
    }
  }
  return `${kept.join('\n').trim()}\n`;
}

function levelOf({ text, code }: Line): number {
  const marks = code ? undefined : /^(#+) /.exec(text)?.[1];
  return marks?.length ?? 0;
}

function placeOf(lines: readonly Line[], heading: string): number {
  const place = lines.findIndex(({ text, code }) => !code && text === heading);
  if (place === -1) {
    throw new Error(`the template's docs hold no heading "${heading}"`);
  }
  return place;
}

export function startingAt(markdown: string, heading: string): string {
  const lines = linesOf(markdown);
  return written(lines.slice(placeOf(lines, heading)));
}

export function withoutSection(markdown: string, heading: string): string {
  const lines = linesOf(markdown);
  const start = placeOf(lines, heading);
  const level = levelOf({ text: heading, code: false });
  const length = lines.slice(start + 1).findIndex((line) => {
    const other = levelOf(line);
    return other > 0 && other <= level;
  });
  return written([
    ...lines.slice(0, start),
    ...(length === -1 ? [] : lines.slice(start + 1 + length)),
  ]);
}

function without(markdown: string, dropped: RegExp): string {
  return written(linesOf(markdown).filter(({ text, code }) => code || !dropped.test(text)));
}

export function forAProduct(markdown: string): string {
  return without(markdown, onlyInToolkit);
}

export function withoutThePhone(markdown: string): string {
  return without(markdown, aboutThePhone);
}

export function linkedToToolkit(
  markdown: string,
  path: string,
  isFolder: (path: string) => boolean
): string {
  return linesOf(markdown)
    .map(({ text, code }) =>
      code
        ? text
        : text.replace(leavingLink, (link, target: string, anchor: string | undefined) => {
            const there = posix.join(posix.dirname(path), target);
            return there.startsWith('template/')
              ? link
              : `](${toolkit}/${isFolder(there) ? 'tree' : 'blob'}/main/${there}${anchor ?? ''})`;
          })
    )
    .join('\n');
}
