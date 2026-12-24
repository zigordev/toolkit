import { lineHeight, useTokens } from '@zigordev/ui-native';
import type { ReactNode } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spaceBelow } from './insets';

export function Screen({ children }: { readonly children?: ReactNode }) {
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tokens['color-bg-page'] }}
      contentContainerStyle={{
        gap: tokens['space-4'],
        padding: tokens['space-6'],
        paddingBottom: spaceBelow(tokens['space-6'], insets.bottom, Platform.OS),
      }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

export function Actions({ children }: { readonly children: ReactNode }) {
  const tokens = useTokens();
  const room = tokens['space-1'];
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: tokens['space-2'],
        padding: room,
        margin: -room,
      }}
    >
      {children}
    </View>
  );
}

export function Body({
  children,
  testID,
}: {
  readonly children: ReactNode;
  readonly testID?: string;
}) {
  const tokens = useTokens();
  const size = tokens['font-size-lg'];
  return (
    <Text
      testID={testID}
      style={{
        color: tokens['color-fg-default'],
        fontSize: size,
        lineHeight: lineHeight(size, tokens['font-line-height-normal']),
      }}
    >
      {children}
    </Text>
  );
}
