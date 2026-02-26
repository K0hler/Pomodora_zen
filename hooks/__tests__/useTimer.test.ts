import { renderHook, act } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { useTimer } from '../useTimer';
import { useAppStore } from '@/stores/useAppStore';
import { DEFAULT_TIMER_STATE, DEFAULT_SETTINGS, DEFAULT_STATS } from '@/types';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock expo-av
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn().mockResolvedValue({
        sound: {
          setOnPlaybackStatusUpdate: jest.fn(),
          playAsync: jest.fn(),
          unloadAsync: jest.fn(),
        },
      }),
    },
  },
}));

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
}));

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  setNotificationHandler: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));

// Mock expo-keep-awake
jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn().mockResolvedValue(undefined),
  deactivateKeepAwake: jest.fn(),
}));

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
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('Timer engine (store-level behavior)', () => {
  test('tick decrements remaining when running', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    const endTime = useAppStore.getState().endTime!;

    // Advance 1 second
    jest.spyOn(Date, 'now').mockReturnValue(now + 1000);
    useAppStore.getState().tick();

    expect(useAppStore.getState().remaining).toBe(endTime - (now + 1000));
  });

  test('tick completes session when remaining reaches 0', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();
    const endTime = useAppStore.getState().endTime!;

    // Jump past endTime
    jest.spyOn(Date, 'now').mockReturnValue(endTime + 100);
    useAppStore.getState().tick();

    expect(useAppStore.getState().timerState).toBe('transitioning');
    expect(useAppStore.getState()._sessionJustCompleted).toBe(true);
  });

  test('_sessionJustCompleted flag set on completion and cleared', () => {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.getState().startTimer();

    jest.spyOn(Date, 'now').mockReturnValue(now + 1500001);
    useAppStore.getState().tick();

    expect(useAppStore.getState()._sessionJustCompleted).toBe(true);

    useAppStore.getState().clearSessionJustCompleted();
    expect(useAppStore.getState()._sessionJustCompleted).toBe(false);
  });

  test('AppState recovery only runs when hydrated and running', () => {
    // Not running — should be noop
    useAppStore.setState({ _hasHydrated: true, timerState: 'idle' });
    useAppStore.getState().recoverFromBackground();
    expect(useAppStore.getState().timerState).toBe('idle');

    // Not hydrated — recoverFromBackground checks timerState first anyway
    useAppStore.setState({ _hasHydrated: false, timerState: 'idle' });
    useAppStore.getState().recoverFromBackground();
    expect(useAppStore.getState().timerState).toBe('idle');
  });
});

describe('useTimer hook', () => {
  test('starts setInterval when timerState is running', () => {
    const setIntervalSpy = jest.spyOn(global, 'setInterval');
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.setState({
      timerState: 'running',
      endTime: now + 60000,
      _hasHydrated: true,
    });

    const { unmount } = renderHook(() => useTimer());

    expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);

    unmount();
    setIntervalSpy.mockRestore();
  });

  test('does NOT start setInterval when idle', () => {
    const setIntervalSpy = jest.spyOn(global, 'setInterval');
    setIntervalSpy.mockClear();

    useAppStore.setState({ timerState: 'idle', _hasHydrated: true });

    const { unmount } = renderHook(() => useTimer());

    // setInterval should not have been called for the timer
    // (it may be called by other things, so check it wasn't called with 1000ms)
    const timerIntervalCalls = setIntervalSpy.mock.calls.filter(
      ([, ms]) => ms === 1000
    );
    expect(timerIntervalCalls).toHaveLength(0);

    unmount();
    setIntervalSpy.mockRestore();
  });

  test('clears interval on unmount', () => {
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now);

    useAppStore.setState({
      timerState: 'running',
      endTime: now + 60000,
      _hasHydrated: true,
    });

    const { unmount } = renderHook(() => useTimer());
    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
    clearIntervalSpy.mockRestore();
  });

  test('registers AppState listener after hydration', () => {
    const addEventListenerSpy = jest.spyOn(AppState, 'addEventListener');
    addEventListenerSpy.mockReturnValue({ remove: jest.fn() } as any);

    useAppStore.setState({ _hasHydrated: true });

    const { unmount } = renderHook(() => useTimer());

    expect(addEventListenerSpy).toHaveBeenCalledWith('change', expect.any(Function));

    unmount();
    addEventListenerSpy.mockRestore();
  });
});
