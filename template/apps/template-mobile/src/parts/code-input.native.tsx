import { CodeInput } from '@zigordev/ui-native';
import type { Part } from './gallery';

function CodeInputs() {
  return (
    <>
      <CodeInput label="Code from the email" description="We sent it to ada@example.com." />
      <CodeInput label="Code from the email" defaultValue="481" />
      <CodeInput
        label="Code from the email"
        defaultValue="481902"
        error="That code has expired. Ask for a new one."
      />
      <CodeInput label="Code, while it is checked" defaultValue="481902" editable={false} />
    </>
  );
}

export const codeInput: Part = { name: 'CodeInput', Sample: CodeInputs };
