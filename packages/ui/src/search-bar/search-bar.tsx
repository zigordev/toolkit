'use client';

import { Autocomplete } from '@base-ui/react/autocomplete';
import { Drawer } from '@base-ui/react/drawer';
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { Button } from '../button/button.tsx';
import { Icon, type IconName } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { nextTabStopAfter, tabStopsIn } from '../internal/tab-stops.ts';
import { useInTheBrowser } from '../internal/use-in-the-browser.ts';
import { useMediaQuery } from '../internal/use-media-query.ts';
import { Pill } from '../pill/pill.tsx';

export interface SearchResult {
  readonly id: string;
  readonly label: ReactNode;
  readonly description?: ReactNode | undefined;
  readonly icon?: IconName | undefined;
  readonly lang?: string | undefined;
}

export interface SearchGroup {
  readonly label: string;
  readonly results: readonly SearchResult[];
}

export interface SearchAsk {
  readonly label: ReactNode;
  readonly description?: ReactNode | undefined;
  readonly badge?: string | undefined;
}

export interface SearchBarProps {
  readonly label: string;
  readonly placeholder: string;
  readonly shortPlaceholder?: string | undefined;
  readonly closeLabel: string;
  readonly emptyLabel?: string | undefined;
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly groups: readonly SearchGroup[];
  readonly onSelect: (result: SearchResult) => void;
  readonly ask?: SearchAsk | undefined;
  readonly askLabel?: string | undefined;
  readonly onAsk?: ((question: string) => void) | undefined;
  readonly answer?: ReactNode | undefined;
  readonly size?: 'md' | 'lg' | undefined;
  readonly field?: boolean | undefined;
  readonly switchAt?: 600 | 900 | undefined;
  readonly open?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void) | undefined;
  readonly className?: string | undefined;
}

type Row = { readonly kind: 'ask' } | { readonly kind: 'result'; readonly result: SearchResult };

interface Section {
  readonly value: string;
  readonly label: string | undefined;
  readonly items: readonly Row[];
}

interface Change {
  readonly reason: string;
}

const askRow: Row = { kind: 'ask' };

const collapsed = { 'aria-expanded': false, 'aria-activedescendant': undefined } as const;

export function SearchBar({
  label,
  placeholder,
  shortPlaceholder,
  closeLabel,
  emptyLabel,
  value,
  onValueChange,
  groups,
  onSelect,
  ask,
  askLabel,
  onAsk,
  answer,
  size = 'md',
  field = true,
  switchAt = 900,
  open: openProp,
  onOpenChange,
  className,
}: SearchBarProps) {
  const [ownOpen, setOwnOpen] = useState(false);
  const open = openProp ?? ownOpen;
  const narrow = useMediaQuery(switchAt === 600 ? '(width < 37.5rem)' : '(width < 56.25rem)', true);
  const live = useInTheBrowser();
  const focusedEarly = useRef(false);
  const sheetOpen = open && (narrow || !field);
  const panel = !narrow && !field;
  const dropdownOpen = open && field && !narrow;
  const anchor = useRef<HTMLDivElement>(null);
  const fieldInput = useRef<HTMLInputElement>(null);
  const sheetInput = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const answered = useRef(false);
  const sections = useMemo<Section[]>(() => {
    const found: Section[] = [];
    if (ask) found.push({ value: 'ask', label: undefined, items: [askRow] });
    for (const [index, group] of groups.entries()) {
      if (group.results.length === 0) continue;
      found.push({
        value: `group-${index}`,
        label: group.label,
        items: group.results.map((result) => ({ kind: 'result', result })),
      });
    }
    return found;
  }, [ask, groups]);
  const nothing = value.trim() !== '' && groups.every((group) => group.results.length === 0);
  const canAsk = askLabel !== undefined && onAsk !== undefined;

  useEffect(() => {
    if (answered.current && !answer && open) {
      (sheetOpen ? sheetInput : fieldInput).current?.focus();
    }
    answered.current = Boolean(answer);
  }, [answer, open, sheetOpen]);

  useEffect(() => {
    if (!live || !focusedEarly.current) return;
    focusedEarly.current = false;
    fieldInput.current?.focus();
  }, [live]);

  function setOpen(next: boolean) {
    if (next === open) return;
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  }

  function changeOpen(next: boolean, change: Change) {
    if (!next && change.reason === 'item-press') return;
    setOpen(next);
  }

  function changeValue(next: string, change: Change) {
    if (change.reason === 'item-press') return;
    onValueChange(next);
  }

  function choose(row: Row) {
    if (row.kind === 'ask') {
      onAsk?.(value.trim());
      return;
    }
    setOpen(false);
    onSelect(row.result);
  }

  function askNow() {
    fieldInput.current?.focus();
    const question = value.trim();
    if (question === '') return;
    setOpen(true);
    onAsk?.(question);
  }

  function closeBeforeLeaving() {
    flushSync(() => setOpen(false));
  }

  function tabFromTheField(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Tab' || !dropdownOpen) return;
    const [first] = event.shiftKey || !popup.current ? [] : tabStopsIn(popup.current);
    if (first) {
      event.preventDefault();
      first.focus();
      return;
    }
    closeBeforeLeaving();
  }

  function keyInThePopup(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      fieldInput.current?.focus();
      return;
    }
    if (event.key !== 'Tab') return;
    const stops = tabStopsIn(event.currentTarget);
    if (event.target !== (event.shiftKey ? stops[0] : stops.at(-1))) return;
    if (event.shiftKey) {
      event.preventDefault();
      fieldInput.current?.focus();
      return;
    }
    closeBeforeLeaving();
    const next = nextTabStopAfter(fieldInput.current, event.currentTarget);
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  function rowView(row: Row) {
    if (row.kind === 'ask') {
      return (
        <Autocomplete.Item
          key="ask"
          value={row}
          className="ds-command-palette__item ds-search-bar__item"
          data-ask=""
          onClick={() => choose(row)}
        >
          <Icon name="sparkles" className="ds-command-palette__item-icon" />
          <span className="ds-search-bar__text">
            <span className="ds-command-palette__item-label">{ask?.label}</span>
            {ask?.description ? (
              <span className="ds-search-bar__description">{ask.description}</span>
            ) : null}
          </span>
          {ask?.badge ? <Pill tone="neutral">{ask.badge}</Pill> : null}
        </Autocomplete.Item>
      );
    }
    const { result } = row;
    return (
      <Autocomplete.Item
        key={result.id}
        value={row}
        className="ds-command-palette__item ds-search-bar__item"
        onClick={() => choose(row)}
      >
        {result.icon ? <Icon name={result.icon} className="ds-command-palette__item-icon" /> : null}
        <span className="ds-search-bar__text" lang={result.lang}>
          <span className="ds-command-palette__item-label">{result.label}</span>
          {result.description ? (
            <span className="ds-search-bar__description">{result.description}</span>
          ) : null}
        </span>
      </Autocomplete.Item>
    );
  }

  function results(): ReactNode {
    if (answer) return <div className="ds-command-palette__results">{answer}</div>;
    return (
      <div className="ds-command-palette__results">
        <Autocomplete.List className="ds-command-palette__list">
          {(section: Section) => (
            <Autocomplete.Group
              key={section.value}
              items={section.items}
              className="ds-command-palette__group"
            >
              {section.label ? (
                <Autocomplete.GroupLabel className="ds-command-palette__group-label">
                  {section.label}
                </Autocomplete.GroupLabel>
              ) : null}
              <Autocomplete.Collection>{(row: Row) => rowView(row)}</Autocomplete.Collection>
            </Autocomplete.Group>
          )}
        </Autocomplete.List>
        {nothing && emptyLabel !== undefined ? (
          <p className="ds-command-palette__empty">{emptyLabel}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={classNames('ds-search-bar', className)}
      data-size={size}
      data-switch-at={switchAt === 600 ? '600' : undefined}
      hidden={field ? undefined : true}
    >
      {field && !live ? (
        <FieldBeforeStart
          label={label}
          placeholder={placeholder}
          value={value}
          askLabel={canAsk ? askLabel : undefined}
          focused={focusedEarly}
        />
      ) : null}
      {field && live ? (
        <Autocomplete.Root
          items={sections}
          mode="none"
          value={value}
          onValueChange={changeValue}
          open={dropdownOpen}
          onOpenChange={changeOpen}
          openOnInputClick
          autoHighlight="always"
          keepHighlight
        >
          <Autocomplete.InputGroup
            ref={anchor}
            className="ds-search-bar__field ds-search-bar__input-group"
          >
            <Icon name="search" className="ds-search-bar__icon" />
            <Autocomplete.Input
              ref={fieldInput}
              className="ds-command-palette__input ds-search-bar__input"
              aria-label={label}
              {...(answer ? collapsed : {})}
              placeholder={placeholder}
              onFocus={(event) => {
                if (!popup.current?.contains(event.relatedTarget)) setOpen(true);
              }}
              onKeyDown={tabFromTheField}
            />
            {canAsk ? (
              <Button
                variant="solid"
                tone="accent"
                size="md"
                className="ds-search-bar__ask"
                tabIndex={dropdownOpen ? -1 : undefined}
                onClick={askNow}
              >
                <Icon name="sparkles" />
                {askLabel}
              </Button>
            ) : null}
          </Autocomplete.InputGroup>
          <Autocomplete.Portal>
            <Autocomplete.Positioner
              className="ds-search-bar__positioner"
              anchor={anchor}
              sideOffset={8}
              align="start"
            >
              <Autocomplete.Popup
                ref={popup}
                className="ds-search-bar__popup"
                onKeyDown={keyInThePopup}
              >
                {results()}
              </Autocomplete.Popup>
            </Autocomplete.Positioner>
          </Autocomplete.Portal>
        </Autocomplete.Root>
      ) : null}
      <Drawer.Root
        open={sheetOpen}
        onOpenChange={(next: boolean) => setOpen(next)}
        swipeDirection="up"
      >
        {field ? (
          <Drawer.Trigger className="ds-search-bar__field ds-search-bar__button">
            <Icon name="search" className="ds-search-bar__icon" />
            <span className="ds-search-bar__placeholder">{shortPlaceholder ?? placeholder}</span>
            {canAsk ? (
              <span
                className="ds-button ds-search-bar__ask"
                data-variant="solid"
                data-tone="accent"
                data-size="md"
                aria-hidden="true"
              >
                <Icon name="sparkles" />
                {askLabel}
              </span>
            ) : null}
          </Drawer.Trigger>
        ) : null}
        <Drawer.Portal>
          {panel ? <Drawer.Backdrop className="ds-command-palette__backdrop" /> : null}
          <Drawer.Viewport
            className={panel ? 'ds-command-palette__viewport' : 'ds-menu-sheet__viewport'}
          >
            <Drawer.Popup
              className={panel ? 'ds-command-palette' : 'ds-menu-sheet ds-search-bar__sheet'}
              aria-label={label}
              initialFocus={sheetInput}
            >
              <Autocomplete.Root
                open
                inline
                items={sections}
                mode="none"
                value={value}
                onValueChange={changeValue}
                autoHighlight="always"
                keepHighlight
              >
                <div className="ds-command-palette__header">
                  <Autocomplete.InputGroup className="ds-command-palette__search">
                    <Icon name="search" className="ds-command-palette__search-icon" />
                    <Autocomplete.Input
                      ref={sheetInput}
                      className="ds-command-palette__input ds-search-bar__input"
                      aria-label={label}
                      {...(answer ? collapsed : {})}
                      placeholder={placeholder}
                    />
                  </Autocomplete.InputGroup>
                  <Drawer.Close
                    render={
                      <Button
                        iconOnly
                        aria-label={closeLabel}
                        variant="ghost"
                        tone="neutral"
                        size="lg"
                      >
                        <Icon name="x" />
                      </Button>
                    }
                  />
                </div>
                {results()}
              </Autocomplete.Root>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}

interface FieldBeforeStartProps {
  readonly label: string;
  readonly placeholder: string;
  readonly value: string;
  readonly askLabel: string | undefined;
  readonly focused: RefObject<boolean>;
}

function FieldBeforeStart({ label, placeholder, value, askLabel, focused }: FieldBeforeStartProps) {
  return (
    <div className="ds-search-bar__field ds-search-bar__input-group">
      <Icon name="search" className="ds-search-bar__icon" />
      <input
        ref={(input) => () => {
          focused.current = input !== null && input === document.activeElement;
        }}
        className="ds-command-palette__input ds-search-bar__input"
        role="combobox"
        aria-expanded={false}
        aria-haspopup="listbox"
        aria-autocomplete="none"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        readOnly
      />
      {askLabel !== undefined ? (
        <Button variant="solid" tone="accent" size="md" className="ds-search-bar__ask">
          <Icon name="sparkles" />
          {askLabel}
        </Button>
      ) : null}
    </div>
  );
}
