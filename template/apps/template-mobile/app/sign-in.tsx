import { Button, Divider, TextField, TextLink } from '@zigordev/ui-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { useTranslations } from 'use-intl';
import { authClient } from '../src/auth-client.native';
import { useForm } from '../src/form.native';
import { signInFields } from '../src/forms';
import { Google } from '../src/google.native';
import { openApp } from '../src/navigate.native';
import { signInWithPassword } from '../src/sign-in';
import { Problem, SignInScreen } from '../src/sign-in-screen.native';
import { fieldText, problemText } from '../src/texts';

export default function SignIn() {
  const t = useTranslations();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordField = useRef<TextInputInstance>(null);
  const form = useForm(signInFields, { email, password }, async (values) => {
    const step = await signInWithPassword(authClient, values);
    if (step === 'signed-in') {
      openApp(next);
      return null;
    }
    if (step === 'two-factor') {
      router.replace({ pathname: '/two-factor', params: { next } });
      return null;
    }
    return problemText(t, step, t('signIn.failed'));
  });

  return (
    <SignInScreen
      next={next}
      title={t('signIn.title')}
      foot={
        <TextLink
          before={t('signIn.noAccount')}
          align="center"
          onPress={() => router.replace({ pathname: '/sign-up', params: { next } })}
          testID="to-sign-up"
        >
          {t('signIn.signUp')}
        </TextLink>
      }
    >
      <TextField
        label={t('signIn.email')}
        value={email}
        onChangeText={setEmail}
        error={fieldText(t, form.problems.email)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordField.current?.focus()}
        testID="email"
      />
      <TextField
        ref={passwordField}
        label={t('signIn.password')}
        value={password}
        onChangeText={setPassword}
        error={fieldText(t, form.problems.password)}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={form.submit}
        testID="password"
      />
      <TextLink
        align="end"
        onPress={() => router.push({ pathname: '/forgot-password', params: { next } })}
        testID="forgot"
      >
        {t('signIn.forgot')}
      </TextLink>
      <Button size="lg" loading={form.busy} onPress={form.submit} testID="sign-in">
        {t('signIn.submit')}
      </Button>
      <Problem message={form.message} />
      <Divider>{t('signIn.or')}</Divider>
      <Google next={next} onProblem={form.say} />
    </SignInScreen>
  );
}
