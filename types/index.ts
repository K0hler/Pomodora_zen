// === Type Definitions ===

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';
export type TimerState = 'idle' | 'running' | 'paused' | 'transitioning';
export type SoundOption = 'bell' | 'gong' | 'birds' | 'none';
export type ThemeOption = 'system' | 'light' | 'dark';
export type Preset = 'classic' | 'shortSprint' | 'deepWork' | 'custom';

export type DayStats = {
  date: string; // ISO "YYYY-MM-DD"
  sessions: number;
  focusMinutes: number;
};

// === Slice Interfaces ===

export interface TimerSlice {
  timerState: TimerState;
  mode: TimerMode;
  endTime: number | null;
  remaining: number;
  cycleCount: number;
  transitionEndTime: number | null;
  _sessionJustCompleted: boolean;
  _hasHydrated: boolean;

  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  skipSession: () => void;
  tick: () => void;
  completeSession: (skipped?: boolean) => void;
  recoverFromBackground: () => void;
  setHasHydrated: (v: boolean) => void;
  clearSessionJustCompleted: () => void;
}

export interface SettingsSlice {
  preset: Preset;
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  soundOption: SoundOption;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
  theme: ThemeOption;
  dailyGoal: number;

  setPreset: (p: Preset) => void;
  setCustomDuration: (type: 'focus' | 'shortBreak' | 'longBreak', valueInMinutes: number) => void;
  toggleSound: () => void;
  toggleVibration: () => void;
  toggleNotifications: () => void;
  setTheme: (t: ThemeOption) => void;
  setDailyGoal: (n: number) => void;
  setSoundOption: (s: SoundOption) => void;
  setNotificationsEnabled: (v: boolean) => void;
}

export interface StatsSlice {
  todaySessions: number;
  todayDate: string;
  dailyHistory: DayStats[];
  streakDays: number;
  lastSessionDate: string | null;
  totalFocusMinutes: number;

  incrementSession: (durationMs: number) => void;
  resetDailyIfNeeded: () => void;
}

export type AppStore = TimerSlice & SettingsSlice & StatsSlice;

// === Preset Values ===

export const PRESET_VALUES: Record<Exclude<Preset, 'custom'>, { focus: number; shortBreak: number; longBreak: number }> = {
  classic: { focus: 1500000, shortBreak: 300000, longBreak: 900000 },       // 25/5/15
  shortSprint: { focus: 900000, shortBreak: 180000, longBreak: 600000 },    // 15/3/10
  deepWork: { focus: 3000000, shortBreak: 600000, longBreak: 1200000 },     // 50/10/20
};

// Display labels for presets
export const PRESET_LABELS: Record<Preset, string> = {
  classic: 'Classic 25/5/15',
  shortSprint: 'Short Sprint 15/3/10',
  deepWork: 'Deep Work 50/10/20',
  custom: 'Custom',
};

// === Duration Bounds (Custom preset only, values in MINUTES) ===

export const DURATION_BOUNDS = {
  focus: { min: 15, max: 60, step: 5 },
  shortBreak: { min: 3, max: 10, step: 1 },
  longBreak: { min: 10, max: 30, step: 5 },
} as const;

export const DAILY_GOAL_BOUNDS = { min: 1, max: 20, step: 1 } as const;

// === Default State Objects ===

export const DEFAULT_TIMER_STATE: Pick<TimerSlice,
  'timerState' | 'mode' | 'endTime' | 'remaining' | 'cycleCount' | 'transitionEndTime' | '_sessionJustCompleted' | '_hasHydrated'
> = {
  timerState: 'idle',
  mode: 'focus',
  endTime: null,
  remaining: 1500000, // 25 min
  cycleCount: 0,
  transitionEndTime: null,
  _sessionJustCompleted: false,
  _hasHydrated: false,
};

export const DEFAULT_SETTINGS: Pick<SettingsSlice,
  'preset' | 'focusDuration' | 'shortBreakDuration' | 'longBreakDuration' |
  'soundOption' | 'soundEnabled' | 'vibrationEnabled' | 'notificationsEnabled' |
  'theme' | 'dailyGoal'
> = {
  preset: 'classic',
  focusDuration: 1500000,
  shortBreakDuration: 300000,
  longBreakDuration: 900000,
  soundOption: 'bell',
  soundEnabled: true,
  vibrationEnabled: true,
  notificationsEnabled: true,
  theme: 'system',
  dailyGoal: 8,
};

export const DEFAULT_STATS: Pick<StatsSlice,
  'todaySessions' | 'todayDate' | 'dailyHistory' | 'streakDays' | 'lastSessionDate' | 'totalFocusMinutes'
> = {
  todaySessions: 0,
  todayDate: '',
  dailyHistory: [],
  streakDays: 0,
  lastSessionDate: null,
  totalFocusMinutes: 0,
};

// === Mode Display Labels ===

export const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

// === Sound Asset Labels ===

export const SOUND_LABELS: Record<SoundOption, string> = {
  bell: 'Bell',
  gong: 'Gong',
  birds: 'Birds',
  none: 'None',
};

export const THEME_LABELS: Record<ThemeOption, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};
