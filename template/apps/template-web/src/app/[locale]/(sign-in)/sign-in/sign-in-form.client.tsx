'use client';

import { Alert, Button, Divider, Icon, TextField } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { getAuthClient } from '../../../../lib/auth-client.ts';
import { useEarlyPress } from '../../../../lib/early-press.client.ts';
import { useFieldError } from '../../../../lib/field-errors.ts';
import { signInFields, zodResolver } from '../../../../lib/forms.ts';
import { Link } from '../../../../lib/link.ts';
import { go, localized } from '../../../../lib/navigate.ts';
import { withNext } from '../../../../lib/paths.ts';
import { useProblemText } from '../../../../lib/problems.ts';
import { signInWithPasskey, signInWithPassword } from '../../../../lib/sign-in.ts';
import styles from '../../forms.module.css';
import { Google } from '../google.client.tsx';

export function SignInForm({ next }: { readonly next: string }) {
  const t = useTranslations('signIn');
  const problemText = useProblemText();
  const fieldError = useFieldError();
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(signInFields),
    defaultValues: { email: '', password: '' },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const withPassword = handleSubmit(async (values) => {
    const problem = await signInWithPassword(getAuthClient(), values, localized(next));
    setMessage(problem === null ? null : problemText(problem, t('failed')));
  });
  const early = useEarlyPress(form, withPassword);

  async function withPasskey() {
    const problem = await signInWithPasskey(getAuthClient(), next, go);
    setMessage(problem === null ? null : problemText(problem, t('passkeyFailed')));
  }

  return (
    <>
      <div className={styles.choices}>
        <Google next={next} onProblem={setMessage} />
        <Button
          variant="outline"
          tone="neutral"
          startIcon={<Icon name="key-round" />}
          onClick={withPasskey}
        >
          {t('passkey')}
        </Button>
      </div>
      <Divider>{t('or')}</Divider>
      <form className={styles.form} action={early} onSubmit={withPassword} noValidate>
        <TextField
          label={t('email')}
          type="email"
          autoComplete="username webauthn"
          error={fieldError(errors.email?.message)}
          {...register('email')}
        />
        <TextField
          label={t('password')}
          labelEnd={<Link href={withNext('/forgot-password', next)}>{t('forgot')}</Link>}
          type="password"
          autoComplete="current-password"
          error={fieldError(errors.password?.message)}
          {...register('password')}
        />
        <Button type="submit" loading={isSubmitting}>
          {t('submit')}
        </Button>
      </form>
      {message === null ? null : <Alert tone="danger">{message}</Alert>}
    </>
  );
}
