import type { ComponentPropsWithRef } from 'react';
import { classNames } from '../internal/class-names.ts';

export type SwitchProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'aria-checked' | 'className' | 'children'
> & {
  className?: string;
};

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <span className={classNames('ds-switch', className)}>
      {/* biome-ignore lint/a11y/useAriaPropsForRole: ARIA in HTML forbids aria-checked on a checkbox input, which states its checked value itself */}
      <input {...props} type="checkbox" role="switch" className="ds-switch__input" />
      <span className="ds-switch__thumb" />
    </span>
  );
}
