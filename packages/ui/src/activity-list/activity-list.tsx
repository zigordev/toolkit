import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type ActivityListProps = Omit<ComponentPropsWithRef<'ol'>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

export type ActivityItemProps = Omit<ComponentPropsWithRef<'li'>, 'className' | 'children'> & {
  time: ReactNode;
  dateTime: string;
  kind?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function ActivityList({ className, children, ...props }: ActivityListProps) {
  return (
    <ol {...props} className={classNames('ds-activity-list', className)}>
      {children}
    </ol>
  );
}

export function ActivityItem({
  time,
  dateTime,
  kind,
  className,
  children,
  ...props
}: ActivityItemProps) {
  return (
    <li {...props} className={classNames('ds-activity-list__item', className)}>
      <time className="ds-activity-list__time" dateTime={dateTime}>
        {time}
      </time>
      {kind ? <span className="ds-activity-list__kind">{kind}</span> : null}
      <span className="ds-activity-list__text">{children}</span>
    </li>
  );
}
