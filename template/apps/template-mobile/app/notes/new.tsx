import { PageHeader } from '@zigordev/ui-native';
import { useTranslations } from 'use-intl';
import { NoteForm } from '../../src/note-form.native';
import { Screen } from '../../src/screen.native';
import { SignedIn } from '../../src/signed-in.native';

export default function NewNote() {
  const t = useTranslations();
  return (
    <SignedIn next="/notes/new">
      <Screen>
        <PageHeader title={t('notes.newTitle')} />
        <NoteForm />
      </Screen>
    </SignedIn>
  );
}
