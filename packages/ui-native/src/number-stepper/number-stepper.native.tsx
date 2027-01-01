import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Platform, type TextInputInstance, View } from 'react-native';
import { Button } from '../button/button.native.tsx';
import { Icon } from '../icon/icon.native.tsx';
import type { IconName } from '../icon/names.ts';
import { FieldInput } from '../text-field/field-input.native.tsx';
import { fieldName } from '../text-field/name.ts';
import { useTokens } from '../theme.native.tsx';
import {
  canStep,
  decimalsOf,
  numberFormat,
  parsed,
  plain,
  type StepDirection,
  shown,
  stepped,
} from './stepper.ts';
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
  const [own, setOwn] = useState({ number: defaultValue });
  const [typed, setTyped] = useState<string | undefined>(undefined);
  const [untouched, setUntouched] = useState(false);
  const field = useRef<TextInputInstance>(null);
  const current = value === undefined ? own.number : value;
  const held = useRef(current);
  const bounds = { min, max, step };
  const numbers = numberFormat(step, format, locale);
  const decimals = decimalsOf(numbers);
  const styles = numberStepperStyles(tokens, { size, focused: typed !== undefined, disabled });
  useLayoutEffect(() => {
    held.current = current;
  });
  useEffect(() => {
    if (untouched && typed !== undefined) {
      field.current?.setSelection(0, typed.length);
    }
  }, [untouched, typed]);
  const take = (next: number | null) => {
    if (next === held.current) {
      return;
    }
    held.current = next;
    setOwn({ number: next });
    onValueChange?.(next);
  };
  const press = (direction: StepDirection) => {
    const next = stepped(held.current, direction, bounds);
    take(next);
    setTyped((text) => (text === undefined ? undefined : plain(next, numbers)));
  };
  const button = (direction: StepDirection, name: string, icon: IconName) => (
    <Button
      variant="outline"
      tone="neutral"
      size={styles.button}
      iconOnly
      accessibilityLabel={name}
      disabled={disabled || readOnly || !canStep(current, direction, bounds)}
      onPress={() => press(direction)}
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
        fitsText
        {...fieldName(Platform.OS, label, labelId)}
        keyboardType={decimals === 0 ? 'number-pad' : 'decimal-pad'}
        editable={!(disabled || readOnly)}
        selectTextOnFocus
        placeholderTextColor={styles.placeholder}
        {...(placeholder === undefined ? {} : { placeholder })}
        value={typed ?? shown(current, numbers)}
        onFocus={() => {
          setTyped(plain(current, numbers));
          setUntouched(true);
        }}
        onChangeText={(text) => {
          setTyped(text);
          setUntouched(false);
          const next = parsed(text, bounds, decimals);
          if (next !== undefined) {
            take(next);
          }
        }}
        onBlur={() => setTyped(undefined)}
        style={styles.input}
      />
      {button(1, incrementLabel, 'plus')}
    </View>
  );
}
