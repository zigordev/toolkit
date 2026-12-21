'use client';

import { useRender } from '@base-ui/react/use-render';
import { type MouseEventHandler, type ReactElement, useId } from 'react';
import { Badge, showsBadge } from '../badge/badge.tsx';
import { Icon } from '../icon/icon.tsx';
import type { Place } from './places.ts';

export interface PlaceLinkProps {
  readonly block: string;
  readonly place: Place;
  readonly current: boolean | 'location';
  readonly render: ReactElement | undefined;
  readonly onClick?: MouseEventHandler<HTMLAnchorElement> | undefined;
}

export function PlaceLink({ block, place, current, render, onClick }: PlaceLinkProps) {
  const badge = place.badge && showsBadge(place.badge.count) ? place.badge : undefined;
  const descriptionId = useId();
  return useRender({
    render,
    defaultTagName: 'a',
    props: {
      href: place.href,
      className: `${block}__link`,
      'aria-current': current === 'location' ? 'location' : current ? 'page' : undefined,
      'aria-describedby': badge ? descriptionId : undefined,
      onClick,
      children: (
        <>
          <span className={`${block}__indicator`}>
            <Icon name={place.icon} className={`${block}__icon`} />
            {badge ? <Badge count={badge.count} className={`${block}__badge`} /> : null}
          </span>
          <span className={`${block}__label`}>{place.label}</span>
          {badge ? (
            <span id={descriptionId} hidden>
              {badge.label}
            </span>
          ) : null}
        </>
      ),
    },
  });
}
