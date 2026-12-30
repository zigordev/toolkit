import { useEffect, useEffectEvent, useState } from 'react';
import type { Path, PathValue, UseFormReturn } from 'react-hook-form';

export function useEarlyPress<Fields extends Record<string, string | boolean>>(
  { getValues, setValue }: Pick<UseFormReturn<Fields>, 'getValues' | 'setValue'>,
  send: () => Promise<void>
): (typed: FormData) => void {
  const [early, setEarly] = useState<FormData | null>(null);

  const sendEarly = useEffectEvent((typed: FormData) => {
    for (const [name, value] of Object.entries(getValues())) {
      const given = typeof value === 'boolean' ? typed.has(name) : typed.get(name);
      if (given !== null) {
        setValue(name as Path<Fields>, given as PathValue<Fields, Path<Fields>>);
      }
    }
    void send();
  });

  useEffect(() => {
    if (early !== null) {
      setEarly(null);
      sendEarly(early);
    }
  }, [early]);

  return setEarly;
}
