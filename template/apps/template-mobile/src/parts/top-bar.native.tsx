import { Avatar, Button, lineHeight, TopBar, useTokens } from '@zigordev/ui-native';
import { Text } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { Part } from './gallery';

const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };

function Brand({ name }: { readonly name: string }) {
  const tokens = useTokens();
  const size = tokens['font-size-lg'];
  return (
    <Text
      style={{
        color: tokens['color-fg-default'],
        fontSize: size,
        fontWeight: tokens['font-weight-semibold'],
        lineHeight: lineHeight(size, tokens['font-line-height-tight']),
      }}
    >
      {name}
    </Text>
  );
}

function TopBars() {
  return (
    <SafeAreaInsetsContext value={noInsets}>
      <TopBar start={<Brand name="Kini" />} end={<Avatar name="Ana Ruiz" label="Ana Ruiz" />} />
      <TopBar
        start={<Brand name="Co-Live" />}
        nav={
          <Button size="sm" variant="outline" tone="neutral">
            Casa Olaso
          </Button>
        }
        end={<Avatar name="Ben Ortiz" label="Ben Ortiz" />}
      />
    </SafeAreaInsetsContext>
  );
}

export const topBar: Part = { name: 'TopBar', Sample: TopBars };
