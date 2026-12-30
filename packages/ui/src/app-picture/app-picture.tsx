import type { ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export interface AppPictureProps {
  readonly label: string;
  readonly start: ReactNode;
  readonly end?: ReactNode;
  readonly title?: ReactNode;
  readonly className?: string;
  readonly children: ReactNode;
}

export function AppPicture({ label, start, end, title, className, children }: AppPictureProps) {
  return (
    <div className={classNames('ds-app-picture', className)} role="img" aria-label={label}>
      <div className="ds-app-picture__window" inert>
        <div className="ds-app-picture__bar">
          <div className="ds-app-picture__start">{start}</div>
          {end}
        </div>
        <div className="ds-app-picture__page">
          {title ? <div className="ds-app-picture__title">{title}</div> : null}
          {children}
        </div>
      </div>
    </div>
  );
}
