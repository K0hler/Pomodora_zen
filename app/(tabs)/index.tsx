import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { View, Text, Pressable, Platform, AccessibilityInfo, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  useSharedValue,
  interpolateColor,
  runOnJS,
  useAnimatedReaction,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import LottieView from 'lottie-react-native';
import { useAppStore } from '@/stores/useAppStore';
import { useIsDark } from '@/hooks/useIsDark';
import { getModeColor } from '@/constants/colors';
import { formatTime, formatTimeAccessible, msToMinutes } from '@/utils/time';
import { MODE_LABELS, DURATION_BOUNDS } from '@/types';
import AnimatedCircle from '@/components/AnimatedCircle';
import CycleDots from '@/components/CycleDots';
import DurationWidget from '@/components/DurationWidget';
import LottiePlayPause from '@/components/LottiePlayPause';
import SessionCompleteOverlay from '@/components/SessionCompleteOverlay';
import { useLongPressStop } from '@/hooks/useLongPressStop';

export default function TimerScreen() {
  // --- Store selectors ---
  const timerState = useAppStore((s) => s.timerState);
  const mode = useAppStore((s) => s.mode);
  const remaining = useAppStore((s) => s.remaining);
  const cycleCount = useAppStore((s) => s.cycleCount);
  const todaySessions = useAppStore((s) => s.todaySessions);
  const focusDuration = useAppStore((s) => s.focusDuration);
  const shortBreakDuration = useAppStore((s) => s.shortBreakDuration);
  const longBreakDuration = useAppStore((s) => s.longBreakDuration);
  const startTimer = useAppStore((s) => s.startTimer);
  const pauseTimer = useAppStore((s) => s.pauseTimer);
  const resumeTimer = useAppStore((s) => s.resumeTimer);
  const resetTimer = useAppStore((s) => s.resetTimer);
  const skipSession = useAppStore((s) => s.skipSession);
  const setCustomDuration = useAppStore((s) => s.setCustomDuration);
  const _sessionJustCompleted = useAppStore((s) => s._sessionJustCompleted);

  const isDark = useIsDark();
  const insets = useSafeAreaInsets();
  const modeColor = getModeColor(mode);

  // --- Animated color transition on mode change ---
  const prevColorRef = useRef(modeColor);
  const [colorPair, setColorPair] = useState([modeColor, modeColor]);
  const colorProgress = useSharedValue(1);

  useEffect(() => {
    setColorPair([prevColorRef.current, modeColor]);
    colorProgress.value = 0;
    colorProgress.value = withTiming(1, { duration: 600 });
    prevColorRef.current = modeColor;
  }, [modeColor]);

  const animatedModeColorStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      colorProgress.value,
      [0, 1],
      [colorPair[0], colorPair[1]],
    ),
  }));

  // --- Timer progress ---
  const totalDuration =
    mode === 'focus'
      ? focusDuration
      : mode === 'shortBreak'
        ? shortBreakDuration
        : longBreakDuration;

  const progress = totalDuration > 0 ? 1 - remaining / totalDuration : 0;
  const isIdle = timerState === 'idle';
  const isRunning = timerState === 'running';
  const isPaused = timerState === 'paused';
  const isTransitioning = timerState === 'transitioning';
  const isNearEnd = isRunning && remaining < 30000 && remaining > 0;
  const isActive = isRunning || isPaused;
  // BUG-1: скрывать виджеты и во время transitioning
  const shouldHideWidgets = isActive || isTransitioning;

  // --- Pulse animation for near-end ---
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (isNearEnd) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 500 }),
          withTiming(1, { duration: 500 }),
        ),
        -1,
        true,
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 200 });
    }
  }, [isNearEnd]);

  // --- Long press stop hook ---
  const { pressScale, pressColorProgress, longPressGesture } = useLongPressStop({
    onStop: resetTimer,
    enabled: isActive,
  });

  // --- Ring color override during long-press (Task 9) ---
  const [ringOverride, setRingOverride] = useState<string | null>(null);

  useAnimatedReaction(
    () => pressColorProgress.value,
    (current) => {
      if (current > 0.5) {
        runOnJS(setRingOverride)('#ef4444');
      } else {
        runOnJS(setRingOverride)(null);
      }
    },
  );

  // --- Combined circle scale: pulse * longPress ---
  const combinedScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value * pressScale.value }],
  }));

  // --- Tap gesture ---
  const handleTap = useCallback(() => {
    if (isIdle || isTransitioning) {
      startTimer();
    } else if (isRunning) {
      pauseTimer();
    } else if (isPaused) {
      resumeTimer();
    }
  }, [isIdle, isRunning, isPaused, isTransitioning, startTimer, pauseTimer, resumeTimer]);

  // BUG-6: мемоизируем жесты, чтобы не пересоздавать каждый рендер (таймер тикает каждую секунду)
  const tapGesture = useMemo(
    () => Gesture.Tap().onEnd(() => {
      'worklet';
      runOnJS(handleTap)();
    }),
    [handleTap],
  );

  const composedGesture = useMemo(
    () => Gesture.Exclusive(longPressGesture, tapGesture),
    [longPressGesture, tapGesture],
  );

  // --- Hint text ---
  const hintText =
    isIdle || isTransitioning
      ? 'TAP TO START'
      : isRunning
        ? 'TAP TO PAUSE'
        : isPaused
          ? 'TAP TO RESUME'
          : '';

  // --- Widget show/hide animation ---
  const widgetOpacity = useSharedValue(isActive ? 0 : 1);
  const widgetTranslateY = useSharedValue(isActive ? 40 : 0);

  // BUG-1: используем shouldHideWidgets вместо isActive
  useEffect(() => {
    if (shouldHideWidgets) {
      widgetOpacity.value = withTiming(0, { duration: 300 });
      widgetTranslateY.value = withTiming(40, { duration: 300 });
    } else {
      widgetOpacity.value = withTiming(1, { duration: 300 });
      widgetTranslateY.value = withTiming(0, { duration: 300 });
    }
  }, [shouldHideWidgets]);

  const widgetAnimatedStyle = useAnimatedStyle(() => ({
    opacity: widgetOpacity.value,
    transform: [{ translateY: widgetTranslateY.value }],
  }));

  // --- Session complete overlay ---
  const [showOverlay, setShowOverlay] = useState(false);

  // BUG-4: убраем clearSessionJustCompleted отсюда — очистка выполняется только в useTimer.ts,
  // чтобы избежать race condition (два consumer'а, очищающих флаг независимо).
  useEffect(() => {
    if (_sessionJustCompleted) {
      setShowOverlay(true);
    }
  }, [_sessionJustCompleted]);

  // --- Mode transition Lottie (Task 10) ---
  const [showModeTransition, setShowModeTransition] = useState(false);
  const prevModeForTransition = useRef(mode);

  useEffect(() => {
    if (prevModeForTransition.current !== mode) {
      prevModeForTransition.current = mode;
      setShowModeTransition(true);
      const timeout = setTimeout(() => setShowModeTransition(false), 1500);
      return () => clearTimeout(timeout);
    }
  }, [mode]);

  // --- Duration widget values ---
  const focusMinutes = msToMinutes(focusDuration);
  const isLongBreakNext = cycleCount === 3;
  const restType = isLongBreakNext ? 'longBreak' : 'shortBreak';
  const restDuration = isLongBreakNext ? longBreakDuration : shortBreakDuration;
  const restMinutes = msToMinutes(restDuration);
  const restBounds = isLongBreakNext ? DURATION_BOUNDS.longBreak : DURATION_BOUNDS.shortBreak;
  const restLabel = isLongBreakNext ? 'Long Break' : 'Short Break';

  // --- Accessibility ---
  const lastAnnouncedMinute = useRef(-1);
  const accessibleTimeRef = useRef(formatTimeAccessible(remaining));
  const prevMode = useRef(mode);

  useEffect(() => {
    if (timerState !== 'running') {
      lastAnnouncedMinute.current = -1;
      accessibleTimeRef.current = formatTimeAccessible(remaining);
      return;
    }
    const currentMinute = Math.floor(remaining / 60000);
    if (currentMinute !== lastAnnouncedMinute.current && currentMinute >= 0) {
      lastAnnouncedMinute.current = currentMinute;
      accessibleTimeRef.current = formatTimeAccessible(remaining);
      if (Platform.OS === 'ios') {
        AccessibilityInfo.announceForAccessibility(formatTimeAccessible(remaining));
      }
    }
  }, [remaining, timerState]);

  useEffect(() => {
    if (prevMode.current !== mode) {
      prevMode.current = mode;
      if (Platform.OS === 'ios') {
        AccessibilityInfo.announceForAccessibility(`Mode changed to ${MODE_LABELS[mode]}`);
      }
    }
  }, [mode]);

  // --- Ring color ---
  const ringColor = ringOverride ?? (isDark ? '#22d3ee' : modeColor);

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <View
        className="flex-1 items-center justify-between px-6 pt-4"
        style={{ paddingBottom: insets.bottom + 60 }}
      >
        {/* === Top: Sessions count + mode label + session indicator === */}
        <View className="items-center gap-1">
          <Text className="text-sm text-slate-400 dark:text-slate-500">
            Sessions: {todaySessions}
          </Text>
          <Animated.Text
            className="text-2xl font-light"
            style={animatedModeColorStyle}
          >
            {MODE_LABELS[mode]}
          </Animated.Text>
          <Text
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: isDark ? 'rgba(255,255,255,0.4)' : '#64748b' }}
          >
            Session {cycleCount + 1} of 4
          </Text>
        </View>

        {/* === Center: Gesture-wrapped circle === */}
        <GestureDetector gesture={composedGesture}>
          <Animated.View style={combinedScaleStyle} className="items-center">
            {/* Mode transition Lottie (behind circle) */}
            {showModeTransition && (
              <LottieView
                source={require('@/assets/lottie/mode-transition.json')}
                autoPlay
                loop={false}
                style={styles.modeTransitionLottie}
                accessibilityElementsHidden
                importantForAccessibility="no"
              />
            )}

            <AnimatedCircle
              progress={progress}
              size={280}
              strokeWidth={12}
              color={ringColor}
              secondaryColor={isDark ? '#a78bfa' : undefined}
              glowColor={isDark ? 'rgba(34,211,238,0.4)' : undefined}
              trackColor={isDark ? 'rgba(167,139,250,0.1)' : '#e2e8f0'}
            >
              {isTransitioning ? (
                <View className="items-center">
                  <Text className="text-lg font-semibold text-slate-600 dark:text-slate-300">
                    Session Complete
                  </Text>
                  <Animated.Text
                    className="mt-1 text-base"
                    style={animatedModeColorStyle}
                  >
                    Ready for {MODE_LABELS[mode]}
                  </Animated.Text>
                </View>
              ) : (
                <View className="items-center">
                  <Text
                    className="text-5xl font-extralight text-slate-800 dark:text-slate-100"
                    style={
                      isDark
                        ? {
                          textShadowColor: 'rgba(34,211,238,0.6)',
                          textShadowOffset: { width: 0, height: 0 },
                          textShadowRadius: 10,
                        }
                        : undefined
                    }
                    accessibilityRole="text"
                    accessibilityLabel={accessibleTimeRef.current}
                    {...(Platform.OS === 'android'
                      ? { accessibilityLiveRegion: 'polite' as const }
                      : {})}
                  >
                    {formatTime(remaining)}
                  </Text>

                  {/* Play/Pause Lottie icon */}
                  <View className="mt-3">
                    <LottiePlayPause
                      isPlaying={isRunning}
                      size={40}
                      colorFilters={[
                        {
                          keypath: '**',
                          color: isDark ? '#e2e8f0' : '#475569',
                        },
                      ]}
                    />
                  </View>

                  {/* Hint text */}
                  <Text
                    className="mt-2 text-xs font-bold uppercase tracking-widest"
                    style={{
                      color: isDark ? 'rgba(255,255,255,0.35)' : '#94a3b8',
                    }}
                  >
                    {hintText}
                  </Text>
                </View>
              )}
            </AnimatedCircle>

            {/* Cycle dots */}
            <View className="mt-6">
              <CycleDots
                completed={cycleCount}
                activeColor={modeColor}
                inactiveColor={isDark ? '#475569' : '#cbd5e1'}
              />
            </View>

            {/* BUG-3: кнопка Skip Session — показывается только когда таймер активен */}
            {isActive && (
              <Pressable
                onPress={skipSession}
                accessibilityRole="button"
                accessibilityLabel="Пропустить сессию"
                style={{
                  marginTop: 16,
                  paddingHorizontal: 16,
                  paddingVertical: 6,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '600',
                    letterSpacing: 1.5,
                    textTransform: 'uppercase',
                    color: isDark ? 'rgba(255,255,255,0.35)' : '#94a3b8',
                  }}
                >
                  Skip
                </Text>
              </Pressable>
            )}
          </Animated.View>
        </GestureDetector>

        {/* === Bottom: Duration widgets (animated show/hide) === */}
        {/* BUG-1: pointerEvents зависит от shouldHideWidgets, а не только isIdle */}
        <Animated.View
          style={widgetAnimatedStyle}
          className="w-full gap-3"
          pointerEvents={shouldHideWidgets ? 'none' : 'auto'}
        >
          <DurationWidget
            title="Focus Duration"
            valueMinutes={focusMinutes}
            min={DURATION_BOUNDS.focus.min}
            max={DURATION_BOUNDS.focus.max}
            onIncrement={() =>
              setCustomDuration('focus', focusMinutes + DURATION_BOUNDS.focus.step)
            }
            onDecrement={() =>
              setCustomDuration('focus', focusMinutes - DURATION_BOUNDS.focus.step)
            }
            disabled={!isIdle}
            accentColor={getModeColor('focus')}
          />

          <DurationWidget
            title="Rest Duration"
            subtitle={restLabel}
            valueMinutes={restMinutes}
            min={restBounds.min}
            max={restBounds.max}
            onIncrement={() =>
              setCustomDuration(restType, restMinutes + restBounds.step)
            }
            onDecrement={() =>
              setCustomDuration(restType, restMinutes - restBounds.step)
            }
            disabled={!isIdle}
            accentColor={getModeColor(isLongBreakNext ? 'longBreak' : 'shortBreak')}
          />
        </Animated.View>
      </View>

      {/* Session complete confetti overlay */}
      <SessionCompleteOverlay
        visible={showOverlay}
        onFinish={() => setShowOverlay(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modeTransitionLottie: {
    position: 'absolute',
    width: 320,
    height: 320,
    opacity: 0.6,
    zIndex: -1,
  },
});
