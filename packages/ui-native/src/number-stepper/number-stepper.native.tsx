import { useEffect, useId, useRef, useState } from 'react';
import { Platform, type TextInputInstance, View } from 'react-native';
import { Button } from '../button/button.native.tsx';
import { Icon } from '../icon/icon.native.tsx';
import type { IconName } from '../icon/names.ts';
import { FieldInput } from '../text-field/field-input.native.tsx';
import { fieldName } from '../text-field/name.ts';
import { useTokens } from '../theme.native.tsx';
import { canStep, parsed, type StepDirection, shown, stepped } from './stepper.ts';
import { type NumberStepperSize, numberStepperStyles } from './style.ts';

export interface NumberStepperProps {
  readonly label: string;
  readonly decrementLabel: string;
  readonly incrementLabel: string;
  readonly value?: number | null;
  readonly defaultValue?: number | null;
  readonly onValueChange?: (value: number | null) => void;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly format?: Intl.NumberFormatOptions;
  readonly locale?: string;
  readonly placeholder?: string;
  readonly size?: NumberStepperSize;
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
  readonly testID?: string;
}

export function NumberStepper({
  label,
  decrementLabel,
  incrementLabel,
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  format,
  locale,
  placeholder,
  size = 'md',
  disabled = false,
  readOnly = false,
  testID,
}: NumberStepperProps) {
  const tokens = useTokens();
  const labelId = useId();
  const [own, setOwn] = useState(defaultValue);
  const [typed, setTyped] = useState<string | undefined>(undefined);
  const [untouched, setUntouched] = useState(false);
  const field = useRef<TextInputInstance>(null);
  const current = value === undefined ? own : value;
  const bounds = { min, max, step };
  const styles = numberStepperStyles(tokens, { size, focused: typed !== undefined, disabled });
  useEffect(() => {
    if (untouched && typed !== undefined) {
      field.current?.setSelection(0, typed.length);
    }
  }, [untouched, typed]);
  const apply = (next: number | null) => {
    setOwn(next);
    if (next !== current) {
      onValueChange?.(next);
    }
  };
  const commit = (next: number | null) => {
    apply(next);
    setTyped((text) => (text === undefined ? undefined : String(next ?? '')));
  };
  const button = (direction: StepDirection, name: string, icon: IconName) => (
    <Button
      variant="outline"
      tone="neutral"
      size={styles.button}
      iconOnly
      accessibilityLabel={name}
      disabled={disabled || readOnly || !canStep(current, direction, bounds)}
      onPress={() => commit(stepped(current, direction, bounds))}
    >
      <Icon name={icon} />
    </Button>
  );
  return (
    <View
      nativeID={labelId}
      accessibilityLabel={label}
      style={styles.group}
      {...(testID === undefined ? {} : { testID })}
    >
      {button(-1, decrementLabel, 'minus')}
      <FieldInput
        ref={field}
        reach={styles.inputHitSlop}
        {...fieldName(Platform.OS, label, labelId)}
        keyboardType="number-pad"
        editable={!(disabled || readOnly)}
        selectTextOnFocus
        placeholderTextColor={styles.placeholder}
        {...(placeholder === undefined ? {} : { placeholder })}
        value={typed ?? shown(current, format, locale)}
        onFocus={() => {
          setTyped(current === null ? '' : String(current));
          setUntouched(true);
        }}
        onChangeText={(text) => {
          setTyped(text);
          setUntouched(false);
        }}
        onBlur={() => {
          if (typed === undefined) {
            return;
          }
          const next = parsed(typed, bounds);
          setTyped(undefined);
          if (next !== undefined) {
            apply(next);
          }
        }}
        style={styles.input}
      />
      {button(1, incrementLabel, 'plus')}
    </View>
  );
}
