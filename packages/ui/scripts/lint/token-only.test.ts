import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkCss } from './token-only.ts';

const source = new URL('../../src/styles/', import.meta.url);

function wrap(body: string, layer = 'ds.components'): string {
  return `@layer ${layer} {\n  .x {\n    ${body}\n  }\n}\n`;
}

function messages(body: string): string[] {
  return checkCss(wrap(body), 'ds.components').map((problem) => problem.message);
}

describe('checkCss', () => {
  it('accepts token references, local properties, zero, percentages and keywords', () => {
    expect(
      messages(
        '--_size: var(--ds-size-control-md); inline-size: var(--_size); margin: 0; flex: 1; inset: 50%; border: var(--ds-border-width-hairline) solid transparent; color: currentColor;'
      )
    ).toEqual([]);
  });

  it('rejects raw lengths and durations, but not zero', () => {
    expect(messages('padding: 4px 0; transition-duration: 120ms; animation-delay: 0s;')).toEqual([
      'raw length 4px in padding; use a token',
      'raw duration 120ms in transition-duration; use a token',
    ]);
  });

  it('accepts a token times 1em, the conversion the tracking tokens ask for, and nothing else in em', () => {
    expect(messages('letter-spacing: calc(var(--ds-font-tracking-tight) * 1em);')).toEqual([]);
    expect(messages('letter-spacing: 1em; margin: calc(2 * 1em);')).toEqual([
      'raw length 1em in letter-spacing; use a token',
      'raw length 1em in margin; use a token',
    ]);
  });

  it('accepts the CSS variables Base UI sets on its parts, and no other foreign variable', () => {
    expect(
      messages(
        'transform-origin: var(--transform-origin); min-inline-size: var(--anchor-width); block-size: var(--accordion-panel-height);'
      )
    ).toEqual([]);
    expect(messages('color: var(--brand-blue);')).toEqual([
      '--brand-blue in color is neither a design token, a local --_ property nor a Base UI variable',
    ]);
  });

  it('accepts the full viewport, which is not a design value, and no other viewport length', () => {
    expect(messages('min-block-size: 100dvh; inline-size: 100vw;')).toEqual([]);
    expect(messages('block-size: 50dvh;')).toEqual(['raw length 50dvh in block-size; use a token']);
  });

  it('rejects hex, functional and named colours', () => {
    expect(messages('color: #fff; background: oklch(50% 0.1 250); border-color: red;')).toEqual([
      'raw colour in color; use a colour token',
      'raw colour in background; use a colour token',
      'named colour red in border-color; use a colour token',
    ]);
  });

  it('allows system colours only inside forced-colors media', () => {
    const inside = `@layer ds.components {\n  @media (forced-colors: active) {\n    .x { border-color: ButtonText; }\n  }\n}`;
    expect(checkCss(inside, 'ds.components')).toEqual([]);
    expect(messages('border-color: ButtonText;')).toEqual([
      'system colour ButtonText in border-color outside @media (forced-colors: active)',
    ]);
  });

  it('rejects variables that are not tokens and primitive colour tokens', () => {
    expect(messages('color: var(--brand); background: var(--ds-color-scale-accent-9);')).toEqual([
      '--brand in color is neither a design token, a local --_ property nor a Base UI variable',
      '--ds-color-scale-accent-9 in background is a primitive; use a role token',
    ]);
  });

  it('reports the line of the offending declaration', () => {
    const css =
      '@layer ds.components {\n  .x {\n    color: var(--ds-color-fg-default);\n    padding: 3px;\n  }\n}';
    expect(checkCss(css, 'ds.components')).toEqual([
      { line: 4, message: 'raw length 3px in padding; use a token' },
    ]);
  });

  it('ignores comments', () => {
    expect(messages('/* padding: 3px; */ margin: 0;')).toEqual([]);
  });

  const inLayer = (rules: string) =>
    checkCss(`@layer ds.components {\n${rules}\n}`, 'ds.components').map(
      ({ line, message }) => `${line}: ${message}`
    );
  const tint = '{ background-color: var(--ds-color-bg-hover); }';

  it('accepts a hover look for devices that hover, with the same look for a press', () => {
    expect(
      inLayer(
        `.x:is(a, button):active > .y,\n.x[data-popup-open] > .y ${tint}\n@media (hover: hover) { .x:is(a, button):hover > .y ${tint} }`
      )
    ).toEqual([]);
    expect(
      inLayer(
        `@media (width >= 52.5rem) { .x:active ${tint} @media (hover: hover) { .x:hover ${tint} } }`
      )
    ).toEqual([]);
  });

  it('rejects a hover look outside (hover: hover), which a phone keeps after a tap', () => {
    expect(inLayer(`.x:active ${tint}\n.x:hover,\n.y ${tint}`)).toEqual([
      '3: .x:hover outside @media (hover: hover); a touch screen keeps it after a tap',
    ]);
  });

  it('rejects a hover look that a press does not show, or shows in another way or place', () => {
    const problem = '.x:hover without the same look for .x:active; a tap shows nothing';
    const hover = `@media (hover: hover) { .x:hover ${tint} }`;
    expect(inLayer(hover)).toEqual([`2: ${problem}`]);
    expect(inLayer(`.x:active { background-color: transparent; }\n${hover}`)).toEqual([
      `3: ${problem}`,
    ]);
    expect(inLayer(`@media (pointer: coarse) { .x:active ${tint} }\n${hover}`)).toEqual([
      `3: ${problem}`,
    ]);
  });

  it('requires the whole file inside its layer', () => {
    expect(checkCss('.x { margin: 0; }', 'ds.components')).toEqual([
      { line: 1, message: 'everything must sit inside @layer ds.components { ... }' },
    ]);
  });
});

describe('the CSS sources', () => {
  const files: [string, string][] = [
    ['reset.css', 'ds.reset'],
    ['base.css', 'ds.base'],
    ['button.css', 'ds.components'],
    ['google-button.css', 'ds.components'],
    ['text-field.css', 'ds.components'],
    ['divider.css', 'ds.components'],
    ['code-input.css', 'ds.components'],
    ['select.css', 'ds.components'],
    ['number-stepper.css', 'ds.components'],
    ['checkbox.css', 'ds.components'],
    ['radio-group.css', 'ds.components'],
    ['switch.css', 'ds.components'],
    ['chip.css', 'ds.components'],
    ['alert.css', 'ds.components'],
    ['pill.css', 'ds.components'],
    ['badge.css', 'ds.components'],
    ['movement.css', 'ds.components'],
    ['progress.css', 'ds.components'],
    ['prose.css', 'ds.components'],
    ['page.css', 'ds.components'],
    ['tile.css', 'ds.components'],
    ['timeline.css', 'ds.components'],
    ['description-list.css', 'ds.components'],
    ['activity-list.css', 'ds.components'],
    ['table.css', 'ds.components'],
    ['empty-state.css', 'ds.components'],
    ['card.css', 'ds.components'],
    ['list.css', 'ds.components'],
    ['entry-list.css', 'ds.components'],
    ['flow-map.css', 'ds.components'],
    ['layer-stack.css', 'ds.components'],
    ['open-layer.css', 'ds.components'],
    ['disclosure.css', 'ds.components'],
    ['hero.css', 'ds.components'],
    ['points.css', 'ds.components'],
    ['app-picture.css', 'ds.components'],
    ['avatar.css', 'ds.components'],
    ['segmented-control.css', 'ds.components'],
    ['icon.css', 'ds.components'],
    ['icon-tile.css', 'ds.components'],
    ['company-logo.css', 'ds.components'],
    ['app-shell.css', 'ds.components'],
    ['site-foot.css', 'ds.components'],
    ['sign-in-frame.css', 'ds.components'],
    ['app-nav.css', 'ds.components'],
    ['command-palette.css', 'ds.components'],
    ['search-bar.css', 'ds.components'],
    ['side-nav.css', 'ds.components'],
    ['nav-drawer.css', 'ds.components'],
    ['breadcrumbs.css', 'ds.components'],
    ['page-tabs.css', 'ds.components'],
    ['pager.css', 'ds.components'],
    ['account-menu.css', 'ds.components'],
    ['language-selector.css', 'ds.components'],
    ['header-nav.css', 'ds.components'],
    ['sheet.css', 'ds.components'],
    ['group-switcher.css', 'ds.components'],
    ['toast.css', 'ds.components'],
    ['utilities.css', 'ds.utilities'],
    ['print.css', 'ds.utilities'],
  ];

  it.each(files)('%s uses tokens only and stays in %s', (file, layer) => {
    expect(checkCss(readFileSync(new URL(file, source), 'utf8'), layer)).toEqual([]);
  });

  it('checks every file the bundle imports', () => {
    const imported = [
      ...readFileSync(new URL('index.css', source), 'utf8').matchAll(
        /@import "\.\/([\w-]+\.css)"/g
      ),
    ].map(([, file]) => file);
    expect(imported).toEqual(files.map(([file]) => file));
    expect(readdirSync(source).sort()).toEqual(['index.css', ...imported].sort());
  });
});
