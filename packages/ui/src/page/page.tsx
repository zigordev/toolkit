import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type PageHeaderSize = 'md' | 'lg';

export type PageHeaderProps = Omit<
  ComponentPropsWithRef<'header'>,
  'className' | 'title' | 'children'
> & {
  title: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  status?: ReactNode;
  breadcrumbs?: ReactNode;
  end?: ReactNode;
  size?: PageHeaderSize;
  className?: string;
};

export function PageHeader({
  title,
  label,
  description,
  status,
  breadcrumbs,
  end,
  size = 'md',
  className,
  ...props
}: PageHeaderProps) {
  const heading = <h1 className="ds-page-header__title">{title}</h1>;
  return (
    <header
      {...props}
      className={classNames('ds-page-header', className)}
      data-size={size === 'lg' ? 'lg' : undefined}
    >
      {breadcrumbs ? <div className="ds-page-header__breadcrumbs">{breadcrumbs}</div> : null}
      <div className="ds-page-header__heading">
        {label ? <p className="ds-page-header__label">{label}</p> : null}
        {status ? (
          <div className="ds-page-header__title-row">
            {heading}
            <div className="ds-page-header__status">{status}</div>
          </div>
        ) : (
          heading
        )}
        {description ? <p className="ds-page-header__description">{description}</p> : null}
      </div>
      {end ? <div className="ds-page-header__end">{end}</div> : null}
    </header>
  );
}
