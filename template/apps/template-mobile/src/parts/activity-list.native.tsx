import { ActivityItem, ActivityList, Card, Pill, type PillTone } from '@zigordev/ui-native';
import type { Part } from './gallery';

const team = [
  { time: 'Mon', dateTime: '2026-12-15', text: 'Marta opened round 31.' },
  { time: 'Mon', dateTime: '2026-12-15', text: 'Ana confirmed the results of round 30: 10 hits.' },
  { time: 'Sat', dateTime: '2026-12-13', text: 'Ana locked the ticket of round 30.' },
  { time: 'Oct 12', dateTime: '2026-10-12', text: 'Javi joined with the link.' },
];

const log: readonly {
  readonly time: string;
  readonly dateTime: string;
  readonly tone: PillTone;
  readonly kind: string;
  readonly text: string;
}[] = [
  {
    time: '14:02',
    dateTime: '2026-12-18T14:02:11',
    tone: 'success',
    kind: 'Filled',
    text: 'Bought 0.004 BTC at 61,840.20 USDT.',
  },
  {
    time: '13:47',
    dateTime: '2026-12-18T13:47:05',
    tone: 'info',
    kind: 'Signal',
    text: 'The price crossed under the lower band.',
  },
  {
    time: '13:30',
    dateTime: '2026-12-18T13:30:00',
    tone: 'neutral',
    kind: 'Started',
    text: 'Run 42 started in paper trading, with 1,000 USDT.',
  },
];

function Activity() {
  return (
    <>
      <Card label="Activity">
        <ActivityList>
          {team.map((entry) => (
            <ActivityItem key={entry.text} time={entry.time} dateTime={entry.dateTime}>
              {entry.text}
            </ActivityItem>
          ))}
        </ActivityList>
      </Card>
      <Card title="Live log">
        <ActivityList>
          {log.map((entry) => (
            <ActivityItem
              key={entry.dateTime}
              time={entry.time}
              dateTime={entry.dateTime}
              kind={<Pill tone={entry.tone}>{entry.kind}</Pill>}
            >
              {entry.text}
            </ActivityItem>
          ))}
        </ActivityList>
      </Card>
    </>
  );
}

export const activityList: Part = { name: 'ActivityList', Sample: Activity };
