'use client';

import { CSPProvider } from '@base-ui/react/csp-provider';
import { Field } from '@base-ui/react/field';
import { Select as Base } from '@base-ui/react/select';
import { type ReactNode, type Ref, useId, useRef } from 'react';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { useInTheBrowser } from '../internal/use-in-the-browser.ts';

export interface SelectOption<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
  readonly lead?: ReactNode;
  readonly disabled?: boolean;
}

export interface SelectProps<Value extends string = string> {
  readonly label: ReactNode;
  readonly options: readonly SelectOption<Value>[];
  readonly value?: Value | null;
  readonly defaultValue?: Value | null;
  readonly onValueChange?: (value: Value | null) => void;
  readonly placeholder?: ReactNode;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
  readonly name?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly ref?: Ref<HTMLButtonElement>;
}

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

function Shown<Value extends string>({
  option,
  placeholder,
}: {
  option: SelectOption<Value> | undefined;
  placeholder: ReactNode;
}) {
  if (option === undefined) {
    return <span className="ds-select__text">{placeholder}</span>;
  }
  return (
    <>
      {filled(option.lead) ? <span className="ds-select__lead">{option.lead}</span> : null}
      <span className="ds-select__text">{option.label}</span>
    </>
  );
}

export function Select<Value extends string = string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  description,
  error,
  name,
  required,
  disabled = false,
  className,
  ref,
}: SelectProps<Value>) {
  const live = useInTheBrowser();
  const holder = useRef<HTMLSpanElement>(null);
  const id = useId();
  const labelId = `${id}label`;
  const descriptionId = `${id}description`;
  const errorId = `${id}error`;
  const invalid = filled(error);
  const find = (chosen: Value | null | undefined) =>
    options.find((option) => option.value === chosen);

  const control = live ? (
    <CSPProvider disableStyleElements>
      <Base.Root<Value>
        items={options.map((option) => ({ value: option.value, label: option.label }))}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(chosen) => onValueChange?.(chosen)}
        name={name}
        required={required}
        disabled={disabled}
      >
        <Base.Trigger ref={ref} className="ds-field__control ds-select__trigger">
          <Base.Value className="ds-select__value">
            {(chosen: Value | null) => <Shown option={find(chosen)} placeholder={placeholder} />}
          </Base.Value>
          <Base.Icon className="ds-select__icon">
            <Icon name="chevron-down" />
          </Base.Icon>
        </Base.Trigger>
        <span ref={holder} className="ds-select__holder" />
        <Base.Portal container={holder}>
          <Base.Positioner
            className="ds-select__positioner"
            positionMethod="fixed"
            alignItemWithTrigger={false}
            side="bottom"
            align="start"
            sideOffset={4}
            collisionPadding={8}
          >
            <Base.Popup className="ds-select__popup">
              <Base.List className="ds-select__list">
                {options.map((option) => (
                  <Base.Item
                    key={option.value}
                    value={option.value}
                    label={option.label}
                    disabled={option.disabled ?? false}
                    className="ds-select__item"
                  >
                    <Base.ItemIndicator className="ds-select__check">
                      <Icon name="check" />
                    </Base.ItemIndicator>
                    <div className="ds-select__option">
                      {filled(option.lead) ? (
                        <span className="ds-select__lead">{option.lead}</span>
                      ) : null}
                      <Base.ItemText className="ds-select__item-text">{option.label}</Base.ItemText>
                    </div>
                  </Base.Item>
                ))}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </CSPProvider>
  ) : (
    <ServerTrigger
      option={find(value === undefined ? defaultValue : value)}
      placeholder={placeholder}
      labelId={labelId}
      describedBy={
        [description ? descriptionId : null, invalid ? errorId : null]
          .filter((part) => part !== null)
          .join(' ') || undefined
      }
      invalid={invalid}
      disabled={disabled}
    />
  );

  return (
    <Field.Root
      className={classNames('ds-field', 'ds-select', className)}
      invalid={invalid}
      disabled={disabled}
    >
      <Field.Label id={labelId} className="ds-field__label" nativeLabel={false} render={<div />}>
        {label}
      </Field.Label>
      {control}
      {description ? (
        <Field.Description id={descriptionId} className="ds-field__description">
          {description}
        </Field.Description>
      ) : null}
      {invalid ? (
        <Field.Error id={errorId} className="ds-field__error" match>
          {error}
        </Field.Error>
      ) : null}
    </Field.Root>
  );
}

function ServerTrigger<Value extends string>({
  option,
  placeholder,
  labelId,
  describedBy,
  invalid,
  disabled,
}: {
  option: SelectOption<Value> | undefined;
  placeholder: ReactNode;
  labelId: string;
  describedBy: string | undefined;
  invalid: boolean;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded="false"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      disabled={disabled}
      className="ds-field__control ds-select__trigger"
      data-invalid={invalid ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-placeholder={option === undefined ? '' : undefined}
    >
      <span className="ds-select__value" data-placeholder={option === undefined ? '' : undefined}>
        <Shown option={option} placeholder={placeholder} />
      </span>
      <span className="ds-select__icon" aria-hidden="true">
        <Icon name="chevron-down" />
      </span>
    </button>
  );
}
