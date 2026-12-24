import {
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { View, type ViewInstance } from 'react-native';
import { type ColumnWidths, measuredStyle, widestOf, withWidth } from './column.ts';

export interface Column {
  readonly widest: number;
  readonly report: (key: string, width: number | undefined) => void;
}

export function useColumn(): Column {
  const [widths, setWidths] = useState<ColumnWidths>({});
  const report = useCallback((key: string, width: number | undefined) => {
    setWidths((current) => withWidth(current, key, width));
  }, []);
  const widest = widestOf(widths);
  return useMemo(() => ({ widest, report }), [widest, report]);
}

export function Measured({
  column,
  children,
}: {
  readonly column: Column | undefined;
  readonly children: ReactNode;
}) {
  const key = useId();
  const box = useRef<ViewInstance>(null);
  const report = column?.report;
  useLayoutEffect(() => {
    box.current?.measure((_x, _y, width) => report?.(key, width));
    return () => report?.(key, undefined);
  }, [report, key]);
  return (
    <View
      ref={box}
      style={measuredStyle}
      onLayout={(event) => report?.(key, event.nativeEvent.layout.width)}
    >
      {children}
    </View>
  );
}
