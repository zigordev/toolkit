import { Pill, type PillTone, useTokens } from '@zigordev/ui-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Part } from './gallery';

const tones: readonly PillTone[] = ['accent', 'neutral', 'info', 'success', 'warning', 'danger'];

function Row({ children }: { readonly children: ReactNode }) {
  const tokens = useTokens();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: tokens['space-2'],
      }}
    >
      {children}
    </View>
  );
}

function Pills() {
  return (
    <>
      <Row>
        {tones.map((tone) => (
          <Pill key={tone} tone={tone}>
            {`A ${tone} state`}
          </Pill>
        ))}
      </Row>
      <Row>
        <Pill tone="warning">Waiting for the other player to confirm the result of the match</Pill>
      </Row>
    </>
  );
}

export const pill: Part = { name: 'Pill', Sample: Pills };
