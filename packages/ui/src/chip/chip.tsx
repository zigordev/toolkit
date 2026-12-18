import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';

export type ChipProps = Omit<ComponentPropsWithRef<'button'>, 'className' | 'children'> & {
  lead?: ReactNode;
  className?: string;
  children: ReactNode;
};

export type ToggleChipType = 'checkbox' | 'radio';

export type ToggleChipProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'className' | 'children'
> & {
  type?: ToggleChipType;
  lead?: ReactNode;
  className?: string;
  children: ReactNode;
};

type GroupProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'className' | 'children' | 'aria-label' | 'aria-labelledby'
> & {
  className?: string;
  children: ReactNode;
};

export type ChipGroupProps = GroupProps &
  (
    | { label: ReactNode; 'aria-label'?: never; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label': string; 'aria-labelledby'?: never }
    | { label?: never; 'aria-label'?: never; 'aria-labelledby': string }
  );

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

function Lead({ lead }: { lead: ReactNode }) {
  return filled(lead) ? (
    <span className="ds-chip__lead" aria-hidden="true">
      {lead}
    </span>
  ) : null;
}

export function Chip({ lead, className, children, type = 'button', ...props }: ChipProps) {
  return (
    <button {...props} type={type} className={classNames('ds-chip', className)}>
      <Lead lead={lead} />
      <span className="ds-chip__label">{children}</span>
    </button>
  );
}

export function ToggleChip({
  type = 'checkbox',
  lead,
  className,
  children,
  ...props
}: ToggleChipProps) {
  return (
    <label className={classNames('ds-chip', 'ds-toggle-chip', className)}>
      <input {...props} type={type} className="ds-toggle-chip__input" />
      <span className="ds-toggle-chip__check" aria-hidden="true">
        <Icon name="check" />
      </span>
      <Lead lead={lead} />
      <span className="ds-chip__label">{children}</span>
    </label>
  );
}

export function ChipGroup({ label, className, children, ...props }: ChipGroupProps) {
  return (
    <fieldset {...props} className={classNames('ds-chip-group', className)}>
      {filled(label) ? <legend className="ds-chip-group__label">{label}</legend> : null}
      <div className="ds-chip-group__chips">{children}</div>
    </fieldset>
  );
}
