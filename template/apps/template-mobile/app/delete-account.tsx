import { useQueryClient } from '@tanstack/react-query';
import { Button, PageHeader } from '@zigordev/ui-native';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { authClient } from '../src/auth-client.native';
import { deleteAccount } from '../src/emailed-code';
import { EmailedCode } from '../src/emailed-code.native';
import { useForm } from '../src/form.native';
import { emailFields } from '../src/forms';
import { OpenStart } from '../src/navigate.native';
import { deviceMemory } from '../src/push-device.native';
import { forgetPerson } from '../src/query-client';
import { signInScreen } from '../src/routes';
import { Screen } from '../src/screen.native';
import { useSessionView } from '../src/session-view.native';
import { askToDelete } from '../src/sign-in';
import { Problem } from '../src/sign-in-screen.native';
import { problemText } from '../src/texts';

export default function DeleteAccount() {
  const t = useTranslations();
  const session = authClient.useSession();
  const view = useSessionView();
  const queries = useQueryClient();
  const email = session.data?.user.email ?? '';
  const [sent, setSent] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const form = useForm(emailFields, { email }, async () => {
    const result = await askToDelete(authClient);
    setSent(result === 'sent');
    return result === 'sent' ? null : problemText(t, result, t('phone.sendFailed'));
  });

  if (session.data === null) {
    if (leaving) {
      return <OpenStart />;
    }
    return view === 'waiting' ? <Screen /> : <Redirect href={signInScreen} />;
  }

  async function remove(token: string): Promise<string | null> {
    setLeaving(true);
    const result = await deleteAccount(authClient, token);
    if (result !== 'deleted') {
      setLeaving(false);
      return problemText(t, result, t('account.deleteFailed'));
    }
    forgetPerson(queries);
    await deviceMemory.clear().catch(() => undefined);
    return null;
  }

  return (
    <Screen>
      <PageHeader
        title={t('account.delete')}
        description={sent ? t('phone.emailSent', { email }) : t('phone.deleteAbout')}
      />
      {sent ? (
        <EmailedCode
          sent={{ kind: 'delete-account', email }}
          submit={t('account.delete')}
          tone="danger"
          onToken={remove}
          onAgain={() => askToDelete(authClient)}
        />
      ) : (
        <>
          <Button
            size="lg"
            tone="danger"
            loading={form.busy}
            onPress={form.submit}
            testID="send-code"
          >
            {t('phone.sendCode')}
          </Button>
          <Problem message={form.message} />
        </>
      )}
    </Screen>
  );
}
