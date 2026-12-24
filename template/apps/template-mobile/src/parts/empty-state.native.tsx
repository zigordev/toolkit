import { Button, Card, EmptyState, Icon } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

function EmptyStates() {
  const [started, setStarted] = useState(false);
  return (
    <>
      <Card title="Runs">
        <EmptyState
          icon={<Icon name="circle-play" />}
          title={started ? 'Run 42 is starting' : 'No runs yet'}
          description="A run starts when you start a strategy on a pair. Its trades, its value and its log show here."
          actions={started ? null : <Button onPress={() => setStarted(true)}>Start a run</Button>}
        />
      </Card>
      <EmptyState
        title="No notes match “invoice”"
        description="No note has this word in its title or its text. Try another word, or clear the search to see every note again."
        actions={
          <Button variant="soft" onPress={() => setStarted(false)}>
            Clear the search
          </Button>
        }
      />
    </>
  );
}

export const emptyState: Part = { name: 'EmptyState', Sample: EmptyStates };
