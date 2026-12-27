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

export type PageSectionVariant = 'title' | 'label';

export type PageSectionLayout = 'stack' | 'aside';

export type PageSectionSize = 'md' | 'lg';

export type PageSectionProps = Omit<ComponentPropsWithRef<'section'>, 'className' | 'title'> & {
  title: ReactNode;
  variant?: PageSectionVariant;
  layout?: PageSectionLayout;
  size?: PageSectionSize;
  end?: ReactNode;
  className?: string;
  children?: ReactNode;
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

export function PageSection({
  title,
  variant = 'title',
  layout = 'stack',
  size = 'md',
  end,
  className,
  children,
  ...props
}: PageSectionProps) {
  const aside = layout === 'aside';
  return (
    <section
      {...props}
      className={classNames('ds-page-section', className)}
      data-variant={variant}
      data-layout={aside ? 'aside' : undefined}
      data-size={size === 'lg' ? 'lg' : undefined}
    >
      <div className="ds-page-section__header">
        <h2 className="ds-page-section__title">{title}</h2>
        {end ? <div className="ds-page-section__end">{end}</div> : null}
      </div>
      {aside ? <div className="ds-page-section__body">{children}</div> : children}
    </section>
  );
}
