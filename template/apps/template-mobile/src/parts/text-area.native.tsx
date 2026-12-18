import { TextArea } from '@zigordev/ui-native';
import type { Part } from './gallery';

function TextAreas() {
  return (
    <>
      <TextArea label="Note" placeholder="Write anything" description="Up to 10,000 characters." />
      <TextArea
        label="Note"
        defaultValue="Milk, bread and the paper."
        error="Write at most 10,000 characters."
      />
    </>
  );
}

export const textArea: Part = { name: 'TextArea', Sample: TextAreas };
