'use client';

import { Drawer } from '@base-ui/react/drawer';
import { useRender } from '@base-ui/react/use-render';
import {
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Button } from '../button/button.tsx';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { useMediaQuery } from '../internal/use-media-query.ts';
import { currentHref, type PageLink } from '../places/places.ts';

interface HeaderNavBaseProps {
  readonly label: string;
  readonly links: readonly PageLink[];
  readonly pathname: string;
  readonly inView?: string | undefined;
  readonly switchAt?: 600 | 900;
  readonly renderLink?: (link: PageLink) => ReactElement;
  readonly className?: string;
}

export interface HeaderNavWithMenuProps extends HeaderNavBaseProps {
  readonly title: string;
  readonly menuLabel: string;
  readonly closeLabel: string;
  readonly footer?: ReactNode;
}

export interface HeaderNavWithoutMenuProps extends HeaderNavBaseProps {
  readonly title?: never;
  readonly menuLabel?: never;
  readonly closeLabel?: never;
  readonly footer?: never;
}

export type HeaderNavProps = HeaderNavWithMenuProps | HeaderNavWithoutMenuProps;

interface HeaderLinkProps {
  readonly block: string;
  readonly link: PageLink;
  readonly current: boolean | 'location';
  readonly render: ReactElement | undefined;
}

function HeaderLink({ block, link, current, render }: HeaderLinkProps) {
  return useRender({
    render,
    defaultTagName: 'a',
    props: {
      href: link.href,
      className: `${block}__link`,
      'aria-current': current === 'location' ? 'location' : current ? 'page' : undefined,
      children: link.label,
    },
  });
}

function choseALink({ currentTarget, target }: MouseEvent<HTMLElement>): boolean {
  return target instanceof Element && currentTarget.contains(target.closest('a'));
}

export function HeaderNav(props: HeaderNavProps) {
  const { label, links, pathname, inView, switchAt = 600, renderLink, className } = props;
  const menu = props.menuLabel === undefined ? undefined : props;
  const folds = menu !== undefined;
  const box = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [folded, setFolded] = useState(false);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const narrow = useMediaQuery(switchAt === 900 ? '(width < 56.25rem)' : '(width < 37.5rem)', true);
  const current = currentHref(
    links.map((link) => link.href),
    pathname
  );
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }
  if (open && !narrow && !folded) {
    setOpen(false);
  }

  useEffect(() => {
    const room = box.current;
    const list = row.current;
    if (!folds || !room || !list) return;
    const observer = new ResizeObserver(() => setFolded(list.scrollWidth > room.clientWidth));
    observer.observe(room);
    return () => observer.disconnect();
  }, [folds]);

  return (
    <div
      ref={box}
      className={classNames('ds-header-nav', className)}
      data-folded={folds && folded ? '' : undefined}
      data-switch-at={switchAt === 900 ? '900' : undefined}
    >
      <nav aria-label={label} className="ds-header-nav__links">
        <ul ref={row} className="ds-header-nav__list">
          {links.map((link) => (
            <li key={link.href} className="ds-header-nav__item">
              <HeaderLink
                block="ds-header-nav"
                link={link}
                current={link.href === inView ? 'location' : link.href === current}
                render={renderLink?.(link)}
              />
            </li>
          ))}
        </ul>
      </nav>
      {menu ? (
        <Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="up">
          <Drawer.Trigger
            render={
              <Button
                iconOnly
                aria-label={menu.menuLabel}
                variant="ghost"
                tone="neutral"
                size="lg"
                className="ds-header-nav__menu"
              >
                <Icon name="menu" />
              </Button>
            }
          />
          <Drawer.Portal>
            <Drawer.Viewport className="ds-menu-sheet__viewport">
              <Drawer.Popup
                className="ds-menu-sheet"
                onClick={(event) => {
                  if (choseALink(event)) setOpen(false);
                }}
              >
                <div className="ds-menu-sheet__head">
                  <Drawer.Title className="ds-menu-sheet__title">{menu.title}</Drawer.Title>
                  <Drawer.Close
                    render={
                      <Button
                        iconOnly
                        aria-label={menu.closeLabel}
                        variant="ghost"
                        tone="neutral"
                        size="lg"
                      >
                        <Icon name="x" />
                      </Button>
                    }
                  />
                </div>
                <nav aria-label={label} className="ds-menu-sheet__nav">
                  <ul className="ds-menu-sheet__list">
                    {links.map((link) => (
                      <li key={link.href} className="ds-menu-sheet__item">
                        <HeaderLink
                          block="ds-menu-sheet"
                          link={link}
                          current={link.href === inView ? 'location' : link.href === current}
                          render={renderLink?.(link)}
                        />
                      </li>
                    ))}
                  </ul>
                </nav>
                {menu.footer ? <div className="ds-menu-sheet__foot">{menu.footer}</div> : null}
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.Root>
      ) : null}
    </div>
  );
}
