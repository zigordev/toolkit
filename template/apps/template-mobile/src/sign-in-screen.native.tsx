import { Alert, SignInFrame, type SignInFrameProps } from '@zigordev/ui-native';
import { authClient } from './auth-client.native';
import { OpenApp } from './navigate.native';
import { Screen } from './screen.native';

export interface SignInScreenProps extends SignInFrameProps {
  readonly next: string | undefined;
}

export function SignInScreen({ next, ...frame }: SignInScreenProps) {
  const session = authClient.useSession();
  return (
    <Screen>
      {session.data === null ? null : <OpenApp next={next} />}
      <SignInFrame {...frame} />
    </Screen>
  );
}

export function Problem({ message }: { readonly message: string | null }) {
  return message === null ? null : (
    <Alert tone="danger" testID="problem">
      {message}
    </Alert>
  );
}
