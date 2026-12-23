import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';

export function written(node: ReactNode, style: TextStyle): ReactNode {
  return typeof node === 'string' || typeof node === 'number' ? (
    <Text style={style}>{node}</Text>
  ) : (
    node
  );
}
