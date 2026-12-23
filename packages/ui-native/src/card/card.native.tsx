import type { NativeTokens } from '@zigordev/tokens/native';
import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  Text,
  type TextStyle,
  View,
} from 'react-native';
import { List } from '../list/list.native.tsx';
import { useTokens } from '../theme.native.tsx';
import { written } from '../written.native.tsx';
import { type CardStyles, cardListStyle, cardStyles } from './style.ts';

export interface CardProps extends Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  readonly label?: ReactNode;
  readonly title?: ReactNode;
  readonly end?: ReactNode;
  readonly children?: ReactNode;
}

interface Slots {
  readonly label: ReactNode;
  readonly title: ReactNode;
  readonly end: ReactNode;
  readonly children: ReactNode;
}

function titleOf(title: ReactNode, style: TextStyle): ReactNode {
  if (isValidElement<{ style?: StyleProp<TextStyle> }>(title) && title.type === Text) {
    return cloneElement(title, { style: [style, title.props.style] });
  }
  return written(title, style);
}

function bodyOf(
  children: ReactNode,
  tokens: NativeTokens,
  styles: CardStyles,
  underHeading: boolean
): ReactNode {
  if (typeof children === 'string' || typeof children === 'number') {
    return <Text style={styles.text}>{children}</Text>;
  }
  const items = Children.toArray(children);
  return items.map((item, place) =>
    isValidElement(item) && item.type === List ? (
      <View
        key={item.key}
        style={cardListStyle(tokens, {
          first: place === 0,
          last: place === items.length - 1,
          underHeading,
        })}
      >
        {item}
      </View>
    ) : (
      item
    )
  );
}

function parts({ label, title, end, children }: Slots, tokens: NativeTokens, styles: CardStyles) {
  const row = Boolean(title) || Boolean(end);
  return (
    <>
      {label ? written(label, styles.label) : null}
      {row ? (
        <View style={styles.row}>
          {title ? <View style={styles.title}>{titleOf(title, styles.titleText)}</View> : null}
          {end ? <View style={styles.end}>{written(end, styles.text)}</View> : null}
        </View>
      ) : null}
      {children ? (
        <View style={styles.body}>{bodyOf(children, tokens, styles, Boolean(label) || row)}</View>
      ) : null}
    </>
  );
}

export function Card({ label, title, end, children, ...pressable }: CardProps) {
  const tokens = useTokens();
  const slots = { label, title, end, children };
  if (pressable.onPress === undefined) {
    const { testID } = pressable;
    const styles = cardStyles(tokens, { pressable: false, pressed: false });
    return (
      <View style={styles.card} {...(testID === undefined ? {} : { testID })}>
        {parts(slots, tokens, styles)}
      </View>
    );
  }
  const look = (pressed: boolean) => cardStyles(tokens, { pressable: true, pressed });
  return (
    <Pressable
      accessibilityRole="button"
      {...pressable}
      style={({ pressed }) => look(pressed).card}
    >
      {({ pressed }) => parts(slots, tokens, look(pressed))}
    </Pressable>
  );
}
