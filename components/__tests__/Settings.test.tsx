/**
 * Settings screen integration tests.
 * We test preset selection and custom stepper disabled state
 * via the store directly since the screen is tightly coupled to zustand.
 */
import { useAppStore } from '@/stores/useAppStore';
import { DEFAULT_TIMER_STATE, DEFAULT_SETTINGS, DEFAULT_STATS, PRESET_VALUES } from '@/types';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

function resetStore() {
  useAppStore.setState({
    ...DEFAULT_TIMER_STATE,
    ...DEFAULT_SETTINGS,
    ...DEFAULT_STATS,
    todayDate: new Date().toISOString().slice(0, 10),
  });
}

beforeEach(() => {
  resetStore();
});

describe('Settings behavior', () => {
  test('preset selection updates durations', () => {
    useAppStore.getState().setPreset('shortSprint');

    const state = useAppStore.getState();
    expect(state.preset).toBe('shortSprint');
    expect(state.focusDuration).toBe(PRESET_VALUES.shortSprint.focus);
    expect(state.shortBreakDuration).toBe(PRESET_VALUES.shortSprint.shortBreak);
    expect(state.longBreakDuration).toBe(PRESET_VALUES.shortSprint.longBreak);
  });

  test('custom preset does not override durations', () => {
    // Set to deepWork first
    useAppStore.getState().setPreset('deepWork');
    const deepWorkFocus = useAppStore.getState().focusDuration;

    // Switch to custom — should keep current durations
    useAppStore.getState().setPreset('custom');

    expect(useAppStore.getState().preset).toBe('custom');
    expect(useAppStore.getState().focusDuration).toBe(deepWorkFocus);
  });

  test('custom steppers update duration and switch to custom preset', () => {
    // Start with classic preset
    expect(useAppStore.getState().preset).toBe('classic');

    // Change focus duration
    useAppStore.getState().setCustomDuration('focus', 30);

    expect(useAppStore.getState().preset).toBe('custom');
    expect(useAppStore.getState().focusDuration).toBe(30 * 60000);
  });

  test('steppers clamped when not custom (store-level)', () => {
    // Even though UI disables steppers, the store clamps values
    useAppStore.getState().setCustomDuration('focus', 5); // below min of 15
    expect(useAppStore.getState().focusDuration).toBe(15 * 60000);
  });
});
