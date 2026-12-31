'use client';

import { useLiveUpdates } from '@zigordev/live/react';
import { useRouter } from '../../../../i18n/navigation.ts';

export interface LiveNotesProps {
  readonly drawnAt: number;
  readonly noteId?: string;
}

export function LiveNotes({ drawnAt, noteId }: LiveNotesProps) {
  const router = useRouter();
  useLiveUpdates({
    drawnAt,
    onChange: (message) => {
      if (noteId === undefined || message.changes.some((change) => change.id === noteId)) {
        router.refresh();
      }
    },
    onResync: () => {
      router.refresh();
    },
  });
  return null;
}
