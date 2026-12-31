'use client';

import { Alert, Button, Divider, TextField } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { getAuthClient } from '../../../../lib/auth-client.ts';
import { useEarlyPress } from '../../../../lib/early-press.client.ts';
import { useFieldError } from '../../../../lib/field-errors.ts';
import { passwordLength, signUpFields, zodResolver } from '../../../../lib/forms.ts';
import { localized } from '../../../../lib/navigate.ts';
import { useProblemText } from '../../../../lib/problems.ts';
import { signUp } from '../../../../lib/sign-in.ts';
import styles from '../../forms.module.css';
import { Google } from '../google.client.tsx';

export function SignUpForm({ next }: { readonly next: string }) {
  const t = useTranslations('signUp');
  const problemText = useProblemText();
  const fieldError = useFieldError();
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(signUpFields),
    defaultValues: { name: '', email: '', password: '' },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = handleSubmit(async (values) => {
    const problem = await signUp(getAuthClient(), values, localized(next));
    setSent(problem === null);
    setMessage(problem === null ? null : problemText(problem, t('failed')));
  });
  const early = useEarlyPress(form, submit);

  if (sent) {
    return <Alert tone="success">{t('sent')}</Alert>;
  }
  return (
    <>
      <Google next={next} onProblem={setMessage} />
      <Divider>{t('or')}</Divider>
      <form className={styles.form} action={early} onSubmit={submit} noValidate>
        <TextField
          label={t('name')}
          autoComplete="name"
          error={fieldError(errors.name?.message)}
          {...register('name')}
        />
        <TextField
          label={t('email')}
          type="email"
          autoComplete="email"
          error={fieldError(errors.email?.message)}
          {...register('email')}
        />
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
