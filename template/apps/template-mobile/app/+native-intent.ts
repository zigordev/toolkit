import { authNames } from '../src/auth-client.native';
import { type Opened, screenOf } from '../src/routes';

export function redirectSystemPath(opened: Opened): string | null {
  return screenOf(opened, authNames.scheme);
}
