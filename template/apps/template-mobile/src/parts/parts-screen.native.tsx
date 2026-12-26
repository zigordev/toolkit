import {
  Button,
  lineHeight,
  resolveMode,
  type ThemeMode,
  ThemeProvider,
  useTokens,
} from '@zigordev/ui-native';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { ScrollView, type ScrollViewInstance, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as every from './all.native';
import { inOrder, nextPart } from './gallery';

const parts = inOrder(Object.values(every));

function Gallery({ mode }: { readonly mode: ThemeMode }) {
  const tokens = useTokens();
  const shown = resolveMode(mode, useColorScheme());
  const insets = useSafeAreaInsets();
  const scroller = useRef<ScrollViewInstance>(null);
  const tops = useRef<number[]>([]);
  const [current, setCurrent] = useState(0);

  function next() {
    const part = nextPart(current, parts.length);
    setCurrent(part);
    scroller.current?.scrollTo({ y: tops.current[part] ?? 0, animated: false });
  }

  const title = tokens['font-size-2xl'];
  const heading = tokens['font-size-xl'];
  const small = tokens['font-size-sm'];
  return (
    <View
      testID={`parts-${shown}`}
      collapsable={false}
      style={{
        flex: 1,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        backgroundColor: tokens['color-bg-page'],
      }}
    >
      <StatusBar style={shown === 'dark' ? 'light' : 'dark'} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: tokens['space-4'],
          paddingHorizontal: tokens['space-6'],
          paddingVertical: tokens['space-4'],
          borderBottomWidth: tokens['border-width-hairline'],
          borderBottomColor: tokens['color-border-subtle'],
        }}
      >
        <View style={{ flex: 1, gap: tokens['space-1'] }}>
          <Text
            accessibilityRole="header"
            style={{
              color: tokens['color-fg-default'],
              fontSize: title,
              fontWeight: tokens['font-weight-bold'],
              lineHeight: lineHeight(title, tokens['font-line-height-tight']),
            }}
          >
            Parts
          </Text>
          <Text
            testID="parts-count"
            style={{
              color: tokens['color-fg-muted'],
              fontSize: small,
              lineHeight: lineHeight(small, tokens['font-line-height-normal']),
            }}
          >
            {`${parts.length} parts of @zigordev/ui-native, in ${shown}`}
          </Text>
        </View>
        <View testID={`part-${current + 1}-shown`} collapsable={false}>
          <Button size="sm" variant="soft" onPress={next} testID="next-part">
            Next part
          </Button>
        </View>
      </View>
      <ScrollView
        ref={scroller}
        testID="parts"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {parts.map((part, index) => (
          <View
            key={part.name}
            testID={`part-${index + 1}`}
            collapsable={false}
            onLayout={(event) => {
              tops.current[index] = event.nativeEvent.layout.y;
            }}
            style={{
              gap: tokens['space-4'],
              padding: tokens['space-6'],
              backgroundColor: tokens['color-bg-page'],
            }}
          >
            <Text
              testID={`part-${index + 1}-title`}
              accessibilityRole="header"
              style={{
                color: tokens['color-fg-default'],
                fontSize: heading,
                fontWeight: tokens['font-weight-bold'],
                lineHeight: lineHeight(heading, tokens['font-line-height-tight']),
              }}
            >
              {part.name}
            </Text>
            <part.Sample />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export function PartsScreen({ mode }: { readonly mode: ThemeMode }) {
  return (
    <ThemeProvider mode={mode}>
      <Gallery mode={mode} />
    </ThemeProvider>
  );
}
