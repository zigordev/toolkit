import type { ReactNode } from 'react';
import { Switch as NativeSwitch, Platform, Pressable, type PressableProps } from 'react-native';
import { ListRow } from '../list/list.native.tsx';
import { useTokens } from '../theme.native.tsx';
import { type SwitchLook, type SwitchPlatform, switchStyles } from './style.ts';

interface SwitchState {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly disabled?: boolean;
}

type PressRest = Omit<PressableProps, 'children' | 'style' | 'disabled' | 'onPress'>;

export interface SwitchProps extends SwitchState, PressRest {
  readonly label: string;
}

export interface SwitchRowProps extends SwitchState, PressRest {
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly lead?: ReactNode;
}

const platform: SwitchPlatform = Platform.OS === 'android' ? 'android' : 'ios';

function Face({ checked, disabled }: SwitchLook) {
  const styles = switchStyles(useTokens(), { checked, disabled }, platform);
  return (
    <NativeSwitch
      value={checked}
      disabled={disabled}
      trackColor={styles.trackColor}
      thumbColor={styles.thumbColor}
      ios_backgroundColor={styles.backgroundColor}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

export function Switch({ label, checked, onChange, disabled = false, ...pressable }: SwitchProps) {
  const { box } = switchStyles(useTokens(), { checked, disabled }, platform);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      {...pressable}
      onPress={() => onChange(!checked)}
      style={box}
    >
      <Face checked={checked} disabled={disabled} />
    </Pressable>
  );
}

export function SwitchRow({
  title,
  detail,
  lead,
  checked,
  onChange,
  disabled = false,
  ...pressable
}: SwitchRowProps) {
  return (
    <ListRow
      title={title}
      detail={detail}
      lead={lead}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked, disabled }}
      {...pressable}
      onPress={() => onChange(!checked)}
      end={<Face checked={checked} disabled={disabled} />}
    />
  );
}
