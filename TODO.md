# Pomodora Zen — TODO

Status: MVP core implemented. Bug fixes + tests done, polish remaining.

## 1. Bug Fix — babel.config.js

- [x] Remove `'nativewind/babel'` from presets array in `babel.config.js`
- NativeWind v4 uses `metro.config.js` (`withNativeWind`), NOT the babel plugin (that was v2)
- Spec explicitly forbids this (ADR-6)
- Keep `['babel-preset-expo', { jsxImportSource: 'nativewind' }]` — that's correct

## 2. Small Gaps

- [x] `utils/time.ts` — add missing `msToSeconds(ms: number): number` function (spec Task 4)
- [x] `hooks/useNotifications.ts` — `reschedule()` calls `scheduleSessionEnd()` directly, bypassing the `notificationsEnabled` check that exists in `useTimer.ts`. Added optional `enabled` parameter to both `scheduleSessionEnd` and `reschedule`
- [x] `app/(tabs)/index.tsx` — Android `accessibilityLiveRegion="polite"` fires every second via TalkBack. Gated to minute boundaries only
- [x] **Bug found & fixed:** `calculateStreak` was called after `lastSessionDate` was already updated to today, making streak increment impossible. Fixed by passing `prevLastSessionDate` to `calculateStreak`

## 3. Tests

- [x] Set up Jest config (mock AsyncStorage, fake timers, AppState mock)
- [x] `stores/__tests__/useAppStore.test.ts` — Store tests (20 tests):
  - State machine transitions: idle→running→paused, running→transitioning→idle
  - Guard: startTimer ignored when already running/paused
  - Guard: pauseTimer ignored when not running
  - Guard: completeSession double-execution prevention (FM-5)
  - Recovery: endTime in past (<24h) completes session
  - Recovery: endTime in past (>24h) resets to idle
  - Recovery: clock manipulation guard (FM-3) — remaining > duration
  - Persist/rehydrate cycle
  - Corrupted AsyncStorage fallback to defaults
  - Stats: incrementSession updates todaySessions, weeklyStats, lastSessionDate
  - Streak: consecutive days increment, gap resets to 0
  - Streak tracked beyond 7-day weeklyStats window
  - setCustomDuration clamps to DURATION_BOUNDS
  - Cycle counting: 4 focus → long break, then reset to 0
  - setPreset updates durations + remaining if idle
- [x] `hooks/__tests__/useTimer.test.ts` — Timer hook tests (4 tests):
  - tick decrements remaining when running
  - tick completes session when remaining reaches 0
  - _sessionJustCompleted flag lifecycle
  - AppState recovery guards
- [x] `components/__tests__/AnimatedCircle.test.tsx` — renders at 0%, 50%, 100% + clamp tests (5 tests)
- [x] `components/__tests__/TimerControls.test.tsx` — correct buttons per state (idle/running/paused/transitioning) + handler tests (5 tests)
- [x] `components/__tests__/Settings.test.tsx` — preset selection, custom steppers behavior (4 tests)

## 4. Code Review Findings (from adversarial review)

### Critical

- [ ] F1: `reschedule()` cancels all notifications even when `enabled === false` — `cancelScheduled()` runs before the guard check in `scheduleSessionEnd`. Move early return to top of `reschedule` itself (`hooks/useNotifications.ts`)
- [ ] F2: `accessibilityLiveRegion` prop toggling is a regression — toggling the prop on/off each render is not how `accessibilityLiveRegion` works; it should stay `"polite"` and let content changes drive TalkBack. Revert to always-on and instead throttle the *content* updates (`app/(tabs)/index.tsx`)

### High

- [ ] F3: `calculateStreak` is public on `StatsSlice` — external callers could invoke with wrong args. Consider making it private or adding guards (`types/index.ts`, `stores/useAppStore.ts`)
- [ ] F4: `msToSeconds` added but never used — either wire it into `formatTime`/`formatTimeAccessible` or remove (`utils/time.ts`)
- [ ] F5: "Corrupted AsyncStorage" test doesn't test corrupt data — mock AsyncStorage to return malformed JSON and verify fallback (`stores/__tests__/useAppStore.test.ts`)
- [ ] F6: "persist/rehydrate" test doesn't test persistence — needs store destroy + rehydrate cycle (`stores/__tests__/useAppStore.test.ts`)
- [ ] F7: `useTimer.test.ts` tests store, not the hook — add real hook tests: interval setup/teardown, AppState listener, sound/haptics side effects (`hooks/__tests__/useTimer.test.ts`)

### Medium

- [ ] F8: AnimatedCircle tests are smoke-only — assert `strokeDashoffset` calculation, children rendering, color props (`components/__tests__/AnimatedCircle.test.tsx`)
- [ ] F9: `jest.setup.js` localStorage mock not cleared between tests — add `beforeEach(() => localStorage.clear())` or clear in setup (`jest.setup.js`)
- [ ] F10: Notification body always says "Short Break" on focus complete — doesn't know about `cycleCount`, so lies on 4th cycle. Pass next mode or cycle count to `scheduleSessionEnd` (`hooks/useNotifications.ts`)
- [ ] F11: `scheduleSessionEnd` options API is confusing and unused in production — `{ enabled: undefined }` bypasses guard. Simplify to plain `enabled: boolean` param or remove options pattern entirely (`hooks/useNotifications.ts`)
- [ ] F12: `weeklyStats` shallow copy mutates inner objects — `todayEntry.sessions += 1` mutates original `DayStats` ref, violating immutability. Clone the entry before mutating (`stores/useAppStore.ts`)

### Low

- [ ] F13: `transformIgnorePatterns` regex is fragile — consider using jest-expo preset defaults or breaking into named entries (`jest.config.js`)
- [ ] F14: No tests for `resetDailyIfNeeded` streak-breaking at day boundaries — the destructive "lost your streak" path is uncovered (`stores/__tests__/useAppStore.test.ts`)

## 5. P3 Polish (low priority)

- [ ] `app/(tabs)/index.tsx` — smooth color transition on mode change using `interpolateColor` + `withTiming(600ms)` from Reanimated (spec Task 21, AC-25)
- [ ] P3 edge case hardening tests (spec Task 25): midnight crossing, timezone change, negative remaining clamping

## Notes

- Package versions are intentionally upgraded (SDK 54 vs spec's SDK 52) — working correctly
- `expo-av` deprecated warning — migrate to `expo-audio` in future SDK update
- `expo-notifications` limited in Expo Go — use development build for full testing
- Node 25 requires `--localstorage-file=.jest-ls` flag for Jest (set in test script)
