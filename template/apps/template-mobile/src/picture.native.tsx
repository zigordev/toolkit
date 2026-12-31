import { AppPicture, Avatar, Card, Pill, Segment, SegmentedControl } from '@zigordev/ui-native';
import { useFormatter, useNow, useTranslations } from 'use-intl';
import { AppBrand } from './brand.native';
import { type NoteStatus, statusPillOf } from './notes';

const day = 24 * 60 * 60 * 1000;

const samples = [
  { title: 'front.pictureTrain', daysAgo: 0, status: 'open' },
  { title: 'front.pictureCoffee', daysAgo: 1, status: 'done' },
  { title: 'front.pictureDentist', daysAgo: 3, status: 'open' },
  { title: 'phone.pictureBooks', daysAgo: 4, status: 'done' },
  { title: 'phone.picturePlants', daysAgo: 6, status: 'done' },
] as const satisfies readonly { title: string; daysAgo: number; status: NoteStatus }[];

export function Picture() {
  const t = useTranslations();
  const format = useFormatter();
  const now = useNow();
  return (
    <AppPicture
      label={t('front.pictureLabel')}
      start={<AppBrand size="sm" />}
      end={<Avatar name="Marta Ruiz" />}
      title={t('notes.title')}
    >
      <SegmentedControl label={t('notes.filterLabel')}>
        <Segment current>{t('notes.allNotes')}</Segment>
        <Segment>{t('notes.openNotes')}</Segment>
        <Segment>{t('notes.doneNotes')}</Segment>
      </SegmentedControl>
      {samples.map(({ title, daysAgo, status }) => {
        const pill = statusPillOf(status);
        return (
          <Card
            key={title}
            label={format.dateTime(new Date(now.getTime() - daysAgo * day), {
              dateStyle: 'medium',
            })}
            title={t(title)}
            end={<Pill tone={pill.tone}>{t(pill.text)}</Pill>}
          />
        );
      })}
    </AppPicture>
  );
}
