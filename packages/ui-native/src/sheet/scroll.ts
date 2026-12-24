import { createContext } from 'react';

export interface SheetView {
  readonly scroll: number;
  readonly height: number;
  readonly content: number;
}

export type ShowInSheet = (start: number, size: number) => void;

export const SheetScrollContext = createContext<ShowInSheet | undefined>(undefined);

export function scrollToMiddle(view: SheetView, start: number, size: number): number {
  const { scroll, height, content } = view;
  if (start >= scroll && start + size <= scroll + height) {
    return scroll;
  }
  const middle = Math.round(start + (size - height) / 2);
  return Math.max(0, Math.min(middle, content - height));
}
