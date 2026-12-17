'use client';

import { type ReactNode, useId } from 'react';
import { classNames } from '../internal/class-names.ts';
import { Switch, type SwitchProps } from './switch.tsx';

export type SwitchRowProps = Omit<SwitchProps, 'className' | 'aria-label' | 'aria-labelledby'> & {
  title: ReactNode;
  detail?: ReactNode;
  className?: string;
};

export function SwitchRow({
  title,
  detail,
  className,
  id,
  'aria-describedby': describedBy,
  ...props
}: SwitchRowProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const titleId = `${inputId}-title`;
  const detailId =
    detail === undefined || detail === null || detail === false ? undefined : `${inputId}-detail`;
  const descriptions = [describedBy, detailId].filter(Boolean).join(' ');
  return (
    <li className="ds-list__item">
      <label className={classNames('ds-list-row', className)} htmlFor={inputId}>
        <span className="ds-list-row__text">
          <span className="ds-list-row__title" id={titleId}>
            {title}
          </span>
          {detailId ? (
            <span className="ds-list-row__detail" id={detailId}>
              {detail}
            </span>
          ) : null}
        </span>
        <span className="ds-list-row__end">
          <Switch
            {...props}
            id={inputId}
            aria-labelledby={titleId}
            aria-describedby={descriptions === '' ? undefined : descriptions}
          />
        </span>
      </label>
    </li>
  );
}
