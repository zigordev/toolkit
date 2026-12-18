'use client';

import { Field } from '@base-ui/react/field';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

const codeLength = 6;

const boxes = Array.from({ length: codeLength }, (_, index) => index);

type InputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'className' | 'children' | 'type' | 'maxLength' | 'aria-label' | 'aria-labelledby'
> & {
  description?: ReactNode;
  error?: ReactNode;
  className?: string;
};

export type CodeInputProps = InputProps &
  (
    | { label: ReactNode; 'aria-label'?: never; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label': string; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label'?: never; 'aria-labelledby': string }
  );

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

export function CodeInput({ label, description, error, className, ...input }: CodeInputProps) {
  const invalid = filled(error);
  return (
    <Field.Root
      className={classNames('ds-field', 'ds-code-input', className)}
      invalid={invalid}
      disabled={input.disabled ?? false}
    >
      {filled(label) ? <Field.Label className="ds-field__label">{label}</Field.Label> : null}
      <div className="ds-code-input__frame">
        <Field.Control
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          spellCheck={false}
          {...input}
          type="text"
          maxLength={codeLength}
          className="ds-code-input__control"
        />
        {boxes.map((box) => (
          <span key={box} className="ds-code-input__box" />
        ))}
      </div>
      {filled(description) ? (
        <Field.Description className="ds-field__description">{description}</Field.Description>
      ) : null}
      {invalid ? (
        <Field.Error className="ds-field__error" match>
          {error}
        </Field.Error>
      ) : null}
    </Field.Root>
  );
}
