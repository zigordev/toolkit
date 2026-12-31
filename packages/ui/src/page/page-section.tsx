'use client';

import { type ComponentPropsWithRef, type ReactNode, useId } from 'react';
import { classNames } from '../internal/class-names.ts';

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

export function PageSection({
  title,
  variant = 'title',
  layout = 'stack',
  size = 'md',
  end,
  className,
  children,
  'aria-labelledby': labelledBy,
  ...props
}: PageSectionProps) {
  const titleId = useId();
  const aside = layout === 'aside';
  return (
    <section
      {...props}
      aria-labelledby={labelledBy ?? (props['aria-label'] ? undefined : titleId)}
      className={classNames('ds-page-section', className)}
      data-variant={variant}
      data-layout={aside ? 'aside' : undefined}
      data-size={size === 'lg' ? 'lg' : undefined}
    >
      <div className="ds-page-section__header">
        <h2 className="ds-page-section__title" id={titleId}>
          {title}
        </h2>
        {end ? <div className="ds-page-section__end">{end}</div> : null}
      </div>
      {aside ? <div className="ds-page-section__body">{children}</div> : children}
    </section>
  );
}
