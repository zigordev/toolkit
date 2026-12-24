import { Button, type ButtonTone, type ButtonVariant, useTokens } from '@zigordev/ui-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Part } from './gallery';

const variants: readonly (readonly [ButtonVariant, string])[] = [
  ['solid', 'Solid'],
  ['soft', 'Soft'],
  ['outline', 'Outline'],
  ['ghost', 'Ghost'],
];

const tones: readonly (readonly [ButtonTone, string])[] = [
  ['accent', 'Accent'],
  ['neutral', 'Neutral'],
  ['danger', 'Danger'],
];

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

function Buttons() {
  const drafts = 3;
  return (
    <>
      <Row>
        {variants.map(([variant, label]) => (
          <Button key={variant} variant={variant}>
            {label}
          </Button>
        ))}
      </Row>
      <Row>
        {tones.map(([tone, label]) => (
          <Button key={tone} tone={tone}>
            {label}
          </Button>
        ))}
      </Row>
      <Row>
        {tones.map(([tone, label]) => (
          <Button key={tone} tone={tone} variant="outline">
            {label}
          </Button>
        ))}
      </Row>
      <Row>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </Row>
      <Row>
        <Button disabled>Disabled</Button>
        <Button variant="soft" loading>
          Saving
        </Button>
        <Button variant="outline" tone="neutral">
          Save {drafts} drafts
        </Button>
      </Row>
    </>
  );
}

export const button: Part = { name: 'Button', Sample: Buttons };
