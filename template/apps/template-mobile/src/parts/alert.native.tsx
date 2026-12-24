import { Alert } from '@zigordev/ui-native';
import type { Part } from './gallery';

function Alerts() {
  const used = 90;
  return (
    <>
      <Alert title="Something to know">Notes sync every few minutes.</Alert>
      <Alert tone="success" title="Saved">
        Your note is safe.
      </Alert>
      <Alert tone="warning" title="Almost full">
        You have used {used}% of your space.
      </Alert>
      <Alert tone="danger" title="Sign-in did not work">
        Check the email and the password.
      </Alert>
      <Alert tone="info">A message without a title.</Alert>
    </>
  );
}

export const alert: Part = { name: 'Alert', Sample: Alerts };
