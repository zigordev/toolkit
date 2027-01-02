import { Button, Divider, TextField, TextLink } from '@zigordev/ui-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { useLocale, useTranslations } from 'use-intl';
import { emailClient, newPasswordField } from '../src/auth-client.native';
import { ConfirmAddress } from '../src/emailed-code.native';
import { useForm } from '../src/form.native';
import { passwordLength, signUpFields } from '../src/forms';
import { Google } from '../src/google.native';
import { webPath } from '../src/locale';
import { mainScreen } from '../src/routes';
import { signUp } from '../src/sign-in';
import { Problem, SignInScreen } from '../src/sign-in-screen.native';
import { fieldText, problemText } from '../src/texts';

export default function SignUp() {
  const t = useTranslations();
  const locale = useLocale();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const emailField = useRef<TextInputInstance>(null);
  const passwordField = useRef<TextInputInstance>(null);
  const form = useForm(signUpFields, { name, email, password }, async (values) => {
    const result = await signUp(emailClient, values, webPath(mainScreen, locale));
    if (result !== 'sent') {
      return problemText(t, result, t('signUp.failed'));
    }
    setSentTo(values.email);
    return null;
  });

  return (
    <SignInScreen
      next={next}
      title={sentTo === null ? t('signUp.title') : t('phone.checkEmail')}
      description={sentTo === null ? undefined : t('phone.emailSent', { email: sentTo })}
      foot={
        <TextLink
          before={t('signUp.haveAccount')}
          align="center"
          onPress={() => router.replace({ pathname: '/sign-in', params: { next } })}
          testID="to-sign-in"
        >
          {t('signUp.signIn')}
        </TextLink>
      }
    >
      {sentTo === null ? (
        <>
          <TextField
            label={t('signUp.name')}
            value={name}
            onChangeText={setName}
            error={fieldText(t, form.problems.name)}
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailField.current?.focus()}
            testID="name"
          />
          <TextField
            ref={emailField}
            label={t('signUp.email')}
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
            label={t('signUp.password')}
            description={t('signUp.passwordHint', {
              min: passwordLength.shortest,
              max: passwordLength.longest,
            })}
            value={password}
            onChangeText={setPassword}
            error={fieldText(t, form.problems.password)}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType={newPasswordField}
            returnKeyType="go"
            onSubmitEditing={form.submit}
            testID="password"
          />
          <Button size="lg" loading={form.busy} onPress={form.submit} testID="sign-up">
            {t('signUp.submit')}
          </Button>
          <Problem message={form.message} />
          <Divider>{t('signUp.or')}</Divider>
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
