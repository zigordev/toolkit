import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type PageHeaderProps = Omit<
  ComponentPropsWithRef<'header'>,
  'className' | 'title' | 'children'
> & {
  title: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  breadcrumbs?: ReactNode;
  end?: ReactNode;
  className?: string;
};

export type PageSectionVariant = 'title' | 'label';

export type PageSectionProps = Omit<ComponentPropsWithRef<'section'>, 'className' | 'title'> & {
  title: ReactNode;
  variant?: PageSectionVariant;
  end?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function PageHeader({
  title,
  label,
  description,
  breadcrumbs,
  end,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <header {...props} className={classNames('ds-page-header', className)}>
      {breadcrumbs ? <div className="ds-page-header__breadcrumbs">{breadcrumbs}</div> : null}
      <div className="ds-page-header__heading">
        {label ? <p className="ds-page-header__label">{label}</p> : null}
        <h1 className="ds-page-header__title">{title}</h1>
        {description ? <p className="ds-page-header__description">{description}</p> : null}
      </div>
      {end ? <div className="ds-page-header__end">{end}</div> : null}
    </header>
  );
}

export function PageSection({
  title,
  variant = 'title',
  end,
  className,
  children,
  ...props
}: PageSectionProps) {
  return (
    <section {...props} className={classNames('ds-page-section', className)} data-variant={variant}>
      <div className="ds-page-section__header">
        <h2 className="ds-page-section__title">{title}</h2>
        {end ? <div className="ds-page-section__end">{end}</div> : null}
      </div>
      {children}
    </section>
  );
}
