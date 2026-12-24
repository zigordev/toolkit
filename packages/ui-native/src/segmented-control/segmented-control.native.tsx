import { createContext, type ReactNode, useContext } from 'react';
import { Pressable, type PressableProps, ScrollView, Text } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { segmentedControlStyles, segmentStyles } from './style.ts';

const DisabledContext = createContext(false);

export interface SegmentedControlProps {
  readonly label: string;
  readonly children: ReactNode;
  readonly disabled?: boolean;
  readonly testID?: string;
}

export interface SegmentProps extends Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  readonly children: ReactNode;
  readonly current?: boolean;
  readonly disabled?: boolean;
}

export function SegmentedControl({
  label,
  children,
  disabled = false,
  testID,
}: SegmentedControlProps) {
  const styles = segmentedControlStyles(useTokens());
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel={label}
      style={styles.track}
      contentContainerStyle={styles.options}
      {...(testID === undefined ? {} : { testID })}
    >
      <DisabledContext value={disabled}>{children}</DisabledContext>
    </ScrollView>
  );
}

export function Segment({ children, current = false, disabled, ...pressable }: SegmentProps) {
  const tokens = useTokens();
  const inactive = useContext(DisabledContext) || disabled === true;
  const look = (pressed: boolean) =>
    segmentStyles(tokens, { current, disabled: inactive, pressed });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: current, disabled: inactive }}
      hitSlop={look(false).hitSlop}
      disabled={inactive}
      {...pressable}
      style={({ pressed }) => look(pressed).segment}
    >
      {({ pressed }) =>
        typeof children === 'string' ? (
          <Text numberOfLines={1} style={look(pressed).label}>
            {children}
          </Text>
        ) : (
          children
        )
      }
    </Pressable>
  );
}
