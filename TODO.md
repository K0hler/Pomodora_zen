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

- [x] F1: `reschedule()` cancels all notifications even when `enabled === false` — removed `reschedule()` entirely as dead code; caller `useTimer.ts` already gates on `notificationsEnabled` and calls `scheduleSessionEnd`/`cancelScheduled` directly (`hooks/useNotifications.ts`)
- [x] F2: `accessibilityLiveRegion` prop toggling is a regression — now always-on `"polite"` on Android; accessible label throttled to minute boundaries via ref (`app/(tabs)/index.tsx`)

### High

- [x] F3: `calculateStreak` is public on `StatsSlice` — extracted as private standalone function, removed from interface (`types/index.ts`, `stores/useAppStore.ts`)
- [x] F4: `msToSeconds` added but never used — wired into `formatTime`/`formatTimeAccessible` (`utils/time.ts`)
- [x] F5: "Corrupted AsyncStorage" test doesn't test corrupt data — now mocks `getItem` to return malformed JSON and verifies fallback (`stores/__tests__/useAppStore.test.ts`)
- [x] F6: "persist/rehydrate" test doesn't test persistence — now writes to AsyncStorage, rehydrates, and verifies restored state (`stores/__tests__/useAppStore.test.ts`)
- [x] F7: `useTimer.test.ts` tests store, not the hook — added 4 `renderHook` tests: interval start/stop, unmount cleanup, AppState listener registration (`hooks/__tests__/useTimer.test.ts`)

### Medium

- [x] F8: AnimatedCircle tests are smoke-only — assert `strokeDashoffset` calculation, children rendering, color props (`components/__tests__/AnimatedCircle.test.tsx`)
- [x] F9: `jest.setup.js` localStorage mock not cleared between tests — moved `beforeEach` cleanup to `jest.setup.afterEnv.js` via `setupFilesAfterEnv` (`jest.config.js`)
- [x] F10: Notification body always says "Short Break" on focus complete — now passes `cycleCount` to `scheduleSessionEnd` to determine correct next break type (`hooks/useNotifications.ts`, `hooks/useTimer.ts`)
- [x] F11: `scheduleSessionEnd` options API simplified — removed confusing `options?: { enabled?: boolean }` pattern entirely; caller (`useTimer.ts`) already gates on `notificationsEnabled` (`hooks/useNotifications.ts`)
- [x] F12: `weeklyStats` shallow copy mutates inner objects — now uses `.map()` to clone entry before incrementing (`stores/useAppStore.ts`)

### Low

- [x] F13: `transformIgnorePatterns` regex is fragile — broken into named `packagesToTransform` array entries (`jest.config.js`)
- [x] F14: No tests for `resetDailyIfNeeded` streak-breaking at day boundaries — added 5 tests: day reset, streak break, streak preserve, no-op, weeklyStats filtering (`stores/__tests__/useAppStore.test.ts`)

## 5. P3 Polish (low priority)

- [x] `app/(tabs)/index.tsx` — smooth color transition on mode change using `interpolateColor` + `withTiming(600ms)` from Reanimated (spec Task 21, AC-25)
- [x] P3 edge case hardening tests (spec Task 25): midnight crossing, negative remaining clamping, weeklyStats immutability (`stores/__tests__/useAppStore.test.ts`)

## 6. Next Steps (post-implementation)

- [ ] **Code Review** — `/bmad-bmm-code-review` (💻 Amelia, Developer Agent)
  Ревью кода перед финализацией — проверить качество, паттерны, возможные проблемы.

- [ ] **QA Automation Test** — `/bmad-bmm-qa-generate-e2e-tests` (🧪 Quinn, QA Engineer)
  Сгенерировать автоматизированные E2E-тесты для дополнительного покрытия.

- [ ] **Retrospective** — `/bmad-bmm-retrospective` (🏃 Bob, Scrum Master)
  Ретроспектива по завершённой работе — уроки, улучшения, план на будущее.

- [ ] **Quick Dev (по необходимости)** — `/bmad-bmm-quick-dev` (🚀 Barry, Quick Flow Solo Dev)
  Быстрая разработка отдельных фич или фиксов без тяжёлого планирования.

## Notes

- Package versions are intentionally upgraded (SDK 54 vs spec's SDK 52) — working correctly
- `expo-av` deprecated warning — migrate to `expo-audio` in future SDK update
- `expo-notifications` limited in Expo Go — use development build for full testing
- Node 25 requires `--localstorage-file=.jest-ls` flag for Jest (set in test script)
