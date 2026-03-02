import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  withTiming,
  withDelay,
  withSequence,
  runOnJS,
  useAnimatedStyle,
  Easing,
} from 'react-native-reanimated';
import LottieView from 'lottie-react-native';

interface SessionCompleteOverlayProps {
  visible: boolean;
  onFinish: () => void;
}

const FADE_IN_MS = 200;
const HOLD_MS = 2500; // animation + brief hold
const FADE_OUT_MS = 500;

export default function SessionCompleteOverlay({
  visible,
  onFinish,
}: SessionCompleteOverlayProps) {
  const opacity = useSharedValue(0);
  const lottieRef = useRef<LottieView>(null);

  useEffect(() => {
    if (visible) {
      // BUG-5: используем withSequence, чтобы fade-in не отменялся сразу вторым withDelay.
      // В Reanimated 3 второе присвоение opacity.value отменяет предыдущую анимацию.
      opacity.value = withSequence(
        withTiming(1, {
          duration: FADE_IN_MS,
          easing: Easing.out(Easing.ease),
        }),
        withDelay(
          HOLD_MS,
          withTiming(0, { duration: FADE_OUT_MS, easing: Easing.in(Easing.ease) }, (finished) => {
            if (finished) {
              runOnJS(onFinish)();
            }
          }),
        ),
      );

      // Play Lottie
      lottieRef.current?.play();
    } else {
      opacity.value = 0;
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.overlay, animatedStyle]}
    >
      <LottieView
        ref={lottieRef}
        source={require('../assets/lottie/session-complete.json')}
        style={styles.lottie}
        loop={false}
        autoPlay={false}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  lottie: {
    width: 250,
    height: 250,
  },
});
