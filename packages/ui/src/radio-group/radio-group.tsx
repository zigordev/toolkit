import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type RadioGroupColumns = 1 | 2;

type GroupProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'className' | 'children' | 'aria-label' | 'aria-labelledby'
> & {
  columns?: RadioGroupColumns;
  className?: string;
  children: ReactNode;
};

export type RadioGroupProps = GroupProps &
  (
    | { label: ReactNode; 'aria-label'?: never; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label': string; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label'?: never; 'aria-labelledby': string }
  );

type RadioInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'className' | 'children' | 'title'
>;

export type RadioCardProps = RadioInputProps & {
  lead?: ReactNode;
  className?: string;
  children: ReactNode;
};

export type RadioRowProps = RadioInputProps & {
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
};

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

export function RadioGroup({ label, columns = 1, className, children, ...props }: RadioGroupProps) {
  return (
    <fieldset {...props} className={classNames('ds-radio-group', className)}>
      {filled(label) ? <legend className="ds-radio-group__label">{label}</legend> : null}
      <div className="ds-radio-group__options" data-columns={columns}>
        {children}
      </div>
    </fieldset>
  );
}

export function RadioCard({ lead, className, children, ...props }: RadioCardProps) {
  return (
    <label className={classNames('ds-radio-card', className)}>
      <input {...props} type="radio" className="ds-radio-card__input" />
      <span className="ds-radio-card__box" />
      {filled(lead) ? (
        <span className="ds-radio-card__lead" aria-hidden="true">
          {lead}
        </span>
      ) : null}
      <span className="ds-radio-card__title">{children}</span>
    </label>
  );
}

export function RadioRow({ title, lead, className, ...props }: RadioRowProps) {
  return (
    <li className="ds-list__item">
      <label className={classNames('ds-list-row', 'ds-radio-row', className)}>
        <input {...props} type="radio" className="ds-radio-row__input" />
        {filled(lead) ? (
          <span className="ds-list-row__lead" aria-hidden="true">
            {lead}
          </span>
        ) : null}
        <span className="ds-list-row__text">
          <span className="ds-list-row__title">{title}</span>
        </span>
      </label>
    </li>
  );
}
