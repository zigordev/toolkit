import { Button, Card, Pill } from '@zigordev/ui-native';
import { useState } from 'react';
import { Text } from 'react-native';
import type { Part } from './gallery';

const kickOff = '21:00';

function Cards() {
  const [picked, setPicked] = useState(false);
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Card label="Today, 21:00" title="Spain – Italy" end={<Pill>Your pick 2–1</Pill>} />
      <Card
        label="Tomorrow, 20:45"
        title="Portugal – Chile"
        end={
          picked ? (
            <Pill tone="success">Saved</Pill>
          ) : (
            <Button size="sm" onPress={() => setPicked(true)}>
              Pick
            </Button>
          )
        }
      />
      <Card
        label="Today, 18:00"
        title="France – Brazil"
        end={<Pill tone={opened ? 'success' : 'neutral'}>{opened ? 'Opened' : 'Tap to open'}</Pill>}
        onPress={() => setOpened(!opened)}
      />
      <Card
        label="EURO 2028"
        title={<Text accessibilityRole="header">Matchday 12</Text>}
        end={<Pill>15 of 15</Pill>}
      >
        Spain – Italy, today at {kickOff}
      </Card>
      <Card
        title="Borussia Mönchengladbach – Wolverhampton Wanderers, the replay of the cup tie"
        end={<Pill tone="success">Saved</Pill>}
      />
    </>
  );
}

export const card: Part = { name: 'Card', Sample: Cards };
