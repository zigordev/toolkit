import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';
import { isWords } from './written.ts';

export function written(node: ReactNode, style: TextStyle): ReactNode {
  return isWords(node) ? <Text style={style}>{node}</Text> : node;
}
