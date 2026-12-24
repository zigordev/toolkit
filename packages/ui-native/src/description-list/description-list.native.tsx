import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useMemo,
} from 'react';
import { useWindowDimensions, View } from 'react-native';
import { type Column, Measured, useColumn } from '../column.native.tsx';
import { useTokens } from '../theme.native.tsx';
import { written } from '../written.native.tsx';
import {
  type DescriptionForm,
  type DescriptionListLayout,
  descriptionForm,
  descriptionItemStyles,
  descriptionLabelWidth,
  descriptionListStyle,
  descriptionPlaceStyle,
} from './style.ts';

interface DescriptionColumns {
  readonly form: DescriptionForm;
  readonly label: Column;
}

const DescriptionContext = createContext<DescriptionColumns | undefined>(undefined);

export interface DescriptionListProps {
  readonly layout?: DescriptionListLayout;
  readonly children: ReactNode;
  readonly testID?: string;
}

export interface DescriptionItemProps {
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly total?: boolean;
  readonly testID?: string;
}

export function DescriptionList({ layout = 'rows', children, testID }: DescriptionListProps) {
  const tokens = useTokens();
  const label = useColumn();
  const form = descriptionForm(layout, useWindowDimensions().width);
  const columns = useMemo(() => ({ form, label }), [form, label]);
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <DescriptionContext value={columns}>
      <View
        style={descriptionListStyle(tokens, form)}
        {...(testID === undefined ? {} : { testID })}
      >
        {items.map((item, index) => (
          <View
            key={item.key}
            style={descriptionPlaceStyle(tokens, form, {
              first: index === 0,
              last: index === items.length - 1,
            })}
          >
            {item}
          </View>
        ))}
      </View>
    </DescriptionContext>
  );
}

export function DescriptionItem({ label, value, total = false, testID }: DescriptionItemProps) {
  const tokens = useTokens();
  const columns = useContext(DescriptionContext);
  const form = columns?.form ?? 'rows';
  const styles = descriptionItemStyles(tokens, {
    form,
    total,
    labelWidth: descriptionLabelWidth(tokens, columns?.label.widest ?? 0),
  });
  return (
    <View accessible style={styles.item} {...(testID === undefined ? {} : { testID })}>
      <View style={styles.label}>
        <Measured column={form === 'table' ? columns?.label : undefined}>
          {written(label, styles.labelText)}
        </Measured>
      </View>
      <View style={styles.value}>{written(value, styles.valueText)}</View>
    </View>
  );
}
