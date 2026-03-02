# Bug Report: feature/glassmorphism-redesign

**Date:** 2026-03-02
**Branch:** `feature/glassmorphism-redesign` (commit `b719b3c`)
**Base:** `main`

---

## High Confidence (>= 80)

### BUG-1: Duration widgets visible but non-interactive during transitioning state

**Severity:** Medium
**Score:** 88/100
**Files:** `app/(tabs)/index.tsx:159-170`, `app/(tabs)/index.tsx:366`

**Description:**
Widget show/hide animation is driven by `isActive` (`isRunning || isPaused`), but during `transitioning` state `isActive` is `false`, so widgets animate to full opacity. Meanwhile `pointerEvents={isIdle ? 'auto' : 'none'}` blocks touch because `isIdle` is also `false` during transitioning.

**Impact:** After every session completion, duration widgets appear fully visible for ~2 seconds while the circle shows "Session Complete / Ready for..." but cannot be tapped. No visual feedback that they are disabled. Confusing UX.

**Fix:** Include `isTransitioning` in the hide condition:
```ts
const shouldHideWidgets = isActive || isTransitioning;
```
Then use `shouldHideWidgets` instead of `isActive` in the widget animation `useEffect` and `pointerEvents`.

---

### BUG-2: Stepper disabled buttons invisible in light mode

**Severity:** Medium
**Score:** 88/100
**Files:** `components/Stepper.tsx:43-46`, `components/Stepper.tsx:68-72`

**Description:**
Disabled button background is `rgba(255,255,255,0.1)` and border is `rgba(255,255,255,0.05)`. On the Settings screen in light mode, these sit inside a `GlassCard` with `rgba(255,255,255,0.55)` background — white-on-white with near-zero contrast. The button containers become invisible.

**Impact:** In light mode, disabled stepper buttons are practically invisible. Only the icon color (gray) hints at the button location.

**Fix:** Use theme-aware disabled colors:
```ts
backgroundColor: canDecrease ? `${accentColor}25` : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(148,163,184,0.15)'),
borderColor: canDecrease ? `${accentColor}4D` : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(148,163,184,0.1)'),
```
Requires passing `isDark` prop or calling `useIsDark()` inside Stepper.

---

## Notable Issues (score 75-78, below threshold)

### BUG-3: Skip Session feature completely removed

**Score:** 75/100
**Files:** `app/(tabs)/index.tsx`

The original timer screen had `skipSession` wired to `TimerControls`. The redesign removed `TimerControls` and provides no skip mechanism. The `skipSession` store action is now dead code. Tech spec (AC-9) requires skip functionality.

---

### BUG-4: `_sessionJustCompleted` flag race condition

**Score:** 75/100
**Files:** `hooks/useTimer.ts:77-90`, `app/(tabs)/index.tsx:179-184`

The flag is consumed and cleared independently by two `useEffect` hooks: one for sound/haptics (in `useTimer`), one for the overlay (in `index.tsx`). Whichever runs first clears the flag, potentially causing the other to miss it. CLAUDE.md documents this as a single-consumer signal.

---

### BUG-5: SessionCompleteOverlay fade-in animation overwritten

**Score:** 75/100
**Files:** `components/SessionCompleteOverlay.tsx:32-48`

Two assignments to `opacity.value` happen synchronously in the same `useEffect`. The fade-in (`withTiming(1, ...)`) is immediately overwritten by `withDelay(HOLD_MS, withTiming(0, ...))`. In Reanimated 3, the second assignment cancels the first, so the fade-in never runs. Should use `withSequence()`.

---

### BUG-6: Gesture objects not memoized

**Score:** 78/100
**Files:** `hooks/useLongPressStop.ts:75-105`, `app/(tabs)/index.tsx:140-145`

`Gesture.LongPress()`, `Gesture.Tap()`, and `Gesture.Exclusive()` are recreated on every render without `useMemo`. The timer screen re-renders every second (timer tick). During a 5-second long press, the gesture handler may be re-registered, potentially cancelling the in-progress gesture.

---

### BUG-7: Tab bar `activeTintColor` dead code

**Score:** 78/100
**Files:** `app/(tabs)/_layout.tsx:11,18`

`activeTintColor = getModeColor(mode)` is computed but never used. `tabBarActiveTintColor` uses fixed `COLORS.primary` teal instead. The tab bar no longer reflects the current timer mode color (focus=indigo, break=green, longBreak=teal) as documented in CLAUDE.md.
