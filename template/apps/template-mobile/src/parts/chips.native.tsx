import { Chip, ChipGroup, Icon, ToggleChip } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

const rooms = ['Kitchen', 'Bathroom', 'Living room', 'Bedroom'] as const;
const results = ['1', 'X', '2'] as const;

function Rooms() {
  const [chosen, setChosen] = useState<readonly string[]>(['Kitchen', 'Bedroom']);
  function choose(room: string, checked: boolean) {
    setChosen((now) => (checked ? [...now, room] : now.filter((one) => one !== room)));
  }
  return (
    <ChipGroup label="Rooms">
      {rooms.map((room) => (
        <ToggleChip
          key={room}
          lead={<Icon name="house" size="sm" />}
          checked={chosen.includes(room)}
          onChange={(checked) => choose(room, checked)}
        >
          {room}
        </ToggleChip>
      ))}
      <ToggleChip
        lead={<Icon name="house" size="sm" />}
        checked={false}
        onChange={() => undefined}
        disabled
      >
        Garden
      </ToggleChip>
    </ChipGroup>
  );
}

function Result() {
  const [result, setResult] = useState<string>('X');
  return (
    <ChipGroup label="Spain v Scotland">
      {results.map((one) => (
        <ToggleChip key={one} type="radio" checked={result === one} onChange={() => setResult(one)}>
          {one}
        </ToggleChip>
      ))}
    </ChipGroup>
  );
}

function Actions() {
  return (
    <ChipGroup label="New home">
      <Chip lead={<Icon name="plus" size="sm" />} onPress={() => undefined}>
        Add a room
      </Chip>
      <Chip lead={<Icon name="plus" size="sm" />} disabled>
        Add a garden
      </Chip>
    </ChipGroup>
  );
}

function Chips() {
  return (
    <>
      <Rooms />
      <Result />
      <Actions />
    </>
  );
}

export const chips: Part = { name: 'Chips', Sample: Chips };
