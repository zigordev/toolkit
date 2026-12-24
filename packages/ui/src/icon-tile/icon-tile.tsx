import { Icon, type IconName } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';

export interface IconTileIconProps {
  readonly name: IconName;
  readonly src?: never;
  readonly className?: string;
}

export interface IconTileLogoProps {
  readonly src: string;
  readonly name?: never;
  readonly className?: string;
}

export type IconTileProps = IconTileIconProps | IconTileLogoProps;

export function IconTile({ name, src, className }: IconTileProps) {
  return name === undefined ? (
    <img
      className={classNames('ds-icon-tile', className)}
      src={src}
      alt=""
      width={40}
      height={40}
      loading="lazy"
      data-logo=""
    />
  ) : (
    <span className={classNames('ds-icon-tile', className)} aria-hidden="true">
      <Icon name={name} />
    </span>
  );
}
