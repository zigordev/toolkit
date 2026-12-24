import { Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

export type InlineCheck = (element: ReactElement) => boolean;

function isNothing(node: ReactNode): boolean {
  return node === null || node === undefined || typeof node === 'boolean';
}

function piecesOf(node: ReactNode): readonly ReactNode[] | undefined {
  if (Array.isArray(node)) {
    return node;
  }
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) {
    return [node.props.children];
  }
  return undefined;
}

export function isWords(node: ReactNode, inline?: InlineCheck): boolean {
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint') {
    return true;
  }
  const pieces = piecesOf(node);
  if (pieces === undefined) {
    return isValidElement(node) && inline?.(node) === true;
  }
  return (
    pieces.some((piece) => !isNothing(piece)) &&
    pieces.every((piece) => isNothing(piece) || isWords(piece, inline))
  );
}
