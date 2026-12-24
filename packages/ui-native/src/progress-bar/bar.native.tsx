import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type ViewProps } from 'react-native';
import { useReducedMotion } from '../motion.native.ts';
import { useTokens } from '../theme.native.tsx';
import { progressMotion, progressStyles } from './style.ts';

export interface BarProps extends Omit<ViewProps, 'children' | 'style'> {
  readonly share: number;
  readonly target?: number;
}

const whole = { inputRange: [0, 1], outputRange: ['0%', '100%'] };

function useMoving(share: number): Animated.Value {
  const tokens = useTokens();
  const reduced = useReducedMotion();
  const moving = useRef(new Animated.Value(share)).current;
  useEffect(() => {
    const motion = progressMotion(tokens, reduced);
    const animation = Animated.timing(moving, {
      toValue: share,
      duration: motion.duration,
      easing: Easing.bezier(...motion.easing),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [moving, share, tokens, reduced]);
  return moving;
}

export function Bar({ share, target, ...view }: BarProps) {
  const styles = progressStyles(useTokens());
  const value = useMoving(share);
  const mark = useMoving(target ?? 0);
  return (
    <View accessible {...view} style={styles.bar}>
      <View style={styles.track}>
        <Animated.View style={[styles.value, { width: value.interpolate(whole) }]} />
      </View>
      {target === undefined ? null : (
        <Animated.View style={[styles.target, { left: mark.interpolate(whole) }]} />
      )}
    </View>
  );
}
