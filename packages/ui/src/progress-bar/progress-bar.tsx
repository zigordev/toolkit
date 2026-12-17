import type { ComponentPropsWithRef } from 'react';
import { classNames } from '../internal/class-names.ts';
import { widthOf } from './width-of.ts';

export type ProgressBarProps = Omit<
  ComponentPropsWithRef<'progress'>,
  'value' | 'max' | 'className' | 'children'
> & {
  value: number;
  max?: number;
  className?: string;
};

export function ProgressBar({ value, max = 100, className, ...props }: ProgressBarProps) {
  return (
    <span className={classNames('ds-progress', className)}>
      <progress {...props} value={value} max={max} className="ds-progress__native" />
      <span className="ds-progress__track">
        <svg className="ds-progress__value" width={widthOf(value, max)} aria-hidden="true" />
      </span>
    </span>
  );
}
