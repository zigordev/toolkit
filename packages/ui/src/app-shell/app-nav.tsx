'use client';

import type { ReactElement } from 'react';
import { classNames } from '../internal/class-names.ts';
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

export interface DockedAppNavProps extends AppNavBaseProps {
  readonly floating?: false;
  readonly rail?: boolean;
  readonly switchAt?: never;
}

export interface FloatingAppNavProps extends AppNavBaseProps {
  readonly floating: true;
  readonly rail?: never;
  readonly switchAt?: 600 | 900;
}

export type AppNavProps = DockedAppNavProps | FloatingAppNavProps;

export function AppNav(props: AppNavProps) {
  const { label, places, pathname, inView, renderLink, className } = props;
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
      </ul>
    </nav>
  );
}
