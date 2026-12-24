import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { type StyleProp, Text, type TextStyle } from 'react-native';
import { isWords } from './written.ts';

function isText(element: ReactElement): boolean {
  return element.type === Text;
}

export function isWritten(node: ReactNode): boolean {
  return isWords(node, isText);
}

export function written(node: ReactNode, style: TextStyle): ReactNode {
  return isWritten(node) ? <Text style={style}>{node}</Text> : node;
}

export function writtenTitle(title: ReactNode, style: TextStyle): ReactNode {
  if (isValidElement<{ style?: StyleProp<TextStyle> }>(title) && isText(title)) {
    return cloneElement(title, { style: [style, title.props.style] });
  }
  return written(title, style);
}
