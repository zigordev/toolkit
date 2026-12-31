import { type RefObject, useRef } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

export interface FieldInputProps extends TextInputProps {
  readonly reach: number;
  readonly fitsText?: boolean;
  readonly ref?: RefObject<TextInputInstance | null>;
}

export function FieldInput({ reach, fitsText = false, ref, style, ...input }: FieldInputProps) {
  const own = useRef<TextInputInstance>(null);
  const field = ref ?? own;
  return (
    <Pressable
      accessible={false}
      focusable={false}
      hitSlop={{ top: reach, bottom: reach }}
      onPress={() => field.current?.focus()}
    >
      {fitsText ? (
        <Text
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          numberOfLines={1}
          style={[style, { opacity: 0 }]}
        >
          {input.value || input.placeholder}
        </Text>
      ) : null}
      <TextInput
        ref={field}
        {...input}
        style={fitsText ? [style, StyleSheet.absoluteFill] : style}
      />
    </Pressable>
  );
}
