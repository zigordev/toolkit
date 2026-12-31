import { Divider } from '@zigordev/ui-native';
import type { Part } from './gallery';

function Dividers() {
  return (
    <>
      <Divider>or</Divider>
      <Divider>or with your email</Divider>
    </>
  );
}

export const divider: Part = { name: 'Divider', Sample: Dividers };
