import { RadioCard, RadioGroup, RadioRow } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

const kinds = ['Family', 'Flat share', 'Couple', 'Other'] as const;
const people = ['Ana', 'Ben', 'Lucía'] as const;

function Kinds() {
  const [kind, setKind] = useState<string>('Flat share');
  return (
    <RadioGroup label="What kind of home?" columns={2}>
      {kinds.map((one) => (
        <RadioCard key={one} checked={kind === one} onChange={() => setKind(one)}>
          {one}
        </RadioCard>
      ))}
    </RadioGroup>
  );
}

function People() {
  const [person, setPerson] = useState<string>('Ben');
  return (
    <RadioGroup label="Hand over to">
      {people.map((one) => (
        <RadioRow key={one} title={one} checked={person === one} onChange={() => setPerson(one)} />
      ))}
      <RadioRow title="Marta, who left" checked={false} onChange={() => undefined} disabled />
    </RadioGroup>
  );
}

function RadioGroups() {
  return (
    <>
      <Kinds />
      <People />
    </>
  );
}

export const radioGroup: Part = { name: 'RadioGroup', Sample: RadioGroups };
