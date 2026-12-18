import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '../motion.native.ts';
import { isWide } from '../sheet/style.ts';
import { useTokens } from '../theme.native.tsx';
import {
  checkTimeout,
  markOf,
  type ShownToast,
  shownToasts,
  spokenText,
  swipeCloses,
  type ToastOptions,
  type ToastPlace,
  toastMotion,
  toastStyles,
} from './style.ts';

export interface ToastControls {
  readonly show: (options: ToastOptions) => string;
  readonly close: (id: string) => void;
}

export interface ToastProviderProps {
  readonly label: string;
  readonly timeout?: number;
  readonly limit?: number;
  readonly children?: ReactNode;
}

const ToastContext = createContext<ToastControls | undefined>(undefined);

export const BottomBarContext = createContext<(height: number) => void>(() => undefined);

export function useToast(): ToastControls {
  const controls = useContext(ToastContext);
  if (controls === undefined) {
    throw new Error('useToast needs a ToastProvider above it');
  }
  return controls;
}

function useActive(): boolean {
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setActive(state === 'active')
    );
    return () => subscription.remove();
  }, []);
  return active;
}

interface ToastProps {
  readonly toast: ShownToast;
  readonly place: ToastPlace;
  readonly onClose: () => void;
}

function Toast({ toast, place, onClose }: ToastProps) {
  const tokens = useTokens();
  const { width } = useWindowDimensions();
  const { enter, exit, rise } = toastMotion(tokens, useReducedMotion());
  const styles = toastStyles(tokens, place, toast.action !== undefined);
  const shown = useRef(new Animated.Value(0)).current;
  const swipe = useRef(new Animated.ValueXY()).current;
  const active = useActive();
  const closing = useRef(false);
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });

  const leave = useCallback(() => {
    if (closing.current) {
      return;
    }
    closing.current = true;
    Animated.timing(shown, {
      toValue: 0,
      duration: exit.duration,
      easing: Easing.bezier(...exit.easing),
      useNativeDriver: true,
    }).start(() => latest.current());
  }, [shown, exit.duration, exit.easing]);

  useEffect(() => {
    Animated.timing(shown, {
      toValue: 1,
      duration: enter.duration,
      easing: Easing.bezier(...enter.easing),
      useNativeDriver: true,
    }).start();
  }, [shown, enter.duration, enter.easing]);

  useEffect(() => {
    if (!active) {
      return;
    }
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void AccessibilityInfo.getRecommendedTimeoutMillis(toast.timeout).then((wait) => {
      if (live) {
        timer = setTimeout(leave, wait);
      }
    });
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [active, toast.timeout, leave]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, move) => Math.abs(move.dx) > 8 || move.dy > 8,
        onPanResponderMove: (_, move) => swipe.setValue({ x: move.dx, y: Math.max(0, move.dy) }),
        onPanResponderRelease: (_, move) => {
          if (swipeCloses(move.dx, move.dy, move.vy, width)) {
            leave();
            return;
          }
          Animated.spring(swipe, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () =>
          Animated.spring(swipe, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start(),
      }),
    [swipe, width, leave]
  );

  const mark = markOf(toast.tone);
  const lift = shown.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] });
  return (
    <Animated.View
      {...pan.panHandlers}
      style={[
        styles.toast,
        {
          opacity: shown,
          transform: [{ translateX: swipe.x }, { translateY: Animated.add(swipe.y, lift) }],
        },
      ]}
    >
      <View style={styles.content}>
        {mark === undefined ? null : (
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.mark}
          >
            {mark}
          </Text>
        )}
        <View accessible style={styles.text}>
          <Text style={styles.message}>{toast.message}</Text>
          {toast.description === undefined ? null : (
            <Text style={styles.description}>{toast.description}</Text>
          )}
        </View>
        {toast.action === undefined ? null : (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              toast.action?.onPress();
              leave();
            }}
            style={styles.action}
          >
            {({ pressed }) => (
              <Text
                style={[styles.actionLabel, pressed ? { textDecorationLine: 'underline' } : null]}
              >
                {toast.action?.label}
              </Text>
            )}
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

export function ToastProvider({ label, timeout = 5000, limit = 3, children }: ToastProviderProps) {
  checkTimeout(timeout);
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [toasts, setToasts] = useState<readonly ShownToast[]>([]);
  const [bar, setBar] = useState(0);
  const count = useRef(0);
  const controls = useMemo<ToastControls>(
    () => ({
      show(options) {
        checkTimeout(options.timeout);
        count.current += 1;
        const id = `toast-${count.current}`;
        setToasts((list) => [
          ...list,
          { ...options, id, tone: options.tone ?? 'neutral', timeout: options.timeout ?? timeout },
        ]);
        if (Platform.OS === 'ios') {
          AccessibilityInfo.announceForAccessibilityWithOptions(spokenText(options), {
            queue: true,
          });
        }
        return id;
      },
      close(id) {
        setToasts((list) => list.filter((toast) => toast.id !== id));
      },
    }),
    [timeout]
  );
  const place: ToastPlace = { wide: isWide(width), insets, bar };
  const { viewport } = toastStyles(tokens, place, false);
  return (
    <ToastContext value={controls}>
      <View style={{ flex: 1 }}>
        <BottomBarContext value={setBar}>{children}</BottomBarContext>
        <View
          accessibilityLabel={label}
          accessibilityLiveRegion="polite"
          pointerEvents="box-none"
          style={viewport}
        >
          {shownToasts(toasts, limit).map((toast) => (
            <Toast
              key={toast.id}
              toast={toast}
              place={place}
              onClose={() => controls.close(toast.id)}
            />
          ))}
        </View>
      </View>
    </ToastContext>
  );
}
