import type { ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export interface DividerProps {
  readonly className?: string;
  readonly children: ReactNode;
}

export function Divider({ className, children }: DividerProps) {
  return <div className={classNames('ds-divider', className)}>{children}</div>;
}
