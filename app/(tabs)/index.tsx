import React, { useEffect, useRef, useState } from 'react';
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
import { useAppStore } from '@/stores/useAppStore';
import { useIsDark } from '@/hooks/useIsDark';
import { getModeColor } from '@/constants/colors';
import { formatTime, formatTimeAccessible } from '@/utils/time';
import { MODE_LABELS } from '@/types';
import AnimatedCircle from '@/components/AnimatedCircle';
import CycleDots from '@/components/CycleDots';
import TimerControls from '@/components/TimerControls';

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
  const skipSession = useAppStore((s) => s.skipSession);

  const isDark = useIsDark();
  const insets = useSafeAreaInsets();

  const modeColor = getModeColor(mode);

  // Animated color transition on mode change (AC-25)
  // Track prev/current colors to interpolate directly between them (avoids intermediate colors)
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

  const totalDuration =
    mode === 'focus'
      ? focusDuration
      : mode === 'shortBreak'
        ? shortBreakDuration
        : longBreakDuration;

  const progress = totalDuration > 0 ? 1 - remaining / totalDuration : 0;
  const isTransitioning = timerState === 'transitioning';
  const isNearEnd = timerState === 'running' && remaining < 30000 && remaining > 0;

  // Pulse animation for near-end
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

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  // Accessibility: announce time every minute (throttled for TalkBack)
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

  // Announce mode changes
  useEffect(() => {
    if (prevMode.current !== mode) {
      prevMode.current = mode;
      if (Platform.OS === 'ios') {
        AccessibilityInfo.announceForAccessibility(`Mode changed to ${MODE_LABELS[mode]}`);
      }
    }
  }, [mode]);

  return (
    <SafeAreaView
      className="flex-1"
      edges={['top']}
    >
      <View className="flex-1 items-center justify-between px-6 pt-4" style={{ paddingBottom: insets.bottom + 60 }}>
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
            style={{ color: isDark ? 'rgba(255,255,255,0.4)' : '#94a3b8' }}
          >
            Session {cycleCount + 1} of 4
          </Text>
        </View>

        {/* Center: circle with time */}
        <Animated.View style={pulseStyle} className="items-center">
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
              <Text
                className="text-5xl font-extralight text-slate-800 dark:text-slate-100"
                style={isDark ? { textShadowColor: 'rgba(34,211,238,0.6)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 } : undefined}
                accessibilityRole="text"
                accessibilityLabel={accessibleTimeRef.current}
                {...(Platform.OS === 'android' ? { accessibilityLiveRegion: 'polite' as const } : {})}
              >
                {formatTime(remaining)}
              </Text>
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

        {/* Bottom: controls */}
        <TimerControls
          timerState={timerState}
          accentColor={modeColor}
          onStart={startTimer}
          onPause={pauseTimer}
          onResume={resumeTimer}
          onReset={resetTimer}
          onSkip={skipSession}
        />
      </View>
    </SafeAreaView>
  );
}
