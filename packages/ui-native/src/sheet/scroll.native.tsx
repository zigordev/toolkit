import { type ComponentRef, type ReactNode, useCallback, useRef } from 'react';
import { ScrollView, type ViewStyle } from 'react-native';
import { SheetScrollContext, type ShowInSheet, scrollToMiddle } from './scroll.ts';

export interface SheetScrollProps {
  readonly style: ViewStyle;
  readonly contentStyle: ViewStyle;
  readonly children: ReactNode;
}

interface Spot {
  readonly start: number;
  readonly size: number;
}

export function SheetScroll({ style, contentStyle, children }: SheetScrollProps) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const view = useRef({ scroll: 0, height: 0, content: 0 });
  const spot = useRef<Spot | undefined>(undefined);

  const reveal = useCallback(() => {
    const { scroll, height, content } = view.current;
    if (spot.current === undefined || height === 0 || content === 0) {
      return;
    }
    const next = scrollToMiddle(view.current, spot.current.start, spot.current.size);
    if (next !== scroll) {
      scroller.current?.scrollTo({ y: next, animated: false });
    }
  }, []);

  const show = useCallback<ShowInSheet>(
    (start, size) => {
      spot.current = { start, size };
      reveal();
    },
    [reveal]
  );

  return (
    <SheetScrollContext value={show}>
      <ScrollView
        ref={scroller}
        style={style}
        contentContainerStyle={contentStyle}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onLayout={(event) => {
          view.current.height = event.nativeEvent.layout.height;
          reveal();
        }}
        onContentSizeChange={(_, height) => {
          view.current.content = height;
          reveal();
        }}
        onScroll={(event) => {
          view.current.scroll = event.nativeEvent.contentOffset.y;
        }}
      >
        {children}
      </ScrollView>
    </SheetScrollContext>
  );
}
