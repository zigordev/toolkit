import { Breadcrumbs, PageHeader } from '@zigordev/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { requireUser } from '../../../../../lib/auth.ts';
import { Link } from '../../../../../lib/link.ts';
import { pageMetadata } from '../../../page-metadata.ts';
import { NoteForm } from '../note-form.client.tsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notes');
  return pageMetadata(t('newTitle'));
}

export default async function NewNote() {
  await requireUser('/notes/new');
  const t = await getTranslations('notes');
  const nav = await getTranslations('nav');
  return (
    <>
      <PageHeader
        breadcrumbs={
          <Breadcrumbs
            label={nav('breadcrumbs')}
            links={[{ href: '/notes', label: nav('notes') }]}
            current={t('newTitle')}
            renderLink={(link) => <Link href={link.href} />}
          />
        }
        title={t('newTitle')}
      />
      <NoteForm />
    </>
  );
}
