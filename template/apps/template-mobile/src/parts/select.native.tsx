import { Avatar, Icon, type IconName, Select, type SelectOption } from '@zigordev/ui-native';
import type { Part } from './gallery';

function room(value: string, label: string, icon: IconName): SelectOption {
  return { value, label, lead: <Icon name={icon} /> };
}

const rooms: readonly SelectOption[] = [
  room('kitchen', 'Kitchen', 'cooking-pot'),
  room('bathroom', 'Bathroom', 'bath'),
  room('upstairs', "The small bathroom upstairs, next to the children's bedroom", 'bath'),
  room('living-room', 'Living room', 'sofa'),
  { ...room('garage', 'Garage', 'wrench'), disabled: true },
];

const players: readonly SelectOption[] = [
  'Ana Ruiz',
  'Ben Ortiz',
  'Maximiliano Goikoetxea Etxeberria de la Torre',
].map((name) => ({ value: name, label: name, lead: <Avatar name={name} size="sm" /> }));

const often: readonly SelectOption[] = [
  { value: 'daily', label: 'Every day' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly', label: 'Every month' },
];

function Selects() {
  return (
    <>
      <Select
        label="Room"
        closeLabel="Close"
        options={rooms}
        defaultValue="kitchen"
        testID="select"
      />
      <Select
        label="Your partner"
        closeLabel="Close"
        options={players}
        defaultValue="Maximiliano Goikoetxea Etxeberria de la Torre"
      />
      <Select
        label="How often"
        closeLabel="Close"
        options={often}
        placeholder="Choose how often"
        description="The task comes back on its own."
        error="Choose how often the task comes back."
      />
      <Select
        label="Room"
        closeLabel="Close"
        options={rooms}
        defaultValue="bathroom"
        description="Only the task's owner can change it."
        disabled
      />
    </>
  );
}

export const select: Part = { name: 'Select', Sample: Selects };
