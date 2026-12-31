import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs.tsx';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { DescriptionItem, DescriptionList } from '../description-list/description-list.tsx';
import { List, ListRow } from '../list/list.tsx';
import { Pill } from '../pill/pill.tsx';
import { Timeline, TimelineItem } from '../timeline/timeline.tsx';
import { PageHeader } from './page.tsx';
import { PageSection } from './page-section.tsx';

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function space(token: string): number {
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

function all(root: ParentNode, selector: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(selector)];
}

interface Look {
  readonly size: string;
  readonly weight: string;
  readonly color: string;
}

async function expectLook(element: HTMLElement, look: Look) {
  const style = getComputedStyle(element);
  await expect(style.fontSize).toBe(tokenValue('font-size', look.size));
  await expect(style.fontWeight).toBe(tokenValue('font-weight', look.weight));
  await expect(style.color).toBe(tokenValue('color', look.color));
  await expect(style.marginTop).toBe('0px');
  await expect(style.marginBottom).toBe('0px');
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

const muted: Look = {
  size: '--ds-font-size-sm',
  weight: '--ds-font-weight-regular',
  color: '--ds-color-fg-muted',
};

const crumbs = [
  { href: '#strategies', label: 'Strategies' },
  { href: '#mean-reversion', label: 'Mean reversion' },
];

const meta = {
  title: 'Components/Page',
  component: PageHeader,
  args: { title: 'Standings' },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <main>
      <PageHeader {...args} />
    </main>
  ),
} satisfies Meta<typeof PageHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ProductPage: Story = {
  args: {
    label: 'Round 31 · 19–20 Dec',
    title: 'Standings',
    end: (
      <Button variant="soft" size="sm">
        Invite
      </Button>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const header = one(canvasElement, '.ds-page-header');
    const heading = one(header, '.ds-page-header__heading');
    const label = one(heading, '.ds-page-header__label');
    const end = one(header, '.ds-page-header__end');
    const title = canvas.getByRole('heading', { level: 1, name: 'Standings' });
    await expect(heading).toContainElement(title);
    await expect(end).toContainElement(canvas.getByRole('button', { name: 'Invite' }));

    await expectLook(title, {
      size: '--ds-font-size-2xl',
      weight: '--ds-font-weight-bold',
      color: '--ds-color-fg-default',
    });
    const titleStyle = getComputedStyle(title);
    await expect(
      Number.parseFloat(titleStyle.lineHeight) / Number.parseFloat(titleStyle.fontSize)
    ).toBeCloseTo(rootNumber('--ds-font-line-height-tight'), 2);
    await expectLook(label, muted);
    await expect(box(label).bottom).toBeLessThanOrEqual(box(title).top);
    await expect(box(title).top - box(label).bottom).toBeCloseTo(space('--ds-space-1'), 0);

    await expect(box(end).right).toBeCloseTo(box(header).right, 0);
    await expect(box(end).bottom).toBeCloseTo(box(heading).bottom, 0);
    await expect(box(end).left - box(heading).right).toBeCloseTo(space('--ds-space-4'), 0);
    await expectNoSidewaysScroll();
  },
};

export const DeepPage: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: {
    breadcrumbs: <Breadcrumbs label="Breadcrumb" links={crumbs} current="Run 42" />,
    title: 'Run 42',
    description: 'Mean reversion on BTC/USDT, paper trading since 2026-12-14',
    end: (
      <>
        <Pill tone="success">Live</Pill>
        <Button variant="outline" tone="neutral" size="sm">
          Stop run
        </Button>
      </>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const header = one(canvasElement, '.ds-page-header');
    const trail = one(header, '.ds-page-header__breadcrumbs');
    const heading = one(header, '.ds-page-header__heading');
    const description = one(heading, '.ds-page-header__description');
    const end = one(header, '.ds-page-header__end');
    const title = canvas.getByRole('heading', { level: 1, name: 'Run 42' });

    await expect(trail).toContainElement(canvas.getByRole('navigation', { name: 'Breadcrumb' }));
    await expect(box(trail).width).toBeCloseTo(box(header).width, 0);
    await expect(box(heading).top - box(trail).bottom).toBeCloseTo(space('--ds-space-2'), 0);
    await expect(box(description).top - box(title).bottom).toBeCloseTo(space('--ds-space-1'), 0);
    await expectLook(description, muted);

    const live = canvas.getByText('Live');
    const stop = canvas.getByRole('button', { name: 'Stop run' });
    await expect(end).toContainElement(stop);
    await expect(box(end).right).toBeCloseTo(box(header).right, 0);
    await expect(box(end).bottom).toBeCloseTo(box(heading).bottom, 0);
    await expect((box(live).top + box(live).bottom) / 2).toBeCloseTo(
      (box(stop).top + box(stop).bottom) / 2,
      0
    );
    await expect(box(stop).left - box(live).right).toBeCloseTo(space('--ds-space-2'), 0);
  },
};

export const LongTitleOnAPhone: Story = {
  args: {
    label: 'Office pool · EURO 2028',
    title: 'Predictions for the quarter-finals and the semi-finals',
    end: (
      <Button variant="ghost" tone="neutral" size="sm">
        Edit
      </Button>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const header = one(canvasElement, '.ds-page-header');
    const heading = one(header, '.ds-page-header__heading');
    const end = one(header, '.ds-page-header__end');
    const title = canvas.getByRole('heading', { level: 1 });
    await expect(end).toContainElement(canvas.getByRole('button', { name: 'Edit' }));

    await expect(box(heading).width).toBeCloseTo(box(header).width, 0);
    await expect(box(title).height).toBeGreaterThan(
      Number.parseFloat(getComputedStyle(title).lineHeight) * 1.5
    );
    await expect(box(end).top - box(heading).bottom).toBeCloseTo(space('--ds-space-2'), 0);
    await expect(box(end).left).toBeCloseTo(box(header).left, 0);
    await expectNoSidewaysScroll();
  },
};

export const Sections: Story = {
  render: () => (
    <main style={{ display: 'grid', gap: 'var(--ds-space-5)' }}>
      <PageHeader label="Thursday 18 December" title="Today" />
      <PageSection title="Standings" end={<Pill tone="neutral">Week 51</Pill>}>
        <Card>
          <List>
            <ListRow position={1} title="Ane" detail="9 tasks" value={117} />
            <ListRow position={2} title="Zigor (you)" detail="8 tasks" value={109} current />
          </List>
        </Card>
      </PageSection>
      <PageSection variant="label" title="Still to do" end="2 tasks">
        <Card title="Clean the kitchen" end={<Pill>Today</Pill>} />
        <Card title="Take out the bins" end={<Pill tone="neutral">Saturday</Pill>} />
      </PageSection>
    </main>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [standings, todo] = all(canvasElement, '.ds-page-section');
    if (!standings || !todo) throw new Error('Two sections expected');

    const standingsTitle = canvas.getByRole('heading', { level: 2, name: 'Standings' });
    await expect(standings).toContainElement(standingsTitle);
    await expect(standings.dataset.variant).toBe('title');
    await expectLook(standingsTitle, {
      size: '--ds-font-size-lg',
      weight: '--ds-font-weight-bold',
      color: '--ds-color-fg-default',
    });
    const standingsHeader = one(standings, '.ds-page-section__header');
    const week = one(standingsHeader, '.ds-page-section__end');
    await expect(week).toHaveTextContent('Week 51');
    await expect(box(week).right).toBeCloseTo(box(standings).right, 0);
    await expect(box(one(standings, '.ds-card')).top - box(standingsHeader).bottom).toBeCloseTo(
      space('--ds-space-3'),
      0
    );

    const todoTitle = canvas.getByRole('heading', { level: 2, name: 'Still to do' });
    await expect(todo).toContainElement(todoTitle);
    await expect(todo.dataset.variant).toBe('label');
    await expectLook(todoTitle, {
      size: '--ds-font-size-sm',
      weight: '--ds-font-weight-semibold',
      color: '--ds-color-fg-muted',
    });
    const todoHeader = one(todo, '.ds-page-section__header');
    const count = one(todoHeader, '.ds-page-section__end');
    await expect(count).toHaveTextContent('2 tasks');
    await expectLook(count, muted);
    const [kitchen, bins] = all(todo, '.ds-card');
    if (!kitchen || !bins) throw new Error('Two cards expected');
    await expect(box(kitchen).top - box(todoHeader).bottom).toBeCloseTo(space('--ds-space-2'), 0);
    await expect(box(bins).top - box(kitchen).bottom).toBeCloseTo(space('--ds-space-2'), 0);
    await expectNoSidewaysScroll();
  },
};

export const CardTitlesAsHeadings: Story = {
  render: () => (
    <main style={{ display: 'grid', gap: 'var(--ds-space-5)' }}>
      <PageHeader label="Office pool" title="Your picks" />
      <Card label="EURO 2028" title={<h2>Matchday 12</h2>} end={<Pill>15 of 15</Pill>}>
        Spain – Italy, today at 21:00
      </Card>
    </main>
  ),
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole('heading', { level: 2, name: 'Matchday 12' });
    const title = one(canvasElement, '.ds-card__title');
    await expect(title).toContainElement(heading);
    const titleStyle = getComputedStyle(title);
    const headingStyle = getComputedStyle(heading);
    await expect(headingStyle.fontSize).toBe(titleStyle.fontSize);
    await expect(headingStyle.fontWeight).toBe(titleStyle.fontWeight);
    await expect(headingStyle.lineHeight).toBe(titleStyle.lineHeight);
    await expect(headingStyle.marginTop).toBe('0px');
    await expect(headingStyle.marginBottom).toBe('0px');
    await expect(box(heading).height).toBeCloseTo(box(title).height, 0);
  },
};

const siteLabel: Look = {
  size: '--ds-font-size-md',
  weight: '--ds-font-weight-regular',
  color: '--ds-color-fg-muted',
};

const siteTitle: Look = {
  size: '--ds-font-size-3xl',
  weight: '--ds-font-weight-bold',
  color: '--ds-color-fg-default',
};

const intro =
  'A football pool for a team of friends: everyone picks the scores before the deadline, and the standings move as the goals go in.';

export const SitePageOnAPhone: Story = {
  args: {
    size: 'lg',
    label: 'Football pool',
    title: 'Kini',
    status: <Pill tone="success">Live</Pill>,
    description: intro,
  },
  play: async ({ canvas, canvasElement }) => {
    const header = one(canvasElement, '.ds-page-header');
    const label = one(header, '.ds-page-header__label');
    const status = one(header, '.ds-page-header__status');
    const description = one(header, '.ds-page-header__description');
    const title = canvas.getByRole('heading', { level: 1, name: 'Kini' });
    await expect(one(header, '.ds-page-header__title-row')).toContainElement(title);
    await expect(status).toContainElement(canvas.getByText('Live'));

    await expectLook(title, siteTitle);
    const titleStyle = getComputedStyle(title);
    await expect(Number.parseFloat(titleStyle.letterSpacing)).toBeCloseTo(
      rootNumber('--ds-font-tracking-tight') * Number.parseFloat(titleStyle.fontSize),
      1
    );
    await expect(titleStyle.getPropertyValue('text-wrap-style')).toBe('balance');
    await expectLook(label, siteLabel);
    const introStyle = getComputedStyle(description);
    await expect(introStyle.fontSize).toBe(tokenValue('font-size', '--ds-font-size-lg'));
    await expect(introStyle.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(introStyle.getPropertyValue('text-wrap-style')).toBe('pretty');

    await expect(box(title).top - box(label).bottom).toBeCloseTo(space('--ds-space-2'), 0);
    await expect(box(description).top - box(title).bottom).toBeCloseTo(space('--ds-space-3'), 0);
    await expect(box(status).left - box(title).right).toBeCloseTo(space('--ds-space-4'), 0);
    await expect(box(status).top + box(status).height / 2).toBeCloseTo(
      box(title).top + box(title).height / 2,
      0
    );
    await expectNoSidewaysScroll();
  },
};

export const SitePageOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: {
    size: 'lg',
    label: 'Football pool',
    title: 'Kini',
    status: <Pill tone="info">In development</Pill>,
    description: `${intro} ${intro}`,
  },
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole('heading', { level: 1, name: 'Kini' });
    await expectLook(title, { ...siteTitle, size: '--ds-font-size-display-min' });
    const description = one(canvasElement, '.ds-page-header__description');
    await expect(box(description).width).toBeCloseTo(
      Number.parseFloat(tokenValue('max-inline-size', '--ds-size-measure')),
      0
    );
    await expectNoSidewaysScroll();
  },
};

export const LongSiteTitleOnAPhone: Story = {
  args: {
    size: 'lg',
    title: 'A football pool that a team of friends runs together',
    status: <Pill tone="neutral">Retired</Pill>,
  },
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole('heading', { level: 1 });
    const status = one(canvasElement, '.ds-page-header__status');
    await expect(box(status).top - box(title).bottom).toBeCloseTo(space('--ds-space-2'), 0);
    await expect(box(status).left).toBeCloseTo(box(title).left, 0);
    await expect(box(title).height).toBeGreaterThan(
      Number.parseFloat(getComputedStyle(title).lineHeight) * 1.5
    );
    await expectNoSidewaysScroll();
  },
};

export const PartsOfASitePage: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <main>
      <PageSection size="lg" title="How it works">
        <p style={{ margin: 0 }}>Everyone picks the scores before the deadline.</p>
      </PageSection>
    </main>
  ),
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole('heading', { level: 2, name: 'How it works' });
    await expectLook(title, { ...siteTitle, size: '--ds-font-size-2xl' });
    const style = getComputedStyle(title);
    await expect(Number.parseFloat(style.letterSpacing)).toBeCloseTo(
      rootNumber('--ds-font-tracking-tight') * Number.parseFloat(style.fontSize),
      1
    );
    await expect(style.getPropertyValue('text-wrap-style')).toBe('balance');
    const header = one(canvasElement, '.ds-page-section__header');
    await expect(box(one(canvasElement, 'p')).top - box(header).bottom).toBeCloseTo(
      space('--ds-space-5'),
      0
    );
    await expectNoSidewaysScroll();
  },
};

export const NamedByItsTitle: Story = {
  render: () => (
    <main style={{ display: 'grid', gap: 'var(--ds-space-5)' }}>
      <PageHeader title="Office pool" />
      <PageSection title="Standings" end="Week 51">
        <p style={{ margin: 0 }}>Ane leads with 117 points.</p>
      </PageSection>
      <PageSection aria-labelledby="players" title={<span id="players">12 players</span>}>
        <p style={{ margin: 0 }}>Everyone has made their picks.</p>
      </PageSection>
      <PageSection aria-label="Matches still to play" title="Next">
        <p style={{ margin: 0 }}>Spain – Italy, today at 21:00</p>
      </PageSection>
    </main>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [standings, players, next] = all(canvasElement, '.ds-page-section');
    await expect(canvas.getByRole('region', { name: 'Standings' })).toBe(standings);
    await expect(canvas.getByRole('region', { name: '12 players' })).toBe(players);
    await expect(canvas.getByRole('region', { name: 'Matches still to play' })).toBe(next);
  },
};

function sectionMarkup(section: ReactElement): string {
  return renderToString(section).replaceAll(/_R_\w+_/g, 'id');
}

export const ServerMarkup: Story = {
  play: async () => {
    await expect(renderToString(<PageHeader title="Standings" />)).toBe(
      '<header class="ds-page-header"><div class="ds-page-header__heading"><h1 class="ds-page-header__title">Standings</h1></div></header>'
    );
    await expect(
      renderToString(
        <PageHeader
          className="standings"
          breadcrumbs={<a href="/pools">Pools</a>}
          label="Round 31"
          title="Standings"
          description="Updated at 18:00"
          end={<a href="/invite">Invite</a>}
        />
      )
    ).toBe(
      '<header class="ds-page-header standings"><div class="ds-page-header__breadcrumbs"><a href="/pools">Pools</a></div><div class="ds-page-header__heading"><p class="ds-page-header__label">Round 31</p><h1 class="ds-page-header__title">Standings</h1><p class="ds-page-header__description">Updated at 18:00</p></div><div class="ds-page-header__end"><a href="/invite">Invite</a></div></header>'
    );
    await expect(
      renderToString(
        <PageHeader size="lg" title="Kini" status="Live" description="A football pool" />
      )
    ).toBe(
      '<header class="ds-page-header" data-size="lg"><div class="ds-page-header__heading"><div class="ds-page-header__title-row"><h1 class="ds-page-header__title">Kini</h1><div class="ds-page-header__status">Live</div></div><p class="ds-page-header__description">A football pool</p></div></header>'
    );
    await expect(sectionMarkup(<PageSection title="Members" />)).toBe(
      '<section aria-labelledby="id" class="ds-page-section" data-variant="title"><div class="ds-page-section__header"><h2 class="ds-page-section__title" id="id">Members</h2></div></section>'
    );
    await expect(sectionMarkup(<PageSection size="lg" title="Members" />)).toBe(
      '<section aria-labelledby="id" class="ds-page-section" data-variant="title" data-size="lg"><div class="ds-page-section__header"><h2 class="ds-page-section__title" id="id">Members</h2></div></section>'
    );
    await expect(
      sectionMarkup(
        <PageSection className="chores" variant="label" title="Still to do" end="2 tasks">
          <span>Kitchen</span>
        </PageSection>
      )
    ).toBe(
      '<section aria-labelledby="id" class="ds-page-section chores" data-variant="label"><div class="ds-page-section__header"><h2 class="ds-page-section__title" id="id">Still to do</h2><div class="ds-page-section__end">2 tasks</div></div><span>Kitchen</span></section>'
    );
  },
};

function Editorial() {
  return (
    <main>
      <PageSection variant="label" layout="aside" title="Experience" end="Since 2017">
        <p style={{ margin: 0 }}>
          Product engineer at a small studio, building web apps end to end.
        </p>
        <p style={{ margin: 0 }}>Web developer at an agency before that.</p>
      </PageSection>
      <PageSection variant="label" layout="aside" title="Contact">
        <p style={{ margin: 0 }}>Write from the contact page, in English or Spanish.</p>
      </PageSection>
    </main>
  );
}

async function expectRule(section: HTMLElement, padding: string) {
  const style = getComputedStyle(section);
  await expect(style.borderBlockStartColor).toBe(tokenValue('color', '--ds-color-border-default'));
  await expect(Number.parseFloat(style.borderBlockStartWidth)).toBeGreaterThan(0);
  await expect(Number.parseFloat(style.paddingBlockStart)).toBeCloseTo(space(padding), 0);
  await expect(Number.parseFloat(style.paddingBlockEnd)).toBeCloseTo(space(padding), 0);
}

export const AsideOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Editorial />,
  play: async ({ canvas, canvasElement }) => {
    const [experience, contact] = all(canvasElement, '.ds-page-section');
    if (!experience || !contact) throw new Error('Two sections expected');
    await expect(experience.dataset.layout).toBe('aside');
    const header = one(experience, '.ds-page-section__header');
    const body = one(experience, '.ds-page-section__body');
    await expect(box(header).width).toBeCloseTo(space('--ds-size-column-sm'), 0);
    await expect(box(body).left - box(header).right).toBeCloseTo(space('--ds-space-8'), 0);
    await expect(box(header).top).toBeCloseTo(box(body).top, 0);
    await expect(all(body, 'p')).toHaveLength(2);

    const title = canvas.getByRole('heading', { level: 2, name: 'Experience' });
    await expectLook(title, {
      size: '--ds-font-size-sm',
      weight: '--ds-font-weight-semibold',
      color: '--ds-color-fg-muted',
    });
    const since = one(header, '.ds-page-section__end');
    await expect(box(since).top).toBeGreaterThanOrEqual(box(title).bottom);
    await expect(box(since).left).toBeCloseTo(box(title).left, 0);
    await expectRule(experience, '--ds-space-12');
    await expectRule(contact, '--ds-space-12');

    await expect(
      sectionMarkup(
        <PageSection title="Experience" variant="label" layout="aside">
          <p>Jobs</p>
        </PageSection>
      )
    ).toBe(
      '<section aria-labelledby="id" class="ds-page-section" data-variant="label" data-layout="aside"><div class="ds-page-section__header"><h2 class="ds-page-section__title" id="id">Experience</h2></div><div class="ds-page-section__body"><p>Jobs</p></div></section>'
    );
    await expectNoSidewaysScroll();
  },
};

export const AsideOnAPhone: Story = {
  render: () => <Editorial />,
  play: async ({ canvasElement }) => {
    const [experience] = all(canvasElement, '.ds-page-section');
    if (!experience) throw new Error('A section expected');
    const header = one(experience, '.ds-page-section__header');
    const body = one(experience, '.ds-page-section__body');
    await expect(box(body).top - box(header).bottom).toBeCloseTo(space('--ds-space-4'), 0);
    await expect(box(body).left).toBeCloseTo(box(header).left, 0);
    await expect(box(body).width).toBeCloseTo(box(header).width, 0);
    await expect(box(one(header, '.ds-page-section__end')).right).toBeCloseTo(box(header).right, 0);
    await expectRule(experience, '--ds-space-10');
    await expectNoSidewaysScroll();
  },
};

export const ChaptersOfALongPage: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <main>
      <PageSection variant="label" layout="aside" title="Experience" end="Since 2019">
        <Timeline variant="rows">
          <TimelineItem
            dates={<time dateTime="2023-04">April 2023 – now</time>}
            title="Product engineer"
            place={
              <>
                <strong>Harbour Labs</strong> · Remote
              </>
            }
          >
            <p>Builds the booking app end to end, from its API to its pages.</p>
          </TimelineItem>
          <TimelineItem
            dates={<time dateTime="2019-09">September 2019 – March 2023</time>}
            title="Web developer"
            place={
              <>
                <strong>Northwind</strong> · Bilbao
              </>
            }
          />
        </Timeline>
      </PageSection>
      <PageSection variant="label" layout="aside" title="Languages">
        <DescriptionList>
          <DescriptionItem label="Spanish" value="Native" />
          <DescriptionItem label="English" value="Fluent" />
        </DescriptionList>
      </PageSection>
    </main>
  ),
  play: async ({ canvasElement }) => {
    const [experience, languages] = all(canvasElement, '.ds-page-section');
    if (!experience || !languages) throw new Error('Two sections expected');
    const body = one(experience, '.ds-page-section__body');
    const titles = all(experience, '.ds-timeline__title');
    const dates = all(experience, '.ds-timeline__dates');
    await expect(dates).toHaveLength(2);
    for (const [index, when] of dates.entries()) {
      const title = titles[index];
      if (!title) throw new Error('A title for each date expected');
      await expect(box(when).right).toBeCloseTo(box(body).right, 0);
      await expect(box(title).left).toBeCloseTo(box(body).left, 0);
    }
    await expect(box(one(languages, '.ds-description-list')).left).toBeCloseTo(
      box(one(languages, '.ds-page-section__body')).left,
      0
    );
    await expectNoSidewaysScroll();
  },
};
