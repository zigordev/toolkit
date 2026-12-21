import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type ProseProps = Omit<ComponentPropsWithRef<'div'>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

export function Prose({ className, children, ...props }: ProseProps) {
  return (
    <div {...props} className={classNames('ds-prose', className)}>
      {children}
    </div>
  );
}
