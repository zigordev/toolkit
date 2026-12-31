import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { IconName } from '../icon/icon.tsx';
import { IconTile } from '../icon-tile/icon-tile.tsx';
import { classNames } from '../internal/class-names.ts';

export type PointsProps = Omit<ComponentPropsWithRef<'ul'>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

export type PointProps = Omit<ComponentPropsWithRef<'li'>, 'className' | 'title' | 'children'> & {
  icon: IconName;
  title: ReactNode;
  className?: string;
  children: ReactNode;
};

export function Points({ className, children, ...props }: PointsProps) {
  return (
    <ul {...props} className={classNames('ds-points', className)}>
      {children}
    </ul>
  );
}

export function Point({ icon, title, className, children, ...props }: PointProps) {
  return (
    <li {...props} className={classNames('ds-point', className)}>
      <IconTile name={icon} />
      <div className="ds-point__main">
        <h2 className="ds-point__title">{title}</h2>
        <p className="ds-point__text">{children}</p>
      </div>
    </li>
  );
}
