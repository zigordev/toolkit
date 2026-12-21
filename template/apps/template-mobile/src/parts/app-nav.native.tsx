import { AppNav, type Place } from '@zigordev/ui-native';
import { useState } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { Part } from './gallery';

const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };

const places: readonly Place[] = [
  { href: '/', label: 'Home', icon: 'house' },
  {
    href: '/picks',
    label: 'Picks',
    icon: 'list-checks',
    badge: { count: 3, label: '3 picks missing' },
  },
  { href: '/table', label: 'Table', icon: 'trophy' },
  { href: '/team', label: 'Team', icon: 'users', badge: { label: 'New messages' } },
  { href: '/account', label: 'Account', icon: 'circle-user' },
];

function Bar({ start }: { readonly start: string }) {
  const [pathname, setPathname] = useState(start);
  return (
    <AppNav
      label="Main"
      places={places}
      pathname={pathname}
      onSelect={(place) => setPathname(place.href)}
    />
  );
}

function AppNavs() {
  return (
    <SafeAreaInsetsContext value={noInsets}>
      <Bar start="/" />
      <Bar start="/picks/12" />
    </SafeAreaInsetsContext>
  );
}

export const appNav: Part = { name: 'AppNav', Sample: AppNavs };
