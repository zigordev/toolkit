import { type PageLink, PageTabs } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

const sections: readonly PageLink[] = [
  { href: '/games', label: 'Games' },
  { href: '/players', label: 'Players' },
  { href: '/pairs', label: 'Pairs' },
  { href: '/stats', label: 'Stats' },
  { href: '/history', label: 'History' },
  { href: '/rules', label: 'Rules' },
];

function Sections({ start }: { readonly start: string }) {
  const [pathname, setPathname] = useState(start);
  return (
    <PageTabs
      label="Sections"
      tabs={sections}
      pathname={pathname}
      onSelect={(tab) => setPathname(tab.href)}
    />
  );
}

function PageTabRows() {
  return (
    <>
      <Sections start="/games" />
      <Sections start="/history/12" />
    </>
  );
}

export const pageTabs: Part = { name: 'PageTabs', Sample: PageTabRows };
