import { type FocusEvent, type MouseEvent, type PointerEvent, useRef } from 'react';

type FocusCause = 'press' | 'back-to-window';

const doubleTapMs = 500;

function hasFocus(field: HTMLInputElement): boolean {
  return field.ownerDocument.activeElement === field;
}

function isReplaceable(field: HTMLInputElement): boolean {
  return field.value !== '' && !field.readOnly;
}

function isAllSelected(field: HTMLInputElement): boolean {
  return field.selectionStart === 0 && field.selectionEnd === field.value.length;
}

export function useSelectOnFocus() {
  const cause = useRef<FocusCause>(undefined);
  const selectedAt = useRef(0);
  const lifted = useRef(false);

  function select(field: HTMLInputElement): void {
    if (!isReplaceable(field)) return;
    field.select();
    selectedAt.current = performance.now();
  }

  return {
    onPointerDown({ currentTarget, pointerType }: PointerEvent<HTMLInputElement>) {
      const isDoubleTap = performance.now() - selectedAt.current < doubleTapMs;
      lifted.current =
        pointerType !== 'mouse' &&
        !isDoubleTap &&
        hasFocus(currentTarget) &&
        isReplaceable(currentTarget) &&
        isAllSelected(currentTarget);
      if (lifted.current) {
        const end = currentTarget.value.length;
        currentTarget.setSelectionRange(end, end);
      }
    },
    onPointerCancel({ currentTarget }: PointerEvent<HTMLInputElement>) {
      if (lifted.current) select(currentTarget);
      lifted.current = false;
    },
    onMouseDown({ currentTarget }: MouseEvent<HTMLInputElement>) {
      cause.current = hasFocus(currentTarget) ? undefined : 'press';
    },
    onFocus({ currentTarget }: FocusEvent<HTMLInputElement>) {
      if (cause.current === undefined) select(currentTarget);
      if (cause.current === 'back-to-window') cause.current = undefined;
    },
    onClick({ currentTarget }: MouseEvent<HTMLInputElement>) {
      const { selectionStart, selectionEnd } = currentTarget;
      if (cause.current === 'press' && selectionStart === selectionEnd) select(currentTarget);
      cause.current = undefined;
    },
    onBlur({ currentTarget }: FocusEvent<HTMLInputElement>) {
      cause.current = hasFocus(currentTarget) ? 'back-to-window' : undefined;
    },
  };
}
