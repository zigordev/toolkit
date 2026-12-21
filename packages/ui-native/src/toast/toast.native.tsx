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
import { Icon } from '../icon/icon.native.tsx';
import { useReducedMotion } from '../motion.native.ts';
import { useScreenReader } from '../screen-reader.native.ts';
import { isWide } from '../sheet/style.ts';
import { useTokens } from '../theme.native.tsx';
import {
  checkTimeout,
  closeAction,
  holdsOpen,
  iconOf,
  type ShownToast,
  spokenText,
  swipeCloses,
  type ToastOptions,
  type ToastPlace,
  toastMotion,
  toastStyles,
  withLimit,
} from './style.ts';

export interface ToastControls {
  readonly show: (options: ToastOptions) => string;
  readonly close: (id: string) => void;
}

export interface ToastProviderProps {
  readonly closeLabel: string;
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
  readonly held: boolean;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly onGone: () => void;
}

function Toast({ toast, place, held, closeLabel, onClose, onGone }: ToastProps) {
  const tokens = useTokens();
  const { width } = useWindowDimensions();
  const { enter, exit, rise } = toastMotion(tokens, useReducedMotion());
  const styles = toastStyles(tokens, place, toast.action !== undefined);
  const opacity = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(rise)).current;
  const swipe = useRef(new Animated.ValueXY()).current;
  const active = useActive();
  const [touched, setTouched] = useState(false);
  const latest = useRef({ onClose, onGone });
  useEffect(() => {
    latest.current = { onClose, onGone };
  });

  useEffect(() => {
    const step = { duration: enter.duration, easing: Easing.bezier(...enter.easing) };
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, ...step, useNativeDriver: true }),
      Animated.timing(lift, { toValue: 0, ...step, useNativeDriver: true }),
    ]).start();
  }, [opacity, lift, enter.duration, enter.easing]);

  useEffect(() => {
    if (!toast.closing) {
      return;
    }
    Animated.timing(opacity, {
      toValue: 0,
      duration: exit.duration,
      easing: Easing.bezier(...exit.easing),
      useNativeDriver: true,
    }).start(() => latest.current.onGone());
  }, [toast.closing, opacity, exit.duration, exit.easing]);

  useEffect(() => {
    if (!active || touched || held || toast.closing) {
      return;
    }
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void AccessibilityInfo.getRecommendedTimeoutMillis(toast.timeout).then((wait) => {
      if (live) {
        timer = setTimeout(() => latest.current.onClose(), wait);
      }
    });
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [active, touched, held, toast.closing, toast.timeout]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, move) => Math.abs(move.dx) > 8 || move.dy > 8,
        onPanResponderMove: (_, move) => swipe.setValue({ x: move.dx, y: Math.max(0, move.dy) }),
        onPanResponderRelease: (_, move) => {
          if (swipeCloses(move.dx, move.dy, move.vy, width)) {
            latest.current.onClose();
            return;
          }
          Animated.spring(swipe, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () =>
          Animated.spring(swipe, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start(),
      }),
    [swipe, width]
  );

  const icon = iconOf(toast.tone);
  const close = closeAction(closeLabel);
  const { action } = toast;
  return (
    <Animated.View
      {...pan.panHandlers}
      onAccessibilityEscape={() => latest.current.onClose()}
      onTouchStart={() => setTouched(true)}
      onTouchEnd={() => setTouched(false)}
      onTouchCancel={() => setTouched(false)}
      style={[
        styles.toast,
        {
          opacity,
          transform: [{ translateX: swipe.x }, { translateY: Animated.add(swipe.y, lift) }],
        },
        toast.hidden ? { display: 'none' } : null,
      ]}
    >
      <View style={styles.content}>
        {icon === undefined ? null : <Icon name={icon} color={styles.iconColor} />}
        <View
          accessible
          accessibilityActions={[close]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === close.name) {
              latest.current.onClose();
            }
          }}
          style={styles.text}
        >
          <Text style={styles.message}>{toast.message}</Text>
          {toast.description === undefined ? null : (
            <Text style={styles.description}>{toast.description}</Text>
          )}
        </View>
        {action === undefined ? null : (
          <Pressable
            accessibilityRole="button"
            disabled={toast.closing}
            hitSlop={styles.actionSlop}
            onPress={() => {
              action.onPress();
              latest.current.onClose();
            }}
            style={styles.action}
          >
            {({ pressed }) => (
              <>
                {action.icon === undefined ? null : (
                  <Icon name={action.icon} size="sm" color={styles.iconColor} />
                )}
                <Text
                  style={[styles.actionLabel, pressed ? { textDecorationLine: 'underline' } : null]}
                >
                  {action.label}
                </Text>
              </>
            )}
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

export function ToastProvider({
  closeLabel,
  timeout = 5000,
  limit = 3,
  children,
}: ToastProviderProps) {
  checkTimeout(timeout);
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const screenReader = useScreenReader();
  const [toasts, setToasts] = useState<readonly ShownToast[]>([]);
  const [bar, setBar] = useState(0);
  const count = useRef(0);
  const controls = useMemo<ToastControls>(
    () => ({
      show(options) {
        checkTimeout(options.timeout);
        count.current += 1;
        const id = `toast-${count.current}`;
        const next: ShownToast = {
          ...options,
          id,
          tone: options.tone ?? 'neutral',
          timeout: options.timeout ?? timeout,
          hidden: false,
          closing: false,
        };
        setToasts((list) => withLimit([...list, next], limit));
        if (Platform.OS === 'ios') {
          AccessibilityInfo.announceForAccessibilityWithOptions(spokenText(options), {
            queue: true,
          });
        }
        return id;
      },
      close(id) {
        setToasts((list) =>
          withLimit(
            list.map((toast) =>
              toast.id === id && !toast.closing ? { ...toast, closing: true } : toast
            ),
            limit
          )
        );
      },
    }),
    [timeout, limit]
  );
  const remove = useCallback(
    (id: string) =>
      setToasts((list) =>
        withLimit(
          list.filter((toast) => toast.id !== id),
          limit
        )
      ),
    [limit]
  );
  const place: ToastPlace = { wide: isWide(width), insets, bar };
  const { viewport } = toastStyles(tokens, place, false);
  return (
    <ToastContext value={controls}>
      <View style={{ flex: 1 }}>
        <BottomBarContext value={setBar}>{children}</BottomBarContext>
        <View
          accessibilityLiveRegion="polite"
          collapsable={false}
          pointerEvents="box-none"
          style={viewport}
        >
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              toast={toast}
              place={place}
              held={holdsOpen(toast, screenReader)}
              closeLabel={closeLabel}
              onClose={() => controls.close(toast.id)}
              onGone={() => remove(toast.id)}
            />
          ))}
        </View>
      </View>
    </ToastContext>
  );
}
