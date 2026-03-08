import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useAppStore } from '@/stores/useAppStore';
import { cancelScheduled, scheduleSessionEnd } from '@/hooks/useNotifications';
import { playSound } from '@/constants/sounds';

async function fireHaptics(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (e) {
    // Haptics not available (e.g. simulator)
  }
}

export function useTimer(): void {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<ReturnType<typeof AppState.addEventListener> | null>(null);
  const hasRegisteredAppState = useRef(false);

  const tick = useAppStore((s) => s.tick);
  const recoverFromBackground = useAppStore((s) => s.recoverFromBackground);
  const timerState = useAppStore((s) => s.timerState);
  const _hasHydrated = useAppStore((s) => s._hasHydrated);
  const _sessionJustCompleted = useAppStore((s) => s._sessionJustCompleted);
  const clearSessionJustCompleted = useAppStore((s) => s.clearSessionJustCompleted);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const soundOption = useAppStore((s) => s.soundOption);
  const vibrationEnabled = useAppStore((s) => s.vibrationEnabled);
  const notificationsEnabled = useAppStore((s) => s.notificationsEnabled);
  const mode = useAppStore((s) => s.mode);
  const endTime = useAppStore((s) => s.endTime);
  const cycleCount = useAppStore((s) => s.cycleCount);

  // Interval for ticking
  useEffect(() => {
    if (timerState === 'running' || timerState === 'transitioning') {
      intervalRef.current = setInterval(() => {
        useAppStore.getState().tick();
      }, 1000);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerState]);

  // Keep awake when running
  useEffect(() => {
    if (Platform.OS === 'web') return;

    if (timerState === 'running') {
      activateKeepAwakeAsync().catch(() => { });
    } else {
      try {
        deactivateKeepAwake();
      } catch (e) {
        // Ignore errors
      }
    }
  }, [timerState]);

  // AppState listener — register only after hydration
  useEffect(() => {
    if (!_hasHydrated || hasRegisteredAppState.current) return;
    hasRegisteredAppState.current = true;

    appStateRef.current = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        useAppStore.getState().recoverFromBackground();
      }
    });

    return () => {
      appStateRef.current?.remove();
    };
  }, [_hasHydrated]);

  // Single consumer of _sessionJustCompleted — clear immediately, then fire async side effects
  useEffect(() => {
    if (!_sessionJustCompleted) return;
    clearSessionJustCompleted();

    (async () => {
      await cancelScheduled();
      if (soundEnabled && soundOption !== 'none') {
        await playSound(soundOption);
      }
      if (vibrationEnabled) {
        await fireHaptics();
      }
    })();
  }, [_sessionJustCompleted]);

  // Schedule/cancel notifications based on timer state
  useEffect(() => {
    if (!notificationsEnabled) return;

    if (timerState === 'running' && endTime) {
      scheduleSessionEnd(endTime, mode, cycleCount);
    } else {
      cancelScheduled();
    }
  }, [timerState, endTime, notificationsEnabled]);
}
