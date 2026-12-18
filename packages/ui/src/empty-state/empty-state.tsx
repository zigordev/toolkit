import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type EmptyStateProps = Omit<
  ComponentPropsWithRef<'div'>,
  'className' | 'title' | 'children'
> & {
  title: ReactNode;
  icon?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  icon,
  description,
  actions,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div {...props} className={classNames('ds-empty-state', className)}>
      {icon ? <div className="ds-empty-state__icon">{icon}</div> : null}
      <div className="ds-empty-state__title">{title}</div>
      {description ? <p className="ds-empty-state__description">{description}</p> : null}
      {actions ? <div className="ds-empty-state__actions">{actions}</div> : null}
    </div>
  );
}
