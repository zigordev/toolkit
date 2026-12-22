import { List, Switch, SwitchRow, useTokens } from '@zigordev/ui-native';
import { useState } from 'react';
import { View } from 'react-native';
import type { Part } from './gallery';

function Switches() {
  const tokens = useTokens();
  const [remind, setRemind] = useState(true);
  const [summary, setSummary] = useState(false);
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: tokens['space-4'],
          padding: tokens['space-2'],
          marginHorizontal: -tokens['space-2'],
        }}
      >
        <Switch label="Remind me" checked={remind} onChange={setRemind} />
        <Switch label="Weekly summary" checked={summary} onChange={setSummary} />
        <Switch label="Push" checked={false} onChange={() => undefined} disabled />
        <Switch label="Email" checked onChange={() => undefined} disabled />
      </View>
      <List>
        <SwitchRow
          title="Remind me"
          detail="At 9:00 on the day"
          checked={remind}
          onChange={setRemind}
        />
        <SwitchRow title="Weekly summary" checked={summary} onChange={setSummary} />
        <SwitchRow
          title="Push"
          detail="Turned off in the phone's settings"
          checked={false}
          onChange={() => undefined}
          disabled
        />
      </List>
    </>
  );
}

export const switches: Part = { name: 'Switch', Sample: Switches };
