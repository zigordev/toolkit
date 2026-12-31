import { useState } from 'react';
import { Keyboard } from 'react-native';
import { type Checked, check, type Schema } from './forms';

export interface Form {
  readonly problems: Checked<unknown>['problems'];
  readonly message: string | null;
  readonly busy: boolean;
  readonly say: (message: string | null) => void;
  readonly submit: () => void;
}

export function useForm<Values>(
  schema: Schema<Values>,
  input: unknown,
  send: (values: Values) => Promise<string | null>
): Form {
  const [problems, setProblems] = useState<Checked<Values>['problems']>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendChecked() {
    if (busy) {
      return;
    }
    Keyboard.dismiss();
    const checked = check(schema, input);
    setProblems(checked.problems);
    setMessage(null);
    if (checked.values === null) {
      return;
    }
    setBusy(true);
    const problem = await send(checked.values);
    setBusy(false);
    setMessage(problem);
  }

  return { problems, message, busy, say: setMessage, submit: () => void sendChecked() };
}
