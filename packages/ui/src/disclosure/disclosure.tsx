import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';

export type DisclosureProps = Omit<
  ComponentPropsWithRef<'details'>,
  'className' | 'title' | 'children'
> & {
  title: ReactNode;
  end?: ReactNode;
  className?: string;
  children: ReactNode;
};

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

export function Disclosure({ title, end, className, children, ...props }: DisclosureProps) {
  return (
    <details {...props} className={classNames('ds-disclosure', className)}>
      <summary className="ds-disclosure__summary">
        <span className="ds-disclosure__title">{title}</span>
        {filled(end) ? <span className="ds-disclosure__end">{end}</span> : null}
        <span className="ds-disclosure__icon" aria-hidden="true">
          <Icon name="chevron-down" />
        </span>
      </summary>
      <div className="ds-disclosure__body">{children}</div>
    </details>
  );
}
