import { type ReactNode, useContext, useState } from 'react';
import { Keyboard, Platform, Pressable, Text, View } from 'react-native';
import { Icon } from '../icon/icon.native.tsx';
import { Lead } from '../lead.native.tsx';
import { SheetScrollContext } from '../sheet/scroll.ts';
import { Sheet } from '../sheet/sheet.native.tsx';
import { useTokens } from '../theme.native.tsx';
import { selectOptionStyles, selectRole, selectStyles } from './style.ts';

export interface SelectOption<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
  readonly lead?: ReactNode;
  readonly disabled?: boolean;
}

export interface SelectProps<Value extends string = string> {
  readonly label: string;
  readonly closeLabel: string;
  readonly options: readonly SelectOption<Value>[];
  readonly value?: Value | null;
  readonly defaultValue?: Value | null;
  readonly onValueChange?: (value: Value) => void;
  readonly placeholder?: string;
  readonly description?: string;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly testID?: string;
}

interface OptionRowProps {
  readonly option: SelectOption;
  readonly chosen: boolean;
  readonly onPress: () => void;
}

function OptionRow({ option, chosen, onPress }: OptionRowProps) {
  const tokens = useTokens();
  const show = useContext(SheetScrollContext);
  const { label, lead, disabled = false } = option;
  const look = (pressed: boolean) => selectOptionStyles(tokens, { chosen, pressed, disabled });
  const styles = look(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: chosen, disabled }}
      disabled={disabled}
      onPress={onPress}
      onLayout={(event) => {
        const { y, height } = event.nativeEvent.layout;
        if (chosen) {
          show?.(y, height);
        }
      }}
      style={({ pressed }) => look(pressed).row}
    >
      <View style={styles.check}>
        {chosen ? <Icon name="check" color={styles.checkColor} /> : null}
      </View>
      <View style={styles.option}>
        <Lead color={styles.iconColor} style={styles.lead}>
          {lead}
        </Lead>
        <Text style={styles.label}>{label}</Text>
      </View>
    </Pressable>
  );
}

export function Select<Value extends string = string>({
  label,
  closeLabel,
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder,
  description,
  error,
  disabled = false,
  testID,
}: SelectProps<Value>) {
  const tokens = useTokens();
  const [own, setOwn] = useState(defaultValue);
  const [picked, setPicked] = useState<Value>();
  const [open, setOpen] = useState(false);
  const given = value === undefined ? own : value;
  const current = picked ?? given;
  const chosen = options.find((option) => option.value === current);
  const words = chosen?.label ?? placeholder;
  const look = (active: boolean) =>
    selectStyles(tokens, {
      chosen: chosen !== undefined,
      active,
      invalid: error !== undefined,
      disabled,
    });
  const styles = look(false);

  function choose(next: Value) {
    setPicked((first) => first ?? next);
    setOpen(false);
  }

  function passOn() {
    setPicked(undefined);
    if (picked !== undefined && picked !== given) {
      setOwn(picked);
      onValueChange?.(picked);
    }
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole={selectRole(Platform.OS)}
        accessibilityLabel={label}
        accessibilityValue={{ text: words }}
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={{ top: styles.controlHitSlop, bottom: styles.controlHitSlop }}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        style={({ pressed }) => look(pressed || open).control}
        {...(testID === undefined ? {} : { testID: `${testID}-open` })}
      >
        <Lead color={styles.iconColor} style={styles.lead}>
          {chosen?.lead}
        </Lead>
        <Text numberOfLines={1} style={styles.value}>
          {words}
        </Text>
        <Icon name="chevron-down" color={styles.iconColor} />
      </Pressable>
      <Sheet
        title={label}
        closeLabel={closeLabel}
        size="sm"
        open={open}
        onOpenChange={setOpen}
        onClosed={passOn}
        {...(testID === undefined ? {} : { testID })}
      >
        {options.map((option) => (
          <OptionRow
            key={option.value}
            option={option}
            chosen={option === chosen}
            onPress={() => choose(option.value)}
          />
        ))}
      </Sheet>
      {description === undefined ? null : <Text style={styles.description}>{description}</Text>}
      {error === undefined ? null : (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}
