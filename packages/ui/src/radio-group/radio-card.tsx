'use client';

import { type ComponentPropsWithRef, type ReactNode, useId } from 'react';
import { classNames } from '../internal/class-names.ts';

export type RadioCardProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'className' | 'children' | 'title'
> & {
  lead?: ReactNode;
  detail?: ReactNode;
  className?: string;
  children: ReactNode;
};

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

export function RadioCard({
  lead,
  detail,
  className,
  children,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...props
}: RadioCardProps) {
  const id = useId();
  const [titleId, detailId] = filled(detail) ? [`${id}-title`, `${id}-detail`] : [];
  const descriptions = [describedBy, detailId].filter(Boolean).join(' ');
  return (
    <label className={classNames('ds-radio-card', className)}>
      <input
        {...props}
        type="radio"
        className="ds-radio-card__input"
        aria-labelledby={labelledBy ?? (props['aria-label'] ? undefined : titleId)}
        aria-describedby={descriptions === '' ? undefined : descriptions}
      />
      <span className="ds-radio-card__box" />
      {filled(lead) ? (
        <span className="ds-radio-card__lead" aria-hidden="true">
          {lead}
        </span>
      ) : null}
      <span className="ds-radio-card__text">
        <span className="ds-radio-card__title" id={titleId}>
          {children}
        </span>
        {detailId ? (
          <span className="ds-radio-card__detail" id={detailId}>
            {detail}
          </span>
        ) : null}
      </span>
    </label>
  );
}
