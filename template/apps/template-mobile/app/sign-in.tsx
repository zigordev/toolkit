import { Button, Divider, TextField, TextLink } from '@zigordev/ui-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { useTranslations } from 'use-intl';
import { ConfirmAddress } from '../src/emailed-code.native';
import { useForm } from '../src/form.native';
import { signInFields } from '../src/forms';
import { Google } from '../src/google.native';
import { enterWithPassword } from '../src/navigate.native';
import { Problem, SignInScreen } from '../src/sign-in-screen.native';
import { fieldText, problemText } from '../src/texts';

export default function SignIn() {
  const t = useTranslations();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const passwordField = useRef<TextInputInstance>(null);
  const form = useForm(signInFields, { email, password }, async (values) => {
    const problem = await enterWithPassword(values, next);
    if (problem === 'not-verified') {
      setSentTo(values.email);
      return null;
    }
    return problem === null ? null : problemText(t, problem, t('signIn.failed'));
  });

  return (
    <SignInScreen
      next={next}
      title={sentTo === null ? t('signIn.title') : t('phone.checkEmail')}
      description={sentTo === null ? undefined : t('phone.emailSent', { email: sentTo })}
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
      {sentTo === null ? (
        <>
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
        </>
      ) : (
        <ConfirmAddress
          email={sentTo}
          password={password}
          next={next}
          onOtherAddress={() => setSentTo(null)}
        />
      )}
    </SignInScreen>
  );
}
