import { type ComponentPropsWithRef, useState } from 'react';
import { countSigns, inPageSign, otherSign } from './decimal-sign.ts';

type NumberInputProps = Omit<ComponentPropsWithRef<'input'>, 'value'> & {
  readonly locale: string | undefined;
  readonly format: Intl.NumberFormatOptions | undefined;
  readonly number: number | null;
  readonly value?: string;
};

interface Typed {
  readonly text: string;
  readonly read: string;
  readonly signsFromPage: number;
}

export function NumberInput({
  locale,
  format,
  number,
  value = '',
  placeholder,
  onChange,
  onPaste,
  onBlur,
  ...input
}: NumberInputProps) {
  const [typed, setTyped] = useState<readonly (Typed | undefined)[]>([]);
  const kept = typed.find((one) => one?.read === value);
  const text = kept?.text ?? value;
  const written = number === null ? '' : new Intl.NumberFormat(locale, format).format(number);

  function read(next: string, added: string): string {
    const other = otherSign(locale, format);
    const signsFromPage = Math.min(
      kept?.signsFromPage ?? countSigns(value, other.sign),
      countSigns(next, other.sign) - countSigns(added, other.sign)
    );
    const inPage = inPageSign(next, other, signsFromPage);
    setTyped([{ text: next, read: inPage, signsFromPage }, kept]);
    return inPage;
  }

  return (
    <span
      className="ds-number-stepper__field"
      data-shown={text || placeholder}
      data-written={written}
      suppressHydrationWarning
    >
      <input
        {...input}
        value={text}
        placeholder={placeholder}
        onChange={(event) => {
          const { data } = event.nativeEvent as InputEvent;
          const next = read(event.currentTarget.value, data ?? '');
          onChange?.(Object.create(event, { currentTarget: { value: { value: next } } }));
        }}
        onPaste={(event) => {
          const { selectionStart, selectionEnd } = event.currentTarget;
          const before = text.slice(0, selectionStart ?? 0);
          const after = text.slice(selectionEnd ?? 0);
          const pasted = event.clipboardData.getData('text/plain');
          const next = read(before + pasted + after, pasted);
          const piece = next.slice(before.length, before.length + pasted.length);
          onPaste?.(Object.create(event, { clipboardData: { value: { getData: () => piece } } }));
        }}
        onBlur={(event) => {
          setTyped([]);
          onBlur?.(event);
        }}
      />
    </span>
  );
}
