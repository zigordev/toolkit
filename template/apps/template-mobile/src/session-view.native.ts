import { useEffect, useState } from 'react';
import { authClient } from './auth-client.native';
import { type SessionView, sessionViewOf } from './routes';

export function useSessionView(): SessionView {
  const session = authClient.useSession();
  const [saved, setSaved] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    let shown = true;
    authClient
      .getCookie()
      .catch(() => '')
      .then((cookie) => {
        if (shown) {
          setSaved(cookie !== '');
        }
      });
    return () => {
      shown = false;
    };
  }, []);

  return sessionViewOf({ signedIn: session.data !== null, asking: session.isPending, saved });
}
