import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { LinkButton } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Tile, Tiles } from '../tile/tile.tsx';
import { Hero } from './hero.tsx';

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function length(token: string): number {
  return Number.parseFloat(tokenValue('margin-left', token));
}

function rootNumber(token: string): number {
  return Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(token));
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function middle(element: Element): number {
  return (box(element).top + box(element).bottom) / 2;
}

function centre(element: Element): number {
  return (box(element).left + box(element).right) / 2;
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

async function expectStatement(title: HTMLElement, size: number) {
  const style = getComputedStyle(title);
  const fontSize = Number.parseFloat(style.fontSize);
  await expect(fontSize).toBeCloseTo(size, 1);
  await expect(style.fontWeight).toBe(tokenValue('font-weight', '--ds-font-display-weight'));
  await expect(Number.parseFloat(style.lineHeight) / fontSize).toBeCloseTo(
    rootNumber('--ds-font-line-height-tight'),
    2
  );
  await expect(Number.parseFloat(style.letterSpacing) / fontSize).toBeCloseTo(
    rootNumber('--ds-font-tracking-tight'),
    3
  );
  await expect(style.color).toBe(tokenValue('color', '--ds-color-fg-default'));
  await expect(style.marginTop).toBe('0px');
}

function Sample() {
  return (
    <Card label="Round 31 · Peña El Rondo" title="10 hits so far">
      <Tiles>
        <Tile label="Entered" value="12 of 15" />
        <Tile label="Best possible" value="13" />
      </Tiles>
    </Card>
  );
}

const actions = (
  <>
    <LinkButton href="#start" size="lg">
      Start a team
    </LinkButton>
    <LinkButton href="#join" size="lg" variant="soft">
      Join with a code
    </LinkButton>
  </>
);

const meta = {
  title: 'Components/Hero',
  component: Hero,
  args: {
    label: 'For peñas and groups of friends',
    title: 'La Quiniela, as a team.',
    description:
      'Each member sets the matches they own this round. Kini puts them into one ticket, checks it when the results are in and keeps the season’s ranking.',
    actions,
    media: <Sample />,
  },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
} satisfies Meta<typeof Hero>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAPhone: Story = {
  play: async ({ canvas, canvasElement }) => {
    const hero = one(canvasElement, '.ds-hero');
    const text = one(hero, '.ds-hero__text');
    const label = one(text, '.ds-hero__label');
    const title = canvas.getByRole('heading', { level: 1, name: 'La Quiniela, as a team.' });
    const description = one(text, '.ds-hero__description');
    const buttons = one(text, '.ds-hero__actions');
    const media = one(hero, '.ds-hero__media');

    await expectStatement(title, length('--ds-font-size-display-min'));
    const labelStyle = getComputedStyle(label);
    await expect(labelStyle.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(labelStyle.fontSize).toBe(tokenValue('font-size', '--ds-font-size-md'));
    const descriptionStyle = getComputedStyle(description);
    await expect(descriptionStyle.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(descriptionStyle.fontSize).toBe(tokenValue('font-size', '--ds-font-size-lg'));

    await expect(box(title).top - box(label).bottom).toBeCloseTo(length('--ds-space-3'), 0);
    await expect(box(description).top - box(title).bottom).toBeCloseTo(length('--ds-space-3'), 0);
    await expect(box(buttons).top - box(description).bottom).toBeCloseTo(length('--ds-space-5'), 0);
    await expect(canvas.getByRole('link', { name: 'Start a team' })).toHaveAttribute(
      'data-variant',
      'solid'
    );
    await expect(canvas.getByRole('link', { name: 'Join with a code' })).toHaveAttribute(
      'data-variant',
      'soft'
    );

    await expect(box(media).top - box(text).bottom).toBeCloseTo(length('--ds-space-6'), 0);
    await expect(box(media).left).toBeCloseTo(box(hero).left, 0);
    await expectNoSidewaysScroll();
  },
};

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    const hero = one(canvasElement, '.ds-hero');
    const text = one(hero, '.ds-hero__text');
    const media = one(hero, '.ds-hero__media');
    const title = canvas.getByRole('heading', { level: 1 });

    await expectStatement(
      title,
      (length('--ds-font-size-display-min') + length('--ds-font-size-display-max')) / 2
    );
    await expect(box(media).left - box(text).right).toBeCloseTo(length('--ds-space-10'), 0);
    await expect(box(media).width).toBeCloseTo(box(text).width, 0);
    await expect(middle(media)).toBeCloseTo(middle(text), 0);
  },
};

export const StatementOnly: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: {
    label: 'Platform engineer',
    title:
      'Platforms that teams can run on their own, from the first commit to the alert at night.',
    description: undefined,
    actions: (
      <LinkButton href="#contact" size="lg">
        Get in touch
      </LinkButton>
    ),
    media: undefined,
  },
  play: async ({ canvas, canvasElement }) => {
    const hero = one(canvasElement, '.ds-hero');
    const text = one(hero, '.ds-hero__text');
    await expectStatement(
      canvas.getByRole('heading', { level: 1 }),
      length('--ds-font-size-display-max')
    );
    await expect(hero.querySelector('.ds-hero__media')).toBeNull();
    await expect(hero.querySelector('.ds-hero__description')).toBeNull();
    await expect(getComputedStyle(hero).gridTemplateColumns.split(' ')).toHaveLength(1);
    await expect(box(text).width).toBeCloseTo(length('--ds-size-measure'), 0);
    await expectNoSidewaysScroll();
  },
};

export const WithALead: Story = {
  args: {
    lead: (
      <span
        aria-hidden="true"
        style={{
          display: 'block',
          inlineSize: 'var(--ds-size-control-lg)',
          blockSize: 'var(--ds-size-control-lg)',
          borderRadius: 'var(--ds-radius-card)',
          backgroundColor: 'var(--ds-color-accent-solid)',
        }}
      />
    ),
    label: 'For cuadrillas, bars and mus clubs',
    title: 'Keep score of your mus partidas.',
    description:
      'Note each juego from your phone, at the table. Mustache keeps each pair’s stats and your group’s ranking.',
    media: undefined,
  },
  play: async ({ canvasElement }) => {
    const text = one(canvasElement, '.ds-hero__text');
    const lead = one(text, '.ds-hero__lead');
    const label = one(text, '.ds-hero__label');
    await expect(text.firstElementChild).toBe(lead);
    await expect(box(label).top - box(lead).bottom).toBeCloseTo(length('--ds-space-5'), 0);
    await expectNoSidewaysScroll();
  },
};

const searchSample = (
  <span
    aria-hidden="true"
    style={{
      display: 'block',
      blockSize: 'var(--ds-size-control-lg)',
      borderRadius: 'var(--ds-radius-card)',
      border: '1px solid var(--ds-color-fg-muted)',
    }}
  />
);

const centred = {
  align: 'center',
  label: 'Product engineer',
  title:
    'Web products that teams can run on their own, from the first sketch to the alert at night.',
  description: 'Ask about the work, or search it.',
  search: searchSample,
  media: undefined,
} satisfies Partial<Story['args']>;

export const CentredWithASearch: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: centred,
  play: async ({ canvas, canvasElement }) => {
    const hero = one(canvasElement, '.ds-hero');
    const text = one(hero, '.ds-hero__text');
    const title = canvas.getByRole('heading', { level: 1 });
    const description = one(text, '.ds-hero__description');
    const search = one(text, '.ds-hero__search');
    const buttons = one(text, '.ds-hero__actions');

    await expect(hero).toHaveAttribute('data-align', 'center');
    await expectStatement(title, length('--ds-font-size-display-max'));
    await expect(getComputedStyle(text).textAlign).toBe('center');
    await expect(box(text).width).toBeCloseTo(length('--ds-size-measure'), 0);
    await expect(centre(text)).toBeCloseTo(centre(hero), 0);
    await expect(box(search).width).toBeCloseTo(length('--ds-size-container-sm'), 0);
    await expect(centre(search)).toBeCloseTo(centre(hero), 0);
    await expect(centre(buttons)).toBeCloseTo(centre(hero), 0);
    await expect(box(search).top - box(description).bottom).toBeCloseTo(length('--ds-space-8'), 0);
    await expect(box(buttons).top - box(search).bottom).toBeCloseTo(length('--ds-space-8'), 0);
    await expectNoSidewaysScroll();
  },
};

export const CentredOnAPhone: Story = {
  args: centred,
  play: async ({ canvas, canvasElement }) => {
    const hero = one(canvasElement, '.ds-hero');
    const text = one(hero, '.ds-hero__text');
    const search = one(text, '.ds-hero__search');
    const buttons = one(text, '.ds-hero__actions');

    await expectStatement(
      canvas.getByRole('heading', { level: 1 }),
      length('--ds-font-size-display-min')
    );
    await expect(getComputedStyle(text).textAlign).toBe('start');
    await expect(box(text).left).toBeCloseTo(box(hero).left, 0);
    await expect(box(search).left).toBeCloseTo(box(text).left, 0);
    await expect(box(search).width).toBeCloseTo(box(text).width, 0);
    await expect(box(buttons).left).toBeCloseTo(box(text).left, 0);
    await expectNoSidewaysScroll();
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(renderToString(<Hero title="Keep score." />)).toBe(
      '<section class="ds-hero"><div class="ds-hero__text"><h1 class="ds-hero__title">Keep score.</h1></div></section>'
    );
    await expect(
      renderToString(<Hero align="center" title="Keep score." search={<span>Search</span>} />)
    ).toBe(
      '<section class="ds-hero" data-align="center"><div class="ds-hero__text"><h1 class="ds-hero__title">Keep score.</h1><div class="ds-hero__search"><span>Search</span></div></div></section>'
    );
    await expect(
      renderToString(
        <Hero
          className="landing"
          lead={<i>M</i>}
          label="For mus clubs"
          title="Keep score."
          description="From your phone."
          actions={<a href="/start">Start</a>}
          media={<span>Sample</span>}
        />
      )
    ).toBe(
      '<section class="ds-hero landing"><div class="ds-hero__text"><div class="ds-hero__lead"><i>M</i></div><p class="ds-hero__label">For mus clubs</p><h1 class="ds-hero__title">Keep score.</h1><p class="ds-hero__description">From your phone.</p><div class="ds-hero__actions"><a href="/start">Start</a></div></div><div class="ds-hero__media"><span>Sample</span></div></section>'
    );
  },
};
