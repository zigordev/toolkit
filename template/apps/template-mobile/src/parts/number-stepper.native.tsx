import { NumberStepper } from '@zigordev/ui-native';
import type { Part } from './gallery';

function NumberSteppers() {
  return (
    <>
      <NumberStepper
        label="Juegos to win"
        decrementLabel="One juego fewer"
        incrementLabel="One juego more"
        defaultValue={3}
        min={1}
        max={9}
      />
      <NumberStepper
        label="Scotland goals"
        decrementLabel="One goal less"
        incrementLabel="One goal more"
        defaultValue={1}
        min={0}
        size="sm"
      />
      <NumberStepper
        label="Ben's share"
        decrementLabel="Half a euro less"
        incrementLabel="Half a euro more"
        defaultValue={12.5}
        step={0.5}
        format={{ style: 'currency', currency: 'EUR' }}
        locale="en"
      />
      <NumberStepper
        label="Held"
        decrementLabel="One fewer"
        incrementLabel="One more"
        defaultValue={9}
        readOnly
      />
      <NumberStepper
        label="Players"
        decrementLabel="One player fewer"
        incrementLabel="One player more"
        defaultValue={4}
        disabled
      />
    </>
  );
}

export const numberStepper: Part = { name: 'NumberStepper', Sample: NumberSteppers };
