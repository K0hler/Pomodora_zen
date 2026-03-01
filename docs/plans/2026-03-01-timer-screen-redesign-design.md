# Timer Screen Redesign — Inline Duration Controls & Center Play/Pause

**Date:** 2026-03-01
**Status:** Approved
**Approach:** A + C (extend AnimatedCircle + gesture handler for long press)

## Summary

Move duration settings to the timer screen as two glassmorphic widgets. Replace external play/pause/reset/skip buttons with center-circle tap (play/pause) and long-press (5s stop). Add Lottie animations for play/pause morph, session completion, and mode transitions.

## Layout

### IDLE state
- Header: session counter + mode label + cycle dots
- Center: AnimatedCircle (280px) with time display + Lottie Play icon + "TAP TO START"
- Bottom: two `DurationWidget` cards:
  - **Focus Duration** — stepper (15-60 min, step 5)
  - **Rest Duration** — adaptive: Short Break (3-10 min, step 1) or Long Break (10-30 min, step 5) based on `cycleCount`

### RUNNING state
- Duration widgets slide down + fade out (300ms ease-out)
- Circle may shift down slightly for immersion
- Center shows Lottie Pause icon (morphed from Play)

### PAUSED state
- Same as running (widgets hidden), center shows Lottie Play icon

## Components

### `DurationWidget` (new)
- Glassmorphic rectangle matching existing glass card style
- Title: "FOCUS DURATION" / "REST DURATION"
- Subtitle for Rest: "Short Break" or "Long Break" (based on cycle)
- Large value display: `XX min`
- +/- stepper buttons
- Disabled when `timerState !== 'idle'`
- Animated show/hide: `translateY` + `opacity` via Reanimated

### Center circle interaction (modified AnimatedCircle area)
- `GestureDetector` wrapping center zone with `Gesture.Exclusive(longPress, tap)`
- **Tap**: idle→start, running→pause, paused→resume
- **LongPress (5s)**: full stop/reset
  - Visual feedback: scale 1→0.85 over 5s, progress ring color transitions to red
  - Haptic pulse every second during hold
  - On complete: reset timer + haptic success
  - On cancel (release early): animate back to normal

### Lottie animations (3 files)
1. **Play ↔ Pause morph** — ~40x40px icon below time text, plays on state change
2. **Session complete** — confetti/checkmark overlay, auto-plays for ~2s on focus session finish
3. **Mode transition** — visual effect when switching Focus ↔ Break

## Removed components
- `TimerControls` — fully replaced by center-tap + long-press
- No more Reset/Skip buttons on timer screen

## Data flow

### Duration widgets → store
```
DurationWidget (Focus) → useAppStore.setCustomDuration('focus', value)
DurationWidget (Rest)  → useAppStore.setCustomDuration('shortBreak'|'longBreak', value)
```

### Adaptive Rest widget logic
- `cycleCount < 3` → shows/edits `shortBreakDuration`
- `cycleCount === 3` → shows/edits `longBreakDuration`

### Gesture flow
```
Tap:
  idle/transitioning → startTimer()
  running            → pauseTimer()
  paused             → resumeTimer()

LongPress (5s, non-idle states only):
  onBegin   → start shrink animation + vibration pulses
  progress  → scale 1→0.85, ring color→red (interpolate over 5s)
  onEnd     → resetTimer() + haptic success feedback
  onCancel  → reverse animations to normal state
```

## Dependencies
- `lottie-react-native` — new dependency for Lottie animations
- `react-native-gesture-handler` — should already be available via Expo
- 3 Lottie JSON assets (to be sourced from LottieFiles during implementation)

## Design decisions
- **Long press duration: 5 seconds** — intentionally long to prevent accidental stops
- **No skip button** — minimalist approach, user completes or stops sessions
- **Adaptive Rest widget** — reduces cognitive load vs. showing all 3 durations
- **Widgets hidden during running** — cleaner focus experience, prevents accidental changes
