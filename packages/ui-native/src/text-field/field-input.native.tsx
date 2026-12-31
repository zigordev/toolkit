import { type RefObject, useRef } from 'react';
import { Pressable, TextInput, type TextInputInstance, type TextInputProps } from 'react-native';

export interface FieldInputProps extends TextInputProps {
  readonly reach: number;
  readonly ref?: RefObject<TextInputInstance | null>;
}

export function FieldInput({ reach, ref, ...input }: FieldInputProps) {
  const own = useRef<TextInputInstance>(null);
  const field = ref ?? own;
  return (
    <Pressable
      accessible={false}
      focusable={false}
      hitSlop={{ top: reach, bottom: reach }}
      onPress={() => field.current?.focus()}
    >
      <TextInput ref={field} {...input} />
    </Pressable>
  );
}
