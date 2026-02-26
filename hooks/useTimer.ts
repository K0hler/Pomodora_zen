import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useAppStore } from '@/stores/useAppStore';
import { cancelScheduled, scheduleSessionEnd } from '@/hooks/useNotifications';
import { SoundOption } from '@/types';

const SOUND_FILES: Record<Exclude<SoundOption, 'none'>, ReturnType<typeof require>> = {
  bell: require('@/assets/sounds/bell.mp3'),
  gong: require('@/assets/sounds/gong.mp3'),
  birds: require('@/assets/sounds/birds.mp3'),
};

async function playSound(soundOption: SoundOption): Promise<void> {
  if (soundOption === 'none') return;
  try {
    const { sound } = await Audio.Sound.createAsync(SOUND_FILES[soundOption]);
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
      }
    });
    await sound.playAsync();
  } catch (e) {
    console.warn('Failed to play sound:', e);
  }
}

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
    if (timerState === 'running') {
      activateKeepAwakeAsync().catch(() => {});
    } else {
      deactivateKeepAwake();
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

  // Session completion side effects (sound, haptics, cancel notification)
  useEffect(() => {
    if (!_sessionJustCompleted) return;

    (async () => {
      await cancelScheduled();
      if (soundEnabled && soundOption !== 'none') {
        await playSound(soundOption);
      }
      if (vibrationEnabled) {
        await fireHaptics();
      }
      clearSessionJustCompleted();
    })();
  }, [_sessionJustCompleted]);

  // Schedule/cancel notifications based on timer state
  useEffect(() => {
    if (!notificationsEnabled) return;

    if (timerState === 'running' && endTime) {
      scheduleSessionEnd(endTime, mode, cycleCount);
    } else if (timerState === 'paused' || timerState === 'idle') {
      cancelScheduled();
    }
  }, [timerState, endTime, notificationsEnabled, cycleCount]);
}
