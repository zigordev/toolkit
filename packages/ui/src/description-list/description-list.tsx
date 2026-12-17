import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type DescriptionListProps = Omit<ComponentPropsWithRef<'dl'>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

export type DescriptionItemProps = Omit<ComponentPropsWithRef<'div'>, 'className' | 'children'> & {
  label: ReactNode;
  value: ReactNode;
  total?: boolean;
  className?: string;
};

export function DescriptionList({ className, children, ...props }: DescriptionListProps) {
  return (
    <dl {...props} className={classNames('ds-description-list', className)}>
      {children}
    </dl>
  );
}

export function DescriptionItem({
  label,
  value,
  total = false,
  className,
  ...props
}: DescriptionItemProps) {
  return (
    <div
      {...props}
      className={classNames('ds-description-list__item', className)}
      data-total={total ? '' : undefined}
    >
      <dt className="ds-description-list__label">{label}</dt>
      <dd className="ds-description-list__value">{value}</dd>
    </div>
  );
}
