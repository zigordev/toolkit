import { Badge, Button, Icon, useTokens } from '@zigordev/ui-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Part } from './gallery';

function Row({ children }: { readonly children: ReactNode }) {
  const tokens = useTokens();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: tokens['space-3'],
      }}
    >
      {children}
    </View>
  );
}

function Badges() {
  return (
    <>
      <Row>
        <Badge count={3} />
        <Badge />
        <Badge count={99} />
        <Badge count={120} />
        <Badge count={12} max={9} />
      </Row>
      <Row>
        <Button
          iconOnly
          variant="ghost"
          tone="neutral"
          accessibilityLabel="Account, 2 requests to join"
        >
          <Icon name="circle-user" />
          <Badge count={2} />
        </Button>
        <Button iconOnly variant="outline" tone="neutral" accessibilityLabel="Search, new results">
          <Icon name="search" />
          <Badge />
        </Button>
      </Row>
    </>
  );
}

export const badge: Part = { name: 'Badge', Sample: Badges };
