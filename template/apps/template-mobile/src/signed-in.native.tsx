import { Redirect } from 'expo-router';
import { type ReactNode, useEffect } from 'react';
import { authClient } from './auth-client.native';
import { statusOf } from './failure';
import { signInScreen } from './routes';
import { Screen } from './screen.native';
import { useSessionView } from './session-view.native';

export function SignedIn({
  next,
  children,
}: {
  readonly next: string;
  readonly children: ReactNode;
}) {
  const view = useSessionView();
  if (view === 'signed-out') {
    return <Redirect href={{ pathname: signInScreen, params: { next } }} />;
  }
  return view === 'waiting' ? <Screen /> : children;
}

export function useSessionCheck(error: unknown): void {
  const { refetch } = authClient.useSession();
  const expired = statusOf(error) === 401;
  useEffect(() => {
    if (expired) {
      void refetch();
    }
  }, [expired, refetch]);
}
