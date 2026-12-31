import { TextLink } from '@zigordev/ui-native';
import type { Part } from './gallery';

function TextLinks() {
  return (
    <>
      <TextLink>Use another email address</TextLink>
      <TextLink before="No account yet?" align="center">
        Create one
      </TextLink>
      <TextLink align="end">Forgot your password?</TextLink>
      <TextLink before="You already have an account, perhaps with another address?" align="center">
        Sign in with that one
      </TextLink>
    </>
  );
}

export const textLink: Part = { name: 'TextLink', Sample: TextLinks };
