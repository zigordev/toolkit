import { GoogleButton } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

function GoogleButtons() {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <GoogleButton size="sm">Continue with Google</GoogleButton>
      <GoogleButton>Continue with Google</GoogleButton>
      <GoogleButton size="lg" loading={busy} onPress={() => setBusy(true)}>
        Continue with Google
      </GoogleButton>
      <GoogleButton size="lg" loading>
        Continue with Google
      </GoogleButton>
      <GoogleButton size="lg" disabled>
        Continue with Google
      </GoogleButton>
    </>
  );
}

export const googleButton: Part = { name: 'GoogleButton', Sample: GoogleButtons };
