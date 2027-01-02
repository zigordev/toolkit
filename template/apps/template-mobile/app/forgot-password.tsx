import { Button, TextField, TextLink } from '@zigordev/ui-native';
import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { authClient, emailClient, newPasswordField } from '../src/auth-client.native';
import { chooseNewPassword } from '../src/emailed-code';
import { ConfirmAddress, EmailedCode } from '../src/emailed-code.native';
import { useForm } from '../src/form.native';
import { emailFields, newPasswordFields, passwordLength } from '../src/forms';
import { webPath } from '../src/locale';
import { enterWithPassword } from '../src/navigate.native';
import { signInScreen } from '../src/routes';
import { requestPasswordReset } from '../src/sign-in';
import { Problem, SignInScreen } from '../src/sign-in-screen.native';
import { fieldText, problemText } from '../src/texts';

type Step =
  | { readonly at: 'address' }
  | { readonly at: 'code'; readonly email: string }
  | { readonly at: 'password'; readonly email: string; readonly token: string }
  | { readonly at: 'confirm'; readonly email: string; readonly password: string };

interface View {
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
}

interface NewPasswordProps {
  readonly email: string;
  readonly token: string;
  readonly next: string | undefined;
  readonly onTooOld: () => void;
  readonly onNotConfirmed: (password: string) => void;
}

function NewPassword({ email, token, next, onTooOld, onNotConfirmed }: NewPasswordProps) {
  const t = useTranslations();
  const [password, setPassword] = useState('');
  const form = useForm(newPasswordFields, { password }, async (values) => {
    const result = await chooseNewPassword(authClient, { ...values, token });
    if (result === 'too-old') {
      onTooOld();
      return null;
    }
    if (result !== 'changed') {
      return problemText(t, result, t('resetPassword.failed'));
    }
    const problem = await enterWithPassword({ email, ...values }, next);
    if (problem === 'not-verified') {
      onNotConfirmed(values.password);
    } else if (problem !== null) {
      router.replace({ pathname: signInScreen, params: { next } });
    }
    return null;
  });

  return (
    <>
      <TextField
        label={t('resetPassword.password')}
        description={t('resetPassword.passwordHint', {
          min: passwordLength.shortest,
          max: passwordLength.longest,
        })}
        value={password}
        onChangeText={setPassword}
        error={fieldText(t, form.problems.password)}
        secureTextEntry
        autoFocus
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType={newPasswordField}
        returnKeyType="go"
        onSubmitEditing={form.submit}
        testID="new-password"
      />
      <Button size="lg" loading={form.busy} onPress={form.submit} testID="save">
        {t('resetPassword.submit')}
      </Button>
      <Problem message={form.message} />
    </>
  );
}

export default function ForgotPassword() {
  const t = useTranslations();
  const locale = useLocale();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<Step>({ at: 'address' });

  const send = (address: string) =>
    requestPasswordReset(emailClient, { email: address }, webPath('/reset-password', locale));

  const form = useForm(emailFields, { email }, async (values) => {
    const result = await send(values.email);
    if (result !== 'sent') {
      return problemText(t, result, t('phone.sendFailed'));
    }
    setStep({ at: 'code', email: values.email });
    return null;
  });

  function startAgain(message: string | null) {
    setStep({ at: 'address' });
    form.say(message);
  }

  function view(): View {
    switch (step.at) {
      case 'address':
        return {
          title: t('forgotPassword.title'),
          description: t('phone.forgotAbout'),
          children: (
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
                {t('phone.sendCode')}
              </Button>
              <Problem message={form.message} />
            </>
          ),
        };
      case 'code':
        return {
          title: t('phone.checkEmail'),
          description: t('phone.resetSent', { email: step.email }),
          children: (
            <EmailedCode
              sent={{ kind: 'reset-password', email: step.email }}
              submit={t('account.confirm')}
              onToken={async (token) => {
                setStep({ at: 'password', email: step.email, token });
                return null;
              }}
              onAgain={() => send(step.email)}
              onOtherAddress={() => startAgain(null)}
            />
          ),
        };
      case 'password':
        return {
          title: t('resetPassword.title'),
          children: (
            <NewPassword
              email={step.email}
              token={step.token}
              next={next}
              onTooOld={() => startAgain(t('phone.codeTooOld'))}
              onNotConfirmed={(password) => setStep({ at: 'confirm', email: step.email, password })}
            />
          ),
        };
      case 'confirm':
        return {
          title: t('phone.checkEmail'),
          description: t('phone.emailSent', { email: step.email }),
          children: (
            <ConfirmAddress
              email={step.email}
              password={step.password}
              next={next}
              onOtherAddress={() => startAgain(null)}
            />
          ),
        };
    }
  }

  return (
    <SignInScreen
      next={next}
      foot={
        <TextLink
          before={t('forgotPassword.remembered')}
          align="center"
          onPress={() => router.dismissTo({ pathname: signInScreen, params: { next } })}
          testID="to-sign-in"
        >
          {t('forgotPassword.signIn')}
        </TextLink>
      }
      {...view()}
    />
  );
}
