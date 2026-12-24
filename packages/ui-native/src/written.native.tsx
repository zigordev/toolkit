import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { type StyleProp, Text, type TextProps, type TextStyle } from 'react-native';
import { isWords, ownText, type PartText } from './written.ts';

function isText(element: ReactElement): boolean {
  return element.type === Text;
}

export function isWritten(node: ReactNode): boolean {
  return isWords(node, isText);
}

export function written(
  node: ReactNode,
  style: StyleProp<TextStyle>,
  text: PartText = {}
): ReactNode {
  if (isValidElement<TextProps>(node) && isText(node)) {
    return cloneElement(node, ownText(node.props, style, text));
  }
  return isWritten(node) ? (
    <Text {...text} style={style}>
      {node}
    </Text>
  ) : (
    node
  );
}
