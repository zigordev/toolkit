'use client';

import { Menu } from '@base-ui/react/menu';
import { useRender } from '@base-ui/react/use-render';
import { type MouseEventHandler, type ReactElement, useRef, useState } from 'react';
import { initialsOf } from '../account-menu/account-menu.tsx';
import { Button, LinkButton } from '../button/button.tsx';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { useMediaQuery } from '../internal/use-media-query.ts';
import { Pill, type PillTone } from '../pill/pill.tsx';
import type { PageLink, Place } from '../places/places.ts';
import { Sheet } from '../sheet/sheet.tsx';

export interface SwitcherStatus {
  readonly label: string;
  readonly tone?: PillTone;
}

export interface SwitcherGroup extends PageLink {
  readonly detail?: string;
  readonly status?: SwitcherStatus;
}

export interface GroupSwitcherProps {
  readonly label: string;
  readonly title: string;
  readonly closeLabel: string;
  readonly groups: readonly SwitcherGroup[];
  readonly current: string;
  readonly actions?: readonly Place[];
  readonly renderLink?: (link: PageLink) => ReactElement;
  readonly className?: string;
}

function RowContent({
  group,
  chosen,
}: {
  readonly group: SwitcherGroup;
  readonly chosen: boolean;
}) {
  return (
    <>
      <span
        className="ds-group-switcher__tile"
        aria-hidden="true"
        data-initials={initialsOf(group.label)}
      />
      <span className="ds-group-switcher__text">
        <span className="ds-group-switcher__label">{group.label}</span>
        {group.detail ? <span className="ds-group-switcher__detail">{group.detail}</span> : null}
      </span>
      {group.status ? (
        <Pill tone={group.status.tone ?? 'neutral'} className="ds-group-switcher__status">
          {group.status.label}
        </Pill>
      ) : null}
      {chosen ? <Icon name="check" className="ds-group-switcher__check" /> : null}
    </>
  );
}

interface GroupLinkProps {
  readonly group: SwitcherGroup;
  readonly chosen: boolean;
  readonly render: ReactElement | undefined;
  readonly onClick: MouseEventHandler<HTMLAnchorElement>;
}

function GroupLink({ group, chosen, render, onClick }: GroupLinkProps) {
  return useRender({
    render,
    defaultTagName: 'a',
    props: {
      href: group.href,
      className: 'ds-group-switcher__row',
      'aria-current': chosen ? 'true' : undefined,
      onClick,
      children: <RowContent group={group} chosen={chosen} />,
    },
  });
}

interface FormProps {
  readonly title: string;
  readonly closeLabel: string;
  readonly groups: readonly SwitcherGroup[];
  readonly chosen: SwitcherGroup | undefined;
  readonly actions: readonly Place[];
  readonly renderLink: ((link: PageLink) => ReactElement) | undefined;
  readonly trigger: ReactElement;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

function SwitcherMenu({
  title,
  groups,
  chosen,
  actions,
  renderLink,
  trigger,
  open,
  onOpenChange,
}: FormProps) {
  const holder = useRef<HTMLSpanElement>(null);
  return (
    <Menu.Root open={open} onOpenChange={(next: boolean) => onOpenChange(next)}>
      <Menu.Trigger render={trigger} />
      <span ref={holder} className="ds-group-switcher__holder" />
      <Menu.Portal container={holder}>
        <Menu.Positioner
          className="ds-group-switcher__positioner"
          positionMethod="fixed"
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={8}
        >
          <Menu.Popup className="ds-group-switcher__menu" aria-label={title}>
            <div className="ds-group-switcher__title" aria-hidden="true">
              {title}
            </div>
            {groups.map((group) => (
              <Menu.LinkItem
                key={group.href}
                href={group.href}
                label={group.label}
                closeOnClick
                render={renderLink?.(group)}
                aria-current={group.href === chosen?.href ? 'true' : undefined}
                className="ds-group-switcher__item"
              >
                <RowContent group={group} chosen={group.href === chosen?.href} />
              </Menu.LinkItem>
            ))}
            {actions.length > 0 ? (
              <Menu.Separator className="ds-group-switcher__separator" />
            ) : null}
            {actions.map((place) => (
              <Menu.LinkItem
                key={place.href}
                href={place.href}
                label={place.label}
                closeOnClick
                render={renderLink?.(place)}
                className="ds-group-switcher__item"
              >
                <span className="ds-group-switcher__icon">
                  <Icon name={place.icon} />
                </span>
                <span className="ds-group-switcher__action-label">{place.label}</span>
              </Menu.LinkItem>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function SwitcherSheet({
  title,
  closeLabel,
  groups,
  chosen,
  actions,
  renderLink,
  trigger,
  open,
  onOpenChange,
}: FormProps) {
  const close = () => onOpenChange(false);
  return (
    <Sheet
      title={title}
      closeLabel={closeLabel}
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      footer={
        actions.length > 0
          ? actions.map((place) => (
              <LinkButton
                key={place.href}
                href={place.href}
                variant="outline"
                tone="neutral"
                startIcon={<Icon name={place.icon} />}
                render={renderLink?.(place)}
                className="ds-group-switcher__action"
                onClick={close}
              >
                {place.label}
              </LinkButton>
            ))
          : undefined
      }
    >
      <ul className="ds-group-switcher__list">
        {groups.map((group) => (
          <li key={group.href}>
            <GroupLink
              group={group}
              chosen={group.href === chosen?.href}
              render={renderLink?.(group)}
              onClick={close}
            />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

export function GroupSwitcher({
  label,
  title,
  closeLabel,
  groups,
  current,
  actions = [],
  renderLink,
  className,
}: GroupSwitcherProps) {
  const phone = useMediaQuery('(width < 37.5rem)', true);
  const [open, setOpen] = useState(false);
  const chosen = groups.find((group) => group.href === current);
  const name = chosen?.label ?? title;
  const trigger = (
    <Button
      variant="outline"
      tone="neutral"
      className={classNames('ds-group-switcher', className)}
      aria-label={`${label}: ${name}`}
      endIcon={<Icon name="chevrons-up-down" />}
    >
      <span className="ds-group-switcher__name">{name}</span>
    </Button>
  );
  const Form = phone ? SwitcherSheet : SwitcherMenu;

  return (
    <Form
      title={title}
      closeLabel={closeLabel}
      groups={groups}
      chosen={chosen}
      actions={actions}
      renderLink={renderLink}
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
    />
  );
}
