import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type TimelineProps = Omit<ComponentPropsWithRef<'ol'>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

export type TimelineItemProps = Omit<
  ComponentPropsWithRef<'li'>,
  'className' | 'title' | 'children'
> & {
  dates: ReactNode;
  title: ReactNode;
  place?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function Timeline({ className, children, ...props }: TimelineProps) {
  return (
    <ol {...props} className={classNames('ds-timeline', className)}>
      {children}
    </ol>
  );
}

export function TimelineItem({
  dates,
  title,
  place,
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <li {...props} className={classNames('ds-timeline__item', className)}>
      <p className="ds-timeline__dates">{dates}</p>
      <div className="ds-timeline__entry">
        <h3 className="ds-timeline__title">{title}</h3>
        {place ? <p className="ds-timeline__place">{place}</p> : null}
        {children ? <div className="ds-timeline__content">{children}</div> : null}
      </div>
    </li>
  );
}
