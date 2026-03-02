import { useCallback, useEffect, useMemo, useRef } from "react";
import { Gesture, GestureType } from "react-native-gesture-handler";
import {
  SharedValue,
  useSharedValue,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

const LONG_PRESS_DURATION = 5000;
const SHRINK_SCALE = 0.85;
const HAPTIC_INTERVAL_MS = 1000;

interface UseLongPressStopOptions {
  onStop: () => void;
  enabled: boolean;
}

interface UseLongPressStopReturn {
  pressScale: SharedValue<number>;
  pressColorProgress: SharedValue<number>;
  isLongPressing: SharedValue<boolean>;
  longPressGesture: GestureType;
}

export function useLongPressStop({
  onStop,
  enabled,
}: UseLongPressStopOptions): UseLongPressStopReturn {
  const pressScale = useSharedValue(1);
  const pressColorProgress = useSharedValue(0);
  const isLongPressing = useSharedValue(false);
  const hapticIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startHapticPulse = useCallback(() => {
    // Fire immediately on press start
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    hapticIntervalRef.current = setInterval(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, HAPTIC_INTERVAL_MS);
  }, []);

  const clearHapticPulse = useCallback(() => {
    if (hapticIntervalRef.current !== null) {
      clearInterval(hapticIntervalRef.current);
      hapticIntervalRef.current = null;
    }
  }, []);

  const handleStop = useCallback(() => {
    clearHapticPulse();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onStop();
  }, [onStop, clearHapticPulse]);

  // Stable refs for gesture callbacks (avoid gesture recreation on every render)
  const startHapticPulseRef = useRef(startHapticPulse);
  startHapticPulseRef.current = startHapticPulse;

  const handleStopRef = useRef(handleStop);
  handleStopRef.current = handleStop;

  const clearHapticPulseRef = useRef(clearHapticPulse);
  clearHapticPulseRef.current = clearHapticPulse;

  // Cleanup haptic interval on unmount
  useEffect(() => {
    return () => {
      if (hapticIntervalRef.current !== null) {
        clearInterval(hapticIntervalRef.current);
        hapticIntervalRef.current = null;
      }
    };
  }, []);

  // Memoize gesture — only recreate when enabled changes
  const longPressGesture = useMemo(
    () =>
      Gesture.LongPress()
        .minDuration(LONG_PRESS_DURATION)
        .enabled(enabled)
        .onBegin(() => {
          "worklet";
          isLongPressing.value = true;
          pressScale.value = withTiming(SHRINK_SCALE, {
            duration: LONG_PRESS_DURATION,
          });
          pressColorProgress.value = withTiming(1, {
            duration: LONG_PRESS_DURATION,
          });
          runOnJS(startHapticPulseRef.current)();
        })
        .onEnd(() => {
          "worklet";
          isLongPressing.value = false;
          runOnJS(handleStopRef.current)();
          pressScale.value = withTiming(1, { duration: 300 });
          pressColorProgress.value = withTiming(0, { duration: 300 });
        })
        .onFinalize((_event, success) => {
          "worklet";
          if (!success) {
            isLongPressing.value = false;
            runOnJS(clearHapticPulseRef.current)();
            pressScale.value = withTiming(1, { duration: 200 });
            pressColorProgress.value = withTiming(0, { duration: 200 });
          }
        }),
    [enabled],
  );

  return {
    pressScale,
    pressColorProgress,
    isLongPressing,
    longPressGesture,
  };
}
