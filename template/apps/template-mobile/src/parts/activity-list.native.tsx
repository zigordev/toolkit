import {
  ActivityItem,
  ActivityList,
  Card,
  Pill,
  type PillTone,
  useTokens,
} from '@zigordev/ui-native';
import { Text } from 'react-native';
import type { Part } from './gallery';

interface LogLine {
  readonly time: string;
  readonly dateTime: string;
  readonly tone: PillTone;
  readonly kind: string;
  readonly text: string;
}

const log: readonly LogLine[] = [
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

function LogEntry({ line }: { readonly line: LogLine }) {
  return (
    <ActivityItem
      time={line.time}
      dateTime={line.dateTime}
      kind={<Pill tone={line.tone}>{line.kind}</Pill>}
    >
      {line.text}
    </ActivityItem>
  );
}

function Activity() {
  const strong = { fontWeight: useTokens()['font-weight-semibold'] };
  return (
    <>
      <Card label="Activity">
        <ActivityList>
          <ActivityItem time="Mon" dateTime="2026-12-15">
            Marta opened round 31.
          </ActivityItem>
          <ActivityItem time="Mon" dateTime="2026-12-15">
            Ana confirmed the results of round 30: <Text style={strong}>10 hits</Text>.
          </ActivityItem>
          <ActivityItem time="Sat" dateTime="2026-12-13">
            Ana locked the ticket of round 30.
          </ActivityItem>
          <ActivityItem time="Oct 12" dateTime="2026-10-12">
            Javi joined with the link.
          </ActivityItem>
        </ActivityList>
      </Card>
      <Card title="Live log">
        <ActivityList>
          {log.map((line) => (
            <LogEntry key={line.dateTime} line={line} />
          ))}
        </ActivityList>
      </Card>
    </>
  );
}

export const activityList: Part = { name: 'ActivityList', Sample: Activity };
