import type { PlatformOSType } from 'react-native';

export interface FieldName {
  readonly accessibilityLabel?: string;
  readonly accessibilityLabelledBy?: string;
}

export function fieldName(os: PlatformOSType, label: string, labelId: string): FieldName {
  return os === 'android' ? { accessibilityLabelledBy: labelId } : { accessibilityLabel: label };
}
