# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Pomodora Zen — a Pomodoro focus timer mobile app (MVP). Greenfield React Native / Expo project. The full tech spec lives at `_bmad-output/implementation-artifacts/tech-spec-pomodoro-focus-timer-mvp.md` — read it before any implementation work.

## Tech Stack

- React Native ~0.77, Expo SDK ~52, TypeScript (strict)
- expo-router ~4 (file-based routing, bottom tabs)
- zustand ~5 (single store, 3 slices: timer / settings / stats) + AsyncStorage persistence
- nativewind ~4 + tailwindcss ~3.4 (styling via Tailwind classes on RN components)
- react-native-reanimated ~3 + react-native-svg ~15 (animated circular progress)
- expo-notifications, expo-av, expo-haptics (alerts & feedback)

## Commands

```bash
npx expo start                    # Dev server
npx expo start --clear            # Dev server with cache clear
npx jest                          # Run all tests
npx jest --watch                  # Watch mode
npx jest path/to/file.test.ts     # Single test file
npx expo lint                     # Lint (if configured)
```

## Architecture

### Routing (Expo Router file-based)
```
app/_layout.tsx          — Root layout: providers, theme, rehydration splash, useTimer host
app/(tabs)/_layout.tsx   — Tab navigator (Timer / Stats / Settings)
app/(tabs)/index.tsx     — Timer Screen (display only, no timer logic)
app/(tabs)/stats.tsx     — Stats Screen (daily goal ring, streak, weekly)
app/(tabs)/settings.tsx  — Settings Screen (presets, steppers, toggles)
```

### State (Zustand single store with slices)
`stores/useAppStore.ts` — three slices merged into one store with `persist` middleware:
- **timerSlice**: state machine (idle→running→paused / running→transitioning→idle), mode, endTime, remaining, cycleCount
- **settingsSlice**: preset selection, custom durations, sound/vibration/notification toggles, theme, daily goal
- **statsSlice**: todaySessions, weeklyStats (7-day array), streakDays, lastSessionDate

### Timer Engine
`hooks/useTimer.ts` — runs in **root layout** (not per-tab) to survive tab switches:
- Hybrid: `setInterval(1s)` for UI ticks + `Date.now()` for accuracy
- `endTime` (epoch ms) persisted for app-kill recovery
- `AppState` listener registered AFTER hydration to handle background→foreground
- Recovery: if `endTime < now` and gap < 24h → complete session + increment stats

### Key Patterns
- **NativeWind v4 setup**: configured in `metro.config.js` with `withNativeWind()`, NOT babel plugin. `darkMode: 'class'` in tailwind config. Theme override via NativeWind `colorScheme` prop on root.
- **Color coding by mode**: Focus = indigo, Short Break = green, Long Break = teal (defined in `constants/colors.ts`)
- **Session completion**: `completeSession()` has a once-guard to prevent race conditions. Sets `_sessionJustCompleted` flag (non-persisted) for sound/haptics trigger.
- **Cycle logic**: 4 focus sessions → long break, otherwise short break after focus. Cycles 0-3.
- **Rehydration**: `onRehydrateStorage` sets `_hasHydrated` flag only. Post-hydration `useEffect` in root layout calls `resetDailyIfNeeded()` then `recoverFromBackground()`.
- **Notifications**: schedule on start (trigger at endTime), cancel on pause/reset, reschedule on resume. Use `trigger: new Date(endTime)` for Expo SDK ~52.
- **AnimatedCircle**: reusable SVG circular progress with `useAnimatedProps` for `strokeDashoffset`. Clamp progress to [0,1]. Reused on Stats for daily goal ring.
- **Sound cleanup**: always call `sound.unloadAsync()` after playback (memory leak prevention).

### Types & Constants
- `types/index.ts` — single source of truth for all shared types, presets, defaults
- `constants/colors.ts` — full color palette per mode and theme

### Tests
- Jest + `@testing-library/react-native`, tests in `__tests__/` subdirectories
- Mock strategy: `jest.useFakeTimers()`, `Date.now` spy, AppState mock, AsyncStorage mock

## BMAD Framework

This repo uses the BMAD method for project management. Key commands:
- `/bmad-help` — show next recommended workflow step
- `/bmad-bmm-quick-dev` — quick development flow (recommended for this project since tech spec is ready)
- Planning artifacts go to `_bmad-output/planning-artifacts/`
- Implementation artifacts go to `_bmad-output/implementation-artifacts/`

## Language

- Communication language: Russian (per project config)
- Code, comments, UI text, and documentation: English
