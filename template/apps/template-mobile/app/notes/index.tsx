import { useInfiniteQuery } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Icon,
  PageHeader,
  Pill,
  Segment,
  SegmentedControl,
  TextField,
  useTokens,
} from '@zigordev/ui-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Platform, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFormatter, useTranslations } from 'use-intl';
import { api } from '../../src/api-client.native';
import { showsFailure } from '../../src/failure';
import { spaceBelow } from '../../src/insets';
import {
  allNotes,
  emptyListOf,
  filterOf,
  type Note,
  type NoteStatus,
  type NotesFilter,
  notesIn,
  notesQuery,
  statusPillOf,
} from '../../src/notes';
import { Actions } from '../../src/screen.native';
import { SignedIn, useSessionCheck } from '../../src/signed-in.native';

const filters = [
  { id: 'all', status: undefined, label: 'notes.allNotes' },
  { id: 'open', status: 'open', label: 'notes.openNotes' },
  { id: 'done', status: 'done', label: 'notes.doneNotes' },
] as const;

export default function Notes() {
  return (
    <SignedIn next="/notes">
      <NotesList />
    </SignedIn>
  );
}

function Gap() {
  const tokens = useTokens();
  return <View style={{ height: tokens['space-2'] }} />;
}

function NoteCard({ note }: { readonly note: Note }) {
  const t = useTranslations();
  const format = useFormatter();
  const pill = statusPillOf(note.status);
  return (
    <Card
      label={format.dateTime(new Date(note.createdAt), { dateStyle: 'medium' })}
      title={note.title}
      end={<Pill tone={pill.tone}>{t(pill.text)}</Pill>}
      onPress={() => router.push({ pathname: '/notes/[noteId]', params: { noteId: note.id } })}
    />
  );
}

function NotesList() {
  const t = useTranslations();
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<NotesFilter>(allNotes);
  const [pulling, setPulling] = useState(false);
  const notes = useInfiniteQuery(notesQuery(api.client, filter));
  useSessionCheck(notes.error);

  function show(status: NoteStatus | undefined) {
    setFilter(filterOf(status, filter.q ?? ''));
  }

  function find() {
    setFilter(filterOf(filter.status, search));
  }

  async function pull() {
    setPulling(true);
    await notes.refetch();
    setPulling(false);
  }

  const header = (
    <View style={{ gap: tokens['space-4'], paddingBottom: tokens['space-4'] }}>
      <PageHeader
        title={t('notes.title')}
        end={
          <Button onPress={() => router.push('/notes/new')} testID="new-note">
            {t('notes.new')}
          </Button>
        }
      />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: tokens['space-3'] }}>
        <View style={{ flex: 1 }}>
          <TextField
            label={t('notes.searchLabel')}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCorrect={false}
            onSubmitEditing={find}
            testID="search"
          />
        </View>
        <Button variant="soft" onPress={find} testID="find">
          {t('notes.search')}
        </Button>
      </View>
      <SegmentedControl label={t('notes.filterLabel')}>
        {filters.map(({ id, status, label }) => (
          <Segment
            key={id}
            current={filter.status === status}
            onPress={() => show(status)}
            testID={`show-${id}`}
          >
            {t(label)}
          </Segment>
        ))}
      </SegmentedControl>
    </View>
  );

  const nothing = emptyListOf(filter);

  const empty = showsFailure(notes) ? (
    <View style={{ gap: tokens['space-4'] }}>
      <Alert tone="danger" testID="notes-failed">
        {t('notes.loadFailed')}
      </Alert>
      <Actions>
        <Button
          variant="soft"
          loading={notes.isFetching}
          onPress={() => void notes.refetch()}
          testID="retry"
        >
          {t('failure.retry')}
        </Button>
      </Actions>
    </View>
  ) : notes.isPending ? undefined : (
    <EmptyState
      icon={<Icon name={nothing.icon} />}
      title={t(nothing.title)}
      description={t(nothing.text)}
      testID="notes-empty"
    />
  );

  const footer = notes.hasNextPage ? (
    <View style={{ paddingTop: tokens['space-4'] }}>
      <Actions>
        <Button
          variant="outline"
          tone="neutral"
          loading={notes.isFetchingNextPage}
          onPress={() => void notes.fetchNextPage()}
          testID="more"
        >
          {t('notes.more')}
        </Button>
      </Actions>
    </View>
  ) : undefined;

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: tokens['color-bg-page'] }}
      contentContainerStyle={{
        padding: tokens['space-6'],
        paddingBottom: spaceBelow(tokens['space-6'], insets.bottom, Platform.OS),
      }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      data={notesIn(notes.data)}
      keyExtractor={(note) => note.id}
      renderItem={({ item }) => <NoteCard note={item} />}
      ItemSeparatorComponent={Gap}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={footer}
      refreshControl={
        <RefreshControl
          refreshing={pulling}
          onRefresh={() => void pull()}
          tintColor={tokens['color-fg-muted']}
        />
      }
    />
  );
}
