import { namedColors, systemColors } from './colors.ts';

export interface Problem {
  line: number;
  message: string;
}

interface Block {
  prelude: string;
  line: number;
  declarations: string[];
}

interface Rule {
  selectors: string[];
  look: string;
  place: string;
  canHover: boolean;
  line: number;
}

const lengthPattern =
  /(?<![\w.#-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|ex|ch|lh|rlh|vw|vh|vi|vb|vmin|vmax|svh|lvh|dvh|cqi|cqb|cqw|cqh|pt|pc|cm|mm|q|in)\b/gi;
const timePattern = /(?<![\w.#-])-?(?:\d+\.?\d*|\.\d+)(?:ms|s)\b/gi;
const colourFunction =
  /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|contrast-color)\(/i;
const hexColour = /#[0-9a-f]{3,8}\b/i;
const variableReference = /var\(\s*(--[\w-]+)/g;
const identifier = /(?<![\w-])[a-z][\w-]*/gi;
const forcedColours = /forced-colors\s*:\s*active/;
const hoverDevices = /^@media \(hover:\s*hover\)$/;
const commaBetweenSelectors = /,(?![^(]*\))/;
const primitiveTokens = /^--ds-color-(?:palette|scale)-/;
const baseUiVariables =
  /^--(?:transform-origin|anchor-(?:width|height)|available-(?:width|height)|active-tab-(?:left|right|top|bottom|width|height)|accordion-panel-(?:height|width)|toast-[a-z-]+|scroll-area-[a-z-]+|drawer-[a-z-]+)$/;
const fullViewport = /(?<![\w.#-])100(?:d|s|l)?v(?:h|w|b|i)\b/gi;
const tokenTimesEm = /(var\(\s*--ds-[\w-]+\s*\))\s*\*\s*1em\b/g;

function isZero(literal: string): boolean {
  return Number.parseFloat(literal) === 0;
}

function withoutComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
}

function checkValue(property: string, value: string, inForcedColours: boolean): string[] {
  const messages: string[] = [];
  const bare = value
    .replace(tokenTimesEm, '$1')
    .replace(fullViewport, ' ')
    .replace(/var\([^)]*\)/g, ' ');
  for (const match of bare.match(lengthPattern) ?? []) {
    if (!isZero(match)) messages.push(`raw length ${match} in ${property}; use a token`);
  }
  for (const match of bare.match(timePattern) ?? []) {
    if (!isZero(match)) messages.push(`raw duration ${match} in ${property}; use a token`);
  }
  if (hexColour.test(bare) || colourFunction.test(bare)) {
    messages.push(`raw colour in ${property}; use a colour token`);
  }
  for (const word of bare.match(identifier) ?? []) {
    const lower = word.toLowerCase();
    if (namedColors.has(lower))
      messages.push(`named colour ${word} in ${property}; use a colour token`);
    if (systemColors.has(lower) && !inForcedColours) {
      messages.push(`system colour ${word} in ${property} outside @media (forced-colors: active)`);
    }
  }
  for (const [, name = ''] of value.matchAll(variableReference)) {
    if (!name.startsWith('--ds-') && !name.startsWith('--_') && !baseUiVariables.test(name)) {
      messages.push(
        `${name} in ${property} is neither a design token, a local --_ property nor a Base UI variable`
      );
    } else if (primitiveTokens.test(name)) {
      messages.push(`${name} in ${property} is a primitive; use a role token`);
    }
  }
  return messages;
}

function ruleOf(block: Block, around: Block[]): Rule {
  const places = around.map(({ prelude }) => prelude);
  return {
    selectors: block.prelude
      .split(commaBetweenSelectors)
      .map((selector) => selector.trim().replace(/\s+/g, ' ')),
    look: block.declarations.join('; '),
    place: places.filter((prelude) => !hoverDevices.test(prelude)).join(' '),
    canHover: places.some((prelude) => hoverDevices.test(prelude)),
    line: block.line,
  };
}

function checkHover(rules: Rule[]): Problem[] {
  return rules.flatMap(({ selectors, look, place, canHover, line }) =>
    selectors
      .filter((selector) => selector.includes(':hover'))
      .flatMap((selector) => {
        const pressed = selector.replaceAll(':hover', ':active');
        const answers = rules.some(
          (rule) => rule.place === place && rule.look === look && rule.selectors.includes(pressed)
        );
        return [
          ...(canHover
            ? []
            : [`${selector} outside @media (hover: hover); a touch screen keeps it after a tap`]),
          ...(answers
            ? []
            : [`${selector} without the same look for ${pressed}; a tap shows nothing`]),
        ].map((message) => ({ line, message }));
      })
  );
}

export function checkCss(source: string, layer: string): Problem[] {
  const text = withoutComments(source);
  const problems: Problem[] = [];
  const opening = `@layer ${layer} {`;
  const trimmed = text.trim();
  if (!trimmed.startsWith(opening) || !trimmed.endsWith('}')) {
    problems.push({ line: 1, message: `everything must sit inside ${opening} ... }` });
  }

  const blocks: Block[] = [];
  const rules: Rule[] = [];
  let buffer = '';
  let line = 1;
  let bufferLine = 1;

  const flushDeclaration = () => {
    const statement = buffer.trim();
    buffer = '';
    const colon = statement.indexOf(':');
    const block = blocks.at(-1);
    if (colon < 1 || !block) return;
    block.declarations.push(statement.replace(/\s+/g, ' '));
    const property = statement.slice(0, colon).trim();
    const value = statement.slice(colon + 1).trim();
    const inForcedColours = blocks.some(({ prelude }) => forcedColours.test(prelude));
    for (const message of checkValue(property, value, inForcedColours)) {
      problems.push({ line: bufferLine, message });
    }
  };

  for (const character of text) {
    if (character === '{') {
      blocks.push({ prelude: buffer.trim(), line: bufferLine, declarations: [] });
      buffer = '';
    } else if (character === '}') {
      flushDeclaration();
      const block = blocks.pop();
      if (block && !block.prelude.startsWith('@')) rules.push(ruleOf(block, blocks));
    } else if (character === ';') {
      flushDeclaration();
    } else {
      if (buffer.trim() === '' && character.trim() !== '') bufferLine = line;
      buffer += character;
    }
    if (character === '\n') line += 1;
  }
  return [...problems, ...checkHover(rules)];
}
