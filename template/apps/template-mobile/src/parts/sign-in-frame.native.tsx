import {
  Button,
  Divider,
  GoogleButton,
  SignInFrame,
  TextField,
  TextLink,
} from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

function SignInFrames() {
  const [busy, setBusy] = useState(false);
  return (
    <SignInFrame
      title="Sign in"
      description="Your picks, your points and your team."
      foot={
        <TextLink before="No account yet?" align="center">
          Create one
        </TextLink>
      }
    >
      <TextField
        label="Email"
        defaultValue="ada@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Button size="lg" loading={busy} onPress={() => setBusy(true)}>
        Sign in
      </Button>
      <Divider>or</Divider>
      <GoogleButton size="lg">Continue with Google</GoogleButton>
    </SignInFrame>
  );
}

export const signInFrame: Part = { name: 'SignInFrame', Sample: SignInFrames };
