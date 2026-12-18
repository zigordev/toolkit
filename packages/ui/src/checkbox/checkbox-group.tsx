'use client';

import { type ComponentPropsWithRef, type ReactNode, useId } from 'react';
import { classNames } from '../internal/class-names.ts';

export type CheckboxGroupColumns = 1 | 2;

type GroupProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'className' | 'children' | 'aria-label' | 'aria-labelledby'
> & {
  columns?: CheckboxGroupColumns;
  description?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
};

export type CheckboxGroupProps = GroupProps &
  (
    | { label: ReactNode; 'aria-label'?: never; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label': string; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label'?: never; 'aria-labelledby': string }
  );

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

export function CheckboxGroup({
  label,
  columns = 1,
  description,
  error,
  className,
  children,
  id,
  'aria-describedby': describedBy,
  ...props
}: CheckboxGroupProps) {
  const generated = useId();
  const groupId = id ?? generated;
  const descriptionId = filled(description) ? `${groupId}-description` : undefined;
  const errorId = filled(error) ? `${groupId}-error` : undefined;
  const descriptions = [describedBy, descriptionId, errorId].filter(Boolean).join(' ');
  return (
    <fieldset
      {...props}
      id={id}
      className={classNames('ds-checkbox-group', className)}
      aria-describedby={descriptions === '' ? undefined : descriptions}
    >
      {filled(label) ? <legend className="ds-checkbox-group__label">{label}</legend> : null}
      <div className="ds-checkbox-group__options" data-columns={columns}>
        {children}
      </div>
      {descriptionId ? (
        <p className="ds-field__description" id={descriptionId}>
          {description}
        </p>
      ) : null}
      {errorId ? (
        <p className="ds-field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
