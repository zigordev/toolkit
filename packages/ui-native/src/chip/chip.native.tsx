import type { ReactNode } from 'react';
import { Pressable, type PressableProps, Text, View } from 'react-native';
import { IconColorContext } from '../icon/color.ts';
import { Icon } from '../icon/icon.native.tsx';
import { useTokens } from '../theme.native.tsx';
import { type ChipStyles, chipGroupStyles, chipStyles } from './style.ts';

export type ToggleChipType = 'checkbox' | 'radio';

export interface ChipProps extends Omit<PressableProps, 'children' | 'style' | 'disabled'> {
  readonly children: ReactNode;
  readonly lead?: ReactNode;
  readonly disabled?: boolean;
}

export interface ToggleChipProps
  extends Omit<PressableProps, 'children' | 'style' | 'disabled' | 'onPress'> {
  readonly children: ReactNode;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly type?: ToggleChipType;
  readonly lead?: ReactNode;
  readonly disabled?: boolean;
}

export interface ChipGroupProps {
  readonly children: ReactNode;
  readonly label?: string;
  readonly testID?: string;
}

function face(children: ReactNode, lead: ReactNode, styles: ChipStyles) {
  return (
    <IconColorContext value={styles.label.color}>
      {lead === undefined || lead === null || lead === false ? null : (
        <View style={styles.lead}>{lead}</View>
      )}
      {typeof children === 'string' || typeof children === 'number' ? (
        <Text numberOfLines={1} style={styles.label}>
          {children}
        </Text>
      ) : (
        children
      )}
    </IconColorContext>
  );
}

export function Chip({ children, lead, disabled = false, ...pressable }: ChipProps) {
  const tokens = useTokens();
  const look = (pressed: boolean) => chipStyles(tokens, { checked: false, disabled, pressed });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      hitSlop={look(false).hitSlop}
      disabled={disabled}
      {...pressable}
      style={({ pressed }) => look(pressed).chip}
    >
      {({ pressed }) => face(children, lead, look(pressed))}
    </Pressable>
  );
}

export function ToggleChip({
  children,
  checked,
  onChange,
  type = 'checkbox',
  lead,
  disabled = false,
  ...pressable
}: ToggleChipProps) {
  const tokens = useTokens();
  const look = (pressed: boolean) => chipStyles(tokens, { checked, disabled, pressed });
  return (
    <Pressable
      accessibilityRole={type}
      accessibilityState={{ checked, disabled }}
      hitSlop={look(false).hitSlop}
      disabled={disabled}
      {...pressable}
      onPress={() => {
        if (type === 'checkbox' || !checked) {
          onChange(!checked);
        }
      }}
      style={({ pressed }) => look(pressed).chip}
    >
      {({ pressed }) =>
        face(children, checked ? <Icon name="check" size="sm" /> : lead, look(pressed))
      }
    </Pressable>
  );
}

export function ChipGroup({ children, label, testID }: ChipGroupProps) {
  const styles = chipGroupStyles(useTokens());
  return (
    <View style={styles.group} {...(testID === undefined ? {} : { testID })}>
      {label === undefined ? null : <Text style={styles.label}>{label}</Text>}
      <View style={styles.chips}>{children}</View>
    </View>
  );
}
