import { SignInFrame } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '../../../lib/link.ts';
import { Logo } from '../logo.tsx';

export interface FrameProps {
  readonly title: string;
  readonly foot?: ReactNode;
  readonly children: ReactNode;
}

export function Frame({ title, foot, children }: FrameProps) {
  const t = useTranslations('app');
  return (
    <SignInFrame
      logo={
        <Link href="/" aria-label={t('home')}>
          <Logo size={56} />
        </Link>
      }
      title={title}
      foot={foot}
    >
      {children}
    </SignInFrame>
  );
}
