import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentPropsWithRef, type ReactNode, useMemo, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { AppNav } from '../app-shell/app-nav.tsx';
import { AppShell, TopBar } from '../app-shell/app-shell.tsx';
import { Button, LinkButton } from '../button/button.tsx';
import type { IconName } from '../icon/icon.tsx';
import type { Place } from '../places/places.ts';
import { SearchAnswer } from './search-answer.tsx';
import { SearchBar, type SearchGroup, type SearchResult } from './search-bar.tsx';
import { foldForSearch, SearchMatch } from './search-match.tsx';

const selected = fn();
const asked = fn();
const openChanged = fn();
const followed = fn();

interface Entry {
  readonly id: string;
  readonly group: string;
  readonly label: string;
  readonly description?: string;
  readonly icon?: IconName;
  readonly lang?: string;
}

const entries: Entry[] = [
  {
    id: 'northwind',
    group: 'Experience',
    label: 'Platform engineer at Northwind',
    description: 'Kafka, PostgreSQL and the deploy pipeline',
    icon: 'briefcase',
  },
  {
    id: 'contoso',
    group: 'Experience',
    label: 'Product engineer at Contoso',
    description: 'A booking app for clinics, from the first sketch to the release',
    icon: 'briefcase',
  },
  {
    id: 'notifications',
    group: 'Projects',
    label: 'Notifications service',
    description: 'Email and push over Kafka, with an outbox and a dead-letter topic',
    icon: 'layers',
  },
  {
    id: 'design-system',
    group: 'Projects',
    label: 'Design system',
    description: 'Components on Base UI, tested in eight looks',
    icon: 'layers',
  },
  {
    id: 'stores',
    group: 'Skills',
    label: 'Data stores',
    description: 'PostgreSQL, Kafka and Redis, run in production',
    icon: 'wrench',
  },
  { id: 'languages', group: 'Skills', label: 'Languages', icon: 'wrench' },
  {
    id: 'degree',
    group: 'Education',
    label: 'Ingeniería informática',
    description: 'Universidad de Deusto, 2012',
    icon: 'graduation-cap',
    lang: 'es',
  },
  {
    id: 'talks',
    group: 'Education',
    label:
      'Talks and articles about running a small platform alone on one host, from the first plan to the last outage',
  },
];

const tryAsking: SearchGroup = {
  label: 'Try asking',
  results: [
    { id: 'try-kafka', label: 'Where has Kafka been used in production?', icon: 'sparkles' },
    { id: 'try-platform', label: 'What does the platform run on?', icon: 'sparkles' },
    { id: 'try-backups', label: 'How are the backups tested?', icon: 'sparkles' },
  ],
};

const suggestions: SearchGroup[] = [
  tryAsking,
  {
    label: 'Go to',
    results: [
      { id: 'go-experience', label: 'Experience', icon: 'briefcase' },
      { id: 'go-projects', label: 'Projects', icon: 'layers' },
    ],
  },
];

function termsOf(value: string): string[] {
  return value.split(/\s+/).filter((term) => term.length > 1);
}

function find(value: string): SearchGroup[] {
  const terms = termsOf(value).map(foldForSearch);
  if (terms.length === 0) return value.trim() === '' ? suggestions : [];
  const groups = new Map<string, SearchResult[]>();
  for (const entry of entries) {
    const text = foldForSearch(`${entry.label} ${entry.description ?? ''}`);
    if (!terms.some((term) => text.includes(term))) continue;
    const results = groups.get(entry.group) ?? [];
    results.push({
      id: entry.id,
      label: <SearchMatch text={entry.label} terms={terms} />,
      description: entry.description ? (
        <SearchMatch text={entry.description} terms={terms} />
      ) : undefined,
      icon: entry.icon,
      lang: entry.lang,
    });
    groups.set(entry.group, results);
  }
  return [...groups].map(([label, results]) => ({ label, results }));
}

interface Asked {
  readonly question: string;
}

interface RouterLinkProps extends ComponentPropsWithRef<'a'> {
  readonly onFollow: (href: string) => void;
}

function RouterLink({ href = '', onFollow, onClick, ...props }: RouterLinkProps) {
  return (
    <a
      {...props}
      href={href}
      data-router=""
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        onFollow(href);
      }}
    />
  );
}

interface DemoProps {
  readonly size?: 'md' | 'lg';
  readonly switchAt?: 600 | 900;
  readonly askable?: boolean;
  readonly slow?: boolean;
  readonly findable?: boolean;
}

function questionsOnly(value: string): SearchGroup[] {
  return value.trim() === '' ? [tryAsking] : [];
}

function Demo({ size = 'lg', switchAt, askable = true, slow = false, findable = true }: DemoProps) {
  const [value, setValue] = useState('');
  const [question, setQuestion] = useState<Asked | undefined>();
  const groups = useMemo(() => (findable ? find(value) : questionsOnly(value)), [findable, value]);
  const typed = value.trim();
  return (
    <div style={{ padding: 'var(--ds-space-6) var(--ds-space-4)', maxInlineSize: '40rem' }}>
      <h1 style={{ marginBlockStart: 0 }}>Ada Lovelace</h1>
      <SearchBar
        label={findable ? 'Search' : 'Ask a question'}
        placeholder={findable ? 'Search or ask about my work' : 'Ask about my work'}
        shortPlaceholder={size === 'lg' && findable ? 'Search or ask' : undefined}
        closeLabel="Close"
        emptyLabel={findable ? 'Nothing here matches. Ask, or send a message.' : undefined}
        size={size}
        switchAt={switchAt}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          setQuestion(undefined);
        }}
        groups={groups}
        onSelect={selected}
        ask={
          askable && typed !== ''
            ? {
                label: `Ask: “${typed}”`,
                description: 'A written answer from these pages, with its sources',
                badge: 'AI',
              }
            : undefined
        }
        askLabel={askable ? 'Ask' : undefined}
        onAsk={
          askable
            ? (next) => {
                asked(next);
                setQuestion({ question: next });
              }
            : undefined
        }
        onOpenChange={openChanged}
        answer={
          question ? (
            <SearchAnswer
              question={question.question}
              by="Answer by an AI assistant"
              pending={slow}
              sourcesLabel="From these pages:"
              sources={[
                { href: '/projects/notifications', label: 'Notifications service' },
                { href: '/experience/northwind', label: 'Northwind' },
              ]}
              renderLink={() => <RouterLink onFollow={followed} />}
              note="Questions are not stored."
              newQuestionLabel="New question"
              onNewQuestion={() => {
                setQuestion(undefined);
                setValue('');
              }}
            >
              {slow ? (
                'Reading the pages…'
              ) : (
                <>
                  <p>It runs on one small host, with PostgreSQL and Kafka beside the apps.</p>
                  <p>Backups are restored every week, to prove they work.</p>
                </>
              )}
            </SearchAnswer>
          ) : undefined
        }
      />
      <p>Product engineer, building products end to end.</p>
    </div>
  );
}

function BetweenLinks({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <a href="#home">Home</a>
      {children}
      <a href="#projects">Projects</a>
    </>
  );
}

const sitePlaces: Place[] = [
  { href: '/experience', label: 'Experience', icon: 'briefcase' },
  { href: '/projects', label: 'Projects', icon: 'layers' },
  { href: '/#contact', label: 'Contact', icon: 'mail' },
];

function SiteWithSearchInTheBar({ top = false }: { readonly top?: boolean }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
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
          end={
            top ? (
              <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
                Search
              </Button>
            ) : undefined
          }
        />
      }
      nav={
        top ? undefined : (
          <AppNav
            floating
            switchAt={900}
            label="Main"
            places={sitePlaces}
            pathname="/projects"
            action={{
              label: 'Search',
              icon: 'search',
              popup: 'dialog',
              onClick: () => setOpen(true),
            }}
          />
        )
      }
    >
      <div style={{ padding: 'var(--ds-space-6) var(--ds-space-4)' }}>
        <h1 style={{ margin: 0 }}>Projects</h1>
        <SearchBar
          field={false}
          open={open}
          onOpenChange={setOpen}
          label="Search"
          placeholder="Search or ask about my work"
          closeLabel="Close"
          emptyLabel="Nothing here matches."
          value={value}
          onValueChange={setValue}
          groups={find(value)}
          onSelect={selected}
        />
      </div>
    </AppShell>
  );
}

const meta = {
  title: 'Components/SearchBar',
  component: SearchBar,
  args: {
    label: 'Search',
    placeholder: 'Search or ask about my work',
    closeLabel: 'Close',
    emptyLabel: 'Nothing here matches.',
    value: '',
    onValueChange: fn(),
    groups: [],
    onSelect: fn(),
    size: 'lg',
  },
  render: (args) => <Demo size={args.size} switchAt={args.switchAt} />,
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
  beforeEach: () => {
    selected.mockClear();
    asked.mockClear();
    openChanged.mockClear();
    followed.mockClear();
  },
} satisfies Meta<typeof SearchBar>;

export default meta;

type Story = StoryObj<typeof meta>;

async function listShown() {
  const list = await screen.findByRole('listbox');
  await waitFor(() => expect(list.closest('[data-starting-style]')).toBeNull());
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  return list;
}

async function sheetShown() {
  const sheet = await screen.findByRole('dialog', { name: 'Search' });
  await waitFor(() => expect(sheet).not.toHaveAttribute('data-starting-style'));
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  return sheet;
}

async function sheetGone() {
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
}

function fieldBox(canvasElement: HTMLElement) {
  const field = canvasElement.querySelector<HTMLElement>('.ds-search-bar__input-group');
  if (!field) throw new Error('The search field is missing');
  return field;
}

async function popupShown() {
  await waitFor(() => expect(document.querySelector('.ds-search-bar__popup')).not.toBeNull());
  return popupBox();
}

function popupBox() {
  const popup = document.querySelector<HTMLElement>('.ds-search-bar__popup');
  if (!popup) throw new Error('The list of results is missing');
  return popup;
}

function watchWhereFocusLands() {
  const hidden: string[] = [];
  const record = (event: FocusEvent) => {
    if (!(event.target instanceof HTMLElement)) return;
    if (event.target.closest('[aria-hidden="true"]')) hidden.push(event.target.outerHTML);
  };
  document.addEventListener('focusin', record);
  return {
    landedOnHidden: () => {
      document.removeEventListener('focusin', record);
      return hidden;
    },
  };
}

async function answerShown(canvas: { getByRole: typeof screen.getByRole }, userEvent: Keys) {
  const input = canvas.getByRole('combobox', { name: 'Search' });
  await userEvent.click(input);
  await userEvent.type(input, 'kafka{Enter}');
  const popup = await popupShown();
  await within(popup).findByText('Answer by an AI assistant');
  return { input, popup };
}

interface Keys {
  readonly click: (element: Element) => Promise<void>;
  readonly type: (element: Element, text: string) => Promise<void>;
  readonly keyboard: (text: string) => Promise<void>;
}

function descriptionOf(option: HTMLElement) {
  const description = option.querySelector<HTMLElement>('.ds-search-bar__description');
  if (!description) throw new Error('The row has no second line');
  return description;
}

export const Computer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await expect(input).toHaveAttribute('placeholder', 'Search or ask about my work');
    await expect(canvas.queryByRole('button', { name: 'Search or ask' })).toBeNull();
    await expect(screen.queryByRole('listbox')).toBeNull();

    await userEvent.click(input);
    const list = await listShown();
    await expect(within(list).getByRole('group', { name: 'Try asking' })).toBeVisible();
    await expect(within(list).getByRole('group', { name: 'Go to' })).toBeVisible();
    await expect(openChanged).toHaveBeenCalledWith(true);
    const field = fieldBox(canvasElement).getBoundingClientRect();
    const popup = popupBox().getBoundingClientRect();
    await expect(popup.top).toBeGreaterThanOrEqual(field.bottom);
    await expect(popup.left).toBeCloseTo(field.left, 0);
    await expect(popup.width).toBeCloseTo(field.width, 0);

    await userEvent.type(input, 'kafka');
    const options = await within(list).findAllByRole('option');
    const [askOption, firstHit] = options;
    if (!askOption || !firstHit) throw new Error('The rows are missing');
    await expect(askOption).toHaveTextContent('Ask: “kafka”');
    await expect(within(askOption).getByText('AI')).toBeVisible();
    await expect(askOption).toHaveAttribute('data-highlighted');
    await expect(input).toHaveAttribute('aria-activedescendant', askOption.id);
    await expect(within(list).getByRole('group', { name: 'Projects' })).toBeVisible();
    const marks = list.querySelectorAll('mark');
    await expect(marks.length).toBeGreaterThanOrEqual(3);
    const style = getComputedStyle(marks[0] as Element);
    await expect(style.textDecorationLine).toBe('underline');
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(firstHit.querySelector('.ds-search-bar__description mark')).not.toBeNull();
  },
};

export const MoveWithTheArrows: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    await userEvent.type(input, 'kafka');
    const list = await listShown();
    const options = within(list).getAllByRole('option');
    const [, first, second] = options;
    if (!first || !second) throw new Error('The rows are missing');
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(first).toHaveAttribute('data-highlighted'));
    await expect(input).toHaveAttribute('aria-activedescendant', first.id);
    await expect(getComputedStyle(descriptionOf(first)).color).not.toBe(
      getComputedStyle(descriptionOf(second)).color
    );
    await userEvent.keyboard('{Enter}');
    await expect(selected).toHaveBeenCalledWith(expect.objectContaining({ id: 'northwind' }));
    await expect(asked).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await expect(input).toHaveValue('kafka');
  },
};

export const ChooseWithTheMouse: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    const list = await listShown();
    await userEvent.click(within(list).getByRole('option', { name: 'Projects' }));
    await expect(selected).toHaveBeenCalledWith(expect.objectContaining({ id: 'go-projects' }));
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};

export const AskWithTheKeyboard: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    await userEvent.type(input, 'what runs the platform{Enter}');
    await expect(asked).toHaveBeenCalledWith('what runs the platform');
    await expect(selected).not.toHaveBeenCalled();
    const popup = popupBox();
    const answer = await within(popup).findByText('what runs the platform');
    await expect(answer).toHaveClass('ds-search-answer__question');
    await expect(within(popup).queryAllByRole('option')).toHaveLength(0);
    await expect(within(popup).getByText('Answer by an AI assistant')).toBeVisible();
    await expect(popup.querySelector('[aria-live="polite"]')).not.toBeNull();
    const source = within(popup).getByRole('link', { name: 'Notifications service' });
    await expect(source).toHaveAttribute('href', '/projects/notifications');
    await expect(source).toHaveAttribute('data-router');
    await expect(within(popup).getByText('Questions are not stored.')).toBeVisible();
    await userEvent.click(source);
    await expect(followed).toHaveBeenCalledWith('/projects/notifications');

    await userEvent.click(within(popup).getByRole('button', { name: 'New question' }));
    await waitFor(() => expect(input).toHaveFocus());
    await expect(input).toHaveValue('');
    await expect(await within(popupBox()).findAllByRole('option')).not.toHaveLength(0);
  },
};

export const AskButtonInTheBigField: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await expect(fieldBox(canvasElement).getBoundingClientRect().height).toBeGreaterThanOrEqual(56);
    const ask = canvas.getByRole('button', { name: 'Ask' });
    await userEvent.click(ask);
    await expect(input).toHaveFocus();
    await expect(asked).not.toHaveBeenCalled();
    await userEvent.type(input, 'kafka');
    await userEvent.click(ask);
    await expect(asked).toHaveBeenCalledWith('kafka');
    await expect(await within(await popupShown()).findByText('kafka')).toBeVisible();
  },
};

export const SmallField: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Demo size="md" askable={false} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const height = fieldBox(canvasElement).getBoundingClientRect().height;
    await expect(height).toBeGreaterThanOrEqual(48);
    await expect(height).toBeLessThan(56);
    await expect(canvas.queryByRole('button', { name: 'Ask' })).toBeNull();
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    await userEvent.type(input, 'kafka');
    const list = await listShown();
    const [first] = within(list).getAllByRole('option');
    await expect(first).toHaveTextContent('Platform engineer at Northwind');
  },
};

export const WaitingForTheAnswer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Demo slow />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    await userEvent.type(input, 'kafka{Enter}');
    const waiting = await within(await popupShown()).findByText('Reading the pages…');
    await expect(waiting).toHaveAttribute('data-pending');
    await expect(waiting.closest('[aria-live]')).toHaveAttribute('aria-busy', 'true');
    await expect(getComputedStyle(waiting).color).not.toBe(
      getComputedStyle(within(popupBox()).getByText('kafka')).color
    );
    await expect(within(popupBox()).queryByRole('link')).toBeNull();
  },
};

export const NothingMatches: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    await userEvent.type(input, 'zzz');
    const list = await listShown();
    await expect(within(list).getAllByRole('option')).toHaveLength(1);
    await expect(
      within(popupBox()).getByText('Nothing here matches. Ask, or send a message.')
    ).toBeVisible();
  },
};

export const OnlyAsks: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Demo findable={false} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Ask a question' });
    await expect(input).toHaveAttribute('placeholder', 'Ask about my work');
    await userEvent.click(input);
    const suggested = await listShown();
    await expect(within(suggested).getByRole('group', { name: 'Try asking' })).toBeVisible();
    await expect(within(suggested).queryByRole('group', { name: 'Go to' })).toBeNull();

    await userEvent.type(input, 'zzz');
    const list = await listShown();
    const [only, ...rest] = within(list).getAllByRole('option');
    await expect(rest).toHaveLength(0);
    await expect(only).toHaveTextContent('Ask: “zzz”');
    await expect(popupBox().querySelector('.ds-command-palette__empty')).toBeNull();

    await userEvent.keyboard('{Enter}');
    await expect(asked).toHaveBeenCalledWith('zzz');
    await expect(selected).not.toHaveBeenCalled();
  },
};

export const EscapeAndOutsideClose: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    await listShown();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await expect(openChanged).toHaveBeenLastCalledWith(false);
    await userEvent.type(input, 'kafka');
    await listShown();
    await userEvent.click(canvas.getByText('Product engineer, building products end to end.'));
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};

export const TabClosesTheResultsFirst: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <BetweenLinks>
      <Demo />
    </BetweenLinks>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    const watch = watchWhereFocusLands();
    await userEvent.click(input);
    await userEvent.type(input, 'kafka');
    await listShown();
    await userEvent.keyboard('{Tab}');
    await expect(canvas.getByRole('button', { name: 'Ask' })).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());

    await userEvent.click(input);
    await listShown();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await expect(watch.landedOnHidden()).toEqual([]);
  },
};

export const TabThroughTheAnswer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <BetweenLinks>
      <Demo />
    </BetweenLinks>
  ),
  play: async ({ canvas, userEvent }) => {
    const { input, popup } = await answerShown(canvas, userEvent);
    const watch = watchWhereFocusLands();
    await userEvent.keyboard('{Tab}');
    await expect(within(popup).getByRole('link', { name: 'Notifications service' })).toHaveFocus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect(input).toHaveFocus();
    await expect(within(popupBox()).getByText('Answer by an AI assistant')).toBeVisible();
    await userEvent.keyboard('{Tab}{Tab}{Tab}');
    await expect(within(popup).getByRole('button', { name: 'New question' })).toHaveFocus();
    await userEvent.keyboard('{Tab}');
    await expect(canvas.getByRole('button', { name: 'Ask' })).toHaveFocus();
    await waitFor(() => expect(document.querySelector('.ds-search-bar__popup')).toBeNull());
    await userEvent.keyboard('{Tab}');
    await expect(canvas.getByRole('link', { name: 'Projects' })).toHaveFocus();
    await expect(watch.landedOnHidden()).toEqual([]);
  },
};

export const EscapeInTheAnswer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const { input, popup } = await answerShown(canvas, userEvent);
    await userEvent.keyboard('{Tab}{Tab}');
    await expect(within(popup).getByRole('link', { name: 'Northwind' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('.ds-search-bar__popup')).toBeNull());
    await expect(input).toHaveFocus();
    await expect(openChanged).toHaveBeenLastCalledWith(false);
  },
};

export const SmallComputer: Story = {
  globals: { viewport: { value: 'laptop', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Search' });
    await userEvent.click(input);
    await userEvent.type(input, 'an');
    await listShown();
    const popup = popupBox();
    const box = popup.getBoundingClientRect();
    await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(box.height).toBeLessThanOrEqual(window.innerHeight * 0.6 + 1);
    const results = popup.querySelector<HTMLElement>('.ds-command-palette__results');
    if (!results) throw new Error('The results are missing');
    await expect(results.scrollHeight).toBeGreaterThan(results.clientHeight);
    const long = within(popup)
      .getByRole('option', { name: /^Talks and articles/ })
      .querySelector<HTMLElement>('.ds-command-palette__item-label');
    if (!long) throw new Error('The long label is missing');
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('combobox')).toBeNull();
    const field = canvas.getByRole('button', { name: 'Search or ask' });
    await expect(field).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(field.getBoundingClientRect().height).toBeGreaterThanOrEqual(56);
    await userEvent.click(field);
    const sheet = await sheetShown();
    const box = sheet.getBoundingClientRect();
    await expect(box.top).toBeCloseTo(0, 0);
    await expect(box.width).toBeCloseTo(window.innerWidth, 0);
    await expect(box.height).toBeCloseTo(window.innerHeight, 0);
    const input = within(sheet).getByRole('combobox', { name: 'Search' });
    await waitFor(() => expect(input).toHaveFocus());
    const close = within(sheet).getByRole('button', { name: 'Close' });
    await expect(close.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
    await expect(within(sheet).getByRole('group', { name: 'Try asking' })).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{Tab}');
    await expect(close).toHaveFocus();
    await userEvent.keyboard('{Tab}');
    await expect(input).toHaveFocus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect(close).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await sheetGone();
    await expect(field).toHaveFocus();
  },
};

export const AskOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Search or ask' }));
    const sheet = await sheetShown();
    const input = within(sheet).getByRole('combobox', { name: 'Search' });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, 'backups{Enter}');
    await expect(asked).toHaveBeenCalledWith('backups');
    await expect(await within(sheet).findByText('backups')).toBeVisible();
    await expect(within(sheet).queryAllByRole('option')).toHaveLength(0);
    await userEvent.click(within(sheet).getByRole('button', { name: 'New question' }));
    await waitFor(() => expect(input).toHaveFocus());
    await expect(input).toHaveValue('');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await sheetGone();
  },
};

export const TabletUpright: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('combobox')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Search or ask' }));
    await sheetShown();
    await userEvent.keyboard('{Escape}');
    await sheetGone();
  },
};

export const TabletWithTheSwitchAt600: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  args: { switchAt: 600 },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('button', { name: 'Search or ask' })).toBeNull();
    await userEvent.click(canvas.getByRole('combobox', { name: 'Search' }));
    await listShown();
    await expect(screen.queryByRole('dialog')).toBeNull();
  },
};

export const SearchInTheFloatingBar: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <SiteWithSearchInTheBar />,
  play: async ({ canvas, userEvent }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    const items = within(nav).getAllByRole('listitem');
    const search = within(nav).getByRole('button', { name: 'Search' });
    await expect(items.at(-1)).toContainElement(search);
    await expect(search).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(search.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await expect(canvas.queryByRole('combobox')).toBeNull();
    await userEvent.click(search);
    const sheet = await sheetShown();
    const input = within(sheet).getByRole('combobox', { name: 'Search' });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, 'design');
    await userEvent.click(await within(sheet).findByRole('option', { name: /^Design system/ }));
    await expect(selected).toHaveBeenCalledWith(expect.objectContaining({ id: 'design-system' }));
    await sheetGone();
  },
};

export const PanelFromTheTopBar: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <SiteWithSearchInTheBar top />,
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole('button', { name: 'Search' });
    await userEvent.click(opener);
    const panel = await sheetShown();
    const box = panel.getBoundingClientRect();
    await expect(box.width).toBe(512);
    await expect(box.left).toBeCloseTo((document.documentElement.clientWidth - box.width) / 2, 0);
    await expect(box.top).toBeGreaterThan(0);
    await expect(box.bottom).toBeLessThan(window.innerHeight);
    const input = within(panel).getByRole('combobox', { name: 'Search' });
    await waitFor(() => expect(input).toHaveFocus());

    await userEvent.type(input, 'design');
    await expect(
      await within(panel).findByRole('option', { name: /^Design system/ })
    ).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await sheetGone();
    await waitFor(() => expect(opener).toHaveFocus());

    await userEvent.click(opener);
    const again = await sheetShown();
    await userEvent.click(again.parentElement ?? again);
    await sheetGone();
  },
};

export const SheetFromTheTopBar: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => <SiteWithSearchInTheBar top />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
    const sheet = await sheetShown();
    const { width, height } = sheet.getBoundingClientRect();
    await expect([width, height]).toEqual([window.innerWidth, window.innerHeight]);
    await expect(document.querySelector('.ds-command-palette__backdrop')).toBeNull();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await sheetGone();
  },
};

export const ServerMarkup: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvasElement }) => {
    const html = renderToString(
      <SearchBar
        label="Search"
        placeholder="Search or ask about my work"
        closeLabel="Close"
        emptyLabel="Nothing here matches."
        value=""
        onValueChange={fn()}
        groups={suggestions}
        onSelect={fn()}
      />
    );
    await expect(html).toContain('aria-haspopup="dialog"');
    await expect(html).toContain('class="ds-search-bar__field ds-search-bar__input-group"');
    await expect(html).not.toContain('role="dialog"');
    await expect(html).not.toContain('role="listbox"');
    await expect(html).not.toContain('style=');

    const element = (
      <SearchBar
        label="Search"
        placeholder="Search or ask about my work"
        closeLabel="Close"
        emptyLabel="Nothing here matches."
        value="Kafka"
        onValueChange={fn()}
        groups={suggestions}
        onSelect={fn()}
        askLabel="Ask"
        onAsk={fn()}
      />
    );
    const markup = renderToString(element);
    await expect(markup).not.toContain('style=');
    const host = document.createElement('div');
    host.innerHTML = markup;
    canvasElement.append(host);
    const before = within(host).getByRole('combobox', { name: 'Search' });
    await expect(before).toHaveValue('Kafka');
    await expect(before).toHaveAttribute('readonly');
    await expect(within(host).getByRole('button', { name: 'Ask' })).toBeVisible();
    const shape = fieldBox(host).getBoundingClientRect();
    before.focus();

    const errors: unknown[] = [];
    const root = hydrateRoot(host, element, {
      onRecoverableError: (error) => errors.push(error),
    });
    await waitFor(() => expect(host.querySelector('input[type="hidden"]')).not.toBeNull());
    await expect(errors).toEqual([]);
    const after = host.querySelector<HTMLInputElement>('input[role="combobox"]');
    await expect(after).not.toBe(before);
    await expect(after).not.toHaveAttribute('readonly');
    await expect(after).toHaveValue('Kafka');
    await waitFor(() => expect(after).toHaveFocus());
    const now = fieldBox(host).getBoundingClientRect();
    await expect(now.width).toBeCloseTo(shape.width, 0);
    await expect(now.height).toBeCloseTo(shape.height, 0);
    root.unmount();
    host.remove();
  },
};

export const MarksTheWordsFound: Story = {
  play: async () => {
    const html = renderToString(
      <p>
        <SearchMatch text="Café con leche, o un CAFE solo" terms={['cafe', ' ', 'le']} />
        <SearchMatch text="Kafka in production" terms={['kaf', 'kafka']} />
        <SearchMatch text="Nothing here" terms={['zzz']} />
      </p>
    );
    await expect(html).toContain(
      '<mark>Café</mark> con <mark>le</mark>che, o un <mark>CAFE</mark> solo'
    );
    await expect(html).toContain('<mark>Kafka</mark> in production');
    await expect(html).toContain('Nothing here');
    await expect(foldForSearch('Ñandú İstanbul')).toBe('nandu istanbul');
  },
};
