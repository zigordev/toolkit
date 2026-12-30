'use client';

import { GoogleButton } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { getAuthClient } from '../../../lib/auth-client.ts';
import { localized } from '../../../lib/navigate.ts';
import { useProblemText } from '../../../lib/problems.ts';
import { signInWithGoogle } from '../../../lib/sign-in.ts';

export interface GoogleProps {
  readonly next: string;
  readonly onProblem: (message: string | null) => void;
}

export function Google({ next, onProblem }: GoogleProps) {
  const t = useTranslations('signIn');
  const problemText = useProblemText();

  async function start() {
    const problem = await signInWithGoogle(getAuthClient(), localized(next));
    onProblem(problem === null ? null : problemText(problem, t('googleFailed')));
  }

  return <GoogleButton onClick={start}>{t('google')}</GoogleButton>;
}
