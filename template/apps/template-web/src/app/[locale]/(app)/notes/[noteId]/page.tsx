import { Breadcrumbs, PageHeader } from '@zigordev/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { requireUser } from '../../../../../lib/auth.ts';
import { Link } from '../../../../../lib/link.ts';
import { notesApi } from '../../../../../lib/notes-api.ts';
import { PageTitle } from '../../../page-title.tsx';
import { DeleteNote } from '../delete-note.client.tsx';
import { LiveNotes } from '../live-notes.client.tsx';
import { NoteForm } from '../note-form.client.tsx';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: null };

interface NoteProps {
  readonly params: Promise<{ readonly noteId: string }>;
}

export default async function Note({ params }: NoteProps) {
  const drawnAt = Date.now();
  const { noteId } = await params;
  await requireUser(`/notes/${encodeURIComponent(noteId)}`);
  const { data, response } = await (await notesApi()).GET('/api/v1/notes/{noteId}', {
    params: { path: { noteId } },
  });
  if (response.status === 404 || response.status === 400) {
    notFound();
  }
  if (data === undefined) {
    throw new Error(`the API answered ${response.status} for a note`);
  }
  const nav = await getTranslations('nav');
  return (
    <>
      <PageTitle>{data.title}</PageTitle>
      <LiveNotes drawnAt={drawnAt} noteId={data.id} />
      <PageHeader
        breadcrumbs={
          <Breadcrumbs
            label={nav('breadcrumbs')}
            links={[{ href: '/notes', label: nav('notes') }]}
            current={data.title}
            renderLink={(link) => <Link href={link.href} />}
          />
        }
        title={data.title}
      />
      <NoteForm note={data} />
      <DeleteNote id={data.id} />
    </>
  );
}
