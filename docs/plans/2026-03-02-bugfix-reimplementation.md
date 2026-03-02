# Bug Fix Reimplementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Revert broken bug-fix commit and reimplement 6 fixes correctly (BUG-1,2,4,5,6,7).

**Architecture:** Revert `c0da1a7`, then apply each fix as a targeted edit to the reverted (clean) files. Gesture memoization uses callback-ref pattern for stability. Session completion flag clears immediately to prevent race conditions.

**Tech Stack:** React Native, Reanimated 3, RNGH v2, Zustand, Expo

---

### Task 1: Revert the broken commit

**Step 1: Revert commit c0da1a7**

Run:
```bash
git revert c0da1a7 --no-edit
```

Expected: Clean revert commit created. All 5 files restored to pre-fix state.

**Step 2: Verify revert**

Run:
```bash
git diff HEAD~1 --stat
```

Expected: Same 5 files changed as the original commit (reversed).

---

### Task 2: BUG-7 — Tab bar activeTintColor reflects mode color

**Files:**
- Modify: `app/(tabs)/_layout.tsx:18`

**Step 1: Replace fixed tint color with mode-aware variable**

In `app/(tabs)/_layout.tsx`, change line 18:
```ts
// BEFORE:
        tabBarActiveTintColor: isDark ? COLORS.primary.dark : COLORS.primary.light,
// AFTER:
        tabBarActiveTintColor: activeTintColor,
```

`activeTintColor` is already computed on line 11 via `getModeColor(mode)`.

**Step 2: Verify no TypeScript errors**

Run:
```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```

Expected: No errors in `_layout.tsx`.

**Step 3: Commit**

```bash
git add app/(tabs)/_layout.tsx
git commit -m "fix: tab bar tint color reflects current timer mode (BUG-7)"
```

---

### Task 3: BUG-2 — Stepper disabled buttons visible in light mode

**Files:**
- Modify: `components/Stepper.tsx`

**Step 1: Add useIsDark import and theme-aware disabled colors**

In `components/Stepper.tsx`:

1. Add import on line 3 (after Ionicons import):
```ts
import { useIsDark } from '@/hooks/useIsDark';
```

2. After `const displayValue = ...` (line 31), add:
```ts
  const isDark = useIsDark();
  const disabledBg = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(148,163,184,0.15)';
  const disabledBorder = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(148,163,184,0.1)';
```

3. Replace all 4 occurrences of hardcoded disabled colors:
- `'rgba(255,255,255,0.1)'` → `disabledBg` (2 occurrences — decrease and increase buttons)
- `'rgba(255,255,255,0.05)'` → `disabledBorder` (2 occurrences)

The decrease button style becomes:
```ts
style={{
  backgroundColor: canDecrease ? `${accentColor}25` : disabledBg,
  borderWidth: 1,
  borderColor: canDecrease ? `${accentColor}4D` : disabledBorder,
  borderRadius: 10,
}}
```

Same pattern for the increase button (replace `canDecrease` with `canIncrease`).

**Step 2: Verify no TypeScript errors**

Run:
```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```

**Step 3: Commit**

```bash
git add components/Stepper.tsx
git commit -m "fix: stepper disabled buttons visible in light mode (BUG-2)"
```

---

### Task 4: BUG-5 — SessionCompleteOverlay fade-in not overwritten

**Files:**
- Modify: `components/SessionCompleteOverlay.tsx`

**Step 1: Add withSequence import**

In `components/SessionCompleteOverlay.tsx`, add `withSequence` to the reanimated import (line 5):
```ts
// BEFORE:
import Animated, {
  useSharedValue,
  withTiming,
  withDelay,
  runOnJS,
  useAnimatedStyle,
  Easing,
} from 'react-native-reanimated';

// AFTER:
import Animated, {
  useSharedValue,
  withTiming,
  withDelay,
  withSequence,
  runOnJS,
  useAnimatedStyle,
  Easing,
} from 'react-native-reanimated';
```

**Step 2: Replace double opacity assignment with withSequence**

Replace the entire `if (visible)` block inside useEffect:

```ts
// BEFORE (lines 30-48):
    if (visible) {
      // Fade in
      opacity.value = withTiming(1, {
        duration: FADE_IN_MS,
        easing: Easing.out(Easing.ease),
      });

      // Play Lottie
      lottieRef.current?.play();

      // After hold period, fade out then call onFinish
      opacity.value = withDelay(
        HOLD_MS,
        withTiming(0, { duration: FADE_OUT_MS, easing: Easing.in(Easing.ease) }, (finished) => {
          if (finished) {
            runOnJS(onFinish)();
          }
        }),
      );
    }

// AFTER:
    if (visible) {
      // Single assignment: fade-in → hold → fade-out (withSequence prevents cancellation)
      opacity.value = withSequence(
        withTiming(1, {
          duration: FADE_IN_MS,
          easing: Easing.out(Easing.ease),
        }),
        withDelay(
          HOLD_MS,
          withTiming(0, { duration: FADE_OUT_MS, easing: Easing.in(Easing.ease) }, (finished) => {
            if (finished) {
              runOnJS(onFinish)();
            }
          }),
        ),
      );

      // Play Lottie
      lottieRef.current?.play();
    }
```

**Step 3: Verify no TypeScript errors**

Run:
```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```

**Step 4: Commit**

```bash
git add components/SessionCompleteOverlay.tsx
git commit -m "fix: overlay fade-in uses withSequence to prevent cancellation (BUG-5)"
```

---

### Task 5: BUG-1 — Duration widgets hidden during transitioning

**Files:**
- Modify: `app/(tabs)/index.tsx`

**Step 1: Add shouldHideWidgets derived state**

After `const isActive = isRunning || isPaused;` (line ~83), add:
```ts
  // Hide duration widgets when timer is active OR transitioning between sessions
  const shouldHideWidgets = isActive || isTransitioning;
```

**Step 2: Update widget animation useEffect**

Replace the widget show/hide useEffect:
```ts
// BEFORE:
  useEffect(() => {
    if (isActive) {
      widgetOpacity.value = withTiming(0, { duration: 300 });
      widgetTranslateY.value = withTiming(40, { duration: 300 });
    } else {
      widgetOpacity.value = withTiming(1, { duration: 300 });
      widgetTranslateY.value = withTiming(0, { duration: 300 });
    }
  }, [isActive]);

// AFTER:
  useEffect(() => {
    if (shouldHideWidgets) {
      widgetOpacity.value = withTiming(0, { duration: 300 });
      widgetTranslateY.value = withTiming(40, { duration: 300 });
    } else {
      widgetOpacity.value = withTiming(1, { duration: 300 });
      widgetTranslateY.value = withTiming(0, { duration: 300 });
    }
  }, [shouldHideWidgets]);
```

**Step 3: Update pointerEvents**

Change the bottom `Animated.View` pointerEvents:
```ts
// BEFORE:
          pointerEvents={isIdle ? 'auto' : 'none'}
// AFTER:
          pointerEvents={shouldHideWidgets ? 'none' : 'auto'}
```

**Step 4: Verify no TypeScript errors**

Run:
```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```

**Step 5: Commit**

```bash
git add app/(tabs)/index.tsx
git commit -m "fix: hide duration widgets during transitioning state (BUG-1)"
```

---

### Task 6: BUG-4 — Session completion flag race condition

**Files:**
- Modify: `hooks/useTimer.ts:77-90`
- Modify: `app/(tabs)/index.tsx:173-178`

**Step 1: Move clearSessionJustCompleted to beginning of useTimer effect**

In `hooks/useTimer.ts`, replace the session completion effect:

```ts
// BEFORE (lines 77-90):
  useEffect(() => {
    if (!_sessionJustCompleted) return;

    (async () => {
      await cancelScheduled();
      if (soundEnabled && soundOption !== 'none') {
        await playSound(soundOption);
      }
      if (vibrationEnabled) {
        await fireHaptics();
      }
      clearSessionJustCompleted();
    })();
  }, [_sessionJustCompleted]);

// AFTER:
  // Single consumer of _sessionJustCompleted — clear immediately, then fire async side effects
  useEffect(() => {
    if (!_sessionJustCompleted) return;
    clearSessionJustCompleted();

    (async () => {
      await cancelScheduled();
      if (soundEnabled && soundOption !== 'none') {
        await playSound(soundOption);
      }
      if (vibrationEnabled) {
        await fireHaptics();
      }
    })();
  }, [_sessionJustCompleted]);
```

**Step 2: Remove clearSessionJustCompleted from index.tsx**

In `app/(tabs)/index.tsx`, replace the overlay effect:

```ts
// BEFORE:
  const clearSessionJustCompleted = useAppStore((s) => s.clearSessionJustCompleted);
  ...
  useEffect(() => {
    if (_sessionJustCompleted) {
      setShowOverlay(true);
      clearSessionJustCompleted();
    }
  }, [_sessionJustCompleted]);

// AFTER:
  // (remove the clearSessionJustCompleted selector entirely)
  ...
  // Overlay trigger — clearing is handled exclusively by useTimer
  useEffect(() => {
    if (_sessionJustCompleted) {
      setShowOverlay(true);
    }
  }, [_sessionJustCompleted]);
```

**Step 3: Verify no TypeScript errors**

Run:
```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```

**Step 4: Commit**

```bash
git add hooks/useTimer.ts app/(tabs)/index.tsx
git commit -m "fix: clear _sessionJustCompleted immediately to prevent race (BUG-4)"
```

---

### Task 7: BUG-6 — Memoize gestures with callback refs

**Files:**
- Modify: `hooks/useLongPressStop.ts`
- Modify: `app/(tabs)/index.tsx`

This is the most complex task. Two sub-parts:

#### Part A: useLongPressStop.ts

**Step 1: Add useMemo import, add callback refs, memoize gesture, remove dead code**

In `hooks/useLongPressStop.ts`:

1. Change import to include `useMemo`:
```ts
import { useCallback, useEffect, useMemo, useRef } from "react";
```

2. Add callback refs after the existing callbacks (after `handleStop`, before `resetAnimations`):
```ts
  // Stable refs for gesture callbacks (avoid gesture recreation on every render)
  const startHapticPulseRef = useRef(startHapticPulse);
  startHapticPulseRef.current = startHapticPulse;

  const handleStopRef = useRef(handleStop);
  handleStopRef.current = handleStop;

  const clearHapticPulseRef = useRef(clearHapticPulse);
  clearHapticPulseRef.current = clearHapticPulse;
```

3. **Delete** the unused `resetAnimations` callback entirely (lines 58-63):
```ts
  // DELETE THIS:
  const resetAnimations = useCallback((duration: number) => {
    cancelAnimation(pressScale);
    cancelAnimation(pressColorProgress);
    pressScale.value = withTiming(1, { duration });
    pressColorProgress.value = withTiming(0, { duration });
  }, [pressScale, pressColorProgress]);
```

Also remove `cancelAnimation` from the reanimated import if no longer used.

4. Wrap the gesture in `useMemo` with refs instead of direct callbacks:

```ts
  // Memoize gesture — only recreate when `enabled` changes
  const longPressGesture = useMemo(
    () =>
      Gesture.LongPress()
        .minDuration(LONG_PRESS_DURATION)
        .enabled(enabled)
        .onBegin(() => {
          "worklet";
          isLongPressing.value = true;
          pressScale.value = withTiming(SHRINK_SCALE, {
            duration: LONG_PRESS_DURATION,
          });
          pressColorProgress.value = withTiming(1, {
            duration: LONG_PRESS_DURATION,
          });
          runOnJS(startHapticPulseRef.current)();
        })
        .onEnd(() => {
          "worklet";
          isLongPressing.value = false;
          runOnJS(handleStopRef.current)();
          pressScale.value = withTiming(1, { duration: 300 });
          pressColorProgress.value = withTiming(0, { duration: 300 });
        })
        .onFinalize((_event, success) => {
          "worklet";
          if (!success) {
            isLongPressing.value = false;
            runOnJS(clearHapticPulseRef.current)();
            pressScale.value = withTiming(1, { duration: 200 });
            pressColorProgress.value = withTiming(0, { duration: 200 });
          }
        }),
    [enabled],
  );
```

**Step 2: Verify the full file compiles**

Run:
```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```

#### Part B: index.tsx gestures

**Step 3: Add useMemo import, add handleTapRef, memoize tap + composed gestures**

In `app/(tabs)/index.tsx`:

1. Add `useMemo` to the React import:
```ts
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
```

2. After `handleTap` callback, add a ref and wrap gestures:
```ts
  // Stable ref so tapGesture doesn't recreate on every timerState change
  const handleTapRef = useRef(handleTap);
  handleTapRef.current = handleTap;

  const tapGesture = useMemo(
    () => Gesture.Tap().onEnd(() => {
      'worklet';
      runOnJS(handleTapRef.current)();
    }),
    [],
  );

  const composedGesture = useMemo(
    () => Gesture.Exclusive(longPressGesture, tapGesture),
    [longPressGesture, tapGesture],
  );
```

This replaces the original non-memoized:
```ts
  const tapGesture = Gesture.Tap().onEnd(() => {
    'worklet';
    runOnJS(handleTap)();
  });

  const composedGesture = Gesture.Exclusive(longPressGesture, tapGesture);
```

**Step 4: Verify no TypeScript errors**

Run:
```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```

**Step 5: Commit**

```bash
git add hooks/useLongPressStop.ts app/(tabs)/index.tsx
git commit -m "fix: memoize gestures with callback refs for render stability (BUG-6)"
```

---

### Task 8: Final verification

**Step 1: Run TypeScript check on the whole project**

Run:
```bash
npx tsc --noEmit --pretty
```

Expected: 0 errors.

**Step 2: Run tests**

Run:
```bash
npx jest 2>&1 | tail -20
```

Expected: All tests pass.

**Step 3: Verify dev server starts**

Run:
```bash
npx expo start --clear 2>&1 | head -30
```

Expected: No build errors. Metro bundler starts.

---

## Summary of Commits

| # | Message | Files |
|---|---------|-------|
| 1 | `Revert "fix: исправление 7 багов..."` | 5 files |
| 2 | `fix: tab bar tint color reflects current timer mode (BUG-7)` | `_layout.tsx` |
| 3 | `fix: stepper disabled buttons visible in light mode (BUG-2)` | `Stepper.tsx` |
| 4 | `fix: overlay fade-in uses withSequence to prevent cancellation (BUG-5)` | `SessionCompleteOverlay.tsx` |
| 5 | `fix: hide duration widgets during transitioning state (BUG-1)` | `index.tsx` |
| 6 | `fix: clear _sessionJustCompleted immediately to prevent race (BUG-4)` | `useTimer.ts`, `index.tsx` |
| 7 | `fix: memoize gestures with callback refs for render stability (BUG-6)` | `useLongPressStop.ts`, `index.tsx` |
