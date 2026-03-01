# Timer Screen Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace timer screen controls with center-circle tap/long-press interactions, add duration widgets below the circle, and integrate Lottie animations for play/pause, session completion, and mode transitions.

**Architecture:** Extend the existing timer screen layout. New `DurationWidget` component below the circle with glassmorphic steppers. Replace `TimerControls` with `GestureDetector` wrapping the circle center (tap = play/pause, 5s long-press = stop/reset). Three Lottie animations: play/pause morph icon, session-complete celebration, mode-transition effect.

**Tech Stack:** react-native-gesture-handler (new), lottie-react-native (new), react-native-reanimated (existing), zustand (existing), NativeWind (existing)

---

### Task 1: Install dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install lottie-react-native and react-native-gesture-handler**

Run:
```bash
cd h:/AI_AGENT/Pomodora_zen && npx expo install lottie-react-native react-native-gesture-handler
```

Expected: Both packages added to `package.json` dependencies with Expo-compatible versions.

**Step 2: Verify installation**

Run:
```bash
cd h:/AI_AGENT/Pomodora_zen && node -e "require('lottie-react-native'); require('react-native-gesture-handler'); console.log('OK')"
```

Expected: `OK` (both resolve without error)

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install lottie-react-native and react-native-gesture-handler"
```

---

### Task 2: Add Lottie JSON assets

**Files:**
- Create: `assets/lottie/play-pause.json`
- Create: `assets/lottie/session-complete.json`
- Create: `assets/lottie/mode-transition.json`

**Step 1: Source and download Lottie files**

Search LottieFiles for:
1. **Play/Pause morph** — a simple play-to-pause icon morph animation (~40x40px, monochrome/white)
2. **Session complete** — confetti or checkmark celebration animation
3. **Mode transition** — abstract color/mood shift animation (subtle, loopable or short burst)

Download the JSON files and save them to `assets/lottie/`. If good free options aren't available, create simple placeholder JSONs and note them for replacement.

**Step 2: Verify Lottie files load**

Create a quick test by importing one in a throwaway component or checking JSON validity:
```bash
cd h:/AI_AGENT/Pomodora_zen && node -e "JSON.parse(require('fs').readFileSync('assets/lottie/play-pause.json','utf8')); console.log('Valid JSON')"
```

**Step 3: Commit**

```bash
git add assets/lottie/
git commit -m "assets: add Lottie animations for play-pause, session-complete, mode-transition"
```

---

### Task 3: Create DurationWidget component

**Files:**
- Create: `components/DurationWidget.tsx`

**Step 1: Create the DurationWidget component**

This is a glassmorphic card with a title, value display, and +/- stepper buttons. Design matches the screenshot mockup — large value on the left, stepper buttons on the right.

```tsx
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useIsDark } from '@/hooks/useIsDark';
import { COLORS } from '@/constants/colors';

interface DurationWidgetProps {
  title: string;
  subtitle?: string;
  valueMinutes: number;
  min: number;
  max: number;
  step: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
  accentColor?: string;
}

export default function DurationWidget({
  title,
  subtitle,
  valueMinutes,
  min,
  max,
  step,
  onIncrement,
  onDecrement,
  disabled = false,
  accentColor = '#6366f1',
}: DurationWidgetProps) {
  const isDark = useIsDark();
  const canDecrease = !disabled && valueMinutes > min;
  const canIncrease = !disabled && valueMinutes < max;

  const glass = isDark ? COLORS.glass.dark : COLORS.glass.light;

  return (
    <View
      style={{
        backgroundColor: glass.background,
        borderWidth: 1,
        borderColor: glass.border,
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      <BlurView intensity={glass.intensity} tint={isDark ? 'dark' : 'light'}>
        <View className="flex-row items-center justify-between px-4 py-3">
          {/* Left: title + value */}
          <View>
            <Text
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: isDark ? 'rgba(255,255,255,0.5)' : '#64748b' }}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                className="text-[10px] uppercase tracking-wide"
                style={{ color: accentColor, opacity: 0.7 }}
              >
                {subtitle}
              </Text>
            )}
            <View className="mt-1 flex-row items-baseline">
              <Text
                className="text-3xl font-light"
                style={{ color: isDark ? '#fff' : '#1e293b' }}
              >
                {String(valueMinutes).padStart(2, '0')}
              </Text>
              <Text
                className="ml-1 text-sm"
                style={{ color: isDark ? 'rgba(255,255,255,0.5)' : '#64748b' }}
              >
                min
              </Text>
            </View>
          </View>

          {/* Right: stepper buttons */}
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={onDecrement}
              disabled={!canDecrease}
              accessibilityLabel={`Decrease ${title}`}
              accessibilityRole="button"
              className="h-10 w-10 items-center justify-center rounded-xl"
              style={{
                backgroundColor: canDecrease ? `${accentColor}20` : 'rgba(148,163,184,0.1)',
                borderWidth: 1,
                borderColor: canDecrease ? `${accentColor}40` : 'rgba(148,163,184,0.15)',
              }}
            >
              <Ionicons name="remove" size={22} color={canDecrease ? accentColor : '#94a3b8'} />
            </Pressable>
            <Pressable
              onPress={onIncrement}
              disabled={!canIncrease}
              accessibilityLabel={`Increase ${title}`}
              accessibilityRole="button"
              className="h-10 w-10 items-center justify-center rounded-xl"
              style={{
                backgroundColor: canIncrease ? `${accentColor}20` : 'rgba(148,163,184,0.1)',
                borderWidth: 1,
                borderColor: canIncrease ? `${accentColor}40` : 'rgba(148,163,184,0.15)',
              }}
            >
              <Ionicons name="add" size={22} color={canIncrease ? accentColor : '#94a3b8'} />
            </Pressable>
          </View>
        </View>
      </BlurView>
    </View>
  );
}
```

**Step 2: Commit**

```bash
git add components/DurationWidget.tsx
git commit -m "feat: add DurationWidget glassmorphic stepper component"
```

---

### Task 4: Create LottiePlayPause component

**Files:**
- Create: `components/LottiePlayPause.tsx`

**Step 1: Create the animated play/pause icon component**

This component wraps a Lottie animation that morphs between play and pause states. It takes `isPlaying` as a prop and animates to the corresponding frame range.

```tsx
import React, { useRef, useEffect } from 'react';
import LottieView from 'lottie-react-native';

interface LottiePlayPauseProps {
  isPlaying: boolean;
  size?: number;
  colorFilters?: Array<{ keypath: string; color: string }>;
}

export default function LottiePlayPause({
  isPlaying,
  size = 40,
  colorFilters,
}: LottiePlayPauseProps) {
  const lottieRef = useRef<LottieView>(null);
  const prevPlaying = useRef(isPlaying);

  useEffect(() => {
    if (!lottieRef.current) return;

    if (isPlaying && !prevPlaying.current) {
      // Play → Pause: play first half of animation
      lottieRef.current.play(0, 30);
    } else if (!isPlaying && prevPlaying.current) {
      // Pause → Play: play second half (reverse morph)
      lottieRef.current.play(30, 60);
    }
    prevPlaying.current = isPlaying;
  }, [isPlaying]);

  return (
    <LottieView
      ref={lottieRef}
      source={require('@/assets/lottie/play-pause.json')}
      style={{ width: size, height: size }}
      loop={false}
      autoPlay={false}
      colorFilters={colorFilters}
    />
  );
}
```

> **Note:** Frame ranges (0-30, 30-60) are placeholders — adjust based on the actual Lottie file structure. Some play/pause Lotties use `progress` instead of frames.

**Step 2: Commit**

```bash
git add components/LottiePlayPause.tsx
git commit -m "feat: add LottiePlayPause animated icon component"
```

---

### Task 5: Create SessionCompleteLottie overlay component

**Files:**
- Create: `components/SessionCompleteOverlay.tsx`

**Step 1: Create the overlay component**

Shows a fullscreen Lottie confetti/checkmark when `visible` is true. Auto-hides after animation completes (~2s).

```tsx
import React, { useRef, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';

interface SessionCompleteOverlayProps {
  visible: boolean;
  onFinish: () => void;
}

export default function SessionCompleteOverlay({
  visible,
  onFinish,
}: SessionCompleteOverlayProps) {
  const lottieRef = useRef<LottieView>(null);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      lottieRef.current?.play();
      // Auto-dismiss after 2.5s
      opacity.value = withDelay(2000, withTiming(0, { duration: 500 }, () => {
        runOnJS(onFinish)();
      }));
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    pointerEvents: visible ? 'auto' as const : 'none' as const,
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, animatedStyle, { zIndex: 100 }]}>
      <LottieView
        ref={lottieRef}
        source={require('@/assets/lottie/session-complete.json')}
        style={StyleSheet.absoluteFill}
        loop={false}
        autoPlay={false}
      />
    </Animated.View>
  );
}
```

**Step 2: Commit**

```bash
git add components/SessionCompleteOverlay.tsx
git commit -m "feat: add SessionCompleteOverlay Lottie celebration component"
```

---

### Task 6: Create useLongPressStop hook

**Files:**
- Create: `hooks/useLongPressStop.ts`

**Step 1: Create the custom hook for long-press stop gesture logic**

This hook encapsulates the animated values and gesture handler for the 5-second long-press-to-stop interaction. It returns shared values for scale/color transitions and the gesture object.

```tsx
import { useCallback, useRef } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  useSharedValue,
  withTiming,
  cancelAnimation,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const LONG_PRESS_DURATION = 5000; // 5 seconds
const SHRINK_SCALE = 0.85;

interface UseLongPressStopOptions {
  onStop: () => void;
  enabled: boolean;
}

export function useLongPressStop({ onStop, enabled }: UseLongPressStopOptions) {
  const pressScale = useSharedValue(1);
  const pressColorProgress = useSharedValue(0); // 0 = normal, 1 = red
  const isLongPressing = useSharedValue(false);
  const hapticInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const startHapticPulse = useCallback(() => {
    hapticInterval.current = setInterval(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 1000);
  }, []);

  const stopHapticPulse = useCallback(() => {
    if (hapticInterval.current) {
      clearInterval(hapticInterval.current);
      hapticInterval.current = null;
    }
  }, []);

  const handleStop = useCallback(() => {
    stopHapticPulse();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onStop();
  }, [onStop, stopHapticPulse]);

  const cancelPress = useCallback(() => {
    stopHapticPulse();
    cancelAnimation(pressScale);
    cancelAnimation(pressColorProgress);
    pressScale.value = withTiming(1, { duration: 200 });
    pressColorProgress.value = withTiming(0, { duration: 200 });
    isLongPressing.value = false;
  }, [stopHapticPulse]);

  const longPressGesture = Gesture.LongPress()
    .minDuration(LONG_PRESS_DURATION)
    .enabled(enabled)
    .onBegin(() => {
      isLongPressing.value = true;
      pressScale.value = withTiming(SHRINK_SCALE, { duration: LONG_PRESS_DURATION });
      pressColorProgress.value = withTiming(1, { duration: LONG_PRESS_DURATION });
      runOnJS(startHapticPulse)();
    })
    .onEnd(() => {
      runOnJS(handleStop)();
      pressScale.value = withTiming(1, { duration: 300 });
      pressColorProgress.value = withTiming(0, { duration: 300 });
      isLongPressing.value = false;
    })
    .onFinalize((_event, success) => {
      if (!success) {
        runOnJS(cancelPress)();
      }
    });

  return {
    pressScale,
    pressColorProgress,
    isLongPressing,
    longPressGesture,
  };
}
```

**Step 2: Commit**

```bash
git add hooks/useLongPressStop.ts
git commit -m "feat: add useLongPressStop hook with animated shrink and haptics"
```

---

### Task 7: Rewrite TimerScreen with new layout and gestures

**Files:**
- Modify: `app/(tabs)/index.tsx` (full rewrite)

This is the main task. We replace `TimerControls` with:
- Center-circle `GestureDetector` (tap = play/pause, long-press = stop)
- `DurationWidget` cards below the circle (animated show/hide)
- `LottiePlayPause` icon in the circle center
- `SessionCompleteOverlay` for celebration animation

**Step 1: Rewrite the timer screen**

Replace the entire content of `app/(tabs)/index.tsx` with:

```tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, Platform, AccessibilityInfo } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  useSharedValue,
  interpolateColor,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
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
  const setCustomDuration = useAppStore((s) => s.setCustomDuration);
  const _sessionJustCompleted = useAppStore((s) => s._sessionJustCompleted);
  const clearSessionJustCompleted = useAppStore((s) => s.clearSessionJustCompleted);

  const isDark = useIsDark();
  const insets = useSafeAreaInsets();
  const modeColor = getModeColor(mode);

  const isIdle = timerState === 'idle';
  const isRunning = timerState === 'running';
  const isPaused = timerState === 'paused';
  const isTransitioning = timerState === 'transitioning';

  // --- Session complete overlay ---
  const [showComplete, setShowComplete] = useState(false);
  useEffect(() => {
    if (_sessionJustCompleted) {
      setShowComplete(true);
      clearSessionJustCompleted();
    }
  }, [_sessionJustCompleted]);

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

  // --- Progress ---
  const totalDuration =
    mode === 'focus' ? focusDuration
    : mode === 'shortBreak' ? shortBreakDuration
    : longBreakDuration;

  const progress = totalDuration > 0 ? 1 - remaining / totalDuration : 0;
  const isNearEnd = isRunning && remaining < 30000 && remaining > 0;

  // --- Pulse animation (near-end) ---
  const pulseScale = useSharedValue(1);
  useEffect(() => {
    if (isNearEnd) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 200 });
    }
  }, [isNearEnd]);

  // --- Widgets show/hide animation ---
  const widgetsVisible = isIdle || isTransitioning;
  const widgetsOpacity = useSharedValue(widgetsVisible ? 1 : 0);
  const widgetsTranslateY = useSharedValue(widgetsVisible ? 0 : 40);

  useEffect(() => {
    widgetsOpacity.value = withTiming(widgetsVisible ? 1 : 0, { duration: 300 });
    widgetsTranslateY.value = withTiming(widgetsVisible ? 0 : 40, { duration: 300 });
  }, [widgetsVisible]);

  const widgetsAnimStyle = useAnimatedStyle(() => ({
    opacity: widgetsOpacity.value,
    transform: [{ translateY: widgetsTranslateY.value }],
  }));

  // --- Center tap handler ---
  const handleCenterTap = useCallback(() => {
    if (isIdle || isTransitioning) {
      startTimer();
    } else if (isRunning) {
      pauseTimer();
    } else if (isPaused) {
      resumeTimer();
    }
  }, [isIdle, isRunning, isPaused, isTransitioning, startTimer, pauseTimer, resumeTimer]);

  // --- Long press stop ---
  const { pressScale, pressColorProgress, longPressGesture } = useLongPressStop({
    onStop: resetTimer,
    enabled: isRunning || isPaused,
  });

  // --- Tap gesture ---
  const tapGesture = Gesture.Tap()
    .onEnd(() => {
      runOnJS(handleCenterTap)();
    });

  // Combine: long press has priority over tap
  const composedGesture = Gesture.Exclusive(longPressGesture, tapGesture);

  // --- Combined scale (pulse + long-press shrink) ---
  const combinedCircleStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pulseScale.value * pressScale.value },
    ],
  }));

  // --- Long-press color interpolation for ring ---
  const ringColor = isDark ? '#22d3ee' : modeColor;
  // During long press, interpolate to red
  const animatedRingColorStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      pressColorProgress.value,
      [0, 1],
      [ringColor, '#ef4444']
    );
    return { color };
  });

  // --- Adaptive rest widget logic ---
  const isLongBreakNext = cycleCount === 3;
  const restType = isLongBreakNext ? 'longBreak' : 'shortBreak';
  const restDuration = isLongBreakNext ? longBreakDuration : shortBreakDuration;
  const restBounds = DURATION_BOUNDS[restType];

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

  // --- Determine play/pause icon state ---
  const isPlaying = isRunning;

  // --- Helper: status hint text ---
  const hintText = isIdle ? 'TAP TO START'
    : isPaused ? 'TAP TO RESUME'
    : isRunning ? 'TAP TO PAUSE'
    : '';

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <View
        className="flex-1 items-center justify-between px-6 pt-4"
        style={{ paddingBottom: insets.bottom + 60 }}
      >
        {/* Top: sessions count + mode */}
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

        {/* Center: circle with gestures */}
        <GestureDetector gesture={composedGesture}>
          <Animated.View style={combinedCircleStyle} className="items-center">
            <AnimatedCircle
              progress={progress}
              size={280}
              strokeWidth={12}
              color={isDark ? '#22d3ee' : modeColor}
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
                    style={isDark ? {
                      textShadowColor: 'rgba(34,211,238,0.6)',
                      textShadowOffset: { width: 0, height: 0 },
                      textShadowRadius: 10,
                    } : undefined}
                    accessibilityRole="text"
                    accessibilityLabel={accessibleTimeRef.current}
                    {...(Platform.OS === 'android' ? { accessibilityLiveRegion: 'polite' as const } : {})}
                  >
                    {formatTime(remaining)}
                  </Text>
                  {/* Lottie play/pause icon */}
                  <View className="mt-2">
                    <LottiePlayPause
                      isPlaying={isPlaying}
                      size={40}
                    />
                  </View>
                  {/* Hint text */}
                  {hintText ? (
                    <Text
                      className="mt-1 text-xs font-bold uppercase tracking-widest"
                      style={{ color: isDark ? 'rgba(255,255,255,0.3)' : '#94a3b8' }}
                    >
                      {hintText}
                    </Text>
                  ) : null}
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
          </Animated.View>
        </GestureDetector>

        {/* Bottom: Duration widgets (animated show/hide) */}
        <Animated.View style={widgetsAnimStyle} className="w-full gap-3">
          <DurationWidget
            title="FOCUS DURATION"
            valueMinutes={msToMinutes(focusDuration)}
            min={DURATION_BOUNDS.focus.min}
            max={DURATION_BOUNDS.focus.max}
            step={DURATION_BOUNDS.focus.step}
            onDecrement={() => setCustomDuration('focus', msToMinutes(focusDuration) - DURATION_BOUNDS.focus.step)}
            onIncrement={() => setCustomDuration('focus', msToMinutes(focusDuration) + DURATION_BOUNDS.focus.step)}
            disabled={!isIdle}
            accentColor={modeColor}
          />
          <DurationWidget
            title="REST DURATION"
            subtitle={isLongBreakNext ? 'Long Break' : 'Short Break'}
            valueMinutes={msToMinutes(restDuration)}
            min={restBounds.min}
            max={restBounds.max}
            step={restBounds.step}
            onDecrement={() => setCustomDuration(restType, msToMinutes(restDuration) - restBounds.step)}
            onIncrement={() => setCustomDuration(restType, msToMinutes(restDuration) + restBounds.step)}
            disabled={!isIdle}
            accentColor={modeColor}
          />
        </Animated.View>
      </View>

      {/* Session complete celebration overlay */}
      <SessionCompleteOverlay
        visible={showComplete}
        onFinish={() => setShowComplete(false)}
      />
    </SafeAreaView>
  );
}
```

**Step 2: Verify the app starts without errors**

Run:
```bash
cd h:/AI_AGENT/Pomodora_zen && npx expo start --clear
```

Open the app in simulator/device. Verify:
- Timer screen shows circle with time + Lottie icon + hint text
- Two duration widgets appear at bottom when idle
- Tapping center starts the timer
- Widgets slide down when timer starts
- Tapping center pauses, tapping again resumes
- Long-pressing 5s resets with shrink animation + haptics

**Step 3: Commit**

```bash
git add app/(tabs)/index.tsx
git commit -m "feat: rewrite timer screen with center-tap gestures and duration widgets"
```

---

### Task 8: Add GestureHandlerRootView to root layout

**Files:**
- Modify: `app/_layout.tsx`

`react-native-gesture-handler` requires a `GestureHandlerRootView` at the root of the app. Check the current root layout and wrap accordingly.

**Step 1: Read the current root layout and add GestureHandlerRootView**

The root layout at `app/_layout.tsx` needs to wrap its content with `GestureHandlerRootView`. Add the import and wrapper:

At the top:
```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
```

Wrap the outermost rendered content with:
```tsx
<GestureHandlerRootView style={{ flex: 1 }}>
  {/* existing content */}
</GestureHandlerRootView>
```

**Step 2: Commit**

```bash
git add app/_layout.tsx
git commit -m "feat: add GestureHandlerRootView wrapper to root layout"
```

---

### Task 9: Handle AnimatedCircle ring color during long-press

**Files:**
- Modify: `components/AnimatedCircle.tsx`

Currently the ring `color` prop is a static string. To support the long-press red transition, we need to either:
- (Option A) Pass `pressColorProgress` shared value down and interpolate inside AnimatedCircle
- (Option B) Compute the interpolated color in TimerScreen and pass it as a regular prop

Option B is simpler — since `AnimatedCircle` already re-renders on progress changes, passing the interpolated color as a prop works fine. The `useDerivedValue` for gradient stops would need to support animated color, but since SVG gradient stops don't easily animate with Reanimated, we'll keep it simple and just pass the computed color.

**Step 1: Update TimerScreen to compute long-press ring color**

In `app/(tabs)/index.tsx`, instead of the `animatedRingColorStyle` approach (which returns a style), compute the color outside and pass as prop. Since SVG colors are hard to animate directly, use a simpler approach:

Add a `ringColorOverride` state that changes during long press. The `useLongPressStop` hook already exposes `pressColorProgress`. We can use a JS-side `useAnimatedReaction` to drive a regular state for color:

```tsx
// In TimerScreen, after useLongPressStop:
const [ringOverride, setRingOverride] = useState<string | null>(null);

// Use useAnimatedReaction from reanimated to track pressColorProgress
import { useAnimatedReaction } from 'react-native-reanimated';

useAnimatedReaction(
  () => pressColorProgress.value,
  (current) => {
    if (current > 0.01) {
      // Interpolate between normal color and red
      const r = Math.round(current * 239 + (1 - current) * (isDark ? 34 : /* extract from modeColor */));
      // ... this gets complex. Simpler: just swap color at threshold
      runOnJS(setRingOverride)(current > 0.5 ? '#ef4444' : null);
    } else {
      runOnJS(setRingOverride)(null);
    }
  },
  [isDark, modeColor]
);
```

Actually, the simplest approach: just toggle the ring color to red when `pressColorProgress > 0.5`. The shrink animation already communicates the intent.

Pass to AnimatedCircle:
```tsx
color={ringOverride ?? (isDark ? '#22d3ee' : modeColor)}
```

**Step 2: Commit**

```bash
git add app/(tabs)/index.tsx
git commit -m "feat: animate ring color to red during long-press stop gesture"
```

---

### Task 10: Add mode-transition Lottie effect

**Files:**
- Modify: `app/(tabs)/index.tsx`

**Step 1: Add mode transition animation**

When the mode changes (detected via `useEffect` on `mode`), briefly show the mode-transition Lottie. This can be a subtle overlay or inline effect near the circle.

```tsx
// Add state for mode transition
const [showModeTransition, setShowModeTransition] = useState(false);

useEffect(() => {
  if (prevMode.current !== mode) {
    setShowModeTransition(true);
    const timeout = setTimeout(() => setShowModeTransition(false), 1500);
    return () => clearTimeout(timeout);
  }
}, [mode]);
```

Add a Lottie view conditionally:
```tsx
{showModeTransition && (
  <LottieView
    source={require('@/assets/lottie/mode-transition.json')}
    autoPlay
    loop={false}
    style={{ position: 'absolute', width: 300, height: 300, opacity: 0.6 }}
  />
)}
```

Position it behind or overlapping the circle for a visual effect.

**Step 2: Commit**

```bash
git add app/(tabs)/index.tsx
git commit -m "feat: add mode-transition Lottie effect on timer mode change"
```

---

### Task 11: Clean up — remove TimerControls usage (keep component for now)

**Files:**
- Verify: `app/(tabs)/index.tsx` no longer imports `TimerControls`
- Verify: no other files import `TimerControls`

**Step 1: Search for remaining TimerControls references**

Run:
```bash
cd h:/AI_AGENT/Pomodora_zen && grep -r "TimerControls" --include="*.tsx" --include="*.ts" -l
```

If only `components/TimerControls.tsx` itself remains, the import is fully removed from the timer screen. The component file can stay for now (no dead code removal needed in MVP iterations).

**Step 2: Commit (if any cleanup was needed)**

```bash
git add -A
git commit -m "chore: remove unused TimerControls import from timer screen"
```

---

### Task 12: Manual QA and polish

**No files to modify — testing only.**

**Step 1: Test all states**

1. **Idle**: Circle shows time + Lottie play icon + "TAP TO START". Two widgets visible at bottom.
2. **Tap center**: Timer starts. Widgets slide down. Lottie morphs to pause.
3. **Tap center (running)**: Timer pauses. Lottie morphs back to play. "TAP TO RESUME" hint.
4. **Tap center (paused)**: Timer resumes.
5. **Long press 5s (running/paused)**: Circle shrinks, color goes red, haptic pulses. After 5s: full reset, circle returns to normal, widgets slide back up.
6. **Release early during long press**: Animation cancels, returns to normal.
7. **Session completes naturally**: Confetti overlay shows for ~2s. Mode transitions.
8. **Widget steppers**: +/- change focus/rest duration. Rest widget shows "Short Break" or "Long Break" based on cycle.
9. **Widget disabled during running**: Steppers are grayed out, not tappable.
10. **Dark mode**: All animations and colors work correctly.

**Step 2: Fix any visual issues found during testing**

Common issues to watch for:
- Lottie frame ranges may need adjustment based on actual animation file
- Widget card transparency may need tuning per platform
- Long-press gesture may conflict with scroll on some devices (shouldn't in this layout)

**Step 3: Final commit**

```bash
git add -A
git commit -m "polish: visual tweaks and QA fixes for timer screen redesign"
```

---

### Task Summary

| Task | Description | Est. |
|------|-------------|------|
| 1 | Install dependencies | 2 min |
| 2 | Add Lottie JSON assets | 5 min |
| 3 | Create DurationWidget component | 5 min |
| 4 | Create LottiePlayPause component | 3 min |
| 5 | Create SessionCompleteOverlay | 3 min |
| 6 | Create useLongPressStop hook | 5 min |
| 7 | Rewrite TimerScreen | 10 min |
| 8 | Add GestureHandlerRootView to root layout | 2 min |
| 9 | Handle ring color during long-press | 3 min |
| 10 | Add mode-transition Lottie | 3 min |
| 11 | Clean up TimerControls references | 2 min |
| 12 | Manual QA and polish | 10 min |
