'use client';

import { Alert, Button, LinkButton, TextField } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { getAuthClient } from '../../../../lib/auth-client.ts';
import { useEarlyPress } from '../../../../lib/early-press.client.ts';
import { useFieldError } from '../../../../lib/field-errors.ts';
import { newPasswordFields, passwordLength, zodResolver } from '../../../../lib/forms.ts';
import { Link } from '../../../../lib/link.ts';
import { withNext } from '../../../../lib/paths.ts';
import { useProblemText } from '../../../../lib/problems.ts';
import { resetPassword } from '../../../../lib/sign-in.ts';
import styles from '../../forms.module.css';
import { OldLink } from './old-link.tsx';

export interface ResetPasswordFormProps {
  readonly token: string;
  readonly next: string;
}

export function ResetPasswordForm({ token, next }: ResetPasswordFormProps) {
  const t = useTranslations('resetPassword');
  const problemText = useProblemText();
  const fieldError = useFieldError();
  const [outcome, setOutcome] = useState<'changed' | 'old-link' | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(newPasswordFields),
    defaultValues: { password: '' },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = handleSubmit(async (values) => {
    const result = await resetPassword(getAuthClient(), values, token);
    if (result === 'changed' || result === 'old-link') {
      setOutcome(result);
    } else {
      setMessage(problemText(result, t('failed')));
    }
  });
  const early = useEarlyPress(form, submit);

  if (outcome === 'old-link') {
    return <OldLink next={next} />;
  }
  if (outcome === 'changed') {
    return (
      <>
        <Alert tone="success">{t('changed')}</Alert>
        <LinkButton render={<Link href={withNext('/sign-in', next)} />}>{t('signIn')}</LinkButton>
      </>
    );
  }
  return (
    <>
      <form className={styles.form} action={early} onSubmit={submit} noValidate>
        <TextField
          label={t('password')}
          description={t('passwordHint', {
            min: passwordLength.shortest,
            max: passwordLength.longest,
          })}
          type="password"
          autoComplete="new-password"
          minLength={passwordLength.shortest}
          maxLength={passwordLength.longest}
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
