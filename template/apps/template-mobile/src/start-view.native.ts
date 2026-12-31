import { useEffect, useState } from 'react';
import { authClient } from './auth-client.native';
import { type StartView, startViewOf } from './routes';

export function useStartView(): StartView {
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

  return startViewOf({ signedIn: session.data !== null, asking: session.isPending, saved });
}
