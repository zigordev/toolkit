import { Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import type { StyleProp, TextProps, TextStyle } from 'react-native';

export type InlineCheck<P> = (element: ReactElement) => element is ReactElement<P>;

export type PartText = Omit<TextProps, 'style' | 'children'>;

export type Writing<P> =
  | { readonly kind: 'keep' }
  | { readonly kind: 'wrap' }
  | { readonly kind: 'lone'; readonly texts: readonly ReactElement<P>[] };

export const balanced = {
  textBreakStrategy: 'balanced',
  lineBreakStrategyIOS: 'push-out',
} as const satisfies PartText;

export const frontTitle = {
  ...balanced,
  dynamicTypeRamp: 'largeTitle',
} as const satisfies PartText;

const keep = { kind: 'keep' } as const;
const wrap = { kind: 'wrap' } as const;

function isNothing(node: ReactNode): boolean {
  return node === null || node === undefined || typeof node === 'boolean';
}

function isBare(node: ReactNode): boolean {
  return typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint';
}

function piecesOf(node: ReactNode): readonly ReactNode[] {
  if (isNothing(node)) {
    return [];
  }
  if (Array.isArray(node)) {
    return node.flatMap((piece: ReactNode) => piecesOf(piece));
  }
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) {
    return piecesOf(node.props.children);
  }
  return [node];
}

export function writingOf<P>(node: ReactNode, inline?: InlineCheck<P>): Writing<P> {
  const pieces = piecesOf(node);
  const bare = pieces.filter(isBare).length;
  const texts = pieces.filter(
    (piece): piece is ReactElement<P> => isValidElement(piece) && inline?.(piece) === true
  );
  if (pieces.length === 0 || bare + texts.length < pieces.length) {
    return keep;
  }
  return bare > 0 ? wrap : { kind: 'lone', texts };
}

export function isWords<P>(node: ReactNode, inline?: InlineCheck<P>): boolean {
  return writingOf(node, inline).kind !== 'keep';
}

export function loneText<P>(node: ReactNode, inline: InlineCheck<P>): ReactElement<P> | undefined {
  const writing = writingOf(node, inline);
  return writing.kind === 'lone' && writing.texts.length === 1 ? writing.texts[0] : undefined;
}

function defined<T extends object>(props: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

export function ownText(own: TextProps, style: StyleProp<TextStyle>, text: PartText): TextProps {
  return { ...text, ...defined(own), style: [style, own.style] };
}
