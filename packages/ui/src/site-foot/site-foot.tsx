import type { ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export interface SiteFootProps {
  readonly start: ReactNode;
  readonly end?: ReactNode;
  readonly className?: string;
}

export function SiteFoot({ start, end, className }: SiteFootProps) {
  return (
    <footer className={classNames('ds-site-foot', className)}>
      <div className="ds-site-foot__start">{start}</div>
      {end ? <div className="ds-site-foot__end">{end}</div> : null}
    </footer>
  );
}
