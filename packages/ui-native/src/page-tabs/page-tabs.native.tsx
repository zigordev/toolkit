import { type ComponentRef, useCallback, useEffect, useRef } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { currentHref, type PageLink, tabListRole, tabRole } from '../places/places.ts';
import { useTokens } from '../theme.native.tsx';
import { pageTabsStyles, scrollToShow } from './style.ts';

export interface PageTabsProps {
  readonly label: string;
  readonly tabs: readonly PageLink[];
  readonly pathname: string;
  readonly onSelect: (tab: PageLink) => void;
  readonly testID?: string;
}

interface Span {
  readonly start: number;
  readonly size: number;
}

export function PageTabs({ label, tabs, pathname, onSelect, testID }: PageTabsProps) {
  const tokens = useTokens();
  const styles = pageTabsStyles(tokens, { current: false, pressed: false });
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const view = useRef({ scroll: 0, width: 0 });
  const spans = useRef(new Map<string, Span>());
  const current = currentHref(
    tabs.map((tab) => tab.href),
    pathname
  );

  const show = useCallback(() => {
    const span = current === undefined ? undefined : spans.current.get(current);
    if (span === undefined || view.current.width === 0) {
      return;
    }
    const next = scrollToShow(view.current.scroll, view.current.width, span.start, span.size);
    if (next !== view.current.scroll) {
      scroller.current?.scrollTo({ x: next, animated: true });
    }
  }, [current]);

  useEffect(() => {
    show();
  }, [show]);

  return (
    <View
      accessibilityRole={tabListRole(Platform.OS)}
      accessibilityLabel={label}
      collapsable={false}
      style={styles.bar}
      {...(testID === undefined ? {} : { testID })}
    >
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        contentContainerStyle={styles.list}
        onLayout={(event) => {
          view.current.width = event.nativeEvent.layout.width;
          show();
        }}
        onScroll={(event) => {
          view.current.scroll = event.nativeEvent.contentOffset.x;
        }}
      >
        {tabs.map((tab) => {
          const chosen = tab.href === current;
          return (
            <Pressable
              key={tab.href}
              accessibilityRole={tabRole(Platform.OS)}
              accessibilityState={{ selected: chosen }}
              onPress={() => onSelect(tab)}
              onLayout={(event) => {
                const { x, width } = event.nativeEvent.layout;
                spans.current.set(tab.href, { start: x, size: width });
                if (chosen) {
                  show();
                }
              }}
              style={styles.tab}
            >
              {({ pressed }) => (
                <>
                  <Text
                    numberOfLines={1}
                    style={pageTabsStyles(tokens, { current: chosen, pressed }).label}
                  >
                    {tab.label}
                  </Text>
                  {chosen ? <View style={styles.mark} /> : null}
                </>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
