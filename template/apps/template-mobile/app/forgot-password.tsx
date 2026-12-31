import { Alert, Button, TextField, TextLink } from '@zigordev/ui-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { emailClient } from '../src/auth-client.native';
import { useForm } from '../src/form.native';
import { emailFields } from '../src/forms';
import { webPath } from '../src/locale';
import { requestPasswordReset } from '../src/sign-in';
import { Problem, SignInScreen } from '../src/sign-in-screen.native';
import { fieldText, problemText } from '../src/texts';

export default function ForgotPassword() {
  const t = useTranslations();
  const locale = useLocale();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const form = useForm(emailFields, { email }, async (values) => {
    const result = await requestPasswordReset(
      emailClient,
      values,
      webPath('/reset-password', locale)
    );
    setSent(result === 'sent');
    return result === 'sent' ? null : problemText(t, result, t('forgotPassword.failed'));
  });

  return (
    <SignInScreen
      next={next}
      title={t('forgotPassword.title')}
      description={sent ? undefined : t('forgotPassword.about')}
      foot={
        <TextLink
          before={t('forgotPassword.remembered')}
          align="center"
          onPress={() => router.dismissTo({ pathname: '/sign-in', params: { next } })}
          testID="to-sign-in"
        >
          {t('forgotPassword.signIn')}
        </TextLink>
      }
    >
      {sent ? (
        <Alert tone="success" testID="sent">
          {t('forgotPassword.sent')}
        </Alert>
      ) : (
        <>
          <TextField
            label={t('forgotPassword.email')}
            value={email}
            onChangeText={setEmail}
            error={fieldText(t, form.problems.email)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="username"
            returnKeyType="send"
            onSubmitEditing={form.submit}
            testID="email"
          />
          <Button size="lg" loading={form.busy} onPress={form.submit} testID="send">
            {t('forgotPassword.submit')}
          </Button>
          <Problem message={form.message} />
        </>
      )}
    </SignInScreen>
  );
}
