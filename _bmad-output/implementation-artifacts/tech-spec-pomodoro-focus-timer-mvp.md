---
title: 'Pomodoro Focus Timer — MVP'
slug: 'pomodoro-focus-timer-mvp'
created: '2026-02-24'
status: 'ready-for-dev'
stepsCompleted: [1, 2, 3, 4]
tech_stack:
  - 'React Native ~0.77'
  - 'Expo SDK ~52'
  - 'TypeScript'
  - 'expo-router ~4'
  - 'zustand ~5'
  - 'nativewind ~4'
  - 'tailwindcss ~3.4'
  - 'react-native-reanimated ~3'
  - 'react-native-svg ~15'
  - 'expo-notifications ~0.29'
  - 'expo-av ~14'
  - 'expo-haptics ~13'
  - 'expo-keep-awake ~13'
  - '@react-native-async-storage/async-storage ~2'
  - 'react-native-safe-area-context ~4'
  - 'react-native-screens ~4'
  - '@expo/vector-icons ~14'
  - 'expo-linking'
  - 'expo-constants'
  - 'expo-status-bar'
files_to_modify:
  - 'app/_layout.tsx — Root layout (providers, theme, rehydration splash)'
  - 'app/(tabs)/_layout.tsx — Tab navigator (3 tabs with icons)'
  - 'app/(tabs)/index.tsx — Timer Screen'
  - 'app/(tabs)/stats.tsx — Stats Screen'
  - 'app/(tabs)/settings.tsx — Settings Screen'
  - 'components/AnimatedCircle.tsx — Reusable SVG circular progress'
  - 'components/CycleDots.tsx — Cycle indicator dots'
  - 'components/TimerControls.tsx — Start/Pause/Resume/Reset/Skip buttons'
  - 'components/Stepper.tsx — Universal +/- stepper for Settings'
  - 'components/SettingsSection.tsx — Section header for Settings'
  - 'types/index.ts — All shared types and constants'
  - 'stores/useAppStore.ts — Zustand store (timerSlice + settingsSlice + statsSlice)'
  - 'constants/colors.ts — Color palette (modes, theme, UI)'
  - 'hooks/useTimer.ts — Timer logic (interval + timestamp + AppState)'
  - 'hooks/useNotifications.ts — Notification scheduling/canceling'
  - 'utils/time.ts — Time formatting (mm:ss)'
  - 'assets/sounds/bell.mp3 — Bell chime sound'
  - 'assets/sounds/gong.mp3 — Tibetan gong sound'
  - 'assets/sounds/birds.mp3 — Bird song sound'
  - 'app.json — Expo config (New Arch, Hermes, notification plugins)'
  - 'babel.config.js — Babel config'
  - 'metro.config.js — Metro config for NativeWind v4'
  - 'tailwind.config.js — Tailwind config'
  - 'tsconfig.json — TypeScript config'
  - 'package.json — Dependencies'
  - 'global.css — NativeWind global styles'
code_patterns:
  - 'Hybrid Timer: setInterval(1s) for UI + Date.now() for accuracy + AppState listener for background'
  - 'Zustand: single store with 3 slices (timer, settings, stats) + persist middleware'
  - 'SVG Circle + Reanimated useAnimatedProps for circular progress (reused on Stats for daily goal)'
  - 'Color coding by mode: Focus=indigo, ShortBreak=green, LongBreak=teal'
  - 'Settings presets: Classic/Short Sprint/Deep Work/Custom + steppers (+/-) for Custom'
  - 'Settings sections: Timer Durations / Sound & Haptics / Goals / Appearance'
  - 'Cycle dots instead of text counter'
  - 'Sounds bundled in assets/sounds/ (3 MP3 + None option)'
  - 'Types in types/index.ts — single source of truth'
  - 'Session transition: gentle pulse 30s before end + Session Complete + color change'
  - 'Store rehydration: onRehydrateStorage + splash, fallback on corruption'
  - 'App kill recovery: if endTime < now -> session complete, stats++, idle'
  - 'Colors in constants/colors.ts, theme: System/Light/Dark'
  - 'Bottom Tabs via Expo Router (tabs) layout'
  - 'Schedule-based notifications: schedule on start, cancel on pause/reset, reschedule on resume'
  - 'NativeWind v4: metro.config.js + cssInterop, NOT babel plugin'
  - 'Theme override: NativeWind colorScheme prop on root, driven by store value'
  - 'useTimer runs in root layout (not per-tab) to survive tab switches'
test_patterns:
  - 'Jest (built-in Expo) + @testing-library/react-native'
  - 'Tests in __tests__/ subdirectories (e.g. hooks/__tests__/, stores/__tests__/)'
  - 'P1 unit tests: useTimer (6 scenarios), store persist/rehydrate/corruption'
  - 'P2 component tests: AnimatedCircle, TimerControls, Settings'
  - 'Mock strategy: jest.useFakeTimers(), Date.now spy, AppState mock, AsyncStorage mock'
---

# Tech-Spec: Pomodoro Focus Timer — MVP

**Created:** 2026-02-24
**Language:** This spec is written in English. All code, comments, and UI text are in English.

## Overview

### Problem Statement

Build a complete Pomodoro timer mobile app from scratch — from project setup to production-ready MVP. The app supports 3 screens (timer, settings, stats), local notifications, sounds, vibration, customizable durations, light/dark themes, and reliable background timer operation.

### Solution

Greenfield React Native app on Expo SDK ~52 using Expo Router for navigation, Zustand for state management with AsyncStorage persistence, NativeWind for styling, and Reanimated for animations. Timestamp-based approach for reliable background timer (save endTime, compute remaining on return). Implementation split into 3 priority phases (P1/P2/P3).

### Scope

**In Scope:**
- Timer Screen: circular progress bar (Reanimated + SVG) — dominant element (~60% of screen), Start/Pause/Resume/Reset/Skip buttons, mode display (Focus/Short Break/Long Break), remaining time, cycle dots (4 dots), mini-stat "Sessions: 3" in small text
- Timer Screen UX: color coding by mode (Focus=indigo, Short Break=green, Long Break=teal) — circle and accent colors change with mode; gentle session transition: pulse intensifies 30s before end, then "Session Complete" for 2s, smooth color change, "Ready for Break" with Start button
- Settings Screen (ScrollView): preset selector at top ("Classic 25/5/15", "Short Sprint 15/3/10", "Deep Work 50/10/20", "Custom"); sections below: "Timer Durations" (steppers +/- in Custom mode; step: focus 5 min, short break 1 min, long break 5 min) / "Sound & Haptics" (sound picker: Bell/Gong/Birds/None; toggles: sound/vibration/notifications) / "Goals" (daily goal stepper, default 8) / "Appearance" (theme: System/Light/Dark)
- Stats Screen: Daily Goal Ring at top (reuse AnimatedCircle, "6/8 sessions"), streak with motivational message, "This Week" section — text list of sessions per day (last 7 days); charts are out of scope. **Streak logic:** a day counts if >= 1 session completed
- Global state via Zustand with persist through AsyncStorage
- Local notifications via expo-notifications (request permissions on first launch)
- Session end sound via expo-av (3 bundled MP3 in `assets/sounds/`: bell, gong, birds; 1-3 sec, royalty-free; "None" option = skip playback)
- Vibration via expo-haptics
- Theme: 3 options (System/Light/Dark), color palette in `constants/colors.ts`, NativeWind `colorScheme` prop override
- Circular progress animation via react-native-reanimated
- Timestamp-based background: save endTime, compute remaining on foreground return
- expo-keep-awake to prevent screen sleep during active timer
- Accessibility: `accessibilityLabel` on all interactive elements; timer announced via `AccessibilityInfo.announceForAccessibility()` every minute (not every second); mode changes announced; platform-aware (iOS: accessibility notifications, Android: liveRegion)

**Out of Scope:**
- Server-side / cross-device sync
- Authentication / user accounts
- Push notifications (local only)
- App Store publishing / CI/CD
- Detailed analytics / charts
- Widget / Watch extensions
- Third-party UI libraries (NativeBase etc.)
- Auto-start next session (user manually taps Start)
- Configurable cycles-before-long-break (hardcoded to 4)

## Context for Development

### Codebase Patterns

- **Confirmed Clean Slate** — greenfield project, no existing code, no legacy constraints
- TypeScript everywhere (.tsx/.ts files), strict mode
- File-based routing via Expo Router (`app/` directory, `(tabs)` group)
- Functional components + hooks only (no classes)
- New Architecture enabled (Hermes engine, `newArch: true` in app.json)
- NativeWind v4 for styling: requires `metro.config.js` setup with `withNativeWind()`, `cssInterop` for third-party components, `className` prop on RN core components. **NOT** the old babel plugin approach
- Zustand store in `stores/useAppStore.ts` (single store with slices)
- UI components in `components/` (reusable, no business logic)
- Hooks with logic in `hooks/` (useTimer, useNotifications)
- Utilities in `utils/`, constants in `constants/`, types in `types/`
- Sound assets in `assets/sounds/`
- Tests in `__tests__/` subdirectories within each module folder

### Project Structure

```
pomodoro-focus-timer/
├── app/
│   ├── _layout.tsx                  # Root layout (providers, theme, rehydration, useTimer)
│   └── (tabs)/
│       ├── _layout.tsx              # Tab navigator
│       ├── index.tsx                # Timer Screen
│       ├── stats.tsx                # Stats Screen
│       └── settings.tsx             # Settings Screen
├── components/
│   ├── AnimatedCircle.tsx           # Circular SVG progress (Timer + Stats daily goal)
│   ├── CycleDots.tsx                # Cycle dots indicator
│   ├── TimerControls.tsx            # Start/Pause/Resume/Reset/Skip
│   ├── Stepper.tsx                  # +/- stepper
│   └── SettingsSection.tsx          # Settings section header
├── types/
│   └── index.ts                     # All shared types, constants, defaults
├── stores/
│   ├── useAppStore.ts               # Zustand (timer + settings + stats)
│   └── __tests__/
│       └── useAppStore.test.ts
├── constants/
│   └── colors.ts                    # Color palette
├── hooks/
│   ├── useTimer.ts                  # Timer logic
│   ├── useNotifications.ts          # Notifications
│   └── __tests__/
│       └── useTimer.test.ts
├── utils/
│   └── time.ts                      # Time formatting
├── assets/sounds/                   # 3 MP3 files (bell, gong, birds)
├── app.json, babel.config.js, metro.config.js
├── tailwind.config.js, tsconfig.json, package.json, global.css
```

### Files to Reference

| File | Purpose |
| ---- | ------- |
| `types/index.ts` | All shared types, preset values, default store state |
| `stores/useAppStore.ts` | Central store — timerSlice, settingsSlice, statsSlice with persist |
| `hooks/useTimer.ts` | Timer engine — interval, timestamp, AppState, session transitions |
| `hooks/useNotifications.ts` | Schedule/cancel/reschedule notifications |
| `components/AnimatedCircle.tsx` | Reusable SVG progress (Timer + Stats daily goal ring) |
| `constants/colors.ts` | Mode colors (Focus/ShortBreak/LongBreak) + theme colors |
| `app/_layout.tsx` | Root layout: providers, theme override, rehydration, useTimer host |

---

## Default Values (Single Source of Truth)

All defaults are defined in `types/index.ts` and imported by the store.

### Timer Slice Defaults

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `timerState` | `TimerState` | `'idle'` | |
| `mode` | `TimerMode` | `'focus'` | |
| `endTime` | `number \| null` | `null` | Epoch ms when timer expires |
| `remaining` | `number` | `1500000` | 25 min in ms (from active preset) |
| `cycleCount` | `number` | `0` | 0-3, increments on focus completion |
| `transitionEndTime` | `number \| null` | `null` | Epoch ms for 2s transition timeout |
| `_sessionJustCompleted` | `boolean` | `false` | **NOT persisted.** Set true by `completeSession()`, consumed by useTimer hook to trigger sound/haptics/cancel notification, then set false. Prevents spurious side effects on cold start rehydration |
| `_hasHydrated` | `boolean` | `false` | **NOT persisted.** Set true when `onRehydrateStorage` fires. Used by root layout to gate rendering |

### Settings Slice Defaults

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `preset` | `Preset` | `'classic'` | |
| `focusDuration` | `number` | `1500000` | 25 min in ms |
| `shortBreakDuration` | `number` | `300000` | 5 min in ms |
| `longBreakDuration` | `number` | `900000` | 15 min in ms |
| `soundOption` | `SoundOption` | `'bell'` | |
| `soundEnabled` | `boolean` | `true` | |
| `vibrationEnabled` | `boolean` | `true` | |
| `notificationsEnabled` | `boolean` | `true` | |
| `theme` | `ThemeOption` | `'system'` | |
| `dailyGoal` | `number` | `8` | |

### Stats Slice Defaults

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `todaySessions` | `number` | `0` | |
| `todayDate` | `string` | `''` | ISO date string YYYY-MM-DD |
| `weeklyStats` | `DayStats[]` | `[]` | Last 7 days, keyed by ISO date |
| `streakDays` | `number` | `0` | Maintained independently, not derived from weeklyStats |
| `lastSessionDate` | `string \| null` | `null` | ISO date of last completed session |

### Preset Values

| Preset | Focus (min) | Short Break (min) | Long Break (min) |
|--------|-------------|--------------------| -----------------|
| `classic` | 25 | 5 | 15 |
| `shortSprint` | 15 | 3 | 10 |
| `deepWork` | 50 | 10 | 20 |
| `custom` | user-defined | user-defined | user-defined |

### Duration Bounds (Custom preset ONLY — enforced in store, not just UI)

**These bounds apply ONLY to the `setCustomDuration()` action.** Built-in presets (Classic, Short Sprint, Deep Work) have fixed values that may fall outside these bounds (e.g., Short Sprint focus = 15 min < 20 min minimum). Preset values are never clamped.

| Duration | Min | Max | Step |
|----------|-----|-----|------|
| Focus | 15 min | 60 min | 5 min |
| Short Break | 3 min | 10 min | 1 min |
| Long Break | 10 min | 30 min | 5 min |
| Daily Goal | 1 | 20 | 1 |

---

## Timer State Machine

### States

```
idle -> running -> paused -> running (resume)
                -> idle (reset)
running -> transitioning -> idle
```

### Transition Table

| Current State | Action | Next State | Side Effects |
|---------------|--------|------------|--------------|
| `idle` | `startTimer()` | `running` | Set endTime = now + duration, schedule notification |
| `running` | `pauseTimer()` | `paused` | Save remaining = endTime - now, clear endTime, cancel notification |
| `running` | `resetTimer()` | `idle` | Clear endTime, reset remaining to full duration, cancel notification |
| `running` | `tick()` (remaining <= 0) | `transitioning` | Call `completeSession()` |
| `running` | `skipSession()` | `transitioning` | Call `completeSession()` (stats NOT incremented for skipped sessions) |
| `running` | `recoverFromBackground()` | `running` or `transitioning` | Recalculate remaining; if expired, call `completeSession()` |
| `paused` | `resumeTimer()` | `running` | Set endTime = now + remaining, schedule notification |
| `paused` | `resetTimer()` | `idle` | Reset remaining to full duration |
| `paused` | `skipSession()` | `transitioning` | Call `completeSession()` (stats NOT incremented) |
| `transitioning` | `startTimer()` | `running` | User starts the next session |
| `transitioning` | `resetTimer()` | `idle` | Reset to current mode's full duration |
| `transitioning` | timeout (2s) | `idle` | Auto-transition from transitioning to idle |

### Invalid transitions (no-op / ignore):

- `startTimer()` when `running` or `paused`
- `pauseTimer()` when not `running`
- `resumeTimer()` when not `paused`
- `tick()` when not `running`

---

## `completeSession()` Algorithm (Definitive)

This is the single most critical store action. Here is the complete algorithm:

```
function completeSession(skipped: boolean = false):
  0. GUARD: if timerState !== 'running' AND timerState !== 'paused': return (no-op)
     // Prevents double-execution race condition (FM-5): tick() and recoverFromBackground()
     // may both see remaining <= 0 in the same event loop cycle. After the first call
     // sets timerState = 'transitioning', the second call exits here.

  1. CLEAR interval trigger (set endTime = null)

  2. IF NOT skipped:
     a. IF mode === 'focus':
        - Call incrementSession() (updates todaySessions, weeklyStats, streak)
        - cycleCount = cycleCount + 1
     b. IF mode === 'shortBreak' OR mode === 'longBreak':
        - Do NOT increment stats (breaks don't count as productive sessions)

  3. DETERMINE next mode:
     a. IF current mode === 'focus':
        - IF cycleCount >= 4: nextMode = 'longBreak', cycleCount = 0
        - ELSE: nextMode = 'shortBreak'
     b. IF current mode === 'shortBreak' OR 'longBreak':
        - nextMode = 'focus'

  4. SET mode = nextMode
  5. SET remaining = duration for nextMode (from settingsSlice)
  6. SET timerState = 'transitioning'
  7. SET transitionEndTime = Date.now() + 2000

  8. SET _sessionJustCompleted = true (non-persisted flag in store)
     // This flag is consumed by useTimer hook to trigger side effects.
     // It is NOT persisted — on cold start it is always false, preventing
     // spurious sound/haptics when rehydrating into 'transitioning' state.

  9. TRIGGER side effects (via hook, not in store):
     // useTimer watches _sessionJustCompleted flag (NOT timerState).
     // When flag is true: cancel notification, play sound, fire haptics, then set flag = false.
     - Cancel scheduled notification (FM-13: prevents duplicate alert if session
       completes in foreground — the scheduled notification would also fire)
     - Play sound (if soundEnabled && soundOption !== 'none')
     - Fire vibration (if vibrationEnabled)
     - SET _sessionJustCompleted = false (consumed)
```

---

## `skipSession()` Behavior

```
function skipSession():
  1. Cancel scheduled notification
  2. Call completeSession(skipped: true)
  // Stats are NOT incremented. Mode transitions normally.
  // Can be called from 'running' or 'paused' states.
```

---

## `recoverFromBackground()` Algorithm

```
function recoverFromBackground():
  1. IF timerState !== 'running': return (no-op)
  2. IF endTime === null: return (no-op)
  3. remaining = endTime - Date.now()

  // FM-3: Clock manipulation guard
  4. IF remaining > currentModeDuration:
     // User moved clock backwards — remaining exceeds session length
     // Keep previous remaining value, do not update (ignore the jump)
     return

  5. IF remaining <= 0:
     a. IF remaining < -86400000 (expired > 24h ago):
        // Stale session (device was off for days) — just reset, no stats
        SET timerState = 'idle', endTime = null, remaining = currentModeDuration
     b. ELSE:
        Call completeSession(skipped: false)
  6. ELSE:
     a. Update remaining (UI will re-render with correct time)
```

**Deduplication with rehydration:** On app restart, Zustand rehydrates state from AsyncStorage. The `onRehydrateStorage` callback calls `recoverFromBackground()` ONCE. The AppState listener is only registered AFTER rehydration completes, preventing double-execution.

---

## `transitioning` State Recovery

The 2-second transition uses `transitionEndTime` (timestamp), NOT `setTimeout`. On every tick/recovery:
```
IF timerState === 'transitioning' AND Date.now() >= transitionEndTime:
  SET timerState = 'idle'
  SET transitionEndTime = null
```
This survives background, tab switches, and app restarts.

---

## Streak Algorithm

```
function incrementSession():
  today = new Date().toISOString().slice(0, 10) // "YYYY-MM-DD"

  1. Call resetDailyIfNeeded()
  2. todaySessions += 1
  3. Update weeklyStats entry for today
  4. lastSessionDate = today
  5. Call calculateStreak()

function resetDailyIfNeeded():
  today = new Date().toISOString().slice(0, 10)
  IF todayDate !== today:
    todayDate = today
    todaySessions = 0
    // Prune weeklyStats: keep only entries from last 7 days
    weeklyStats = weeklyStats.filter(entry => isWithinLast7Days(entry.date))

function calculateStreak():
  // streakDays is maintained as a running counter, NOT derived from weeklyStats
  // (weeklyStats only has 7 days, but streak can be longer)
  today = new Date().toISOString().slice(0, 10)
  yesterday = getYesterdayISO()

  IF todaySessions === 1:
    // First session of the day — this is where streak changes happen
    IF lastSessionDate === yesterday:
      // Continuing streak from yesterday — increment
      streakDays += 1
    ELIF lastSessionDate === today:
      // Already counted today (shouldn't happen if todaySessions === 1, but guard)
      // no-op
    ELSE:
      // Gap day detected (or first ever session) — start new streak
      streakDays = 1
  // If todaySessions > 1: streak was already updated on first session today, no change

function checkStreakContinuityOnAppOpen():
  // Called from resetDailyIfNeeded() when todayDate changes
  today = new Date().toISOString().slice(0, 10)
  yesterday = getYesterdayISO()

  IF lastSessionDate !== yesterday AND lastSessionDate !== today:
    // Missed a day — reset streak
    streakDays = 0
  // If lastSessionDate === yesterday, streak is still valid (waiting for today's first session to increment)
```

**Key:** `streakDays` persists independently in the store. It is incremented on the FIRST session of each new day (when `todaySessions === 1`). If `lastSessionDate` was yesterday, streak continues (+1). If there's a gap, streak resets to 1. The `checkStreakContinuityOnAppOpen()` handles the case where the user opens the app after missing a day without completing any session — streak resets to 0. This can track streaks > 7 days even though `weeklyStats` only holds 7 entries.

`resetDailyIfNeeded()` is called in TWO places:
1. In `incrementSession()` (before updating stats)
2. In `app/_layout.tsx` on app startup (after rehydration) — ensures stale data is reset even if user never opens Stats screen

---

## `weeklyStats` Data Structure

```typescript
type DayStats = { date: string; sessions: number }
// date format: ISO "YYYY-MM-DD"
// Array of last 7 calendar days with data
// Example: [{ date: "2026-02-18", sessions: 6 }, { date: "2026-02-19", sessions: 8 }, ...]
// On Stats screen: display last 7 days (today back to 6 days ago)
// Days with no entry = 0 sessions
// Pruned on daily reset: entries older than 7 days removed
```

---

## Theme Override Mechanism (NativeWind v4)

NativeWind v4's `dark:` prefix follows the color scheme context. To override the OS setting:

```tsx
// app/_layout.tsx
import { useColorScheme as useNWColorScheme } from 'nativewind';

function RootLayout() {
  const theme = useAppStore(s => s.theme);
  const systemScheme = useColorScheme(); // RN's hook, returns OS setting
  const { setColorScheme } = useNWColorScheme();

  useEffect(() => {
    if (theme === 'system') setColorScheme(undefined); // follow OS
    else setColorScheme(theme); // force 'light' or 'dark'
  }, [theme]);

  // ...
}
```

This ensures NativeWind's `dark:` classes respect the user's stored preference, not just OS setting.

---

## Error Handling Strategy

| Component | Error | Handling |
|-----------|-------|----------|
| `expo-av` | Sound file fails to load | `try/catch` around `Audio.Sound.createAsync()`, log warning, continue silently |
| `expo-av` | Sound object not released (FM-16) | After `playAsync()`, listen for `onPlaybackStatusUpdate` with `didJustFinish: true`, then call `sound.unloadAsync()` to prevent memory leak over many sessions |
| `expo-haptics` | Not available on device/simulator | `try/catch` around `Haptics.notificationAsync()`, no-op on failure |
| `expo-notifications` | Permission denied | Check `status` from `requestPermissionsAsync()`, store `notificationsEnabled = false`, show info in Settings |
| `expo-notifications` | Schedule fails | `try/catch` around `scheduleNotificationAsync()`, log warning, timer still works |
| `AsyncStorage` | `setItem` throws (storage full) | Zustand persist has built-in error handling, app still works with in-memory state |
| `AsyncStorage` | Corrupted data on read | `onRehydrateStorage` catches parse errors, falls back to default state |
| Store | Any action throws | Actions wrapped in try/catch where side effects occur, state remains consistent |

---

### Technical Decisions (ADR)

#### ADR-1: Timer Engine — Hybrid (setInterval + Timestamp)
- `setInterval(1000)` for UI ticks in foreground
- Each tick: `remaining = endTime - Date.now()` — never trust the interval for accuracy
- `AppState` listener: on transition to `active` — recalculate remaining, check expiry
- `AsyncStorage` persist: stores `endTime` + `mode` + `cycleCount` for app kill recovery
- **Recovery on expired endTime:** if `endTime < Date.now()` on restore, session is marked complete, stats incremented (unless > 24h old — then just reset, no stats), timer set to idle
- **Rationale:** Reliable on both platforms, no dependency on OS background execution

#### ADR-2: Zustand Store — single store with 3 slices
- One store with logical slices: `timerSlice`, `settingsSlice`, `statsSlice`
- `zustand/persist` middleware with AsyncStorage adapter
- Shallow selectors (`useShallow`) for render optimization
- **Rehydration:** `onRehydrateStorage` callback + loading splash in `app/_layout.tsx`. TabNavigator does not render until store is rehydrated. After rehydration: call `resetDailyIfNeeded()` and `recoverFromBackground()`
- **Rehydration timeout (FM-8):** If `isHydrated` does not become `true` within 3 seconds, force-set it to `true` and continue with default state. This prevents permanent splash screen if AsyncStorage hangs. Implement via `setTimeout(3000)` in `app/_layout.tsx`
- **Corruption fallback:** on deserialization error — graceful fallback to default values
- **Deduplication:** AppState listener registered AFTER rehydration, preventing double recovery
- **Rationale:** Avoids circular dependencies between stores, single persist point, logical separation

#### ADR-3: Circular Progress — react-native-svg + Reanimated
- SVG `<Circle>` with `strokeDashoffset` for progress
- `useAnimatedProps` from Reanimated for smooth native-driven animation
- **Rationale:** Proven pattern, excellent performance, Skia is overkill for MVP

#### ADR-4: Navigation — Bottom Tabs via Expo Router
- `app/(tabs)/_layout.tsx` — Tab Navigator
- Three tabs: Timer (index/home), Stats, Settings
- Icons from `@expo/vector-icons` (Ionicons)
- **Rationale:** Standard mobile pattern, quick access to all screens

#### ADR-5: Notifications — Schedule-based
- `Notifications.scheduleNotificationAsync()` with `trigger: new Date(endTime)` on session start. **Important:** In Expo SDK ~52, passing a `Date` object directly as `trigger` is the simplest and most reliable approach (auto-converted to DATE type). Alternatively, use the enum: `trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(endTime) }`. Do NOT use the string literal `'date'` as the type — it may silently fail. **Note:** Test on real devices — some SDK 52 builds have [known issues](https://github.com/expo/expo/issues/33141) where date-triggered notifications fire immediately on certain platforms
- Cancel on pause/reset/skip
- Reschedule on resume (new endTime = now + remaining)
- **Rationale:** Works even if app killed, more reliable than fire-on-complete

#### ADR-6: NativeWind v4 Setup
- **metro.config.js:** `withNativeWind(config, { input: './global.css' })`
- **global.css:** `@tailwind base; @tailwind components; @tailwind utilities;`
- **tailwind.config.js:** `darkMode: 'class'`, content paths `['./app/**/*.{tsx,ts}', './components/**/*.{tsx,ts}']`. **CRITICAL:** `darkMode: 'class'` is REQUIRED for NativeWind v4's `setColorScheme()` to work. Without it, NativeWind throws "Unable to manually set color scheme without using darkMode: class". NativeWind v4 maps `'class'` to its internal mechanism — do not use `'media'`
- **DO NOT** add `nativewind/babel` to babel.config.js (that was v2)
- Use `cssInterop()` for third-party components that need `className` support. For this project: `cssInterop(Svg, { className: 'style' })` and `cssInterop(Circle, { className: 'style' })` from react-native-svg — place these calls at module level in `AnimatedCircle.tsx`. If SVG components only use inline `style` props (not NativeWind classes), `cssInterop` is not needed for them
- **Rationale:** NativeWind v4 uses Metro transformer, not Babel. Incorrect setup breaks all styling

#### ADR-7: Settings UX — steppers and sections
- Steppers (+/-) instead of sliders for durations (cross-platform consistency)
- Step: focus 5 min, short break 1 min, long break 5 min
- **Bounds enforced in store actions** (`setCustomDuration` clamps to min/max), not just in UI
- Four sections: "Timer Durations" / "Sound & Haptics" / "Goals" / "Appearance"
- **Rationale:** Native sliders look different on iOS/Android, steppers are more precise and simpler

#### ADR-8: Sound Assets — bundling
- 3 MP3 files in `assets/sounds/` (bell, gong, birds; 1-3 sec each, royalty-free)
- "None" option = skip `Audio.playAsync()`, no file needed
- Loaded via `require()` in expo-av
- **Sound asset sourcing:** This is a MANUAL task. Dev agent should create placeholder sine-wave beeps using `expo-av` Audio API or use public domain sounds from archive.org. Exact files are NOT provided — human must supply before release
- **Rationale:** ~150-400KB total — negligible; guarantees instant playback and offline operation

#### ADR-9: Theme — 3 options with NativeWind override
- System (default) / Light / Dark
- Store holds `theme: ThemeOption`
- `app/_layout.tsx` uses NativeWind's `setColorScheme()` to override OS when user selects Light/Dark
- Color palette in `constants/colors.ts` (including mode colors)
- **Rationale:** Industry standard, minimal cost with NativeWind v4

#### ADR-10: Timer Screen Layout — zen approach
- Circle with time — dominant (~60% of screen)
- Cycle dots instead of "Cycle 2/4" text
- Gentle session transition: pulse 30s before end, "Session Complete" (2s), smooth color change, "Ready for Break" + Start button. State `transitioning` in timerSlice with `transitionEndTime` (timestamp-based, survives background)
- Mini-stat — small text, doesn't compete with timer
- **Rationale:** Pomodoro = focus, screen must be clean and zen

#### ADR-11: Typing — central types/index.ts
- All shared types in `types/index.ts`: `TimerMode`, `TimerState`, `SoundOption`, `ThemeOption`, `Preset`, `DayStats`, `TimerSlice`, `SettingsSlice`, `StatsSlice`, `AppStore`
- All preset values and default state objects exported from here
- **Rationale:** Single source of truth, prevents type duplication across store/hooks/components

#### ADR-12: useTimer host — root layout, not tab screen
- `useTimer()` hook is called in `app/_layout.tsx`, NOT in `app/(tabs)/index.tsx`
- This ensures the interval and AppState listener stay alive when user switches to Stats/Settings tabs
- Timer Screen reads state from store and renders — it doesn't own the timer logic
- **Rationale:** Tab screens unmount on switch (or at least lose focus). Timer must keep ticking regardless of active tab. Session completion must be detected even if user is on Settings screen

#### ADR-13: Accessibility — platform-aware approach
- **All platforms:** `accessibilityLabel` on every Pressable/TouchableOpacity/Button
- **Android:** `accessibilityLiveRegion="polite"` on timer display (announces changes)
- **iOS:** `AccessibilityInfo.announceForAccessibility()` called every minute and on mode change
- **Both:** `accessibilityRole="text"` on timer display (not "timer" which is invalid in RN)
- Time announced as "25 minutes remaining" not "25:00"
- **Rationale:** `liveRegion` is Android-only. iOS requires programmatic announcements. Role "timer" doesn't exist in RN

---

## Implementation Plan

### Tasks

#### Phase P1 — Core (Foundation + Timer)

- [ ] Task 1: Project scaffolding and configuration
  - File: `package.json`, `app.json`, `babel.config.js`, `metro.config.js`, `tailwind.config.js`, `tsconfig.json`, `global.css`
  - Action: Create Expo project (`npx create-expo-app@latest --template blank-typescript`). Install all dependencies with pinned major versions (see Dependencies section). Configure NativeWind v4: `metro.config.js` with `withNativeWind()` wrapper, `global.css` with @tailwind directives, `tailwind.config.js` with content paths. Configure app.json: `newArch: true`, `jsEngine: "hermes"`, `plugins: ["expo-notifications", "expo-router"]`. Configure tsconfig: strict mode, path aliases
  - Notes: Verify `npx expo start` launches without errors before proceeding. Do NOT add `nativewind/babel` to babel.config.js (that was v2 pattern)

- [ ] Task 2: Define types and constants
  - File: `types/index.ts`
  - Action: Create all shared types: `TimerMode` = 'focus' | 'shortBreak' | 'longBreak'; `TimerState` = 'idle' | 'running' | 'paused' | 'transitioning'; `SoundOption` = 'bell' | 'gong' | 'birds' | 'none'; `ThemeOption` = 'system' | 'light' | 'dark'; `Preset` = 'classic' | 'shortSprint' | 'deepWork' | 'custom'; `DayStats` = { date: string; sessions: number }. Define interfaces: `TimerSlice`, `SettingsSlice`, `StatsSlice`, `AppStore`. Export `PRESET_VALUES`: classic={focus:1500000, shortBreak:300000, longBreak:900000}, shortSprint={focus:900000, shortBreak:180000, longBreak:600000}, deepWork={focus:3000000, shortBreak:600000, longBreak:1200000}. Export `DEFAULT_TIMER_STATE`, `DEFAULT_SETTINGS`, `DEFAULT_STATS` objects with all values from the Defaults table above. Export `DURATION_BOUNDS` = { focus: {min:15,max:60,step:5}, shortBreak: {min:3,max:10,step:1}, longBreak: {min:10,max:30,step:5} }. **All values in minutes.** The store's `setCustomDuration(type, valueInMinutes)` accepts minutes and converts to ms after clamping: `const clamped = Math.min(bounds.max, Math.max(bounds.min, value)); return clamped * 60000;`. Bounds apply to Custom preset only — built-in presets bypass clamping
  - Notes: All other files import from here. Create first. Values in milliseconds

- [ ] Task 3: Color palette
  - File: `constants/colors.ts`
  - Action: Export `COLORS` object with keys: `mode.focus` (#6366f1 indigo), `mode.shortBreak` (#22c55e green), `mode.longBreak` (#14b8a6 teal); `background.light` (#ffffff), `background.dark` (#0f172a); `text.light` (#0f172a), `text.dark` (#f8fafc); `accent`, `muted` (#94a3b8), `border`. Export `getModeColor(mode: TimerMode): string`
  - Notes: Hex values from Tailwind palette for consistency with NativeWind

- [ ] Task 4: Time formatting utilities
  - File: `utils/time.ts`
  - Action: `formatTime(ms: number): string` — returns "25:00" format; `formatTimeAccessible(ms: number): string` — returns "25 minutes 0 seconds" for screen readers; `msToSeconds(ms: number): number`; `minutesToMs(min: number): number`; `getISODate(date?: Date): string` — returns "YYYY-MM-DD"; `getYesterdayISO(): string`; `isWithinLast7Days(dateStr: string): boolean`
  - Notes: All timer computations in milliseconds, display in mm:ss

- [ ] Task 5: Zustand Store
  - File: `stores/useAppStore.ts`
  - Action: Create single store with 3 slices. Import all defaults and types from `types/index.ts`. Implement all actions exactly as described in the State Machine, `completeSession()` Algorithm, `skipSession()` Behavior, `recoverFromBackground()` Algorithm, and Streak Algorithm sections above.
    - **timerSlice:** fields and defaults from Defaults table. Actions: `startTimer()`, `pauseTimer()`, `resumeTimer()`, `resetTimer()`, `skipSession()`, `tick()`, `completeSession(skipped)`, `recoverFromBackground()`. Guard all transitions per State Machine Transition Table
    - **settingsSlice:** fields and defaults from Defaults table. Actions: `setPreset(p)` — updates all 3 durations from PRESET_VALUES, `setCustomDuration(type, value)` — **clamp value to DURATION_BOUNDS min/max**, `toggleSound()`, `toggleVibration()`, `toggleNotifications()`, `setTheme(t)`, `setDailyGoal(n)` — clamp 1-20, `setSoundOption(s)`
    - **statsSlice:** fields and defaults from Defaults table. Actions: `incrementSession()`, `resetDailyIfNeeded()`, `calculateStreak()` — all as defined in Streak Algorithm section
    - **persist middleware:** `zustand/persist` with AsyncStorage. `onRehydrateStorage` callback ONLY sets `isHydrated = true`. Do NOT call state-mutating actions (`resetDailyIfNeeded`, `recoverFromBackground`) inside `onRehydrateStorage` — mutations may be silently dropped due to Zustand timing issues. Instead, these recovery actions are triggered from `app/_layout.tsx` via a `useEffect` that watches `isHydrated` (see Task 8). On deserialization error: fallback to defaults
    - **`isHydrated`:** module-level `let` variable (NOT a store field, NOT persisted). Set to `true` in `onRehydrateStorage` callback. Exported as `const getIsHydrated = () => isHydrated`. Components can subscribe via `useAppStore(s => s._hasHydrated)` where `_hasHydrated` is a non-persisted store field set alongside the module variable
    - Export `useAppStore` hook
  - Notes: See detailed algorithms above. Every transition must be guarded per state machine. `completeSession` handles mode transition, cycle counting, stats (focus only, not breaks), and sets transitioning state with timestamp

- [ ] Task 6: Timer Hook
  - File: `hooks/useTimer.ts`
  - Action: Custom hook `useTimer()`: (1) `setInterval(1000)` runs when `timerState === 'running'`, each tick calls `store.tick()`; (2) Also check transitioning timeout each tick: if `timerState === 'transitioning' && Date.now() >= transitionEndTime` → set idle; (3) `AppState.addEventListener` — on `active` calls `store.recoverFromBackground()`; register ONLY after `_hasHydrated` is true to prevent double recovery; (4) `activateKeepAwakeAsync()` when running, `deactivateKeepAwake()` otherwise; (5) Watch `_sessionJustCompleted` flag from store (NOT `timerState`): when true → `cancelScheduled()` from notifications util, then trigger sound (if enabled) with proper cleanup (FM-16: after `playAsync()`, listen `onPlaybackStatusUpdate` for `didJustFinish`, then `sound.unloadAsync()`), then haptics (if enabled) — all via try/catch — then set `_sessionJustCompleted = false`. This flag-based approach prevents spurious sound/haptics on cold start when rehydrating into `transitioning` state (F4); (6) Cleanup on unmount: clear interval, remove AppState event listener, call `deactivateKeepAwake()`
  - Notes: Hook contains NO mutable React state — everything in Zustand. Hook only manages side effects. Sound/haptics use try/catch (see Error Handling). This hook is called in `app/_layout.tsx` per ADR-12, NOT in the Timer Screen

- [ ] Task 7: Notifications Hook
  - File: `hooks/useNotifications.ts`
  - Action: Export utility module (NOT a React hook — see note) with methods: (1) `requestPermissions()` — call on first launch, if denied set `notificationsEnabled = false` in store; (2) `scheduleSessionEnd(endTime: number, mode: TimerMode)` — `Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: new Date(endTime) })`; title/body depend on mode ("Focus Complete!" / "Break Over!"); (3) `cancelScheduled()` — `cancelAllScheduledNotificationsAsync()`; (4) `reschedule(newEndTime, mode)` — cancel + schedule. All methods wrapped in try/catch (see Error Handling). `cancelScheduled()` is safe to call even if no notifications are pending (no-op)
  - Notes: Check `notificationsEnabled` from store before scheduling. Use `trigger: new Date(endTime)` — simplest reliable format for Expo SDK ~52 (see ADR-5). **Despite the `use` prefix in filename, this is a plain utility module, not a React hook.** It does not use any React hooks internally. The `use` prefix follows project convention for hooks/ directory but the module exports plain functions

- [ ] Task 8: Root Layout with rehydration and timer host
  - File: `app/_layout.tsx`
  - Action: Root layout: (1) Import `global.css`; (2) Read `_hasHydrated` from store. Also add local state `const [forcedHydrated, setForcedHydrated] = useState(false)` with 3-second timeout: `useEffect(() => { const t = setTimeout(() => setForcedHydrated(true), 3000); return () => clearTimeout(t); }, [])`. Render children when `_hasHydrated || forcedHydrated` is true — otherwise show splash/loading. (3) **Post-hydration recovery** via `useEffect`: when `_hasHydrated` becomes true, call `store.resetDailyIfNeeded()` then `store.recoverFromBackground()` — these are called HERE, not in `onRehydrateStorage` (see F3). (4) Call `useTimer()` hook HERE (per ADR-12) so timer survives tab switches; (5) Call `requestPermissions()` from notifications util on mount; (6) Theme override: read `theme` from store, apply NativeWind theme — if `theme === 'system'`, call `setColorScheme('system')` (or `undefined` — test which works, see FM-21 fallback in ADR-6 notes and Task 24); else call `setColorScheme(theme)` for 'light'/'dark'; (7) `<Stack>` from expo-router with single screen `(tabs)`; (8) `<StatusBar>` configuration
  - Notes: TabNavigator does NOT render until `_hasHydrated || forcedHydrated`. useTimer is hosted here, not in Timer Screen. Recovery actions run once after hydration via useEffect, not inside persist callback

- [ ] Task 9: Tab Navigator
  - File: `app/(tabs)/_layout.tsx`
  - Action: Bottom Tab layout with 3 tabs: (1) index — icon `timer-outline` (Ionicons), label "Timer"; (2) stats — icon `stats-chart-outline`, label "Stats"; (3) settings — icon `settings-outline`, label "Settings". Tab bar styling: background color from theme, `tabBarActiveTintColor` = `getModeColor(currentMode)` from store
  - Notes: Active tint color changes dynamically based on current timer mode

- [ ] Task 10: AnimatedCircle component
  - File: `components/AnimatedCircle.tsx`
  - Action: Props: `progress: number` (0-1), `size: number`, `strokeWidth: number`, `color: string`, `trackColor: string`, `children?: ReactNode`. Implementation: SVG with two `<Circle>` elements (track + progress), `strokeDasharray = circumference`, `strokeDashoffset = circumference * (1 - progress)`. **Clamp progress (FM-26):** `const clampedProgress = Math.max(0, Math.min(1, progress))` before computing strokeDashoffset — prevents rendering artifacts if remaining > totalDuration (after preset change) or < 0. Animation via `useAnimatedProps` + `withTiming` for smooth transitions. `lineCap="round"`. Use `cssInterop` from NativeWind v4 for SVG components if needed
  - Notes: Reused on Timer Screen (large, time text inside) and Stats Screen (small, daily goal numbers)

- [ ] Task 11: CycleDots component
  - File: `components/CycleDots.tsx`
  - Action: Props: `completed: number` (0-4), `total: number` (default 4), `activeColor: string`, `inactiveColor: string`. Renders row of 4 circles: filled = completed focus sessions in current cycle. Size ~8px, gap ~6px. `completed` maps directly to `cycleCount` from store (0 = none filled, 4 = all filled = about to reset)
  - Notes: Simple View with flexDirection: 'row'

- [ ] Task 12: TimerControls component
  - File: `components/TimerControls.tsx`
  - Action: Props: `timerState: TimerState`, `onStart`, `onPause`, `onResume`, `onReset`, `onSkip`. Conditional rendering per state machine: `idle` → Start button (large, primary); `running` → Pause + Skip + Reset; `paused` → Resume + Skip + Reset; `transitioning` → Start button (for next session). All buttons with `accessibilityLabel` ("Start timer", "Pause timer", etc.). Icons from @expo/vector-icons
  - Notes: Styled via NativeWind className

- [ ] Task 13: Timer Screen
  - File: `app/(tabs)/index.tsx`
  - Action: Display-only screen (timer logic lives in root layout): (1) Read all state from store (timerState, mode, remaining, cycleCount, todaySessions, focusDuration, shortBreakDuration, longBreakDuration); (2) Compute `totalDuration` locally: `const totalDuration = mode === 'focus' ? focusDuration : mode === 'shortBreak' ? shortBreakDuration : longBreakDuration`; (3) Layout: SafeAreaView, vertical flex; (4) Top: small "Sessions: {todaySessions}" (today's completed focus session count) + mode label; (5) Center: `<AnimatedCircle progress={1 - remaining/totalDuration}>` with `<Text>` time (formatTime) inside, color from getModeColor; (6) Below circle: `<CycleDots completed={cycleCount}>`; (7) Bottom: `<TimerControls>` with store actions as callbacks; (8) Transitioning state: show "Session Complete", then "Ready for {modeName}" — note: during `transitioning`, `mode` already reflects the NEXT session type (set in completeSession step 4), so display the current `mode` value as the upcoming session name (e.g., mode='shortBreak' → "Ready for Short Break"); (9) Background color subtly changes with mode
  - Notes: This screen does NOT call useTimer() — that's in root layout (ADR-12). It only reads store state and renders

- [ ] Task 14: Unit tests for store and timer
  - File: `stores/__tests__/useAppStore.test.ts`, `hooks/__tests__/useTimer.test.ts`
  - Action: Implement test scenarios 1-9 from Testing Strategy. Use `jest.useFakeTimers()`, `jest.spyOn(Date, 'now')`, mock AppState, mock AsyncStorage. Test store actions directly (no React needed for store tests). Verify all state machine transitions, completeSession algorithm, skip behavior, cycle counting, and recovery
  - Notes: These tests are a gate for P2. All must pass

#### Phase P2 — Settings & Stats

- [ ] Task 15: Stepper component
  - File: `components/Stepper.tsx`
  - Action: Props: `value: number`, `min: number`, `max: number`, `step: number`, `label: string`, `formatValue?: (v) => string`, `onChange: (v) => void`. Render: label left, `−` button, value center, `+` button. Disable buttons at min/max. `accessibilityLabel` on buttons ("Decrease {label}", "Increase {label}")
  - Notes: Universal — used for durations and daily goal

- [ ] Task 16: SettingsSection component
  - File: `components/SettingsSection.tsx`
  - Action: Props: `title: string`, `children: ReactNode`. Render: section header (small, uppercase, muted color) + children. Divider below
  - Notes: Standard iOS/Android Settings pattern

- [ ] Task 17: Settings Screen
  - File: `app/(tabs)/settings.tsx`
  - Action: ScrollView with sections: (1) **Preset selector** at top — 4 buttons (Classic/Short Sprint/Deep Work/Custom), active = highlighted; (2) **Timer Durations** section — 3 Steppers (Focus: 20-60 min step 5, Short Break: 3-10 min step 1, Long Break: 10-30 min step 5), visible only when preset=custom, otherwise show current values as disabled text; (3) **Sound & Haptics** section — Sound picker (Bell/Gong/Birds/None with preview play on tap), toggle Sound enabled, toggle Vibration, toggle Notifications; (4) **Goals** section — Daily Goal stepper (1-20, default 8); (5) **Appearance** section — Theme selector (System/Light/Dark), 3 buttons
  - Notes: All onChange immediately update store. Sound preview: on sound option change, `Audio.Sound.createAsync(require('...'))` then `playAsync()`, wrapped in try/catch

- [ ] Task 18: Stats Screen
  - File: `app/(tabs)/stats.tsx`
  - Action: SafeAreaView + ScrollView: (1) **Daily Goal Ring** — `<AnimatedCircle progress={todaySessions/dailyGoal}>` with "{todaySessions}/{dailyGoal}" text inside, subtitle "sessions today"; (2) **Streak** — "Start your streak today!" if 0, motivational messages at milestones (3: "Nice start!", 7: "One week!", 14: "Two weeks!", 30: "Incredible!"), otherwise "{streakDays}-day streak!"; (3) **This Week** — list of last 7 days with session counts, today highlighted. Compute display: for each of last 7 days, find matching DayStats entry or show 0
  - Notes: Does NOT call `resetDailyIfNeeded()` — that's handled by root layout on startup and by `incrementSession()` on each session complete

- [ ] Task 19: Sound assets (MANUAL TASK)
  - File: `assets/sounds/bell.mp3`, `assets/sounds/gong.mp3`, `assets/sounds/birds.mp3`
  - Action: **This task requires human action.** Dev agent should create simple placeholder sounds using `expo-av` tone generation or use a 1-second sine wave beep for each. Before production release, a human must replace with proper royalty-free sounds (sources: freesound.org CC0, pixabay.com royalty-free, or archive.org public domain). Each file: MP3 format, 1-3 seconds, < 150KB
  - Notes: Do not block other tasks on this. Use placeholder beeps until real sounds are provided. The app works with "None" sound option regardless

- [ ] Task 20: P2 tests
  - File: `stores/__tests__/useAppStore.test.ts` (extend), `components/__tests__/*.test.tsx`
  - Action: Test scenarios 7-12: persist/rehydrate cycle, corruption fallback, stats increment + streak logic (including multi-day scenarios and gap detection), AnimatedCircle render with various progress values, TimerControls conditional buttons per state, Settings preset selection updates store. Also test `setCustomDuration` clamping
  - Notes: Component tests with @testing-library/react-native: render + fireEvent

#### Phase P3 — Polish & Delight

- [ ] Task 21: Color animation transitions
  - File: `app/(tabs)/index.tsx`, `constants/colors.ts`
  - Action: On mode change — smooth color animation for circle and background via `useAnimatedStyle` + `withTiming` (duration: 600ms). Color interpolation via `interpolateColor` from Reanimated
  - Notes: Verify `interpolateColor` support in current Reanimated version

- [ ] Task 22: Gentle session transition
  - File: `app/(tabs)/index.tsx`
  - Action: When remaining < 30000ms (30s) — `useAnimatedStyle` with `withRepeat(withSequence(withTiming(1.03), withTiming(1)))` for subtle scale pulse. When `timerState === 'transitioning'`: (1) Show "Session Complete" instead of time for duration until `transitionEndTime`; (2) Smooth color change to next mode; (3) Show "Ready for {nextMode}" + Start button
  - Notes: Transition uses `transitionEndTime` (timestamp), not setTimeout. Survives background/tab switches (see `transitioning` State Recovery section)

- [ ] Task 23: Accessibility polish
  - File: all screens and components
  - Action: (1) `accessibilityLabel` on ALL Pressable/TouchableOpacity; (2) Android: `accessibilityLiveRegion="polite"` on timer display; (3) iOS: `AccessibilityInfo.announceForAccessibility()` every minute (when remaining crosses a minute boundary) and on mode change; (4) `accessibilityRole="text"` on timer display (NOT "timer"); (5) Conditional platform logic: `Platform.OS === 'ios' ? announceForAccessibility : liveRegion`
  - Notes: Test with VoiceOver on iOS and TalkBack on Android

- [ ] Task 24: Theme fine-tuning
  - File: `app/_layout.tsx`, `tailwind.config.js`, `constants/colors.ts`
  - Action: Test all screens in Light and Dark mode. Verify: sufficient contrast (WCAG AA minimum), correct backgrounds/text/borders, mode colors readable on both backgrounds. Add `dark:` variants where missing. **FM-21 verification:** confirm `setColorScheme(undefined)` correctly reverts to system theme in NativeWind v4. If not supported, fallback: use `setColorScheme(Appearance.getColorScheme() ?? 'light')` when user selects "System"
  - Notes: Manual verification on real devices recommended. Test theme switching: System→Dark→Light→System cycle

- [ ] Task 25: Edge case hardening
  - File: `hooks/useTimer.ts`, `stores/useAppStore.ts`
  - Action: (1) Timer recovery with very old endTime (> 24h) — just reset, don't increment stats; (2) Midnight crossing — `resetDailyIfNeeded()` correctly resets on date change; (3) Rapid start/stop — guard transitions per state machine (already done, verify); (4) Negative remaining — clamp to 0; (5) weeklyStats rotation — only keep last 7 days, remove older (already in resetDailyIfNeeded, verify); (6) **FM-3: Clock manipulation** — if user moves system clock forward, `remaining` becomes very negative; if backward, `remaining` exceeds session duration. Guard: `recoverFromBackground()` ignores remaining > currentModeDuration. Tick should also clamp: `remaining = Math.max(0, endTime - Date.now())`; (7) **FM-5: Double completeSession race** — verify guard at step 0 of `completeSession()` prevents double execution; (8) **FM-23: Timezone change** — known limitation for MVP (uses local time for ISO dates). Document for v1.1: switch to UTC for date comparisons. Add unit tests for each edge case
  - Notes: Each edge case should have a corresponding test

### Acceptance Criteria

#### Timer Core (P1)
- [ ] AC-1: Given app is idle, when user taps Start, then timer starts counting down from focus duration (default 25:00), circle animates, mode shows "Focus"
- [ ] AC-2: Given timer is running, when user taps Pause, then timer stops, remaining time preserved, notification cancelled
- [ ] AC-3: Given timer is paused, when user taps Resume, then timer continues from paused remaining, new notification scheduled
- [ ] AC-4: Given timer is running/paused, when user taps Reset, then timer returns to idle with full duration for current mode, notification cancelled
- [ ] AC-5: Given timer is running, when remaining reaches 0, then session completes: sound plays (if enabled), vibration fires (if enabled), notification fires, stats incremented (focus only), mode transitions per cycle logic, UI shows "Session Complete" for 2s
- [ ] AC-6: Given timer is running, when app goes to background and returns, then remaining time is correctly calculated from endTime timestamp (not interval drift)
- [ ] AC-7: Given timer was running when app was killed, when app restarts, then if endTime not passed — resume with correct remaining; if endTime passed (< 24h) — mark session complete, increment stats, show idle; if endTime passed (> 24h) — just reset to idle, no stats
- [ ] AC-8: Given 3 focus sessions completed (cycleCount=3), when user completes 4th focus, then next break is Long Break, cycleCount resets to 0
- [ ] AC-9: Given timer is running, when user taps Skip, then mode transitions to next (no stats incremented), transition animation plays
- [ ] AC-10: Given timer is in transitioning state, when 2 seconds pass (via transitionEndTime), then state auto-transitions to idle
- [ ] AC-11: Given timer is running, when user switches to Settings tab and back, then timer is still running with correct remaining (useTimer in root layout)

#### Navigation & Layout (P1)
- [ ] AC-12: Given app is open, when user taps any tab (Timer/Stats/Settings), then corresponding screen displays immediately
- [ ] AC-13: Given store is not yet rehydrated, when app launches, then splash/loading shown until store ready, no flash of default values

#### Settings (P2)
- [ ] AC-14: Given user is on Settings, when user selects "Classic" preset, then durations set to 25/5/15 and steppers show these values (disabled)
- [ ] AC-15: Given user selects "Custom" preset, when user adjusts Focus stepper to 30 min, then next Focus session uses 30 min duration
- [ ] AC-16: Given user selects "Custom" and tries to set Focus below 20 min, when stepper reaches 20, then minus button is disabled (store enforces bounds)
- [ ] AC-17: Given user changes sound to "Gong", when session completes, then gong sound plays
- [ ] AC-18: Given user sets sound to "None", when session completes, then no sound plays
- [ ] AC-19: Given user selects theme "Dark" while OS is in Light mode, when applied, then all screens render with dark background (NativeWind override works)

#### Stats (P2)
- [ ] AC-20: Given user completed 3 sessions today with daily goal 8, when viewing Stats, then Goal Ring shows 3/8 (37.5% filled)
- [ ] AC-21: Given user completed at least 1 session each day for 5 consecutive days, when viewing Stats, then streak shows "5-day streak!"
- [ ] AC-22: Given user missed yesterday (0 sessions), when viewing Stats today, then streak shows 0 (or 1 if today already has sessions)
- [ ] AC-23: Given user has a 30-day streak, when viewing Stats, then streak correctly shows 30 (not limited by 7-day weeklyStats window)

#### Polish (P3)
- [ ] AC-24: Given timer is running with 30 seconds left, when time < 30s, then circle starts subtle pulsing animation
- [ ] AC-25: Given session just completed, when transition state active, then "Session Complete" displays, circle color smoothly transitions to next mode color
- [ ] AC-26: Given VoiceOver/TalkBack is enabled, when timer is running, then time is announced every minute (not every second), mode changes are announced
- [ ] AC-27: Given app in Light mode and Dark mode, when checking all screens, then WCAG AA contrast ratio met for all text

#### Error Handling
- [ ] AC-28: Given expo-av fails to load sound, when session completes, then app does not crash, timer continues normally
- [ ] AC-29: Given notification permission is denied, when session completes, then app works normally without notification, Settings shows notifications as disabled
- [ ] AC-30: Given AsyncStorage is corrupted, when app launches, then store falls back to default values, app works normally

## Additional Context

### Dependencies

**Expo Install (managed by Expo — run with exact SDK compatibility):**
```bash
npx expo install expo-router react-native-screens react-native-safe-area-context \
  expo-notifications expo-av expo-haptics expo-keep-awake \
  react-native-reanimated react-native-svg \
  @react-native-async-storage/async-storage \
  @expo/vector-icons expo-linking expo-constants expo-status-bar
```

**NPM Install (pin major versions):**
```bash
npm install zustand@^5 nativewind@^4 tailwindcss@^3.4
npm install -D @testing-library/react-native @testing-library/jest-native
```

**Configuration files:**
- `metro.config.js` — `withNativeWind(config, { input: './global.css' })` (NativeWind v4 requirement)
- `tailwind.config.js` — content paths for NativeWind
- `app.json` — `newArch: true`, `jsEngine: "hermes"`, notification plugin config
- `global.css` — `@tailwind base; @tailwind components; @tailwind utilities;`
- `babel.config.js` — standard Expo preset, `react-native-reanimated/plugin`. **NO** nativewind/babel

### Testing Strategy

**Framework:** Jest (built-in Expo) + `@testing-library/react-native`

**Test location:** `__tests__/` subdirectories within each module folder (e.g. `stores/__tests__/`, `hooks/__tests__/`, `components/__tests__/`)

**Mock strategy:**
- `Date.now()` — `jest.spyOn(Date, 'now')` with controlled values
- `setInterval/clearInterval` — `jest.useFakeTimers()`
- `AppState` — mock `addEventListener` with manual trigger
- `AsyncStorage` — `@react-native-async-storage/async-storage/jest/async-storage-mock`
- `expo-notifications` — jest mock module
- `expo-av` — jest mock module
- `expo-haptics` — jest mock module

**Critical test scenarios for store + useTimer (P1):**
1. Start → tick → tick → pause → resume → tick → complete — basic flow
2. Start → background (mock AppState) → foreground → correct remaining calculated
3. Start → app kill (mock persist) → restart → correct recovery
4. Timer expires while in background → stats incremented, session complete
5. Recovery with expired endTime → session complete, no negative time
6. Pause → long wait → resume → correct remaining
7. Skip from running → mode transitions, stats NOT incremented
8. Skip from paused → mode transitions, stats NOT incremented
9. State machine guards: startTimer when running = no-op, pauseTimer when idle = no-op, etc.

**Store tests (P1-P2):**
10. Persist/rehydrate cycle → state restored correctly
11. Corrupted AsyncStorage → graceful fallback to defaults
12. Stats increment → daily/weekly counters correct
13. Streak: consecutive days → increment; gap day → reset to 0
14. Streak > 7 days → correctly tracked despite weeklyStats pruning
15. setCustomDuration clamping → values stay within bounds
16. Cycle counting: 4 focus completions → long break, cycle resets

**Component tests (P2):**
17. AnimatedCircle: renders with various progress values
18. TimerControls: correct buttons per each TimerState
19. Settings: preset selection updates store, custom steppers visible only for custom

### Implementation Priority

**P1 — Core (must ship):**
Tasks 1-14: Setup, types, store, timer engine, notifications, layouts, Timer Screen, tests

**P2 — Settings & Stats:**
Tasks 15-20: Stepper, SettingsSection, Settings Screen, Stats Screen, sound assets, P2 tests

**P3 — Polish & Delight:**
Tasks 21-25: Color animations, session transition, accessibility, theme fine-tuning, edge cases

### Notes

- Source document: `c:\Users\user\Desktop\React_pomodoro.md`
- App UI language: English (mode names Focus/Break)
- Target platforms: iOS + Android
- Auto-start next session: Out of Scope (user manually taps Start)
- Cycles before long break: hardcoded to 4 (not configurable in MVP)
- Streak logic: day counts if >= 1 session completed; `streakDays` maintained as running counter independent of weeklyStats
- "None" sound option = skip Audio.playAsync(), no file required
- Sound assets are a MANUAL task — dev agent creates placeholder beeps, human supplies final sounds
- DailyGoalRing is not a separate component — direct use of AnimatedCircle in stats.tsx
- Session transition visual is conditional rendering in Timer Screen, not a separate component
- `resetDailyIfNeeded()` runs on app startup (root layout) AND inside `incrementSession()`, NOT on Stats screen render
- **Known limitation (FM-23):** Timezone changes may cause incorrect daily reset behavior (uses local time for ISO dates). Accepted for MVP; planned fix for v1.1 — use UTC for all date comparisons
- **Known limitation (FM-17):** Sound respects device Silent Mode / Do Not Disturb by default (expo-av behavior). This is expected and correct — no workaround needed
