import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppStore,
  TimerSlice,
  SettingsSlice,
  StatsSlice,
  DEFAULT_TIMER_STATE,
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  PRESET_VALUES,
  DURATION_BOUNDS,
  DAILY_GOAL_BOUNDS,
  TimerMode,
} from '@/types';
import { getISODate, getYesterdayISO, isWithinLastNDays, minutesToMs } from '@/utils/time';

function calculateStreak(
  get: () => AppStore,
  set: (partial: Partial<AppStore>) => void,
  prevLastSessionDate?: string | null,
): void {
  const s = get();
  const today = getISODate();
  const yesterday = getYesterdayISO();
  const prev = prevLastSessionDate ?? s.lastSessionDate;

  // Already counted today — no-op
  if (prev === today) return;

  if (s.todaySessions === 1) {
    if (prev === yesterday) {
      set({ streakDays: s.streakDays + 1 });
    } else {
      set({ streakDays: 1 });
    }
  }
}

function getDurationForMode(mode: TimerMode, state: SettingsSlice): number {
  switch (mode) {
    case 'focus': return state.focusDuration;
    case 'shortBreak': return state.shortBreakDuration;
    case 'longBreak': return state.longBreakDuration;
  }
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // === Timer Slice ===
      ...DEFAULT_TIMER_STATE,

      startTimer: () => {
        const s = get();
        if (s.timerState === 'running' || s.timerState === 'paused') return;
        const duration = getDurationForMode(s.mode, s);
        const remaining = s.timerState === 'transitioning' ? duration : s.remaining;
        set({
          timerState: 'running',
          endTime: Date.now() + remaining,
          remaining,
          transitionEndTime: null,
        });
      },

      pauseTimer: () => {
        const s = get();
        if (s.timerState !== 'running') return;
        const remaining = Math.max(0, (s.endTime ?? 0) - Date.now());
        set({
          timerState: 'paused',
          endTime: null,
          remaining,
        });
      },

      resumeTimer: () => {
        const s = get();
        if (s.timerState !== 'paused') return;
        set({
          timerState: 'running',
          endTime: Date.now() + s.remaining,
        });
      },

      resetTimer: () => {
        const s = get();
        const duration = getDurationForMode(s.mode, s);
        set({
          timerState: 'idle',
          endTime: null,
          remaining: duration,
          transitionEndTime: null,
        });
      },

      skipSession: () => {
        const s = get();
        if (s.timerState !== 'running' && s.timerState !== 'paused') return;
        get().completeSession(true);
      },

      tick: () => {
        const s = get();
        if (s.timerState === 'running') {
          if (s.endTime === null) return;
          const remaining = Math.max(0, s.endTime - Date.now());
          if (remaining <= 0) {
            get().completeSession(false);
          } else {
            set({ remaining });
          }
        }
        // Check transitioning timeout
        if (s.timerState === 'transitioning' && s.transitionEndTime !== null) {
          if (Date.now() >= s.transitionEndTime) {
            set({ timerState: 'idle', transitionEndTime: null });
          }
        }
      },

      completeSession: (skipped = false) => {
        const s = get();
        // Guard: prevent double execution (FM-5)
        if (s.timerState !== 'running' && s.timerState !== 'paused') return;

        // 1. Clear interval trigger
        let cycleCount = s.cycleCount;

        // 2. Increment stats if not skipped and mode is focus
        if (!skipped && s.mode === 'focus') {
          get().incrementSession(getDurationForMode('focus', s));
          cycleCount = s.cycleCount + 1;
        }

        // 3. Determine next mode
        let nextMode: TimerMode;
        if (s.mode === 'focus') {
          if (cycleCount >= 4) {
            nextMode = 'longBreak';
            cycleCount = 0;
          } else {
            nextMode = 'shortBreak';
          }
        } else {
          nextMode = 'focus';
        }

        // 4-8. Set next state
        const nextDuration = getDurationForMode(nextMode, s);
        set({
          endTime: null,
          mode: nextMode,
          remaining: nextDuration,
          cycleCount,
          timerState: 'transitioning',
          transitionEndTime: Date.now() + 2000,
          _sessionJustCompleted: true,
        });
      },

      recoverFromBackground: () => {
        const s = get();
        if (s.timerState !== 'running') return;
        if (s.endTime === null) return;

        const remaining = s.endTime - Date.now();
        const currentDuration = getDurationForMode(s.mode, s);

        // FM-3: Clock manipulation guard
        if (remaining > currentDuration) return;

        if (remaining <= 0) {
          if (remaining < -86400000) {
            // Stale session (> 24h) — just reset
            set({
              timerState: 'idle',
              endTime: null,
              remaining: currentDuration,
            });
          } else {
            get().completeSession(false);
          }
        } else {
          set({ remaining });
        }
      },

      setHasHydrated: (v: boolean) => set({ _hasHydrated: v }),
      clearSessionJustCompleted: () => set({ _sessionJustCompleted: false }),

      // === Settings Slice ===
      ...DEFAULT_SETTINGS,

      setPreset: (p) => {
        if (p === 'custom') {
          set({ preset: 'custom' });
          return;
        }
        const values = PRESET_VALUES[p];
        set({
          preset: p,
          focusDuration: values.focus,
          shortBreakDuration: values.shortBreak,
          longBreakDuration: values.longBreak,
        });
        // Update remaining if idle
        const s = get();
        if (s.timerState === 'idle') {
          set({ remaining: getDurationForMode(s.mode, s) });
        }
      },

      setCustomDuration: (type, valueInMinutes) => {
        const bounds = DURATION_BOUNDS[type];
        const clamped = Math.min(bounds.max, Math.max(bounds.min, valueInMinutes));
        const ms = minutesToMs(clamped);
        const key = type === 'focus' ? 'focusDuration'
          : type === 'shortBreak' ? 'shortBreakDuration'
          : 'longBreakDuration';
        set({ [key]: ms, preset: 'custom' });
        // Update remaining if idle and mode matches
        const s = get();
        if (s.timerState === 'idle') {
          const modeForType = type === 'focus' ? 'focus' : type === 'shortBreak' ? 'shortBreak' : 'longBreak';
          if (s.mode === modeForType) {
            set({ remaining: ms });
          }
        }
      },

      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleVibration: () => set((s) => ({ vibrationEnabled: !s.vibrationEnabled })),
      toggleNotifications: () => set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
      setTheme: (t) => set({ theme: t }),
      setDailyGoal: (n) => {
        const clamped = Math.min(DAILY_GOAL_BOUNDS.max, Math.max(DAILY_GOAL_BOUNDS.min, n));
        set({ dailyGoal: clamped });
      },
      setSoundOption: (s) => set({ soundOption: s }),
      setNotificationsEnabled: (v) => set({ notificationsEnabled: v }),

      // === Stats Slice ===
      ...DEFAULT_STATS,

      incrementSession: (durationMs: number) => {
        const s = get();
        get().resetDailyIfNeeded();
        const state = get();
        const today = getISODate();
        const prevLastSessionDate = state.lastSessionDate;
        const newTodaySessions = state.todaySessions + 1;
        const focusMins = Math.round(durationMs / 60000);

        const dailyHistory = state.dailyHistory.map((e) =>
          e.date === today
            ? { ...e, sessions: e.sessions + 1, focusMinutes: e.focusMinutes + focusMins }
            : e
        );
        if (!dailyHistory.some((e) => e.date === today)) {
          dailyHistory.push({ date: today, sessions: 1, focusMinutes: focusMins });
        }

        set({
          todaySessions: newTodaySessions,
          dailyHistory,
          lastSessionDate: today,
          totalFocusMinutes: state.totalFocusMinutes + focusMins,
        });

        calculateStreak(get, set, prevLastSessionDate);
      },

      resetDailyIfNeeded: () => {
        const s = get();
        const today = getISODate();
        if (s.todayDate !== today) {
          const yesterday = getYesterdayISO();
          let streakDays = s.streakDays;
          if (s.lastSessionDate !== yesterday && s.lastSessionDate !== today) {
            streakDays = 0;
          }

          set({
            todayDate: today,
            todaySessions: 0,
            dailyHistory: s.dailyHistory.filter((e) => isWithinLastNDays(e.date, 90)),
            streakDays,
          });
        }
      },

    }),
    {
      name: 'pomodora-zen-storage',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0 || !version) {
          if (persistedState.weeklyStats && !persistedState.dailyHistory) {
            persistedState.dailyHistory = persistedState.weeklyStats.map((e: any) => ({
              ...e,
              focusMinutes: e.focusMinutes ?? 0,
            }));
            delete persistedState.weeklyStats;
          }
          if (persistedState.totalFocusMinutes === undefined) {
            persistedState.totalFocusMinutes = 0;
          }
        }
        return persistedState;
      },
      onRehydrateStorage: () => {
        return (state, error) => {
          if (error) {
            console.warn('Store rehydration error, using defaults:', error);
          }
          // Only set hydrated flag — do NOT call state-mutating actions here
          useAppStore.setState({ _hasHydrated: true });
        };
      },
      // Do not persist transient flags
      partialize: (state) => {
        const { _sessionJustCompleted, _hasHydrated, ...rest } = state;
        // Strip out all functions
        const persisted: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(rest)) {
          if (typeof value !== 'function') {
            persisted[key] = value;
          }
        }
        return persisted as Partial<AppStore>;
      },
    }
  )
);
