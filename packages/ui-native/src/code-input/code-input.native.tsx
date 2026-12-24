import { useId, useState } from 'react';
import { Platform, Text, TextInput, type TextInputProps, View } from 'react-native';
import { fieldName } from '../text-field/name.ts';
import { fieldStyles } from '../text-field/style.ts';
import { useTokens } from '../theme.native.tsx';
import { codeLength, codeOf } from './code.ts';
import { codeInputStyles } from './style.ts';

const positions = Array.from({ length: codeLength }, (_, index) => index);

export interface CodeInputProps
  extends Omit<
    TextInputProps,
    | 'style'
    | 'value'
    | 'defaultValue'
    | 'onChangeText'
    | 'maxLength'
    | 'multiline'
    | 'secureTextEntry'
    | 'selection'
  > {
  readonly label: string;
  readonly description?: string;
  readonly error?: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onChangeText?: (code: string) => void;
}

export function CodeInput({
  label,
  description,
  error,
  value,
  defaultValue,
  onChangeText,
  editable = true,
  onFocus,
  onBlur,
  ...input
}: CodeInputProps) {
  const tokens = useTokens();
  const labelId = useId();
  const [own, setOwn] = useState(() => codeOf(defaultValue ?? ''));
  const [focused, setFocused] = useState(false);
  const [width, setWidth] = useState(0);
  const code = value === undefined ? own : codeOf(value);
  const invalid = error !== undefined;
  const field = fieldStyles(tokens, { focused, invalid, disabled: !editable, multiline: false });
  const styles = codeInputStyles(tokens, {
    width,
    filled: code.length,
    focused,
    invalid,
    disabled: !editable,
  });
  return (
    <View style={field.field} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <Text nativeID={labelId} style={field.label}>
        {label}
      </Text>
      <View style={styles.frame}>
        {positions.map((position) => (
          <View
            key={position}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.boxes[position]}
          >
            <Text style={styles.digit}>{code[position] ?? ''}</Text>
          </View>
        ))}
        <TextInput
          {...fieldName(Platform.OS, label, labelId)}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          autoCorrect={false}
          caretHidden
          selectionColor="transparent"
          editable={editable}
          {...input}
          value={code}
          selection={{ start: code.length, end: code.length }}
          onChangeText={(text) => {
            const next = codeOf(text);
            setOwn(next);
            onChangeText?.(next);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={styles.control}
        />
      </View>
      {description === undefined ? null : <Text style={field.description}>{description}</Text>}
      {error === undefined ? null : (
        <Text accessibilityLiveRegion="polite" style={field.error}>
          {error}
        </Text>
      )}
    </View>
  );
}
