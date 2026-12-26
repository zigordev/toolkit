import { describe, expect, it } from 'vitest';
import {
  forAProduct,
  linkedToToolkit,
  startingAt,
  withoutSection,
  withoutThePhone,
} from './docs.ts';

const page = [
  '# Title',
  '',
  '## One',
  '',
  'First.',
  '',
  '### Inside',
  '',
  '```bash',
  '## Two',
  '',
  '',
  'echo',
  '```',
  '',
  '## Two',
  '',
  'Second.',
  '',
].join('\n');

describe('a section of a page', () => {
  it('goes with everything under it, and a heading inside a code block does not end it', () => {
    expect(withoutSection(page, '## One')).toBe('# Title\n\n## Two\n\nSecond.\n');
  });

  it('may be the last one', () => {
    expect(withoutSection(page, '## Two')).toBe(`${page.slice(0, page.lastIndexOf('\n## Two'))}`);
  });

  it('may be where the page starts', () => {
    expect(startingAt(page, '## Two')).toBe('## Two\n\nSecond.\n');
  });

  it('has to exist, so that a new heading in the template is noticed', () => {
    expect(() => withoutSection(page, '## Three')).toThrow('hold no heading "## Three"');
    expect(() => startingAt(page, '## Three')).toThrow('hold no heading "## Three"');
  });
});

describe('what holds only in toolkit', () => {
  it('goes, as a paragraph, as a bullet, and inside a list', () => {
    const text = [
      'In toolkit, this never runs.',
      '',
      '1. A step.',
      '',
      '   In toolkit, another step.',
      '',
      '- **In toolkit, a screen.** It shows parts.',
      '- **A screen.** Built in toolkit, for everyone.',
      '',
    ].join('\n');

    expect(forAProduct(text)).toBe(
      '1. A step.\n\n- **A screen.** Built in toolkit, for everyone.\n'
    );
  });
});

describe('a page of a product without a phone app', () => {
  it('loses the rows and the bullets about it, and keeps the rest', () => {
    const text = [
      '| Expo | The mobile app |',
      '| Fastify | The routes |',
      '',
      '- **The mobile app.** Its icon.',
      '- The smoke journey in `apps/template-mobile/maestro/flows`.',
      '- A push reaches a phone.',
      '',
    ].join('\n');

    expect(withoutThePhone(text)).toBe('| Fastify | The routes |\n\n- A push reaches a phone.\n');
  });
});

describe('a link of the template', () => {
  const linked = (text: string): string =>
    linkedToToolkit(text, 'template/docs/a.md', (path) => path === 'packages/auth');

  it('leads to GitHub when it leaves the template', () => {
    expect(linked('[Data](../../docs/handbook/data.md#moves), [b](../README.md#one)')).toBe(
      '[Data](https://github.com/zigordev/toolkit/blob/main/docs/handbook/data.md#moves), [b](../README.md#one)'
    );
  });

  it('leads to the tree when it names a folder', () => {
    expect(linked('[auth](../../packages/auth)')).toBe(
      '[auth](https://github.com/zigordev/toolkit/tree/main/packages/auth)'
    );
  });

  it('stays as it is inside a code block', () => {
    const code = '```md\n[Data](../../docs/data.md)\n```';

    expect(linked(code)).toBe(code);
  });
});
