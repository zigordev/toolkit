import { Segment, SegmentedControl } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

const spans = ['Day', 'Week', 'Month'] as const;

function Spans() {
  const [span, setSpan] = useState<string>('Week');
  return (
    <SegmentedControl label="Show">
      {spans.map((one) => (
        <Segment key={one} current={span === one} onPress={() => setSpan(one)}>
          {one}
        </Segment>
      ))}
    </SegmentedControl>
  );
}

function SegmentedControls() {
  return (
    <>
      <Spans />
      <SegmentedControl label="Whose chores" disabled>
        <Segment current>Mine</Segment>
        <Segment>Everyone's</Segment>
      </SegmentedControl>
    </>
  );
}

export const segmentedControl: Part = { name: 'SegmentedControl', Sample: SegmentedControls };
