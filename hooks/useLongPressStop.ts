import { useCallback, useEffect, useMemo, useRef } from "react";
import { Gesture, GestureType } from "react-native-gesture-handler";
import {
  SharedValue,
  useSharedValue,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

const LONG_PRESS_DURATION = 3000;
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
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopFiredRef = useRef(false);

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
    if (stopFiredRef.current) return;
    stopFiredRef.current = true;
    clearHapticPulse();
    if (autoStopTimerRef.current !== null) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onStop();
  }, [onStop, clearHapticPulse]);

  const startAutoStopTimer = useCallback(() => {
    stopFiredRef.current = false;
    autoStopTimerRef.current = setTimeout(() => {
      handleStop();
    }, LONG_PRESS_DURATION);
  }, [handleStop]);

  const clearAutoStopTimer = useCallback(() => {
    if (autoStopTimerRef.current !== null) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    stopFiredRef.current = false;
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (hapticIntervalRef.current !== null) {
        clearInterval(hapticIntervalRef.current);
        hapticIntervalRef.current = null;
      }
      if (autoStopTimerRef.current !== null) {
        clearTimeout(autoStopTimerRef.current);
        autoStopTimerRef.current = null;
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
          runOnJS(startHapticPulse)();
          runOnJS(startAutoStopTimer)();
        })
        .onEnd(() => {
          "worklet";
          isLongPressing.value = false;
          pressScale.value = withTiming(1, { duration: 300 });
          pressColorProgress.value = withTiming(0, { duration: 300 });
        })
        .onFinalize((_event, success) => {
          "worklet";
          if (!success) {
            isLongPressing.value = false;
            runOnJS(clearAutoStopTimer)();
            runOnJS(clearHapticPulse)();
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
