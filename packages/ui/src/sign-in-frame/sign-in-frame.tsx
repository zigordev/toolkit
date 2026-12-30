import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type SignInFrameProps = Omit<
  ComponentPropsWithRef<'div'>,
  'className' | 'title' | 'children'
> & {
  title: ReactNode;
  logo?: ReactNode;
  description?: ReactNode;
  foot?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function SignInFrame({
  title,
  logo,
  description,
  foot,
  className,
  children,
  ...props
}: SignInFrameProps) {
  return (
    <div {...props} className={classNames('ds-sign-in-frame', className)}>
      <div className="ds-sign-in-frame__head">
        {logo ? <div className="ds-sign-in-frame__logo">{logo}</div> : null}
        <h1 className="ds-sign-in-frame__title">{title}</h1>
        {description ? <p className="ds-sign-in-frame__description">{description}</p> : null}
      </div>
      <div className="ds-sign-in-frame__card">{children}</div>
      {foot ? <p className="ds-sign-in-frame__foot">{foot}</p> : null}
    </div>
  );
}
