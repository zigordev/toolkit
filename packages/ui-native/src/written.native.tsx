import { cloneElement, type ReactElement, type ReactNode } from 'react';
import { type StyleProp, Text, type TextProps, type TextStyle } from 'react-native';
import { isWords, loneText, ownText, type PartText, writingOf } from './written.ts';

const header = { accessibilityRole: 'header' } as const;

function isText(element: ReactElement): element is ReactElement<TextProps> {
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
  const writing = writingOf(node, isText);
  if (writing.kind === 'keep') {
    return node;
  }
  if (writing.kind === 'wrap') {
    return (
      <Text {...text} style={style}>
        {node}
      </Text>
    );
  }
  const drawn = writing.texts.map((element, place) =>
    cloneElement(element, { ...ownText(element.props, style, text), key: element.key ?? place })
  );
  return drawn.length === 1 ? drawn[0] : drawn;
}

export function writtenHeading(
  title: ReactNode,
  style: StyleProp<TextStyle>,
  text: PartText = {}
): ReactNode {
  const heading = { ...text, ...header };
  const lone = loneText(title, isText);
  return lone === undefined ? (
    <Text {...heading} style={style}>
      {title}
    </Text>
  ) : (
    cloneElement(lone, ownText(lone.props, style, heading))
  );
}
