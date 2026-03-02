# Design: Bug Fix Reimplementation (glassmorphism-redesign)

**Date:** 2026-03-02
**Branch:** `feature/glassmorphism-redesign`
**Context:** Commit `c0da1a7` attempted to fix 7 bugs from `docs/bug-report-glassmorphism-redesign.md`. Analysis revealed 3 problematic fixes and convention violations. This design reverts that commit and reimplements 6 fixes correctly (BUG-3 Skip button excluded — long-press stop replaces it).

---

## Approach

1. `git revert c0da1a7` — clean slate
2. Reimplement 6 fixes with improved architecture
3. Clean up comments (English only per CLAUDE.md) and dead code

---

## Fixes

### BUG-1: Duration widgets visible during transitioning

**File:** `app/(tabs)/index.tsx`
**Fix:** `const shouldHideWidgets = isActive || isTransitioning` — use in widget animation `useEffect` and `pointerEvents`. Same approach as reverted commit.

### BUG-2: Stepper disabled buttons invisible in light mode

**File:** `components/Stepper.tsx`
**Fix:** Call `useIsDark()` inside Stepper, use theme-aware disabled colors:
- Dark: `rgba(255,255,255,0.1)` bg, `rgba(255,255,255,0.05)` border
- Light: `rgba(148,163,184,0.15)` bg, `rgba(148,163,184,0.1)` border

### BUG-4: `_sessionJustCompleted` race condition

**Files:** `hooks/useTimer.ts`, `app/(tabs)/index.tsx`
**Fix:** Remove `clearSessionJustCompleted()` from `index.tsx`. In `useTimer.ts`, clear the flag **immediately** at the start of the effect (before async sound/haptics), not after:
```ts
useEffect(() => {
  if (!_sessionJustCompleted) return;
  clearSessionJustCompleted(); // immediate — before async work
  (async () => { /* sound, haptics */ })();
}, [_sessionJustCompleted]);
```

### BUG-5: SessionCompleteOverlay fade-in overwritten

**File:** `components/SessionCompleteOverlay.tsx`
**Fix:** Single `opacity.value = withSequence(fadeIn, withDelay(hold, fadeOut))` instead of two separate assignments. Same approach as reverted commit.

### BUG-6: Gesture objects not memoized

**Files:** `hooks/useLongPressStop.ts`, `app/(tabs)/index.tsx`
**Fix:** Wrap gestures in `useMemo` BUT use callback refs to avoid unnecessary recreation:
- `handleTapRef.current = handleTap` pattern — tapGesture has empty deps `[]`
- `longPressGesture` uses refs for `startHapticPulse`, `handleStop`, `clearHapticPulse` — only `enabled` in deps
- `composedGesture` depends on `[longPressGesture, tapGesture]`
- This ensures gestures stay stable during timer ticks while still getting latest callbacks

### BUG-7: Tab bar activeTintColor ignores mode

**File:** `app/(tabs)/_layout.tsx`
**Fix:** `tabBarActiveTintColor: activeTintColor` (already computed via `getModeColor(mode)`).

---

## Cleanup

- All inline comments in English (project convention)
- Remove unused `resetAnimations` callback in `useLongPressStop.ts`
- Do NOT add Skip button — long-press stop (5s) is the skip/reset mechanism

---

## Files Changed

| File | Changes |
|------|---------|
| `app/(tabs)/_layout.tsx` | BUG-7: use `activeTintColor` |
| `app/(tabs)/index.tsx` | BUG-1: `shouldHideWidgets`, BUG-4: remove `clearSessionJustCompleted`, BUG-6: stable memoized gestures |
| `components/SessionCompleteOverlay.tsx` | BUG-5: `withSequence` |
| `components/Stepper.tsx` | BUG-2: theme-aware disabled colors |
| `hooks/useLongPressStop.ts` | BUG-6: memoized gesture with refs, remove `resetAnimations` |
| `hooks/useTimer.ts` | BUG-4: immediate flag clear |
