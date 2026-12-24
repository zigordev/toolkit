import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentPropsWithRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { AppNav } from '../app-shell/app-nav.tsx';
import { AppShell, TopBar } from '../app-shell/app-shell.tsx';
import { Button, LinkButton } from '../button/button.tsx';
import { LanguageSelector } from '../language-selector/language-selector.tsx';
import type { PageLink, Place } from '../places/places.ts';
import { HeaderNav, type HeaderNavProps } from './header-nav.tsx';

const go = fn();

const links: PageLink[] = [
  { href: '/', label: 'Work' },
  { href: '/case-studies', label: 'Case studies' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

const spanish: PageLink[] = [
  { href: '/', label: 'Trabajos recientes' },
  { href: '/case-studies', label: 'Casos de estudio' },
  { href: '/about', label: 'Sobre esta persona' },
  { href: '/contact', label: 'Contacto y disponibilidad' },
  { href: '/talks', label: 'Charlas y artículos' },
];

interface DemoLinkProps extends ComponentPropsWithRef<'a'> {
  readonly onGo: (href: string) => void;
}

function DemoLink({ href = '', onGo, onClick, ...props }: DemoLinkProps) {
  return (
    <a
      {...props}
      href={href}
      data-router="demo"
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        onGo(href);
      }}
    />
  );
}

function Download() {
  return (
    <Button size="sm" variant="soft" tone="neutral">
      Download the CV
    </Button>
  );
}

function Languages() {
  const [language, setLanguage] = useState('en');
  return (
    <LanguageSelector
      label="Language"
      value={language}
      languages={[
        { value: 'en', label: 'English' },
        { value: 'es', label: 'Español' },
      ]}
      onValueChange={setLanguage}
    />
  );
}

function Site(props: Partial<HeaderNavProps>) {
  const [pathname, setPathname] = useState(props.pathname ?? '/case-studies');
  function visit(href: string) {
    go(href);
    setPathname(href);
  }
  return (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          start={
            <LinkButton href="#home" variant="ghost" tone="neutral">
              Ada Lovelace
            </LinkButton>
          }
          nav={
            <HeaderNav
              label="Main"
              links={props.links ?? links}
              pathname={pathname}
              title="Ada Lovelace"
              menuLabel="Menu"
              closeLabel="Close"
              footer={props.footer ?? <Download />}
              renderLink={(link) => <DemoLink href={link.href} onGo={visit} />}
            />
          }
          end={<Languages />}
        />
      }
    >
      <div style={{ padding: 'var(--ds-space-6) var(--ds-space-4)' }}>
        <h1 style={{ margin: 0 }}>Case studies</h1>
        <p>Shown: {pathname}</p>
      </div>
    </AppShell>
  );
}

const sitePlaces: Place[] = [
  { href: '/', label: 'Home', icon: 'house' },
  { href: '/experience', label: 'Experience', icon: 'briefcase' },
  { href: '/projects', label: 'Projects', icon: 'layers' },
  { href: '/#contact', label: 'Contact', icon: 'mail' },
];

interface FloatingSiteProps {
  readonly switchAt: 600 | 900;
  readonly menu?: boolean;
  readonly inView?: string;
}

function FloatingSite({ switchAt, menu = false, inView }: FloatingSiteProps) {
  return (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          start={
            <LinkButton href="#home" variant="ghost" tone="neutral">
              Ada Lovelace
            </LinkButton>
          }
          nav={
            menu ? (
              <HeaderNav
                label="Main"
                links={sitePlaces}
                pathname="/"
                inView={inView}
                switchAt={switchAt}
                title="Ada Lovelace"
                menuLabel="Menu"
                closeLabel="Close"
              />
            ) : (
              <HeaderNav label="Main" links={sitePlaces} pathname="/" switchAt={switchAt} />
            )
          }
          end={<Languages />}
        />
      }
      nav={
        menu ? undefined : (
          <AppNav
            floating
            switchAt={switchAt}
            label="Main"
            places={sitePlaces}
            pathname="/"
            inView={inView}
          />
        )
      }
    >
      <div style={{ padding: 'var(--ds-space-6) var(--ds-space-4)' }}>
        <h1 style={{ margin: 0 }}>Ada Lovelace</h1>
        <p>Product engineer, building products end to end.</p>
      </div>
    </AppShell>
  );
}

const meta = {
  title: 'Components/HeaderNav',
  component: HeaderNav,
  args: {
    label: 'Main',
    links,
    pathname: '/case-studies',
    title: 'Ada Lovelace',
    menuLabel: 'Menu',
    closeLabel: 'Close',
  },
  render: (args) => <Site {...args} />,
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 560 } },
  },
  beforeEach: () => {
    go.mockClear();
  },
} satisfies Meta<typeof HeaderNav>;

export default meta;

type Story = StoryObj<typeof meta>;

async function opened() {
  const sheet = await screen.findByRole('dialog', { name: 'Ada Lovelace' });
  await waitFor(() => expect(sheet).not.toHaveAttribute('data-starting-style'));
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  return sheet;
}

async function closed() {
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
}

function headerNav(canvasElement: HTMLElement) {
  const nav = canvasElement.querySelector<HTMLElement>('.ds-header-nav');
  if (!nav) throw new Error('The header navigation is missing');
  return nav;
}

function linkRow(canvasElement: HTMLElement) {
  const row = canvasElement.querySelector<HTMLElement>('.ds-header-nav__list');
  if (!row) throw new Error('The row of links is missing');
  return row.getBoundingClientRect();
}

function middleOf(box: DOMRect) {
  return box.left + box.width / 2;
}

export const Computer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    const studies = within(nav).getByRole('link', { name: 'Case studies' });
    await expect(studies).toHaveAttribute('aria-current', 'page');
    await expect(within(nav).getByRole('link', { name: 'Work' })).not.toHaveAttribute(
      'aria-current'
    );
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    await waitFor(() => expect(headerNav(canvasElement)).not.toHaveAttribute('data-folded'));
    const banner = canvas.getByRole('banner');
    await expect(nav.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      banner.getBoundingClientRect().top
    );
    await expect(
      Math.abs(middleOf(linkRow(canvasElement)) - middleOf(banner.getBoundingClientRect()))
    ).toBeLessThanOrEqual(1);
    await userEvent.click(within(nav).getByRole('link', { name: 'About' }));
    await expect(go).toHaveBeenCalledWith('/about');
    await expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  },
};

export const FoldsWhenTheLinksDoNotFit: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  args: { links: spanish, pathname: '/about' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await waitFor(() => expect(headerNav(canvasElement)).toHaveAttribute('data-folded'));
    await expect(canvas.queryByRole('navigation', { name: 'Main' })).toBeNull();
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await expect(menu).toBeVisible();
    await expect(menu.getBoundingClientRect().left).toBeGreaterThan(
      middleOf(canvas.getByRole('banner').getBoundingClientRect())
    );
    await userEvent.click(menu);
    const sheet = await opened();
    await expect(within(sheet).getByRole('link', { name: 'Sobre esta persona' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const RoomEnoughOnATablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(headerNav(canvasElement)).not.toHaveAttribute('data-folded'));
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('navigation', { name: 'Main' })).toBeNull();
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await expect(menu.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
    await userEvent.click(menu);
    const sheet = await opened();
    const box = sheet.getBoundingClientRect();
    await expect(box.top).toBeCloseTo(0, 0);
    await expect(box.width).toBeCloseTo(window.innerWidth, 0);
    await expect(box.height).toBeCloseTo(window.innerHeight, 0);
    const nav = within(sheet).getByRole('navigation', { name: 'Main' });
    const studies = within(nav).getByRole('link', { name: 'Case studies' });
    await expect(studies).toHaveAttribute('aria-current', 'page');
    await expect(studies.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
    await expect(within(sheet).getByRole('button', { name: 'Download the CV' })).toBeVisible();
    await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true));

    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(menu).toHaveFocus();
  },
};

export const GoSomewhere: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    const sheet = await opened();
    await userEvent.click(within(sheet).getByRole('link', { name: 'Contact' }));
    await expect(go).toHaveBeenCalledWith('/contact');
    await closed();
    await expect(canvas.getByText('Shown: /contact')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    const again = await opened();
    await userEvent.click(within(again).getByRole('button', { name: 'Close' }));
    await closed();
  },
};

export const LinkInTheFoot: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: {
    footer: (
      <>
        <Download />
        <DemoLink href="/case-studies" onGo={go}>
          See the list
        </DemoLink>
      </>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await userEvent.click(menu);
    const sheet = await opened();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Download the CV' }));
    await expect(sheet).toBeVisible();
    await expect(sheet).not.toHaveAttribute('data-ending-style');

    await userEvent.click(within(sheet).getByRole('link', { name: 'See the list' }));
    await expect(go).toHaveBeenCalledWith('/case-studies');
    await closed();
    await expect(menu).toHaveFocus();
    await expect(canvas.getByText('Shown: /case-studies')).toBeVisible();
  },
};

export const StaysShutWhenTheLinksShow: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvasElement }) => {
    const menu = canvasElement.querySelector<HTMLElement>('.ds-header-nav__menu');
    if (!menu) throw new Error('The menu button is missing');
    await waitFor(() => expect(menu).not.toBeVisible());
    menu.click();
    await expect(screen.queryByRole('dialog')).toBeNull();
  },
};

export const PlainLinks: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: (args) => (
    <TopBar
      start={<strong>Ada Lovelace</strong>}
      nav={<HeaderNav {...args} className="story-nav" />}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(headerNav(canvasElement)).toHaveClass('story-nav');
    const work = canvas.getByRole('link', { name: 'Work' });
    await expect(work).toHaveAttribute('href', '/');
    await expect(work).not.toHaveAttribute('data-router');
    await expect(linkRow(canvasElement).right).toBeLessThan(
      middleOf(canvas.getByRole('banner').getBoundingClientRect())
    );
  },
};

export const ServerMarkup: Story = {
  play: async ({ args }) => {
    const html = renderToString(<HeaderNav {...args} />);
    await expect(html).toContain('<nav aria-label="Main" class="ds-header-nav__links">');
    await expect(html).toContain('aria-current="page"');
    await expect(html).not.toContain('data-folded');
    await expect(html).not.toContain('role="dialog"');
  },
};

function floatingBar(canvasElement: HTMLElement) {
  const bar = canvasElement.querySelector<HTMLElement>('.ds-app-nav');
  if (!bar) throw new Error('The floating bar is missing');
  return bar;
}

function bottomPadding(element: HTMLElement) {
  return Number.parseFloat(getComputedStyle(element).paddingBlockEnd);
}

export const FloatingBarOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <FloatingSite switchAt={900} inView="/#contact" />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    const bar = floatingBar(canvasElement);
    await expect(canvas.getAllByRole('navigation', { name: 'Main' })).toEqual([bar]);
    await expect(within(bar).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(within(bar).getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'aria-current',
      'location'
    );
    await expect(within(bar).getByRole('link', { name: 'Projects' })).not.toHaveAttribute(
      'aria-current'
    );
    const box = bar.getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(440);
    await expect(Math.abs(middleOf(box) - window.innerWidth / 2)).toBeLessThanOrEqual(1);
    await expect(window.innerHeight - box.bottom).toBeGreaterThanOrEqual(8);
    await expect(
      Number.parseFloat(getComputedStyle(bar).borderTopLeftRadius)
    ).toBeGreaterThanOrEqual(box.height / 2);
    await expect(bottomPadding(canvas.getByRole('main'))).toBeGreaterThanOrEqual(box.height);
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const FloatingBarUntil900OnATablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  render: () => <FloatingSite switchAt={900} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    const bar = floatingBar(canvasElement);
    await expect(canvas.getAllByRole('navigation', { name: 'Main' })).toEqual([bar]);
    const box = bar.getBoundingClientRect();
    await expect(box.width).toBeCloseTo(440, 0);
    await expect(Math.abs(middleOf(box) - window.innerWidth / 2)).toBeLessThanOrEqual(1);
    await expect(canvas.getByRole('main').getBoundingClientRect().left).toBeCloseTo(0, 0);
  },
};

export const LinksFrom900OnASmallComputer: Story = {
  globals: { viewport: { value: 'laptop', isRotated: false } },
  render: () => <FloatingSite switchAt={900} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    await expect(floatingBar(canvasElement)).not.toBeVisible();
    const navs = canvas.getAllByRole('navigation', { name: 'Main' });
    await expect(navs).toHaveLength(1);
    await expect(
      within(navs[0] as HTMLElement).getByRole('link', { name: 'Home' })
    ).toHaveAttribute('aria-current', 'page');
    await waitFor(() =>
      expect(
        Math.abs(
          middleOf(linkRow(canvasElement)) -
            middleOf(canvas.getByRole('banner').getBoundingClientRect())
        )
      ).toBeLessThanOrEqual(1)
    );
    await expect(bottomPadding(canvas.getByRole('main'))).toBe(0);
  },
};

export const FloatingBarSwitchesAt600OnATablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  render: () => <FloatingSite switchAt={600} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(floatingBar(canvasElement)).not.toBeVisible();
    await expect(canvas.getAllByRole('navigation', { name: 'Main' })).toHaveLength(1);
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    await expect(bottomPadding(canvas.getByRole('main'))).toBe(0);
  },
};

export const MenuUntil900OnATablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  render: () => <FloatingSite switchAt={900} menu />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('navigation', { name: 'Main' })).toBeNull();
    const menu = canvas.getByRole('button', { name: 'Menu' });
    await expect(menu).toBeVisible();
    await expect(menu.getBoundingClientRect().left).toBeGreaterThan(
      middleOf(canvas.getByRole('banner').getBoundingClientRect())
    );
    await userEvent.click(menu);
    const sheet = await opened();
    await expect(within(sheet).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  },
};

function sameMark(marked: HTMLElement, current: HTMLElement) {
  const one = getComputedStyle(marked);
  const other = getComputedStyle(current);
  return expect([one.backgroundColor, one.color, one.fontWeight]).toEqual([
    other.backgroundColor,
    other.color,
    other.fontWeight,
  ]);
}

export const SectionInViewInTheTopBar: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <FloatingSite switchAt={900} menu inView="/#contact" />,
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(headerNav(canvasElement)).not.toHaveAttribute('data-folded'));
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    const contact = within(nav).getByRole('link', { name: 'Contact' });
    const home = within(nav).getByRole('link', { name: 'Home' });
    await expect(contact).toHaveAttribute('aria-current', 'location');
    await expect(home).toHaveAttribute('aria-current', 'page');
    await expect(within(nav).getByRole('link', { name: 'Projects' })).not.toHaveAttribute(
      'aria-current'
    );
    await sameMark(contact, home);
    const markup = renderToString(
      <HeaderNav label="Main" links={sitePlaces} pathname="/" inView="/#contact" />
    );
    await expect(markup.match(/aria-current="location"/g)).toHaveLength(1);
  },
};

export const SectionInViewInTheMenu: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <FloatingSite switchAt={900} menu inView="/#contact" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    const sheet = await opened();
    const contact = within(sheet).getByRole('link', { name: 'Contact' });
    const home = within(sheet).getByRole('link', { name: 'Home' });
    await expect(contact).toHaveAttribute('aria-current', 'location');
    await expect(home).toHaveAttribute('aria-current', 'page');
    await sameMark(contact, home);
    await userEvent.keyboard('{Escape}');
    await closed();
  },
};
