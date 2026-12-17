'use client';

import { Avatar as Base } from '@base-ui/react/avatar';
import type { ReactNode, Ref } from 'react';
import { initialsOf } from '../account-menu/account-menu.tsx';
import { classNames } from '../internal/class-names.ts';

export type AvatarSize = 'sm' | 'md' | 'lg';

export type AvatarShape = 'round' | 'square';

export interface AvatarProps {
  readonly name: string;
  readonly initials?: string;
  readonly label?: string;
  readonly src?: string;
  readonly size?: AvatarSize;
  readonly shape?: AvatarShape;
  readonly className?: string;
  readonly ref?: Ref<HTMLSpanElement>;
}

export function Avatar({
  name,
  initials,
  label,
  src,
  size = 'md',
  shape = 'round',
  className,
  ref,
}: AvatarProps) {
  const named = label !== undefined && label !== '';
  return (
    <Base.Root
      ref={ref}
      className={classNames('ds-avatar', className)}
      data-size={size}
      data-shape={shape}
      role={named ? 'img' : undefined}
      aria-label={named ? label : undefined}
      aria-hidden={named ? undefined : true}
    >
      <Base.Fallback className="ds-avatar__initials" data-initials={initials ?? initialsOf(name)} />
      {src ? <Base.Image className="ds-avatar__photo" src={src} alt="" keepMounted /> : null}
    </Base.Root>
  );
}

export type AvatarGroupSurface = 'raised' | 'page';

export interface AvatarGroupProps {
  readonly label: string;
  readonly surface?: AvatarGroupSurface;
  readonly className?: string;
  readonly children: ReactNode;
}

export function AvatarGroup({ label, surface = 'raised', className, children }: AvatarGroupProps) {
  return (
    <span
      className={classNames('ds-avatar-group', className)}
      role="img"
      aria-label={label}
      data-surface={surface}
    >
      {children}
    </span>
  );
}
