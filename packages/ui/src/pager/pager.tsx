import { cloneElement, type ReactElement, type ReactNode } from 'react';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';

export interface PagerLinkSide {
  readonly label: string;
  readonly href: string;
  readonly render?: never;
}

export interface PagerRenderSide {
  readonly label: string;
  readonly href?: never;
  readonly render: ReactElement;
}

export type PagerSide = PagerLinkSide | PagerRenderSide;

export interface PagerProps {
  readonly label: string;
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly previous?: PagerSide | undefined;
  readonly next?: PagerSide | undefined;
  readonly className?: string;
}

interface SideElementProps {
  readonly className?: string;
  readonly children?: ReactNode;
  readonly 'aria-label'?: string;
}

const arrows = {
  previous: { icon: 'chevron-left', rel: 'prev' },
  next: { icon: 'chevron-right', rel: 'next' },
} as const;

const look = {
  className: 'ds-button ds-pager__side',
  'data-variant': 'outline',
  'data-tone': 'neutral',
  'data-size': 'md',
  'data-icon-only': '',
};

function side(direction: keyof typeof arrows, to: PagerSide | undefined) {
  const { icon, rel } = arrows[direction];
  const face = (
    <span className="ds-button__icon" aria-hidden="true">
      <Icon name={icon} />
    </span>
  );
  if (to === undefined) {
    return (
      <span {...look} data-disabled="" aria-hidden="true">
        {face}
      </span>
    );
  }
  if (to.render === undefined) {
    return (
      <a {...look} href={to.href} rel={rel} aria-label={to.label}>
        {face}
      </a>
    );
  }
  const element = to.render as ReactElement<SideElementProps>;
  return cloneElement(element, {
    ...look,
    className: classNames(element.props.className, look.className),
    'aria-label': to.label,
    children: face,
  });
}

export function Pager({ label, title, detail, previous, next, className }: PagerProps) {
  return (
    <nav aria-label={label} className={classNames('ds-pager', className)}>
      {side('previous', previous)}
      <div className="ds-pager__text">
        <div className="ds-pager__title">{title}</div>
        {detail ? <p className="ds-pager__detail">{detail}</p> : null}
      </div>
      {side('next', next)}
    </nav>
  );
}
