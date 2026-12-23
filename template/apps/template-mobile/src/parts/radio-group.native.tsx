import { Avatar, Icon, type IconName, RadioCard, RadioGroup, RadioRow } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

const kinds: readonly (readonly [string, IconName])[] = [
  ['Family', 'users'],
  ['Flat share', 'building'],
  ['Couple', 'heart'],
  ['Other', 'house-plus'],
];
const people = ['Ana', 'Ben', 'Lucía'] as const;

function Kinds() {
  const [kind, setKind] = useState<string>('Flat share');
  return (
    <RadioGroup label="What kind of home?" columns={2}>
      {kinds.map(([one, icon]) => (
        <RadioCard
          key={one}
          lead={<Icon name={icon} />}
          checked={kind === one}
          onChange={() => setKind(one)}
        >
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
        <RadioRow
          key={one}
          title={one}
          lead={<Avatar name={one} />}
          checked={person === one}
          onChange={() => setPerson(one)}
        />
      ))}
      <RadioRow
        title="Marta, who left"
        lead={<Avatar name="Marta" />}
        checked={false}
        onChange={() => undefined}
        disabled
      />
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
