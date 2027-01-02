import {
  Button,
  type ButtonProps,
  CodeInput,
  TextLink,
  textLinkStyles,
  useTokens,
} from '@zigordev/ui-native';
import { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';
import { useTranslations } from 'use-intl';
import { authClient } from './auth-client.native';
import {
  clockOf,
  confirmAddress,
  emailedCodeFields,
  problemAfterSending,
  redeemCode,
  type SentCode,
  secondsBetweenEmails,
  secondsLeft,
} from './emailed-code';
import { useForm } from './form.native';
import { enterWithPassword } from './navigate.native';
import type { Problem as SignInProblem } from './sign-in';
import { Problem } from './sign-in-screen.native';
import { codeText, fieldText, problemText } from './texts';

function nextEmailAt(): number {
  return Date.now() + secondsBetweenEmails * 1000;
}

function useWait() {
  const [until, setUntil] = useState(nextEmailAt);
  const [now, setNow] = useState(Date.now);
  const left = secondsLeft(until, now);
  const waiting = left > 0;

  useEffect(() => {
    if (!waiting) {
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [waiting]);

  return {
    left,
    start() {
      setNow(Date.now());
      setUntil(nextEmailAt());
    },
  };
}

function Waiting({ left }: { readonly left: number }) {
  const t = useTranslations();
  const styles = textLinkStyles(useTokens(), { align: 'start', pressed: false });
  return <Text style={styles.text}>{t('phone.wait', { time: clockOf(left) })}</Text>;
}

export interface EmailedCodeProps {
  readonly sent: SentCode;
  readonly submit: string;
  readonly tone?: NonNullable<ButtonProps['tone']>;
  readonly onToken: (token: string) => Promise<string | null>;
  readonly onAgain: () => Promise<'sent' | SignInProblem>;
  readonly onOtherAddress?: () => void;
}

export function EmailedCode({
  sent,
  submit,
  tone = 'accent',
  onToken,
  onAgain,
  onOtherAddress,
}: EmailedCodeProps) {
  const t = useTranslations();
  const [code, setCode] = useState('');
  const [locked, setLocked] = useState(false);
  const redeemed = useRef<{ readonly code: string; readonly token: string } | null>(null);
  const wait = useWait();
  const form = useForm(emailedCodeFields, { code }, async (values) => {
    if (redeemed.current?.code !== values.code) {
      const answer = await redeemCode(authClient, sent, values.code);
      if ('problem' in answer) {
        setLocked(answer.problem === 'locked');
        return codeText(t, sent.kind, answer.problem, t('phone.codeFailed'));
      }
      redeemed.current = { code: values.code, token: answer.token };
    }
    return onToken(redeemed.current.token);
  });

  async function sendAgain() {
    wait.start();
    const problem = problemAfterSending(await onAgain(), locked);
    form.say(problem === null ? null : codeText(t, sent.kind, problem, t('phone.sendFailed')));
  }

  return (
    <>
      <CodeInput
        label={t('phone.code')}
        value={code}
        onChangeText={setCode}
        error={fieldText(t, form.problems.code)}
        autoFocus
        returnKeyType="go"
        onSubmitEditing={form.submit}
        testID="code"
      />
      {wait.left > 0 ? (
        <Waiting left={wait.left} />
      ) : (
        <TextLink before={t('phone.noEmail')} onPress={() => void sendAgain()} testID="send-again">
          {t('phone.sendAgain')}
        </TextLink>
      )}
      <Button size="lg" tone={tone} loading={form.busy} onPress={form.submit} testID="confirm">
        {submit}
      </Button>
      <Problem message={form.message} />
      {onOtherAddress === undefined ? null : (
        <TextLink before={t('phone.wrongAddress')} onPress={onOtherAddress} testID="other-address">
          {t('phone.otherAddress')}
        </TextLink>
      )}
    </>
  );
}

export interface ConfirmAddressProps {
  readonly email: string;
  readonly password: string;
  readonly next: string | undefined;
  readonly onOtherAddress: () => void;
}

export function ConfirmAddress({ email, password, next, onOtherAddress }: ConfirmAddressProps) {
  const t = useTranslations();

  async function confirm(token: string): Promise<string | null> {
    const step = await confirmAddress(authClient, token);
    if (step === 'signed-in') {
      return null;
    }
    if (step !== 'confirmed') {
      return problemText(t, step, t('phone.codeFailed'));
    }
    const problem = await enterWithPassword({ email, password }, next);
    return problem === null ? null : problemText(t, problem, t('signIn.failed'));
  }

  async function sendAgain(): Promise<'sent' | SignInProblem> {
    const problem = await enterWithPassword({ email, password }, next);
    return problem === null || problem === 'not-verified' ? 'sent' : problem;
  }

  return (
    <EmailedCode
      sent={{ kind: 'verify-email', email, password }}
      submit={t('account.confirm')}
      onToken={confirm}
      onAgain={sendAgain}
      onOtherAddress={onOtherAddress}
    />
  );
}
