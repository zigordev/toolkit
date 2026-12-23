import { Button, Sheet, TextField } from '@zigordev/ui-native';
import { useState } from 'react';
import type { Part } from './gallery';

function Sheets() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet
      title="Join a team"
      label="Kini"
      description="Ask the team's captain for its code."
      closeLabel="Close"
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="soft" testID="sheet-open">
          Join with a code
        </Button>
      }
      footer={
        <Button testID="sheet-close" onPress={() => setOpen(false)}>
          Join
        </Button>
      }
    >
      <TextField label="Code" autoCapitalize="characters" />
    </Sheet>
  );
}

export const sheet: Part = { name: 'Sheet', Sample: Sheets };
