import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { type Column, Measured, useColumn } from '../column.native.tsx';
import { itemsOf } from '../items.ts';
import { isWide } from '../sheet/style.ts';
import { useTokens } from '../theme.native.tsx';
import { written } from '../written.native.tsx';
import {
  type ActivityForm,
  activityForm,
  activityItemStyles,
  activityPlaceStyle,
  showsKinds,
} from './style.ts';

interface ActivityColumns {
  readonly form: ActivityForm;
  readonly kinds: boolean;
  readonly time: Column;
  readonly kind: Column;
}

const ActivityContext = createContext<ActivityColumns | undefined>(undefined);

export interface ActivityListProps {
  readonly children: ReactNode;
  readonly testID?: string;
}

export interface ActivityItemProps {
  readonly time: ReactNode;
  readonly dateTime: string;
  readonly kind?: ReactNode;
  readonly children: ReactNode;
  readonly testID?: string;
}

export function ActivityList({ children, testID }: ActivityListProps) {
  const tokens = useTokens();
  const time = useColumn();
  const kind = useColumn();
  const wide = isWide(useWindowDimensions().width);
  const kinds = showsKinds(children, kind.widest);
  const columns = useMemo(
    () => ({ form: activityForm(wide, kinds), kinds, time, kind }),
    [wide, kinds, time, kind]
  );
  const items = itemsOf(children);
  return (
    <ActivityContext value={columns}>
      <View accessibilityRole="list" {...(testID === undefined ? {} : { testID })}>
        {items.map((item, index) => (
          <View
            key={item.key}
            style={activityPlaceStyle(tokens, {
              first: index === 0,
              last: index === items.length - 1,
            })}
          >
            {item}
          </View>
        ))}
      </View>
    </ActivityContext>
  );
}

export function ActivityItem({ time, kind, children, testID }: ActivityItemProps) {
  const columns = useContext(ActivityContext);
  const form = columns?.form ?? 'row';
  const styles = activityItemStyles(useTokens(), {
    form,
    timeWidth: columns?.time.widest ?? 0,
    kindWidth: columns?.kind.widest ?? 0,
  });
  const timeSlot = (
    <View style={styles.time}>
      <Measured column={columns?.time}>{written(time, styles.timeText)}</Measured>
    </View>
  );
  const kindSlot =
    columns?.kinds || kind ? (
      <View style={styles.kind}>
        <Measured column={columns?.kind}>{written(kind, styles.words)}</Measured>
      </View>
    ) : null;
  const text = <View style={styles.text}>{written(children, styles.words)}</View>;
  return (
    <View accessible style={styles.item} {...(testID === undefined ? {} : { testID })}>
      {form === 'stacked' ? (
        <>
          <View style={styles.line}>
            {timeSlot}
            {kindSlot}
          </View>
          {text}
        </>
      ) : (
        <View style={styles.line}>
          {timeSlot}
          {kindSlot}
          {text}
        </View>
      )}
    </View>
  );
}
