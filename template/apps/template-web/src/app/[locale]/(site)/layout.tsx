import { AppShell, SiteFoot, TopBar } from '@zigordev/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { HomeLink, LanguageChoice, SignInLink } from '../bar.tsx';
import { Logo } from '../logo.tsx';

const maker = 'https://cv.zigordev.com';

function toMaker(name: ReactNode) {
  return <a href={maker}>{name}</a>;
}

export default async function SiteLayout({ children }: { readonly children: ReactNode }) {
  const app = await getTranslations('app');
  return (
    <AppShell
      skipLinkLabel={app('skipToContent')}
      topBar={
        <TopBar
          line={false}
          width="page"
          start={<HomeLink />}
          end={
            <>
              <LanguageChoice />
              <SignInLink />
            </>
          }
        />
      }
      foot={
        <SiteFoot
          start={
            <>
              <Logo size={20} />
              {app('name')}
            </>
          }
          end={<span>{app.rich('madeBy', { link: toMaker })}</span>}
        />
      }
    >
      {children}
    </AppShell>
  );
}
