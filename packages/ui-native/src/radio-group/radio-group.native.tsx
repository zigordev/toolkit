import { Children, isValidElement, type ReactNode, useState } from 'react';
import { Pressable, type PressableProps, Text, View } from 'react-native';
import { Lead } from '../lead.native.tsx';
import { listRowStyles } from '../list/style.ts';
import { useTokens } from '../theme.native.tsx';
import {
  type RadioGroupColumns,
  type RadioStyles,
  radioCardStyles,
  radioGroupStyles,
  radioStyles,
} from './style.ts';

export interface RadioGroupProps {
  readonly children: ReactNode;
  readonly label: string;
  readonly columns?: RadioGroupColumns;
  readonly testID?: string;
}

interface RadioProps extends Omit<PressableProps, 'children' | 'style' | 'disabled' | 'onPress'> {
  readonly checked: boolean;
  readonly onChange: () => void;
  readonly lead?: ReactNode;
  readonly disabled?: boolean;
}

export interface RadioCardProps extends RadioProps {
  readonly children: ReactNode;
}

export interface RadioRowProps extends RadioProps {
  readonly title: ReactNode;
}

function Mark({ styles, checked }: { styles: RadioStyles; checked: boolean }) {
  return <View style={styles.ring}>{checked ? <View style={styles.dot} /> : null}</View>;
}

export function RadioGroup({ children, label, columns = 1, testID }: RadioGroupProps) {
  const [width, setWidth] = useState(0);
  const styles = radioGroupStyles(useTokens(), { columns, width });
  const options = Children.toArray(children).filter(isValidElement);
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      {...(testID === undefined ? {} : { testID })}
    >
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {options.map((option) => (
          <View key={option.key} style={styles.option}>
            {option}
          </View>
        ))}
      </View>
    </View>
  );
}

export function RadioCard({
  children,
  checked,
  onChange,
  lead,
  disabled = false,
  ...pressable
}: RadioCardProps) {
  const tokens = useTokens();
  const mark = radioStyles(tokens, { checked, disabled });
  const look = (pressed: boolean) => radioCardStyles(tokens, { checked, disabled, pressed });
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      {...pressable}
      onPress={() => {
        if (!checked) {
          onChange();
        }
      }}
      style={({ pressed }) => look(pressed).card}
    >
      {({ pressed }) => {
        const styles = look(pressed);
        return (
          <>
            <Lead color={styles.title.color} style={styles.lead}>
              {lead}
            </Lead>
            {typeof children === 'string' ? <Text style={styles.title}>{children}</Text> : children}
            <Mark styles={mark} checked={checked} />
          </>
        );
      }}
    </Pressable>
  );
}

export function RadioRow({
  title,
  checked,
  onChange,
  lead,
  disabled = false,
  ...pressable
}: RadioRowProps) {
  const tokens = useTokens();
  const mark = radioStyles(tokens, { checked, disabled });
  const look = (pressed: boolean) => listRowStyles(tokens, { current: false, pressed, disabled });
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      {...pressable}
      onPress={() => {
        if (!checked) {
          onChange();
        }
      }}
      style={({ pressed }) => look(pressed).row}
    >
      {({ pressed }) => {
        const styles = look(pressed);
        return (
          <>
            <Mark styles={mark} checked={checked} />
            <Lead color={tokens['color-fg-muted']} style={styles.lead}>
              {lead}
            </Lead>
            <View style={styles.text}>
              {typeof title === 'string' ? <Text style={styles.title}>{title}</Text> : title}
            </View>
          </>
        );
      }}
    </Pressable>
  );
}
