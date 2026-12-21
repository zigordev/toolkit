import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type DescriptionListLayout = 'rows' | 'columns';

export type DescriptionListProps = Omit<ComponentPropsWithRef<'dl'>, 'className' | 'children'> & {
  layout?: DescriptionListLayout;
  className?: string;
  children: ReactNode;
};

export type DescriptionItemProps = Omit<ComponentPropsWithRef<'div'>, 'className' | 'children'> & {
  label: ReactNode;
  value: ReactNode;
  total?: boolean;
  className?: string;
};

export function DescriptionList({
  layout = 'rows',
  className,
  children,
  ...props
}: DescriptionListProps) {
  return (
    <dl
      {...props}
      className={classNames('ds-description-list', className)}
      data-layout={layout === 'columns' ? 'columns' : undefined}
    >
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
