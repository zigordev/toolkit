import { Children, isValidElement, type ReactNode } from 'react';
import { Pressable, type PressableProps, Text, type TextStyle, View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { type ListRowStyles, listRowStyles, listStyles } from './style.ts';

export interface ListProps {
  readonly children: ReactNode;
  readonly testID?: string;
}

interface RowParts {
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly position?: ReactNode;
  readonly lead?: ReactNode;
  readonly value?: ReactNode;
  readonly end?: ReactNode;
}

export interface ListRowProps
  extends RowParts,
    Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  readonly current?: boolean;
  readonly disabled?: boolean;
}

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

function written(node: ReactNode, style: TextStyle): ReactNode {
  return typeof node === 'string' || typeof node === 'number' ? (
    <Text style={style}>{node}</Text>
  ) : (
    node
  );
}

function parts({ title, detail, position, lead, value, end }: RowParts, styles: ListRowStyles) {
  return (
    <>
      {filled(position) ? written(position, styles.position) : null}
      {filled(lead) ? <View style={styles.lead}>{lead}</View> : null}
      <View style={styles.text}>
        {written(title, styles.title)}
        {filled(detail) ? written(detail, styles.detail) : null}
      </View>
      {filled(value) ? written(value, styles.value) : null}
      {filled(end) ? <View style={styles.end}>{written(end, styles.endText)}</View> : null}
    </>
  );
}

export function List({ children, testID }: ListProps) {
  const styles = listStyles(useTokens());
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View accessibilityRole="list" {...(testID === undefined ? {} : { testID })}>
      {rows.map((row, index) => (
        <View key={row.key} style={index === 0 ? undefined : styles.separator}>
          {row}
        </View>
      ))}
    </View>
  );
}

export function ListRow({
  title,
  detail,
  position,
  lead,
  value,
  end,
  current = false,
  disabled = false,
  ...pressable
}: ListRowProps) {
  const tokens = useTokens();
  const look = (pressed: boolean) => listRowStyles(tokens, { current, pressed, disabled });
  const content = { title, detail, position, lead, value, end };
  if (pressable.onPress === undefined) {
    const { testID } = pressable;
    return (
      <View style={look(false).row} {...(testID === undefined ? {} : { testID })}>
        {parts(content, look(false))}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: current, disabled }}
      disabled={disabled}
      {...pressable}
      style={({ pressed }) => look(pressed).row}
    >
      {({ pressed }) => parts(content, look(pressed))}
    </Pressable>
  );
}
