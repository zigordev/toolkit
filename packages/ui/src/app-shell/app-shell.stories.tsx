import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, spyOn, waitFor, within } from 'storybook/test';
import { seenWhen } from '../../.storybook/looks.ts';
import { Button, LinkButton } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { currentHref, isCurrentPlace, type Place, type PlaceGroup } from '../places/places.ts';
import { SearchBar } from '../search-bar/search-bar.tsx';
import { SideNav } from '../side-nav/side-nav.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { AppNav } from './app-nav.tsx';
import { AppShell, TopBar } from './app-shell.tsx';

const places: Place[] = [
  { href: '/', label: 'Home', icon: 'house' },
  { href: '/notes', label: 'Notes', icon: 'notebook-pen' },
  { href: '/account', label: 'Account', icon: 'circle-user' },
];

const poolPlaces: Place[] = [
  { href: '/matches', label: 'Matches', icon: 'calendar-days' },
  { href: '/picks', label: 'Picks', icon: 'list-checks' },
  { href: '/standings', label: 'Standings', icon: 'trophy' },
  { href: '/pool', label: 'Pool', icon: 'users' },
];

const poolGroups: PlaceGroup[] = [
  { places: poolPlaces },
  {
    label: 'Manage',
    places: [
      { href: '/manage/members', label: 'Members', icon: 'user-plus' },
      { href: '/manage/settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

function RouterLink({ href, ...props }: ComponentPropsWithRef<'a'>) {
  return <a {...props} href={`#${href}`} data-router="demo" />;
}

function routerLink(place: Place) {
  return <RouterLink href={place.href} />;
}

function Page({
  title = 'Notes',
  text = 'Plan the launch on 2026-12-04, write the release notes and book the venue.',
}: {
  readonly title?: string;
  readonly text?: string;
}) {
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--ds-space-3)',
        padding: 'var(--ds-space-6) var(--ds-space-4)',
      }}
    >
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  );
}

const chapters = ['Plans', 'Launch', 'Venue', 'Guests', 'Budget', 'Follow-up'];

function LongPage() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--ds-space-6)',
        padding: 'var(--ds-space-6) var(--ds-space-4)',
      }}
    >
      <h1>Notes</h1>
      {chapters.map((chapter) => {
        const id = chapter.toLowerCase();
        return (
          <section
            key={id}
            id={id}
            aria-labelledby={`${id}-title`}
            style={{ minBlockSize: '24rem' }}
          >
            <h2 id={`${id}-title`}>{chapter}</h2>
            <p>Plan the launch on 2026-12-04, write the release notes and book the venue.</p>
            <Button size="sm" variant="soft" tone="neutral">
              Edit {id}
            </Button>
          </section>
        );
      })}
    </div>
  );
}

const notes = Array.from({ length: 10 }, (_, index) => `Note ${index + 1}`);

function Cards() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--ds-space-3)',
        padding: 'var(--ds-space-4)',
      }}
    >
      {notes.map((note) => (
        <Card
          key={note}
          label="Tomorrow, 20:45"
          title={note}
          end={
            <Button size="sm" variant="outline" tone="neutral">
              Open
            </Button>
          }
        >
          Plan the launch on 2026-12-04, write the release notes and book the venue.
        </Card>
      ))}
    </div>
  );
}

async function scrolledTo(top: number) {
  const target = Math.round(top);
  window.scrollTo({ top: target, behavior: 'instant' });
  await waitFor(() => expect(Math.abs(window.scrollY - target)).toBeLessThanOrEqual(1));
}

function nextFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

function backToTheTop() {
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function PoolNav({ pathname }: { readonly pathname: string }) {
  return (
    <>
      <AppNav
        label="Main"
        places={poolPlaces}
        pathname={pathname}
        rail={false}
        renderLink={routerLink}
      />
      <SideNav
        label="Main"
        toggleLabel="Sidebar"
        groups={poolGroups}
        pathname={pathname}
        renderLink={routerLink}
      />
    </>
  );
}

function Pool({ pathname }: { readonly pathname: string }) {
  return (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          start={
            <LinkButton href="#home" variant="ghost" tone="neutral">
              Office pool
            </LinkButton>
          }
        />
      }
      nav={<PoolNav pathname={pathname} />}
    >
      <Page
        title={
          poolGroups
            .flatMap((group) => group.places)
            .find((place) => isCurrentPlace(place.href, pathname))?.label
        }
        text="Ane leads the pool with 86 points, 7 more than you."
      />
    </AppShell>
  );
}

function Demo({
  pathname,
  label = 'Main',
  children = <Page />,
}: {
  readonly pathname: string;
  readonly label?: string;
  readonly children?: ReactNode;
}) {
  return (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          start={
            <LinkButton href="#home" variant="ghost" tone="neutral">
              Notebook
            </LinkButton>
          }
          end={
            <Button size="sm" variant="ghost" tone="neutral">
              English
            </Button>
          }
        />
      }
      nav={<AppNav label={label} places={places} pathname={pathname} renderLink={routerLink} />}
    >
      {children}
    </AppShell>
  );
}

const meta = {
  title: 'Components/AppShell',
  component: AppShell,
  args: { skipLinkLabel: 'Skip to content', children: <Page /> },
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 520 } },
  },
} satisfies Meta<typeof AppShell>;

export default meta;

type Story = StoryObj<typeof meta>;

function boxes(canvasElement: HTMLElement) {
  const nav = canvasElement.querySelector('nav');
  const main = canvasElement.querySelector('main');
  if (!nav || !main) throw new Error('The shell lost its nav or its main');
  return { nav: nav.getBoundingClientRect(), main: main.getBoundingClientRect() };
}

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <Demo pathname="/notes/42" />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('link', { name: 'Notes' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(canvas.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    await expect(canvas.getByRole('link', { name: 'Notes' })).toHaveAttribute(
      'data-router',
      'demo'
    );
    await expect(canvas.getByRole('link', { name: 'Notes' })).toHaveAttribute('href', '#/notes');
    const { nav, main } = boxes(canvasElement);
    await expect(nav.top).toBeGreaterThanOrEqual(main.bottom - 1);
    await expect(nav.bottom).toBeCloseTo(window.innerHeight, 0);
    await expect(nav.width).toBeCloseTo(window.innerWidth, 0);
  },
};

export const TouchedOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <Demo pathname="/notes" />,
  play: async ({ canvas }) => {
    const home = canvas.getByRole('link', { name: 'Home' });
    const tint = () => getComputedStyle(part(home, '.ds-app-nav__indicator')).backgroundColor;
    const atRest = tint();
    await expect(seenWhen('under a mouse', home, tint)).not.toBe(atRest);
    await expect(seenWhen('under a finger', home, tint)).not.toBe(atRest);
    await expect(seenWhen('after a tap', home, tint)).toBe(atRest);
  },
};

export const ContentUnderTheBar: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <Demo pathname="/notes">
      <Cards />
    </Demo>
  ),
  play: async ({ canvasElement }) => {
    const nav = canvasElement.querySelector('nav');
    if (!nav) throw new Error('The shell lost its nav');
    const box = nav.getBoundingClientRect();
    const steps = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
    const covered = steps.flatMap((across) =>
      steps.map((down) =>
        document.elementFromPoint(box.left + box.width * across, box.top + box.height * down)
      )
    );
    await expect(covered.filter((hit) => !nav.contains(hit))).toEqual([]);
  },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  render: () => <Demo pathname="/" />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(canvas.getByRole('link', { name: 'Notes' })).not.toHaveAttribute('aria-current');
    const { nav, main } = boxes(canvasElement);
    await expect(nav.right).toBeLessThanOrEqual(main.left + 1);
    await expect(nav.height).toBeCloseTo(window.innerHeight, 0);
  },
};

export const Computer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Demo pathname="/account" label="Principal" />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Account' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    const { nav, main } = boxes(canvasElement);
    await expect(nav.right).toBeLessThanOrEqual(main.left + 1);
    await expect(main.width).toBeGreaterThan(window.innerWidth / 2);
  },
};

export const SkipLink: Story = {
  render: () => <Demo pathname="/notes" />,
  play: async ({ canvas, userEvent }) => {
    const skip = canvas.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toHaveAttribute('href', '#main');
    await expect(skip.getBoundingClientRect().bottom).toBeLessThanOrEqual(0);
    await userEvent.tab();
    await expect(skip).toHaveFocus();
    const shown = skip.getBoundingClientRect();
    await expect(shown.top).toBeGreaterThanOrEqual(0);
    await expect(
      document.elementFromPoint(shown.left + shown.width / 2, shown.top + shown.height / 2)
    ).toBe(skip);
    const main = canvas.getByRole('main');
    await expect(main).toHaveAttribute('id', 'main');
    await expect(main).toHaveAttribute('tabindex', '-1');
  },
};

export const TopBarStaysOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <Demo pathname="/notes">
      <LongPage />
    </Demo>
  ),
  play: async ({ canvas, canvasElement }) => {
    const banner = canvas.getByRole('banner');
    const top = part(canvasElement, '.ds-app-shell__top');
    try {
      await scrolledTo(900);
      const box = banner.getBoundingClientRect();
      await expect(box.top).toBeCloseTo(0, 0);
      await expect(
        top.contains(document.elementFromPoint(box.left + box.width / 2, box.bottom - 2))
      ).toBe(true);
      await expect(getComputedStyle(top).backgroundColor).toBe(
        getComputedStyle(part(canvasElement, '.ds-app-shell')).backgroundColor
      );
      await expect(boxes(canvasElement).nav.right).toBeLessThanOrEqual(box.left + 1);
    } finally {
      backToTheTop();
    }
  },
};

export const TopBarStaysOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <Demo pathname="/notes">
      <LongPage />
    </Demo>
  ),
  play: async ({ canvas, canvasElement }) => {
    try {
      await scrolledTo(900);
      await expect(canvas.getByRole('banner').getBoundingClientRect().top).toBeCloseTo(0, 0);
      await expect(boxes(canvasElement).nav.bottom).toBeCloseTo(window.innerHeight, 0);
    } finally {
      backToTheTop();
    }
  },
};

export const TopBarScrollsAwayOnALowScreen: Story = {
  globals: { viewport: { value: 'sideways', isRotated: false } },
  render: () => (
    <Demo pathname="/notes">
      <LongPage />
    </Demo>
  ),
  play: async ({ canvas }) => {
    await expect(window.innerHeight).toBeLessThan(480);
    try {
      await scrolledTo(900);
      await expect(canvas.getByRole('banner').getBoundingClientRect().bottom).toBeLessThanOrEqual(
        0
      );
      await expect(getComputedStyle(document.documentElement).scrollPaddingBlockStart).toBe('auto');
    } finally {
      backToTheTop();
    }
  },
};

export const LinksAndFocusLandBelowTheTopBar: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <Demo pathname="/notes">
      <LongPage />
    </Demo>
  ),
  play: async ({ canvas }) => {
    const banner = canvas.getByRole('banner');
    try {
      const venue = canvas.getByRole('region', { name: 'Venue' });
      venue.scrollIntoView({ block: 'start', behavior: 'instant' });
      await waitFor(() => expect(window.scrollY).toBeGreaterThan(0));
      await expect(venue.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        banner.getBoundingClientRect().bottom
      );

      const edit = canvas.getByRole('button', { name: 'Edit guests' });
      await scrolledTo(window.scrollY + edit.getBoundingClientRect().top - 8);
      await expect(edit.getBoundingClientRect().top).toBeLessThan(
        banner.getBoundingClientRect().bottom
      );
      edit.focus();
      await expect(edit).toHaveFocus();
      await waitFor(() =>
        expect(edit.getBoundingClientRect().top).toBeGreaterThanOrEqual(
          banner.getBoundingClientRect().bottom
        )
      );
    } finally {
      backToTheTop();
    }
  },
};

export const FocusInTheTopBarKeepsThePageStill: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          start={
            <LinkButton href="#venue" variant="ghost" tone="neutral">
              Venue
            </LinkButton>
          }
          nav={
            <SearchBar
              label="Search the notes"
              placeholder="Search the notes"
              closeLabel="Close the search"
              value=""
              onValueChange={() => undefined}
              groups={[]}
              onSelect={() => undefined}
            />
          }
          end={
            <Button variant="ghost" tone="neutral">
              Share
            </Button>
          }
        />
      }
    >
      <LongPage />
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const bar = within(canvas.getByRole('banner'));
    const padding = () => getComputedStyle(document.documentElement).scrollPaddingBlockStart;
    try {
      await scrolledTo(900);
      const reading = window.scrollY;
      const padded = padding();
      for (const control of [bar.getByRole('combobox'), bar.getByRole('button')]) {
        control.focus();
        await expect(control).toHaveFocus();
        await nextFrame();
        await expect(window.scrollY).toBe(reading);
        await expect(padding()).toBe('auto');
      }

      bar.getByRole('link', { name: 'Venue' }).focus({ preventScroll: true });
      await expect(padding()).toBe(padded);
    } finally {
      backToTheTop();
    }
  },
};

export const PlainLinks: Story = {
  render: () => (
    <AppShell
      skipLinkLabel="Skip to content"
      mainId="content"
      className="story-shell"
      nav={
        <AppNav
          label="Sections"
          places={places.map((place) => ({ ...place, href: `#${place.label.toLowerCase()}` }))}
          pathname="#notes"
          className="story-nav"
        />
      }
    >
      <Page />
    </AppShell>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector('.ds-app-shell')).toHaveClass('story-shell');
    await expect(canvas.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#content'
    );
    await expect(canvas.queryByRole('banner')).toBeNull();
    const notes = canvas.getByRole('link', { name: 'Notes' });
    await expect(notes).toHaveAttribute('href', '#notes');
    await expect(notes).toHaveAttribute('aria-current', 'page');
    await expect(notes).not.toHaveAttribute('data-router');
    await expect(canvas.getByRole('navigation', { name: 'Sections' })).toHaveClass('story-nav');
  },
};

export const TopBarAlone: Story = {
  render: () => (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          className="story-top-bar"
          start={
            <LinkButton href="#home" variant="ghost" tone="neutral">
              Notebook
            </LinkButton>
          }
        />
      }
    >
      <Page />
    </AppShell>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('banner')).toHaveClass('story-top-bar');
    await expect(canvasElement.querySelector('.ds-top-bar__end')).toBeNull();
    await expect(canvasElement.querySelector('.ds-top-bar__nav')).toBeNull();
    await expect(canvas.queryByRole('navigation')).toBeNull();
  },
};

function Site({
  children,
  page = <Page title="Write it down, find it again." />,
}: {
  readonly children?: ReactNode;
  readonly page?: ReactNode;
}) {
  return (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          line={false}
          width="page"
          start={
            <LinkButton href="#home" variant="ghost" tone="neutral">
              Notebook
            </LinkButton>
          }
          end={
            <>
              <Button size="sm" variant="ghost" tone="neutral">
                English
              </Button>
              <LinkButton href="#sign-in" size="sm" variant="ghost">
                Sign in
              </LinkButton>
            </>
          }
        />
      }
      foot={<footer>Made by zigordev</footer>}
      nav={children}
    >
      {page}
    </AppShell>
  );
}

function wordsOf(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

export const ForASiteOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Site />,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('banner');
    const main = canvas.getByRole('main');
    const foot = canvas.getByRole('contentinfo');
    const page = 1024;
    const edge = (window.innerWidth - page) / 2;
    await expect(getComputedStyle(bar).borderBottomWidth).toBe('0px');
    await expect(wordsOf(canvas.getByRole('link', { name: 'Notebook' })).left).toBeCloseTo(edge, 0);
    await expect(wordsOf(canvas.getByRole('link', { name: 'Sign in' })).right).toBeCloseTo(
      edge + page,
      0
    );
    await expect(foot.getBoundingClientRect().top).toBeCloseTo(
      main.getBoundingClientRect().bottom,
      0
    );
    await expect(foot.getBoundingClientRect().bottom).toBeCloseTo(window.innerHeight, 0);
  },
};

export const ForASiteOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <Site />,
  play: async ({ canvas }) => {
    const home = canvas.getByRole('link', { name: 'Notebook' });
    const signIn = canvas.getByRole('link', { name: 'Sign in' });
    await expect(wordsOf(home).left).toBeCloseTo(16, 0);
    await expect(wordsOf(signIn).right).toBeCloseTo(window.innerWidth - 16, 0);
    await expect(home.getBoundingClientRect().left).toBeGreaterThan(4);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const AFootAboveTheNavigation: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <Site>
      <AppNav label="Main" places={places} pathname="/" renderLink={routerLink} />
    </Site>
  ),
  play: async ({ canvas }) => {
    const foot = canvas.getByRole('contentinfo').getBoundingClientRect();
    const nav = canvas.getByRole('navigation', { name: 'Main' }).getBoundingClientRect();
    await expect(foot.bottom).toBeLessThanOrEqual(nav.top + 1);
    await expect(nav.bottom).toBeCloseTo(window.innerHeight, 0);
  },
};

export const AFootAboveAFloatingBar: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <Site>
      <AppNav label="Main" places={places} pathname="/" renderLink={routerLink} floating />
    </Site>
  ),
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main');
    const foot = canvas.getByRole('contentinfo').getBoundingClientRect();
    const nav = canvas.getByRole('navigation', { name: 'Main' }).getBoundingClientRect();
    await expect(getComputedStyle(main).paddingBottom).toBe('0px');
    await expect(foot.bottom).toBeLessThan(nav.top);
  },
};

export const CurrentPlace: Story = {
  render: () => <Demo pathname="/" />,
  play: async () => {
    await expect(isCurrentPlace('/', '/')).toBe(true);
    await expect(isCurrentPlace('/', '/notes')).toBe(false);
    await expect(isCurrentPlace('/notes', '/notes')).toBe(true);
    await expect(isCurrentPlace('/notes', '/notes/42')).toBe(true);
    await expect(isCurrentPlace('/notes', '/notebook')).toBe(false);
    await expect(currentHref(['/', '/notes', '/notes/shared'], '/notes/shared/7')).toBe(
      '/notes/shared'
    );
    await expect(currentHref(['/notes/shared', '/notes'], '/notes/7')).toBe('/notes');
    await expect(currentHref(['/', '/notes'], '/')).toBe('/');
    await expect(currentHref(['/notes'], '/account')).toBeUndefined();
  },
};

function part(canvasElement: HTMLElement, selector: string) {
  const element = canvasElement.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`The shell lost ${selector}`);
  return element;
}

export const WithSideNavOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <Pool pathname="/standings" />,
  play: async ({ canvas, canvasElement }) => {
    const bar = part(canvasElement, '.ds-app-nav');
    await expect(bar).toHaveAttribute('data-rail', 'false');
    await expect(bar).toBeVisible();
    await expect(part(canvasElement, '.ds-side-nav')).not.toBeVisible();
    await expect(canvas.getAllByRole('navigation')).toEqual([bar]);
    await expect(within(bar).getAllByRole('link')).toHaveLength(poolPlaces.length);
    await expect(canvas.getByRole('link', { name: 'Standings' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(canvas.queryByRole('link', { name: 'Members' })).toBeNull();
    const box = bar.getBoundingClientRect();
    await expect(box.top).toBeGreaterThanOrEqual(
      canvas.getByRole('main').getBoundingClientRect().bottom - 1
    );
    await expect(box.bottom).toBeCloseTo(window.innerHeight, 0);
    await expect(box.width).toBeCloseTo(window.innerWidth, 0);
  },
};

export const WithSideNavOnATablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  render: () => <Pool pathname="/manage/members" />,
  play: async ({ canvas, canvasElement }) => {
    const side = part(canvasElement, '.ds-side-nav');
    await expect(part(canvasElement, '.ds-app-nav')).not.toBeVisible();
    await expect(side).toBeVisible();
    await expect(canvas.getAllByRole('navigation')).toEqual([side]);
    await expect(side.getBoundingClientRect().width).toBeCloseTo(80, 0);
    await expect(side.getBoundingClientRect().height).toBeCloseTo(window.innerHeight, 0);
    await expect(side.getBoundingClientRect().right).toBeLessThanOrEqual(
      canvas.getByRole('main').getBoundingClientRect().left + 1
    );
    await expect(canvas.getByRole('list', { name: 'Manage' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Members' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(within(side).getAllByRole('link')).toHaveLength(poolPlaces.length + 2);
  },
};

export const WithSideNavOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Pool pathname="/picks/round-3" />,
  play: async ({ canvas, canvasElement }) => {
    const side = part(canvasElement, '.ds-side-nav');
    await expect(part(canvasElement, '.ds-app-nav')).not.toBeVisible();
    await expect(canvas.getAllByRole('navigation')).toEqual([side]);
    await expect(side.getBoundingClientRect().width).toBeCloseTo(256, 0);
    await expect(canvas.getByText('Manage')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Picks' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(canvas.getByRole('button', { name: 'Sidebar' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  },
};

export const WithSideNavServerMarkup: Story = {
  render: () => <Pool pathname="/pool" />,
  play: async () => {
    const both = renderToString(<PoolNav pathname="/pool" />);
    await expect(both).toContain('class="ds-app-nav" data-rail="false"');
    await expect(both).toContain('class="ds-side-nav"');
    await expect(both).not.toContain('style=');
    await expect(both.match(/aria-current="page"/g)).toHaveLength(2);
    const rail = renderToString(<AppNav label="Main" places={places} pathname="/" />);
    await expect(rail).not.toContain('data-rail');
  },
};

const upright = { width: 390, height: 844, folded: 0, covered: 0, scale: 1, shrinks: false };
const phone = { ...upright };

function phoneShows(next: Partial<typeof phone>) {
  Object.assign(phone, next);
  window.visualViewport?.dispatchEvent(new Event('resize'));
}

function onAScreen({
  touch,
  ...first
}: { readonly touch: boolean } & Partial<Readonly<typeof phone>>) {
  return () => {
    const view = window.visualViewport;
    if (!view) throw new Error('This browser does not say which part of the page it shows');
    const page = document.documentElement;
    const ask = window.matchMedia.bind(window);
    const onlyThePhone = (event: Event) => {
      if (event.isTrusted) event.stopImmediatePropagation();
    };
    Object.assign(phone, upright, first);
    view.addEventListener('resize', onlyThePhone, { capture: true });
    const spies = [
      spyOn(page, 'clientWidth', 'get').mockImplementation(() => phone.width),
      spyOn(page, 'clientHeight', 'get').mockImplementation(
        () => phone.height - phone.folded - (phone.shrinks ? phone.covered : 0)
      ),
      spyOn(view, 'scale', 'get').mockImplementation(() => phone.scale),
      spyOn(view, 'height', 'get').mockImplementation(
        () => (phone.height - phone.covered) / phone.scale
      ),
      spyOn(window, 'matchMedia').mockImplementation((query) =>
        ask(query === '(pointer: coarse)' ? (touch ? 'all' : 'not all') : query)
      ),
    ];
    return () => {
      view.removeEventListener('resize', onlyThePhone, { capture: true });
      for (const spy of spies) spy.mockRestore();
    };
  };
}

function Search({ autoFocus }: { readonly autoFocus?: boolean }) {
  return (
    <>
      <div style={{ padding: 'var(--ds-space-4) var(--ds-space-4) 0' }}>
        <TextField label="Find a note" autoFocus={autoFocus} />
      </div>
      <Cards />
    </>
  );
}

function middleOf(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

const letters = 319;
const smallest = 226;
const sideways = 237;
const ownBars = 100;

export const TypingOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  beforeEach: onAScreen({ touch: true }),
  render: () => (
    <Demo pathname="/notes">
      <Search />
    </Demo>
  ),
  play: async ({ canvas, canvasElement }) => {
    const bar = canvas.getByRole('navigation', { name: 'Main' });
    const field = canvas.getByRole('textbox', { name: 'Find a note' });
    const open = canvas.getAllByRole('button', { name: 'Open' }).at(-1);
    if (!open) throw new Error('The page has no button');
    try {
      await scrolledTo(window.scrollY + middleOf(open).y - middleOf(bar).y);
      const { x, y } = middleOf(open);
      const place = bar.getBoundingClientRect();
      const length = document.documentElement.scrollHeight;
      const tapped = () => document.elementFromPoint(x, y);
      await expect(bar.contains(tapped())).toBe(true);

      field.focus({ preventScroll: true });
      await nextFrame();
      await expect(bar).toBeVisible();

      phoneShows({ covered: letters });
      await waitFor(() => expect(bar).not.toBeVisible());
      await expect(middleOf(open)).toEqual({ x, y });
      await expect(document.documentElement.scrollHeight).toBe(length);
      await expect(open.contains(tapped())).toBe(true);
      await expect(canvas.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument();
      await expect(
        getComputedStyle(part(canvasElement, '.ds-app-shell__nav')).visibility,
        'Safari on iOS 18 draws the bar at an old height when its sticky part was hidden'
      ).toBe('visible');

      field.blur();
      await nextFrame();
      await expect(bar).not.toBeVisible();
      await expect(open.contains(tapped())).toBe(true);

      phoneShows({ covered: 0 });
      await waitFor(() => expect(bar).toBeVisible());
      await expect(bar.getBoundingClientRect()).toEqual(place);
      await expect(middleOf(open)).toEqual({ x, y });
    } finally {
      backToTheTop();
    }
  },
};

export const TheKeyboardClosesAndTheFieldKeepsTheFocus: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  beforeEach: onAScreen({ touch: true }),
  render: () => (
    <Demo pathname="/notes">
      <Search />
    </Demo>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('navigation', { name: 'Main' });
    const field = canvas.getByRole('textbox', { name: 'Find a note' });
    field.focus();
    for (const shrinks of [false, true]) {
      for (const covered of [letters, smallest]) {
        phoneShows({ covered, shrinks });
        await waitFor(() => expect(bar).not.toBeVisible());
        phoneShows({ covered: 0 });
        await waitFor(() => expect(bar).toBeVisible());
        await expect(field).toHaveFocus();
      }
    }
  },
};

export const TheBarStaysWithoutAKeyboard: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  beforeEach: onAScreen({ touch: true }),
  render: () => (
    <Demo pathname="/notes">
      <Search />
    </Demo>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('navigation', { name: 'Main' });
    const field = canvas.getByRole('textbox', { name: 'Find a note' });
    const language = canvas.getByRole('button', { name: 'English' });
    const stays = async (next: Partial<typeof phone>) => {
      phoneShows(next);
      await nextFrame();
      await expect(bar).toBeVisible();
    };

    field.focus();
    await stays({ covered: ownBars });
    await stays({ covered: 0, scale: 2 });
    await stays({ width: 844, height: 390, scale: 1 });
    await stays(upright);

    language.focus();
    await stays({ covered: letters });
    await stays({ height: 480, covered: 0 });
    field.focus();
    await stays({ covered: ownBars });

    phoneShows({ covered: smallest, scale: 1.25 });
    await waitFor(() => expect(bar).not.toBeVisible());
  },
};

export const TypingInALowWindowOnAComputer: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  beforeEach: onAScreen({ touch: false }),
  render: () => (
    <Demo pathname="/notes">
      <Search />
    </Demo>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('navigation', { name: 'Main' });
    canvas.getByRole('textbox', { name: 'Find a note' }).focus();
    phoneShows({ covered: letters });
    await nextFrame();
    await expect(bar).toBeVisible();
  },
};

export const TypingBesideTheRail: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  beforeEach: onAScreen({ touch: true, width: 834, height: 1112 }),
  render: () => (
    <Demo pathname="/notes">
      <Search />
    </Demo>
  ),
  play: async ({ canvas }) => {
    const rail = canvas.getByRole('navigation', { name: 'Main' });
    canvas.getByRole('textbox', { name: 'Find a note' }).focus();
    phoneShows({ covered: letters });
    await waitFor(() => expect(rail).toHaveAttribute('data-keyboard', 'open'));
    await expect(rail).toBeVisible();
    const { x, y } = middleOf(canvas.getByRole('link', { name: 'Notes' }));
    await expect(rail.contains(document.elementFromPoint(x, y))).toBe(true);
  },
};

export const TypingUnderAFloatingBar: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  beforeEach: onAScreen({ touch: true, width: 834, height: 1112 }),
  render: () => (
    <Site page={<Search />}>
      <AppNav label="Main" places={places} pathname="/" floating switchAt={900} />
    </Site>
  ),
  play: async ({ canvas, canvasElement }) => {
    const bar = canvas.getByRole('navigation', { name: 'Main' });
    const { x, y } = middleOf(bar);
    const tapped = () =>
      document.elementFromPoint(x, y)?.closest('.ds-app-shell__nav, .ds-app-shell');
    canvas.getByRole('textbox', { name: 'Find a note' }).focus();
    await expect(bar).toBeVisible();
    await expect(tapped()).toBe(part(canvasElement, '.ds-app-shell__nav'));
    phoneShows({ covered: letters });
    await waitFor(() => expect(bar).not.toBeVisible());
    await expect(tapped()).toBe(part(canvasElement, '.ds-app-shell'));
    phoneShows({ width: 750, height: 370, folded: ownBars, covered: 0 });
    await waitFor(() => expect(bar).toBeVisible());
    phoneShows({ covered: sideways });
    await waitFor(() => expect(bar).not.toBeVisible());
  },
};

export const TypingBeforeTheScriptsArrive: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  beforeEach: onAScreen({ touch: true, covered: letters }),
  render: () => (
    <Demo pathname="/notes">
      <Search autoFocus />
    </Demo>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('textbox', { name: 'Find a note' })).toHaveFocus();
    await waitFor(() => expect(part(canvasElement, '.ds-app-nav')).not.toBeVisible());
  },
};

export const TheBrowserNeverSaysThatTheKeyboardHasClosed: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  beforeEach: onAScreen({ touch: true }),
  render: () => (
    <Demo pathname="/notes">
      <Search />
    </Demo>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('navigation', { name: 'Main' });
    const field = canvas.getByRole('textbox', { name: 'Find a note' });
    field.focus();
    phoneShows({ covered: letters });
    await waitFor(() => expect(bar).not.toBeVisible());
    field.blur();
    await waitFor(() => expect(bar).toBeVisible());
  },
};
