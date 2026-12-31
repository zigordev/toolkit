'use client';

import { Alert, Button, TextField } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { getAuthClient } from '../../../../lib/auth-client.ts';
import { useEarlyPress } from '../../../../lib/early-press.client.ts';
import { useFieldError } from '../../../../lib/field-errors.ts';
import { emailFields, zodResolver } from '../../../../lib/forms.ts';
import { localized } from '../../../../lib/navigate.ts';
import { withNext } from '../../../../lib/paths.ts';
import { useProblemText } from '../../../../lib/problems.ts';
import { requestPasswordReset } from '../../../../lib/sign-in.ts';
import styles from '../../forms.module.css';

export function ForgotPasswordForm({ next }: { readonly next: string }) {
  const t = useTranslations('forgotPassword');
  const problemText = useProblemText();
  const fieldError = useFieldError();
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({ resolver: zodResolver(emailFields), defaultValues: { email: '' } });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = handleSubmit(async (values) => {
    const problem = await requestPasswordReset(
      getAuthClient(),
      values,
      localized(withNext('/reset-password', next))
    );
    setSent(problem === null);
    setMessage(problem === null ? null : problemText(problem, t('failed')));
  });
  const early = useEarlyPress(form, submit);

  if (sent) {
    return <Alert tone="success">{t('sent')}</Alert>;
  }
  return (
    <>
      <p>{t('about')}</p>
      <form className={styles.form} action={early} onSubmit={submit} noValidate>
        <TextField
          label={t('email')}
          type="email"
          autoComplete="email"
          error={fieldError(errors.email?.message)}
          {...register('email')}
        />
        <Button type="submit" loading={isSubmitting}>
          {t('submit')}
        </Button>
      </form>
      {message === null ? null : <Alert tone="danger">{message}</Alert>}
    </>
  );
}
