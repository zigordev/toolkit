import { cloneElement, isValidElement, type ReactNode } from 'react';
import { type StyleProp, Text, type TextStyle } from 'react-native';
import { isWords } from './written.ts';

export function written(node: ReactNode, style: TextStyle): ReactNode {
  return isWords(node) ? <Text style={style}>{node}</Text> : node;
}

export function writtenTitle(title: ReactNode, style: TextStyle): ReactNode {
  if (isValidElement<{ style?: StyleProp<TextStyle> }>(title) && title.type === Text) {
    return cloneElement(title, { style: [style, title.props.style] });
  }
  return written(title, style);
}
