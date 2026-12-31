import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';

export interface MovementProps {
  readonly by: number;
  readonly label: string;
  readonly className?: string;
}

const marks = {
  up: 'arrow-up',
  down: 'arrow-down',
  none: 'minus',
} as const;

export function Movement({ by, label, className }: MovementProps) {
  const direction = by > 0 ? 'up' : by < 0 ? 'down' : 'none';
  return (
    <span className={classNames('ds-movement', className)} data-direction={direction}>
      <span className="ds-movement__mark" aria-hidden="true">
        <Icon name={marks[direction]} />
        {direction === 'none' ? null : Math.abs(by)}
      </span>
      <span className="ds-visually-hidden">{label}</span>
    </span>
  );
}
