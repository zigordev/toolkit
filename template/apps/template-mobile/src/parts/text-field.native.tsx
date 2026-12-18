import { TextField } from '@zigordev/ui-native';
import type { Part } from './gallery';

function TextFields() {
  return (
    <>
      <TextField label="Name" placeholder="Ada Lovelace" />
      <TextField
        label="Email"
        defaultValue="ada@example.com"
        description="Only you can see it."
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextField
        label="Email"
        defaultValue="ada@"
        error="Enter an email address."
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextField label="Plan" defaultValue="Free" editable={false} />
    </>
  );
}

export const textField: Part = { name: 'TextField', Sample: TextFields };
