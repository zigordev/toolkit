'use client';

import { NumberField } from '@base-ui/react/number-field';
import type { Ref } from 'react';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { useInTheBrowser } from '../internal/use-in-the-browser.ts';
import { NumberInput } from './number-input.tsx';
import { useSelectOnFocus } from './use-select-on-focus.ts';

export type NumberStepperSize = 'sm' | 'md';

export interface NumberStepperProps {
  readonly label: string;
  readonly decrementLabel: string;
  readonly incrementLabel: string;
  readonly value?: number | null;
  readonly defaultValue?: number | null;
  readonly onValueChange?: (value: number | null) => void;
  readonly onValueCommitted?: (value: number | null) => void;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly format?: Intl.NumberFormatOptions;
  readonly locale?: string;
  readonly placeholder?: string;
  readonly size?: NumberStepperSize;
  readonly name?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
  readonly className?: string;
  readonly ref?: Ref<HTMLInputElement>;
}

const wholeNumbers: Intl.NumberFormatOptions = { maximumFractionDigits: 0 };

function look(size: NumberStepperSize) {
  return {
    className: 'ds-button ds-number-stepper__button',
    'data-variant': 'outline',
    'data-tone': 'neutral',
    'data-size': size,
    'data-icon-only': '',
  };
}

function face(name: 'minus' | 'plus') {
  return (
    <span className="ds-button__icon" aria-hidden="true">
      <Icon name={name} />
    </span>
  );
}

export function NumberStepper({
  label,
  decrementLabel,
  incrementLabel,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min,
  max,
  step = 1,
  format,
  locale,
  placeholder,
  size = 'md',
  name,
  required,
  disabled = false,
  readOnly = false,
  className,
  ref,
}: NumberStepperProps) {
  const live = useInTheBrowser();
  const selectOnFocus = useSelectOnFocus();
  const shape = format ?? (Number.isInteger(step) ? wholeNumbers : undefined);

  if (live) {
    return (
      <div className={classNames('ds-number-stepper', className)} data-size={size}>
        <NumberField.Root
          className="ds-number-stepper__group"
          render={<fieldset />}
          aria-label={label}
          value={value}
          defaultValue={defaultValue ?? undefined}
          onValueChange={(next) => onValueChange?.(next)}
          onValueCommitted={(next) => onValueCommitted?.(next)}
          min={min}
          max={max}
          step={step}
          smallStep={step}
          largeStep={step * 10}
          format={shape}
          locale={locale}
          name={name}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
        >
          <NumberField.Decrement {...look(size)} aria-label={decrementLabel}>
            {face('minus')}
          </NumberField.Decrement>
          <NumberField.Input
            ref={ref}
            className="ds-number-stepper__input"
            aria-label={label}
            aria-roledescription={undefined}
            placeholder={placeholder}
            render={<NumberInput locale={locale} format={shape} />}
            {...selectOnFocus}
          />
          <NumberField.Increment {...look(size)} aria-label={incrementLabel}>
            {face('plus')}
          </NumberField.Increment>
        </NumberField.Root>
      </div>
    );
  }

  const first = value === undefined ? defaultValue : value;
  const known = first !== undefined && first !== null;
  const shown = known ? new Intl.NumberFormat(locale, shape).format(first) : '';
  const atMin = known && min !== undefined && first <= min;
  const atMax = known && max !== undefined && first >= max;

  return (
    <div className={classNames('ds-number-stepper', className)} data-size={size}>
      <fieldset className="ds-number-stepper__group" aria-label={label}>
        <button
          type="button"
          tabIndex={-1}
          {...look(size)}
          aria-label={decrementLabel}
          aria-disabled={readOnly || undefined}
          disabled={disabled || atMin}
        >
          {face('minus')}
        </button>
        <input
          ref={ref}
          className="ds-number-stepper__input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={label}
          value={shown}
          placeholder={placeholder}
          readOnly
          disabled={disabled}
        />
        <button
          type="button"
          tabIndex={-1}
          {...look(size)}
          aria-label={incrementLabel}
          aria-disabled={readOnly || undefined}
          disabled={disabled || atMax}
        >
          {face('plus')}
        </button>
      </fieldset>
    </div>
  );
}
