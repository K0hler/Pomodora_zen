# Fix: Tab Bar Overlap & Light Mode Contrast

**Date:** 2026-03-01
**Branch:** feature/glassmorphism-redesign

## Problems

1. **Bottom tab bar overlaps content** — tab bar uses `position: 'absolute'` (for glassmorphism transparency) but screens only have 32px bottom padding instead of ~83px needed.
2. **Light mode too washed out** — gradient background is near-white, glass cards are invisible (white-on-white), decorative orbs only render in dark mode, text contrast is poor.

## Fix 1: Tab Bar Content Overlap

**Approach:** Use `useSafeAreaInsets()` from `react-native-safe-area-context` in each tab screen. Apply `paddingBottom = insets.bottom + 60` (49px tab bar + 11px breathing room).

### Files to change:
- `app/(tabs)/index.tsx` — add `paddingBottom` to outer View style
- `app/(tabs)/stats.tsx` — replace `<View className="h-8" />` spacer with `contentContainerStyle.paddingBottom`
- `app/(tabs)/settings.tsx` — same as Stats

## Fix 2: Light Mode Glassmorphism Contrast

### constants/colors.ts — palette adjustments

| Parameter | Current | New |
|-----------|---------|-----|
| `gradient.light` | `['#e0f7f4', '#f6f8f8', '#f0f4ff']` | `['#c7d2fe', '#e0e7ff', '#d5f5f1']` |
| `glass.light.background` | `rgba(255,255,255,0.4)` | `rgba(255,255,255,0.55)` |
| `glass.light.border` | `rgba(255,255,255,0.3)` | `rgba(99,102,241,0.15)` |
| `tabBar.light` | `rgba(255,255,255,0.6)` | `rgba(255,255,255,0.7)` |
| `tabBar.light` border | `rgba(255,255,255,0.3)` | `rgba(99,102,241,0.12)` |

### components/GradientBackground.tsx — orbs in light mode

Currently decorative color orbs only render when `isDark`. Add light mode orbs with pastel colors and ~0.2 opacity (vs ~0.35 in dark mode).

### components/GlassCard.tsx — shadows and blur

- Add `shadow*` styles for light mode (subtle elevation)
- Increase blur intensity from 12 to 20 in light mode

### Text contrast improvements (Settings, Stats, Timer screens)

- Section titles: `text-slate-400` → `text-slate-500`
- Muted labels (e.g. "Session X of 4"): `#94a3b8` → `#64748b`
- Inactive controls: `#64748b` → `#475569`

## Scope

- Dark mode: no changes (already good contrast)
- Light mode only: gradient, glass, orbs, text contrast
- All three tab screens: bottom padding fix
