import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { AccountMenu } from '../account-menu/account-menu.tsx';
import { TopBar } from '../app-shell/app-shell.tsx';
import { LinkButton } from '../button/button.tsx';
import { CommandPalette } from '../command-palette/command-palette.tsx';
import { LanguageSelector, type LanguageSelectorProps } from './language-selector.tsx';

const speak = fn();

const many = [
  { value: 'de', label: 'Deutsch' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' },
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'ja', label: '日本語' },
];

const linked = [
  { value: 'en', label: 'English', href: '#en' },
  { value: 'es', label: 'Español', href: '#es' },
];

function followedLinks() {
  const followed: string[] = [];
  const stay = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (link !== null) {
      followed.push(link.getAttribute('href') ?? '');
      event.preventDefault();
    }
  };
  document.addEventListener('click', stay);
  return { followed, stop: () => document.removeEventListener('click', stay) };
}

function Bar(props: LanguageSelectorProps) {
  const [language, setLanguage] = useState(props.value);
  return (
    <TopBar
      start={
        <LinkButton href="#home" variant="ghost" tone="neutral">
          Notebook
        </LinkButton>
      }
      end={
        <>
          <CommandPalette
            label="Search"
            placeholder="Search places and actions"
            emptyLabel="Nothing matches"
            closeLabel="Close"
            groups={[]}
          />
          <LanguageSelector
            {...props}
            value={language}
            onValueChange={(value) => {
              props.onValueChange?.(value);
              setLanguage(value);
            }}
          />
          <AccountMenu
            label="Your account, Ada Lovelace"
            name="Ada Lovelace"
            signOutLabel="Sign out"
            onSignOut={fn()}
          />
        </>
      }
    />
  );
}

const meta = {
  title: 'Components/LanguageSelector',
  component: LanguageSelector,
  args: {
    label: 'Language',
    value: 'en',
    languages: [
      { value: 'en', label: 'English' },
      { value: 'es', label: 'Español' },
    ],
    onValueChange: speak,
  },
  render: (args) => <Bar {...args} />,
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 360 } },
  },
  beforeEach: () => {
    speak.mockClear();
  },
} satisfies Meta<typeof LanguageSelector>;

export default meta;

type Story = StoryObj<typeof meta>;

async function opened() {
  const menu = await screen.findByRole('menu', { name: 'Language' });
  await waitFor(() => expect(menu).not.toHaveAttribute('data-starting-style'));
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  return menu;
}

async function closed() {
  await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
}

export const Closed: Story = {
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('button', { name: 'Language English' });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    const current = canvasElement.querySelector('.ds-language-selector__current');
    await expect(current).toHaveTextContent('English');
    await expect(current).toHaveAttribute('lang', 'en');
    await expect(current).toBeVisible();
    await expect(canvas.getByText('Language')).not.toBeVisible();
    await expect(screen.queryByRole('menu')).toBeNull();
  },
};

export const OpenWithAClick: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Language English' });
    await userEvent.click(trigger);
    const menu = await opened();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(menu.closest('.ds-language-selector__holder')?.parentElement).toBe(
      trigger.parentElement
    );
    await expect(within(menu).getByText('Language')).toBeVisible();
    const options = within(menu).getAllByRole('menuitemradio');
    await expect(options.map((option) => option.textContent)).toEqual(['English', 'Español']);
    await expect(within(menu).getByRole('menuitemradio', { name: 'English' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    const spanish = within(menu).getByRole('menuitemradio', { name: 'Español' });
    await expect(spanish).toHaveAttribute('aria-checked', 'false');
    await expect(within(spanish).getByText('Español')).toHaveAttribute('lang', 'es');
    const box = menu.getBoundingClientRect();
    await expect(box.width).toBeGreaterThanOrEqual(192);
    await expect(box.top).toBeGreaterThan(trigger.getBoundingClientRect().bottom);
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth - 7);
  },
};

export const ChooseALanguage: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Language English' });
    await userEvent.click(trigger);
    const menu = await opened();
    await userEvent.click(within(menu).getByRole('menuitemradio', { name: 'Español' }));
    await expect(speak).toHaveBeenCalledWith('es');
    await closed();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAccessibleName('Language Español');
    await userEvent.click(trigger);
    const again = await opened();
    await expect(within(again).getByRole('menuitemradio', { name: 'Español' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(speak).toHaveBeenCalledTimes(1);
  },
};

export const WithTheKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Language English' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = await opened();
    await waitFor(() =>
      expect(within(menu).getByRole('menuitemradio', { name: 'English' })).toHaveFocus()
    );
    await userEvent.keyboard('{ArrowDown}');
    await expect(within(menu).getByRole('menuitemradio', { name: 'Español' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(trigger).toHaveFocus();
    await expect(speak).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowDown}');
    const again = await opened();
    await waitFor(() =>
      expect(within(again).getByRole('menuitemradio', { name: 'English' })).toHaveFocus()
    );
    await userEvent.keyboard('{End}{Enter}');
    await expect(speak).toHaveBeenCalledWith('es');
    await closed();
    await expect(trigger).toHaveFocus();
  },
};

export const AsLinks: Story = {
  args: { languages: linked },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Language English' });
    await userEvent.click(trigger);
    const menu = await opened();
    await expect(within(menu).queryAllByRole('menuitemradio')).toHaveLength(0);
    const english = within(menu).getByRole('menuitem', { name: 'English' });
    const spanish = within(menu).getByRole('menuitem', { name: 'Español' });
    await expect(english.tagName).toBe('A');
    await expect(english).toHaveAttribute('href', '#en');
    await expect(english).toHaveAttribute('hreflang', 'en');
    await expect(english).toHaveAttribute('aria-current', 'page');
    await expect(spanish).toHaveAttribute('href', '#es');
    await expect(spanish).toHaveAttribute('hreflang', 'es');
    await expect(spanish).not.toHaveAttribute('aria-current');
    await expect(within(spanish).getByText('Español')).toHaveAttribute('lang', 'es');
    await expect(english.querySelector('.ds-language-selector__check .ds-icon')).not.toBeNull();
    await expect(spanish.querySelector('.ds-language-selector__check')).toBeNull();
    const name = (item: HTMLElement) =>
      item.querySelector('.ds-language-selector__name') as HTMLElement;
    await expect(Number(getComputedStyle(name(english)).fontWeight)).toBeGreaterThan(
      Number(getComputedStyle(name(spanish)).fontWeight)
    );
    await expect(name(spanish).getBoundingClientRect().left).toBeCloseTo(
      name(english).getBoundingClientRect().left,
      0
    );
    await expect(getComputedStyle(spanish).textDecorationLine).toBe('none');
    await expect(getComputedStyle(spanish).color).toBe(getComputedStyle(english).color);
    const links = followedLinks();
    await userEvent.click(spanish);
    await closed();
    links.stop();
    await expect(links.followed).toEqual(['#es']);
    await expect(speak).not.toHaveBeenCalled();
  },
};

export const LinksWithTheKeyboard: Story = {
  args: { languages: linked },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Language English' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = await opened();
    await waitFor(() =>
      expect(within(menu).getByRole('menuitem', { name: 'English' })).toHaveFocus()
    );
    await userEvent.keyboard('{ArrowDown}');
    await expect(within(menu).getByRole('menuitem', { name: 'Español' })).toHaveFocus();
    const links = followedLinks();
    await userEvent.keyboard('{Enter}');
    await closed();
    links.stop();
    await expect(links.followed).toEqual(['#es']);
  },
};

export const ManyLanguages: Story = {
  args: { languages: many, value: 'pt-BR', label: 'Idioma' },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Idioma Português (Brasil)' });
    await userEvent.click(trigger);
    const menu = await screen.findByRole('menu', { name: 'Idioma' });
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
    const options = within(menu).getAllByRole('menuitemradio');
    await expect(options).toHaveLength(many.length);
    for (const [index, option] of options.entries()) {
      await expect(option.querySelector('.ds-language-selector__name')).toHaveAttribute(
        'lang',
        many[index]?.value
      );
    }
    await expect(within(menu).getByRole('menuitemradio', { name: '日本語' })).toBeVisible();
    await expect(
      within(menu).getByRole('menuitemradio', { name: 'Português (Brasil)' })
    ).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('f');
    await waitFor(() =>
      expect(within(menu).getByRole('menuitemradio', { name: 'Français' })).toHaveFocus()
    );
    await userEvent.keyboard('{Enter}');
    await expect(speak).toHaveBeenCalledWith('fr');
    await closed();
  },
};

export const UnknownLanguage: Story = {
  args: { value: 'fr' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Language' });
    await expect(canvasElement.querySelector('.ds-language-selector__current')).toBeNull();
    await userEvent.click(trigger);
    const menu = await opened();
    for (const option of within(menu).getAllByRole('menuitemradio')) {
      await expect(option).toHaveAttribute('aria-checked', 'false');
    }
    await userEvent.keyboard('{Escape}');
    await closed();
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Language English' });
    await expect(canvasElement.querySelector('.ds-language-selector__current')).not.toBeVisible();
    await expect(trigger.getBoundingClientRect().width).toBeGreaterThanOrEqual(40);
    await userEvent.click(trigger);
    const menu = await opened();
    const box = menu.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(7);
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth - 7);
    await expect(box.top).toBeGreaterThan(trigger.getBoundingClientRect().bottom);
    await userEvent.click(within(menu).getByRole('menuitemradio', { name: 'Español' }));
    await expect(speak).toHaveBeenCalledWith('es');
    await closed();
  },
};

export const ClassName: Story = {
  args: { className: 'story-language' },
  render: (args) => <LanguageSelector {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Language English' })).toHaveClass(
      'ds-language-selector__trigger',
      'story-language'
    );
  },
};

export const ServerMarkup: Story = {
  play: async ({ args }) => {
    const html = renderToString(<LanguageSelector {...args} />);
    await expect(html).toContain('aria-haspopup="menu"');
    await expect(html).toContain('lang="en"');
    await expect(html).toContain('>English</span>');
    await expect(html).toContain('>Language</span>');
    await expect(html).not.toContain('role="menu"');
    await expect(html).not.toContain('Español');
    await expect(html).not.toContain('style=');
  },
};
