import type { ComponentPropsWithRef } from 'react';
import { classNames } from '../internal/class-names.ts';
import { widthOf } from './width-of.ts';

export type MeterProps = Omit<
  ComponentPropsWithRef<'meter'>,
  'value' | 'min' | 'max' | 'low' | 'high' | 'optimum' | 'className' | 'children'
> & {
  value: number;
  max?: number;
  target?: number;
  className?: string;
};

export function Meter({ value, max = 100, target, className, ...props }: MeterProps) {
  return (
    <span className={classNames('ds-progress', className)}>
      <meter {...props} value={value} max={max} className="ds-progress__native" />
      <span className="ds-progress__track">
        <svg className="ds-progress__value" width={widthOf(value, max)} aria-hidden="true" />
      </span>
      {target === undefined ? null : (
        <svg className="ds-progress__target" width={widthOf(target, max)} aria-hidden="true" />
      )}
    </span>
  );
}
