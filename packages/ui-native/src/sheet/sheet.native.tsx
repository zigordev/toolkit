import {
  cloneElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  KeyboardAvoidingView,
  Modal,
  type ModalProps,
  PanResponder,
  Platform,
  Pressable,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../button/button.native.tsx';
import { Icon } from '../icon/icon.native.tsx';
import { useReducedMotion } from '../motion.native.ts';
import { useTokens } from '../theme.native.tsx';
import { SheetScroll } from './scroll.native.tsx';
import {
  closesOnRelease,
  isWide,
  type SheetSize,
  sheetMotion,
  sheetStyles,
  startsDrag,
} from './style.ts';

export interface SheetProps {
  readonly title: string;
  readonly closeLabel: string;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly trigger?: ReactElement<{ onPress?: (event: GestureResponderEvent) => void }>;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly onClosed?: () => void;
  readonly footer?: ReactNode;
  readonly size?: SheetSize;
  readonly children?: ReactNode;
  readonly testID?: string;
}

const orientations: ModalProps['supportedOrientations'] = [
  'portrait',
  'portrait-upside-down',
  'landscape',
  'landscape-left',
  'landscape-right',
];

const oneHeading =
  Platform.OS === 'ios' ? ({ accessible: true, accessibilityRole: 'header' } as const) : {};

function words(node: ReactNode, style: TextStyle) {
  return typeof node === 'string' ? <Text style={style}>{node}</Text> : node;
}

export function Sheet({
  title,
  closeLabel,
  label,
  description,
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  onClosed,
  footer,
  size = 'md',
  children,
  testID,
}: SheetProps) {
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const wide = isWide(window.width);
  const reduced = useReducedMotion();
  const [inner, setInner] = useState(defaultOpen);
  const shown = open ?? inner;
  const [mounted, setMounted] = useState(shown);
  const [height, setHeight] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const drag = useRef(new Animated.Value(0)).current;
  const styles = sheetStyles(tokens, { wide, size, insets });
  const motion = sheetMotion(tokens, wide, reduced);

  const setOpen = (next: boolean) => {
    if (open === undefined) {
      setInner(next);
    }
    onOpenChange?.(next);
  };
  const latest = useRef({ setOpen, onClosed });
  useEffect(() => {
    latest.current = { setOpen, onClosed };
  });
  const close = () => setOpen(false);

  useEffect(() => {
    if (shown) {
      setMounted(true);
    }
  }, [shown]);

  const duration = shown ? motion.enter.duration : motion.exit.duration;
  const curve = shown ? motion.enter.easing : motion.exit.easing;
  useEffect(() => {
    if (!mounted) {
      return;
    }
    if (shown) {
      drag.setValue(0);
    }
    Animated.timing(progress, {
      toValue: shown ? 1 : 0,
      duration,
      easing: Easing.bezier(...curve),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !shown) {
        drag.setValue(0);
        setMounted(false);
        if (Platform.OS !== 'ios') {
          latest.current.onClosed?.();
        }
      }
    });
  }, [shown, mounted, progress, drag, duration, curve]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, move) => startsDrag(move.dx, move.dy),
        onPanResponderMove: (_, move) => drag.setValue(Math.max(0, move.dy)),
        onPanResponderRelease: (_, move) => {
          if (closesOnRelease(move.dy, move.vy, height)) {
            latest.current.setOpen(false);
            return;
          }
          Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () =>
          Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(),
      }),
    [drag, height]
  );

  const distance = height > 0 ? height : window.height;
  const moving = motion.slides
    ? {
        transform: [
          {
            translateY: Animated.add(
              progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }),
              drag
            ),
          },
        ],
      }
    : {
        opacity: progress,
        transform: [
          {
            scale: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [motion.startScale, 1],
            }),
          },
        ],
      };

  return (
    <>
      {trigger
        ? cloneElement(trigger, {
            onPress: (event: GestureResponderEvent) => {
              trigger.props.onPress?.(event);
              setOpen(true);
            },
          })
        : null}
      <Modal
        visible={mounted}
        transparent
        animationType="none"
        statusBarTranslucent
        navigationBarTranslucent
        supportedOrientations={orientations}
        onRequestClose={close}
        onDismiss={() => onClosed?.()}
      >
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <View style={styles.root}>
            <Animated.View style={[styles.scrim, { opacity: progress }]}>
              <Pressable
                accessible={false}
                importantForAccessibility="no"
                onPress={close}
                style={{ flex: 1 }}
              />
            </Animated.View>
            <Animated.View
              accessibilityViewIsModal
              onAccessibilityEscape={close}
              onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
              style={[styles.sheet, moving]}
              {...(testID === undefined ? {} : { testID })}
            >
              <View {...(motion.slides ? pan.panHandlers : {})}>
                <View onStartShouldSetResponder={() => true}>
                  {motion.slides ? (
                    <View
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      style={styles.handle}
                    />
                  ) : null}
                  <View style={styles.head}>
                    <View {...oneHeading} style={styles.heading}>
                      {words(label, styles.label)}
                      <Text accessibilityRole="header" style={styles.title}>
                        {title}
                      </Text>
                    </View>
                    <Button
                      iconOnly
                      variant="ghost"
                      tone="neutral"
                      size="lg"
                      accessibilityLabel={closeLabel}
                      onPress={close}
                      {...(testID === undefined ? {} : { testID: `${testID}-close` })}
                    >
                      <Icon name="x" />
                    </Button>
                  </View>
                </View>
              </View>
              <SheetScroll style={styles.scroll} contentStyle={styles.body}>
                {words(description, styles.description)}
                {children}
              </SheetScroll>
              {footer ? <View style={styles.foot}>{footer}</View> : null}
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
