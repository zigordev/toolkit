import { Button, Card, lineHeight, Pill, ProgressBar, useTokens } from '@zigordev/ui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Part } from './gallery';

function ProgressBars() {
  const tokens = useTokens();
  const [done, setDone] = useState(42);
  const size = tokens['font-size-md'];
  const words = {
    color: tokens['color-fg-default'],
    fontSize: size,
    lineHeight: lineHeight(size, tokens['font-line-height-normal']),
  };
  return (
    <>
      <Card label="Filling in history" title="SOL/USDT, 2022-01-01 to 2023-12-31">
        <View style={{ gap: tokens['space-2'] }}>
          <ProgressBar value={62} accessibilityLabel="Filling in history" />
          <Text style={words}>Month 15 of 24. About a minute left.</Text>
        </View>
      </Card>
      <Card label="Backtest" title="Slow average, SOL/USDT" end={<Pill tone="info">Running</Pill>}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens['space-2'] }}>
          <ProgressBar value={done} accessibilityLabel="Backtest" />
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[words, { fontVariant: ['tabular-nums'] }]}
          >
            {`${done} %`}
          </Text>
        </View>
      </Card>
      <Button
        variant="outline"
        tone="neutral"
        onPress={() => setDone((step) => (step >= 100 ? 0 : Math.min(step + 10, 100)))}
      >
        Advance
      </Button>
    </>
  );
}

export const progressBar: Part = { name: 'ProgressBar', Sample: ProgressBars };
