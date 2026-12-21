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
];

function GroupSwitchers() {
  const [current, setCurrent] = useState('/groups/olaso');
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
      testID="group-switcher"
    />
  );
}

export const groupSwitcher: Part = { name: 'GroupSwitcher', Sample: GroupSwitchers };
