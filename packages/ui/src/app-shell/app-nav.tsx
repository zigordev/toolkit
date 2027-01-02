'use client';

import type { ReactElement } from 'react';
import { Icon, type IconName } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { useOnScreenKeyboard } from '../internal/use-on-screen-keyboard.ts';
import { PlaceLink } from '../places/place-link.tsx';
import { currentHref, type Place } from '../places/places.ts';

interface AppNavBaseProps {
  readonly label: string;
  readonly places: readonly Place[];
  readonly pathname: string;
  readonly inView?: string | undefined;
  readonly renderLink?: (place: Place) => ReactElement;
  readonly className?: string;
}

export interface AppNavAction {
  readonly label: string;
  readonly icon: IconName;
  readonly onClick: () => void;
  readonly popup?: 'dialog';
}

export interface DockedAppNavProps extends AppNavBaseProps {
  readonly floating?: false;
  readonly rail?: boolean;
  readonly switchAt?: never;
  readonly action?: never;
}

export interface FloatingAppNavProps extends AppNavBaseProps {
  readonly floating: true;
  readonly rail?: never;
  readonly switchAt?: 600 | 900;
  readonly action?: AppNavAction;
}

export type AppNavProps = DockedAppNavProps | FloatingAppNavProps;

export function AppNav(props: AppNavProps) {
  const { label, places, pathname, inView, renderLink, className } = props;
  const keyboard = useOnScreenKeyboard();
  const current = currentHref(
    places.map((place) => place.href),
    pathname
  );
  return (
    <nav
      aria-label={label}
      className={classNames('ds-app-nav', className)}
      data-rail={props.rail === false ? 'false' : undefined}
      data-floating={props.floating ? '' : undefined}
      data-switch-at={props.floating && props.switchAt === 900 ? '900' : undefined}
      data-keyboard={keyboard ? 'open' : undefined}
    >
      <ul className="ds-app-nav__list">
        {places.map((place) => (
          <li key={place.href} className="ds-app-nav__item">
            <PlaceLink
              block="ds-app-nav"
              place={place}
              current={place.href === inView ? 'location' : place.href === current}
              render={renderLink?.(place)}
            />
          </li>
        ))}
        {props.floating && props.action ? (
          <li className="ds-app-nav__item">
            <button
              type="button"
              className="ds-app-nav__link"
              aria-haspopup={props.action.popup}
              onClick={props.action.onClick}
            >
              <span className="ds-app-nav__indicator">
                <Icon name={props.action.icon} className="ds-app-nav__icon" />
              </span>
              <span className="ds-app-nav__label">{props.action.label}</span>
            </button>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
