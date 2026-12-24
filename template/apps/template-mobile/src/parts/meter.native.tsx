import { Card, lineHeight, Meter, Pill, useTokens } from '@zigordev/ui-native';
import { Text, View } from 'react-native';
import type { Part } from './gallery';

function Meters() {
  const tokens = useTokens();
  const size = tokens['font-size-md'];
  const words = {
    color: tokens['color-fg-default'],
    fontSize: size,
    lineHeight: lineHeight(size, tokens['font-line-height-normal']),
  };
  return (
    <>
      <Card label="This week" title="You did 30 points" end={<Pill tone="warning">10 behind</Pill>}>
        <View style={{ gap: tokens['space-2'] }}>
          <Meter
            value={30}
            max={60}
            target={40}
            accessibilityLabel="Your points this week"
            aria-valuetext="30 points"
          />
          <Text style={words}>Your share is 40 points</Text>
        </View>
      </Card>
      <Card label="Shares this week" title="Ben" end={<Pill tone="info">15 ahead</Pill>}>
        <Meter
          value={45}
          max={60}
          target={30}
          accessibilityLabel="Ben's points this week"
          aria-valuetext="45 points, 15 ahead of his share"
        />
      </Card>
      <Card label="Goal" title="Pizza night" end="250 of 450">
        <Meter
          value={250}
          max={450}
          accessibilityLabel="Pizza night"
          aria-valuetext="250 of 450 points"
        />
      </Card>
    </>
  );
}

export const meter: Part = { name: 'Meter', Sample: Meters };
