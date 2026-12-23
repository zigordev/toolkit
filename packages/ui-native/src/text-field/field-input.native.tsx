import { useRef } from 'react';
import { Pressable, TextInput, type TextInputInstance, type TextInputProps } from 'react-native';

export interface FieldInputProps extends TextInputProps {
  readonly reach: number;
}

export function FieldInput({ reach, ...input }: FieldInputProps) {
  const field = useRef<TextInputInstance>(null);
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
