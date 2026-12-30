import { AppPicture, Avatar, Card, Pill, Tile, Tiles } from '@zigordev/ui';
import { useFormatter, useNow, useTranslations } from 'next-intl';
import { Logo } from '../logo.tsx';

const day = 24 * 60 * 60 * 1000;

export function Picture() {
  const app = useTranslations('app');
  const t = useTranslations('front');
  const notes = useTranslations('notes');
  const format = useFormatter();
  const now = useNow();
  const samples = [
    { title: t('pictureTrain'), daysAgo: 0, done: false },
    { title: t('pictureCoffee'), daysAgo: 1, done: true },
    { title: t('pictureDentist'), daysAgo: 3, done: false },
  ];
  return (
    <AppPicture
      label={t('pictureLabel')}
      start={
        <>
          <Logo size={20} />
          {app('name')}
        </>
      }
      end={<Avatar name="Marta Ruiz" size="sm" />}
      title={notes('title')}
    >
      <Tiles layout="row">
        <Tile label={notes('allNotes')} value={8} />
        <Tile label={notes('countOpen')} value={3} />
        <Tile label={notes('countDone')} value={5} />
      </Tiles>
      {samples.map(({ title, daysAgo, done }) => (
        <Card
          key={title}
          label={format.dateTime(new Date(now.getTime() - daysAgo * day), { dateStyle: 'medium' })}
          title={title}
          end={done ? <Pill tone="success">{notes('done')}</Pill> : <Pill>{notes('open')}</Pill>}
        />
      ))}
    </AppPicture>
  );
}
