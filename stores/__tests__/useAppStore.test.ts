import { useAppStore } from '../useAppStore';
import {
  DEFAULT_TIMER_STATE,
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  PRESET_VALUES,
  DURATION_BOUNDS,
} from '@/types';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Helper: reset store to defaults before each test
function resetStore() {
  useAppStore.setState({
    ...DEFAULT_TIMER_STATE,
    ...DEFAULT_SETTINGS,
    ...DEFAULT_STATS,
    todayDate: new Date().toISOString().slice(0, 10),
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  resetStore();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('Timer State Machine', () => {
  test('idle → running on startTimer', () => {
    const store = useAppStore.getState();
    expect(store.timerState).toBe('idle');

    store.startTimer();
    expect(useAppStore.getState().timerState).toBe('running');
    expect(useAppStore.getState().endTime).not.toBeNull();
  });

  test('running → paused on pauseTimer', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    expect(useAppStore.getState().timerState).toBe('running');

    jest.spyOn(Date, 'now').mockReturnValue(now + 5000);
    useAppStore.getState().pauseTimer();

    const state = useAppStore.getState();
    expect(state.timerState).toBe('paused');
    expect(state.endTime).toBeNull();
    expect(state.remaining).toBeGreaterThan(0);
  });

  test('paused → running on resumeTimer', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    jest.spyOn(Date, 'now').mockReturnValue(now + 5000);
    useAppStore.getState().pauseTimer();
    useAppStore.getState().resumeTimer();

    expect(useAppStore.getState().timerState).toBe('running');
    expect(useAppStore.getState().endTime).not.toBeNull();
  });

  test('running → transitioning → idle on session complete', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    expect(useAppStore.getState().timerState).toBe('running');

    // Simulate timer end
    useAppStore.getState().completeSession(false);
    expect(useAppStore.getState().timerState).toBe('transitioning');

    // Simulate transition timeout
    jest.spyOn(Date, 'now').mockReturnValue(now + 3000);
    useAppStore.setState({ transitionEndTime: now + 2000 });
    useAppStore.getState().tick();
    expect(useAppStore.getState().timerState).toBe('idle');
  });
});

describe('Timer Guards', () => {
  test('startTimer ignored when already running', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    const endTime1 = useAppStore.getState().endTime;

    useAppStore.getState().startTimer();
    expect(useAppStore.getState().endTime).toBe(endTime1);
  });

  test('startTimer ignored when paused', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    jest.spyOn(Date, 'now').mockReturnValue(now + 1000);
    useAppStore.getState().pauseTimer();

    const remaining = useAppStore.getState().remaining;
    useAppStore.getState().startTimer();
    expect(useAppStore.getState().timerState).toBe('paused');
    expect(useAppStore.getState().remaining).toBe(remaining);
  });

  test('pauseTimer ignored when not running', () => {
    useAppStore.getState().pauseTimer();
    expect(useAppStore.getState().timerState).toBe('idle');
  });

  test('completeSession double-execution prevention (FM-5)', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    useAppStore.getState().completeSession(false);
    expect(useAppStore.getState().timerState).toBe('transitioning');

    const stateAfterFirst = useAppStore.getState();
    useAppStore.getState().completeSession(false);
    // State should not change on second call
    expect(useAppStore.getState().todaySessions).toBe(stateAfterFirst.todaySessions);
  });
});

describe('Recovery', () => {
  test('endTime in past (<24h) completes session', () => {
    const now = Date.now();
    // Set up running state with endTime in past (10 min ago)
    useAppStore.setState({
      timerState: 'running',
      endTime: now - 600000,
      remaining: 0,
    });

    jest.spyOn(Date, 'now').mockReturnValue(now);
    useAppStore.getState().recoverFromBackground();
    expect(useAppStore.getState().timerState).toBe('transitioning');
  });

  test('endTime in past (>24h) resets to idle', () => {
    const now = Date.now();
    // Set up running state with endTime >24h in past
    useAppStore.setState({
      timerState: 'running',
      endTime: now - 100000000, // ~27 hours
      remaining: 0,
    });

    jest.spyOn(Date, 'now').mockReturnValue(now);
    useAppStore.getState().recoverFromBackground();
    expect(useAppStore.getState().timerState).toBe('idle');
  });

  test('clock manipulation guard (FM-3) — remaining > duration', () => {
    const now = Date.now();
    // remaining would be > duration (endTime far in future)
    useAppStore.setState({
      timerState: 'running',
      endTime: now + 99999999, // way more than 25 min
      remaining: 1500000,
    });

    jest.spyOn(Date, 'now').mockReturnValue(now);
    useAppStore.getState().recoverFromBackground();
    // Should silently return without changing state (guard triggered)
    expect(useAppStore.getState().timerState).toBe('running');
  });
});

describe('Persist / Rehydrate', () => {
  test('persist/rehydrate cycle preserves state', async () => {
    jest.useRealTimers();
    const AsyncStorage = require('@react-native-async-storage/async-storage');

    // 1. Manually write persisted state to AsyncStorage (simulates prior session save)
    const persistedData = JSON.stringify({
      state: { todaySessions: 5, streakDays: 3, todayDate: new Date().toISOString().slice(0, 10) },
      version: 0,
    });
    await AsyncStorage.setItem('pomodora-zen-storage', persistedData);

    // 2. Verify it's stored
    const stored = await AsyncStorage.getItem('pomodora-zen-storage');
    expect(stored).toBeTruthy();

    // 3. Store currently has defaults
    expect(useAppStore.getState().todaySessions).toBe(0);

    // 4. Rehydrate from AsyncStorage
    await useAppStore.persist.rehydrate();

    // 5. Verify state was restored
    expect(useAppStore.getState().todaySessions).toBe(5);
    expect(useAppStore.getState().streakDays).toBe(3);

    jest.useFakeTimers();
  });

  test('corrupted AsyncStorage falls back to defaults', async () => {
    jest.useRealTimers();
    const AsyncStorage = require('@react-native-async-storage/async-storage');

    // Mock getItem to return malformed JSON
    const originalGetItem = AsyncStorage.getItem;
    AsyncStorage.getItem = jest.fn().mockResolvedValue('{{CORRUPTED!!!');

    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    // Reset store to defaults first
    resetStore();

    // Trigger rehydration with corrupt data
    await useAppStore.persist.rehydrate();

    // Store should still be functional with defaults
    const state = useAppStore.getState();
    expect(state.timerState).toBe('idle');
    expect(state.focusDuration).toBe(1500000);
    expect(state._hasHydrated).toBe(true);

    // Restore mocks
    warnSpy.mockRestore();
    AsyncStorage.getItem = originalGetItem;
    jest.useFakeTimers();
  });
});

describe('Stats', () => {
  test('incrementSession updates todaySessions, weeklyStats, lastSessionDate', () => {
    const today = new Date().toISOString().slice(0, 10);
    useAppStore.setState({ todayDate: today, todaySessions: 0 });

    useAppStore.getState().incrementSession();

    const state = useAppStore.getState();
    expect(state.todaySessions).toBe(1);
    expect(state.lastSessionDate).toBe(today);
    expect(state.weeklyStats.some((e) => e.date === today && e.sessions >= 1)).toBe(true);
  });

  test('streak: consecutive days increment', () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayISO = yesterday.toISOString().slice(0, 10);
    const todayISO = today.toISOString().slice(0, 10);

    useAppStore.setState({
      todayDate: todayISO,
      todaySessions: 0,
      streakDays: 3,
      lastSessionDate: yesterdayISO,
    });

    useAppStore.getState().incrementSession();
    expect(useAppStore.getState().streakDays).toBe(4);
  });

  test('streak: gap resets to 0 then 1 on new session', () => {
    const today = new Date();
    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    useAppStore.setState({
      todayDate: today.toISOString().slice(0, 10),
      todaySessions: 0,
      streakDays: 5,
      lastSessionDate: threeDaysAgo.toISOString().slice(0, 10),
    });

    useAppStore.getState().incrementSession();
    expect(useAppStore.getState().streakDays).toBe(1);
  });

  test('streak tracked beyond 7-day weeklyStats window', () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    useAppStore.setState({
      todayDate: today.toISOString().slice(0, 10),
      todaySessions: 0,
      streakDays: 30,
      lastSessionDate: yesterday.toISOString().slice(0, 10),
      weeklyStats: [], // weekly window cleared, but streak should persist
    });

    useAppStore.getState().incrementSession();
    expect(useAppStore.getState().streakDays).toBe(31);
  });
});

describe('Settings', () => {
  test('setCustomDuration clamps to DURATION_BOUNDS', () => {
    // Try setting focus below min (15)
    useAppStore.getState().setCustomDuration('focus', 5);
    expect(useAppStore.getState().focusDuration).toBe(15 * 60000);

    // Try setting focus above max (60)
    useAppStore.getState().setCustomDuration('focus', 100);
    expect(useAppStore.getState().focusDuration).toBe(60 * 60000);

    // Normal value
    useAppStore.getState().setCustomDuration('shortBreak', 5);
    expect(useAppStore.getState().shortBreakDuration).toBe(5 * 60000);
  });

  test('setPreset updates durations + remaining if idle', () => {
    useAppStore.getState().setPreset('deepWork');

    const state = useAppStore.getState();
    expect(state.preset).toBe('deepWork');
    expect(state.focusDuration).toBe(PRESET_VALUES.deepWork.focus);
    expect(state.shortBreakDuration).toBe(PRESET_VALUES.deepWork.shortBreak);
    expect(state.longBreakDuration).toBe(PRESET_VALUES.deepWork.longBreak);
    // remaining should be updated since mode=focus and we're idle
    expect(state.remaining).toBe(PRESET_VALUES.deepWork.focus);
  });
});

describe('Cycle Counting', () => {
  test('4 focus sessions → long break, then reset to 0', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    // Simulate 3 focus completions (cycles 0→1, 1→2, 2→3)
    for (let i = 0; i < 3; i++) {
      useAppStore.setState({ timerState: 'running', mode: 'focus', endTime: now + 1000 });
      useAppStore.getState().completeSession(false);
      // After completion, mode changes to shortBreak — simulate starting & completing break
      useAppStore.setState({ timerState: 'running', mode: useAppStore.getState().mode, endTime: now + 1000 });
      useAppStore.getState().completeSession(true); // skip break
    }

    // Now cycleCount should be 3, mode should be focus
    expect(useAppStore.getState().mode).toBe('focus');

    // 4th focus completion → should trigger long break
    useAppStore.setState({ timerState: 'running', mode: 'focus', endTime: now + 1000 });
    useAppStore.getState().completeSession(false);

    expect(useAppStore.getState().mode).toBe('longBreak');
    expect(useAppStore.getState().cycleCount).toBe(0);
  });
});
