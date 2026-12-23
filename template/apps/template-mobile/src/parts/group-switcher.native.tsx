import { GroupSwitcher, type SwitcherGroup } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

const groups: readonly SwitcherGroup[] = [
  {
    href: '/groups/olaso',
    label: 'Casa Olaso',
    detail: '4 members',
    status: { label: 'Owner', tone: 'accent' },
  },
  { href: '/groups/bilbao', label: 'Piso Bilbao', detail: '2 members' },
  {
    href: '/groups/lonja',
    label: 'Lonja',
    detail: '9 members',
    status: { label: 'Invited', tone: 'warning' },
  },
  {
    href: '/groups/long',
    label: 'The friends of the bar on the corner of the square',
    detail: '6 members',
    status: { label: 'Invited', tone: 'warning' },
  },
];

function Switcher({ start, testID }: { readonly start: string; readonly testID?: string }) {
  const [current, setCurrent] = useState(start);
  return (
    <GroupSwitcher
      label="Home"
      title="Your homes"
      closeLabel="Close"
      groups={groups}
      current={current}
      actions={[
        { href: '/groups/new', label: 'New home', icon: 'house-plus' },
        { href: '/groups/join', label: 'Join', icon: 'log-in' },
      ]}
      onSelect={(link) => {
        if (groups.some((group) => group.href === link.href)) {
          setCurrent(link.href);
        }
      }}
      {...(testID === undefined ? {} : { testID })}
    />
  );
}

function GroupSwitchers() {
  return (
    <>
      <Switcher start="/groups/olaso" testID="group-switcher" />
      <Switcher start="/groups/long" />
    </>
  );
}

export const groupSwitcher: Part = { name: 'GroupSwitcher', Sample: GroupSwitchers };
