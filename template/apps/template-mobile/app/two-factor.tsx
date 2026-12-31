import { Button, Checkbox, TextField } from '@zigordev/ui-native';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { authClient } from '../src/auth-client.native';
import { useForm } from '../src/form.native';
import { codeFields } from '../src/forms';
import { openApp } from '../src/navigate.native';
import { verifyCode } from '../src/sign-in';
import { Problem, SignInScreen } from '../src/sign-in-screen.native';
import { fieldText, problemText } from '../src/texts';

const trustedDays = 30;

export default function TwoFactor() {
  const t = useTranslations();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [code, setCode] = useState('');
  const [trust, setTrust] = useState(false);
  const form = useForm(codeFields, { code, trust }, async (values) => {
    const result = await verifyCode(authClient, values);
    if (result === 'signed-in') {
      openApp(next);
      return null;
    }
    return problemText(t, result, t('twoFactor.failed'));
  });

  return (
    <SignInScreen next={next} title={t('twoFactor.title')}>
      <TextField
        label={t('twoFactor.code')}
        value={code}
        onChangeText={setCode}
        error={fieldText(t, form.problems.code)}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        returnKeyType="go"
        onSubmitEditing={form.submit}
        testID="code"
      />
      <Checkbox
        label={t('twoFactor.trust', { days: trustedDays })}
        checked={trust}
        onChange={setTrust}
        testID="trust"
      />
      <Button size="lg" loading={form.busy} onPress={form.submit} testID="verify">
        {t('twoFactor.submit')}
      </Button>
      <Problem message={form.message} />
    </SignInScreen>
  );
}
