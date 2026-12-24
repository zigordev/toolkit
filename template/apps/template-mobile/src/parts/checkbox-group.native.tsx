import { Checkbox, CheckboxGroup } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

const chores = ['Dishes', 'Laundry', 'Bins', 'Shopping'] as const;
const ways = ['Email', 'Push'] as const;

function useChosen(first: readonly string[]) {
  const [chosen, setChosen] = useState<readonly string[]>(first);
  function choose(one: string, checked: boolean) {
    setChosen((now) => (checked ? [...now, one] : now.filter((other) => other !== one)));
  }
  return [chosen, choose] as const;
}

function Chores() {
  const [done, choose] = useChosen(['Dishes', 'Bins']);
  return (
    <CheckboxGroup label="Done today" description="Each chore is worth a point." columns={2}>
      {chores.map((chore) => (
        <Checkbox
          key={chore}
          label={chore}
          checked={done.includes(chore)}
          onChange={(checked) => choose(chore, checked)}
        />
      ))}
    </CheckboxGroup>
  );
}

function Ways() {
  const [chosen, choose] = useChosen([]);
  return (
    <CheckboxGroup label="Tell me by" error="Choose at least one.">
      {ways.map((way) => (
        <Checkbox
          key={way}
          label={way}
          checked={chosen.includes(way)}
          onChange={(checked) => choose(way, checked)}
        />
      ))}
    </CheckboxGroup>
  );
}

function CheckboxGroups() {
  return (
    <>
      <Chores />
      <Ways />
    </>
  );
}

export const checkboxGroup: Part = { name: 'CheckboxGroup', Sample: CheckboxGroups };
