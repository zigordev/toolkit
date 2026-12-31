import { classNames } from '../internal/class-names.ts';

export interface BadgeProps {
  readonly count?: number | undefined;
  readonly max?: number;
  readonly className?: string;
}

export function showsBadge(count: number | undefined): boolean {
  return count === undefined || count > 0;
}

export function badgeText(count: number, max: number): string {
  return count > max ? `${max}+` : String(count);
}

export function Badge({ count, max = 99, className }: BadgeProps) {
  if (!showsBadge(count)) return null;
  return (
    <span
      className={classNames('ds-badge', className)}
      data-kind={count === undefined ? 'dot' : 'count'}
      aria-hidden="true"
    >
      {count === undefined ? null : badgeText(count, max)}
    </span>
  );
}
