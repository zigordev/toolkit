import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { IconColorContext } from './icon/color.ts';

export interface LeadProps {
  readonly children: ReactNode;
  readonly color: string;
  readonly style: ViewStyle;
}

export function Lead({ children, color, style }: LeadProps) {
  if (children === undefined || children === null || children === false) {
    return null;
  }
  return (
    <IconColorContext value={color}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={style}
      >
        {children}
      </View>
    </IconColorContext>
  );
}
