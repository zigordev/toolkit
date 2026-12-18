import { Checkbox } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

interface BoxProps {
  readonly label: string;
  readonly description?: string;
  readonly checked: boolean;
  readonly disabled?: boolean;
}

function Box({ checked, ...shown }: BoxProps) {
  const [now, setNow] = useState(checked);
  return <Checkbox {...shown} checked={now} onChange={setNow} />;
}

function Checkboxes() {
  return (
    <>
      <Box label="Remember me" checked={false} />
      <Box label="Done" checked />
      <Box
        label="Trust this device"
        description="The code is not asked again for 30 days."
        checked
      />
      <Box label="Cannot change" checked={false} disabled />
      <Box label="Cannot change, checked" checked disabled />
    </>
  );
}

export const checkbox: Part = { name: 'Checkbox', Sample: Checkboxes };
