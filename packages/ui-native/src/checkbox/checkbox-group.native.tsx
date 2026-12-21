import { Children, isValidElement, type ReactNode, useState } from 'react';
import { Text, View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { type CheckboxGroupColumns, checkboxGroupStyles } from './style.ts';

export interface CheckboxGroupProps {
  readonly children: ReactNode;
  readonly label?: string;
  readonly description?: string;
  readonly error?: string;
  readonly columns?: CheckboxGroupColumns;
  readonly testID?: string;
}

export function CheckboxGroup({
  children,
  label,
  description,
  error,
  columns = 1,
  testID,
}: CheckboxGroupProps) {
  const [width, setWidth] = useState(0);
  const styles = checkboxGroupStyles(useTokens(), { columns, width });
  const options = Children.toArray(children).filter(isValidElement);
  return (
    <View {...(testID === undefined ? {} : { testID })}>
      {label === undefined ? null : <Text style={styles.label}>{label}</Text>}
      <View style={styles.options} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {options.map((option) => (
          <View key={option.key} style={styles.option}>
            {option}
          </View>
        ))}
      </View>
      {description === undefined && error === undefined ? null : (
        <View style={styles.notes}>
          {description === undefined ? null : <Text style={styles.description}>{description}</Text>}
          {error === undefined ? null : (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {error}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
