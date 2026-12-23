import { Button, Icon, iconNames, useTokens } from '@zigordev/ui-native';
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

function Icons() {
  return (
    <>
      <Row>
        {iconNames.map((name) => (
          <Icon key={name} name={name} />
        ))}
      </Row>
      <Row>
        <Icon name="bell" size="sm" />
        <Icon name="bell" />
        <Icon name="bell" size="lg" />
      </Row>
      <Row>
        <Button startIcon={<Icon name="plus" />}>Add a task</Button>
        <Button iconOnly variant="outline" tone="neutral" accessibilityLabel="Notifications">
          <Icon name="bell" />
        </Button>
        <Button variant="ghost" tone="danger" startIcon={<Icon name="trash" />}>
          Delete
        </Button>
      </Row>
    </>
  );
}

export const icon: Part = { name: 'Icon', Sample: Icons };
