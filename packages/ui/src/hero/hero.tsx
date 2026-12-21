import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type HeroProps = Omit<
  ComponentPropsWithRef<'section'>,
  'className' | 'title' | 'children'
> & {
  title: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  search?: ReactNode;
  actions?: ReactNode;
  lead?: ReactNode;
  media?: ReactNode;
  align?: 'start' | 'center';
  className?: string;
};

export function Hero({
  title,
  label,
  description,
  search,
  actions,
  lead,
  media,
  align = 'start',
  className,
  ...props
}: HeroProps) {
  return (
    <section
      {...props}
      className={classNames('ds-hero', className)}
      data-align={align === 'center' ? 'center' : undefined}
    >
      <div className="ds-hero__text">
        {lead ? <div className="ds-hero__lead">{lead}</div> : null}
        {label ? <p className="ds-hero__label">{label}</p> : null}
        <h1 className="ds-hero__title">{title}</h1>
        {description ? <p className="ds-hero__description">{description}</p> : null}
        {search ? <div className="ds-hero__search">{search}</div> : null}
        {actions ? <div className="ds-hero__actions">{actions}</div> : null}
      </div>
      {media ? <div className="ds-hero__media">{media}</div> : null}
    </section>
  );
}
