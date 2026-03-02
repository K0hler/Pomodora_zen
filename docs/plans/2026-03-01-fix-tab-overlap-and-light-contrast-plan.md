# Fix Tab Bar Overlap & Light Mode Contrast — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix two visual bugs — bottom tab bar overlapping screen content, and washed-out light mode lacking contrast.

**Architecture:** All changes are UI-only. Tab overlap is fixed by reading safe area insets and adding dynamic paddingBottom on each tab screen. Light mode contrast is fixed by adjusting color constants, enabling orbs in light mode, adding shadows to GlassCard, and darkening muted text colors.

**Tech Stack:** React Native, Expo, react-native-safe-area-context, expo-blur, expo-linear-gradient, NativeWind

---

### Task 1: Fix tab bar overlap on Timer screen

**Files:**
- Modify: `app/(tabs)/index.tsx`

**Step 1: Add useSafeAreaInsets import and hook**

At line 3 of `app/(tabs)/index.tsx`, change:
```typescript
import { SafeAreaView } from 'react-native-safe-area-context';
```
to:
```typescript
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
```

Inside `TimerScreen()`, after `const isDark = useIsDark();` (line 36), add:
```typescript
const insets = useSafeAreaInsets();
```

**Step 2: Apply dynamic paddingBottom**

At line 130, change:
```tsx
<View className="flex-1 items-center justify-between px-6 pb-8 pt-4">
```
to:
```tsx
<View className="flex-1 items-center justify-between px-6 pt-4" style={{ paddingBottom: insets.bottom + 60 }}>
```

**Step 3: Verify on device**

Run: `npx expo start --clear`
Expected: Timer screen controls (Start button) are fully visible above the tab bar.

**Step 4: Commit**

```bash
git add app/(tabs)/index.tsx
git commit -m "fix: add safe area bottom padding to Timer screen"
```

---

### Task 2: Fix tab bar overlap on Stats screen

**Files:**
- Modify: `app/(tabs)/stats.tsx`

**Step 1: Add useSafeAreaInsets import and hook**

At line 3, change:
```typescript
import { SafeAreaView } from 'react-native-safe-area-context';
```
to:
```typescript
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
```

Inside `StatsScreen()`, after `const isDark = useIsDark();` (line 35), add:
```typescript
const insets = useSafeAreaInsets();
```

**Step 2: Replace static spacer with dynamic contentContainerStyle**

At line 44, change:
```tsx
<ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false}>
```
to:
```tsx
<ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}>
```

Remove the static spacer at line 141:
```tsx
<View className="h-8" />
```
Delete this line entirely.

**Step 3: Commit**

```bash
git add app/(tabs)/stats.tsx
git commit -m "fix: add safe area bottom padding to Stats screen"
```

---

### Task 3: Fix tab bar overlap on Settings screen

**Files:**
- Modify: `app/(tabs)/settings.tsx`

**Step 1: Add useSafeAreaInsets import and hook**

At line 3, change:
```typescript
import { SafeAreaView } from 'react-native-safe-area-context';
```
to:
```typescript
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
```

Inside `SettingsScreen()`, after `const isDark = useIsDark();` (line 74), add:
```typescript
const insets = useSafeAreaInsets();
```

**Step 2: Replace static spacer with dynamic contentContainerStyle**

At line 80, change:
```tsx
<ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false}>
```
to:
```tsx
<ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}>
```

Remove the static spacer at line 256:
```tsx
<View className="h-8" />
```
Delete this line entirely.

**Step 3: Verify on device**

Run app → Settings → scroll to bottom. The Appearance theme buttons (System/Light/Dark) should be fully visible and tappable above the tab bar.

**Step 4: Commit**

```bash
git add app/(tabs)/settings.tsx
git commit -m "fix: add safe area bottom padding to Settings screen"
```

---

### Task 4: Update light mode color palette

**Files:**
- Modify: `constants/colors.ts`

**Step 1: Update gradient, glass, tabBar, and border colors**

In `constants/colors.ts`, make these exact changes:

Line 23 — gradient.light:
```typescript
light: ['#c7d2fe', '#e0e7ff', '#d5f5f1'] as const,
```

Line 37 — glass.light.background:
```typescript
background: 'rgba(255,255,255,0.55)',
```

Line 38 — glass.light.border:
```typescript
border: 'rgba(99,102,241,0.15)',
```

Line 39 — glass.light.intensity:
```typescript
intensity: 20,
```

Line 61 — border.light:
```typescript
light: 'rgba(99,102,241,0.12)',
```

Line 65 — tabBar.light:
```typescript
light: 'rgba(255,255,255,0.7)',
```

**Step 2: Add light mode orb colors**

After the existing `orbs` object (line 32), add light mode orbs:
```typescript
orbsLight: {
  one: '#a5b4fc',     // indigo-300
  two: '#c4b5fd',     // violet-300
  three: '#99f6e4',   // teal-200
},
```

**Step 3: Commit**

```bash
git add constants/colors.ts
git commit -m "style: improve light mode color palette for glassmorphism contrast"
```

---

### Task 5: Enable orbs in light mode

**Files:**
- Modify: `components/GradientBackground.tsx`

**Step 1: Make Orb accept opacity prop**

Change the `Orb` component (lines 9-24) to:
```tsx
function Orb({ color, size, top, left, opacity = 0.35 }: { color: string; size: number; top: number; left: number; opacity?: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
        top,
        left,
      }}
    />
  );
}
```

**Step 2: Render orbs for both themes**

Replace the conditional orb block (lines 44-49):
```tsx
{isDark && (
  <>
    <Orb color={COLORS.orbs.one} size={250} top={-80} left={-60} />
    <Orb color={COLORS.orbs.two} size={280} top={height * 0.5} left={width - 100} />
    <Orb color={COLORS.orbs.three} size={200} top={height * 0.35} left={width * 0.3} />
  </>
)}
```

with:
```tsx
{isDark ? (
  <>
    <Orb color={COLORS.orbs.one} size={250} top={-80} left={-60} />
    <Orb color={COLORS.orbs.two} size={280} top={height * 0.5} left={width - 100} />
    <Orb color={COLORS.orbs.three} size={200} top={height * 0.35} left={width * 0.3} />
  </>
) : (
  <>
    <Orb color={COLORS.orbsLight.one} size={280} top={-100} left={-80} opacity={0.2} />
    <Orb color={COLORS.orbsLight.two} size={250} top={height * 0.55} left={width - 80} opacity={0.18} />
    <Orb color={COLORS.orbsLight.three} size={220} top={height * 0.3} left={width * 0.25} opacity={0.15} />
  </>
)}
```

**Step 3: Commit**

```bash
git add components/GradientBackground.tsx
git commit -m "style: add decorative orbs to light mode background"
```

---

### Task 6: Add shadows to GlassCard in light mode

**Files:**
- Modify: `components/GlassCard.tsx`

**Step 1: Add light mode shadow styles**

In `GlassCard`, after the `borderColor: glass.border` line (line 38), add a conditional light mode shadow:

Replace the outer `<View>` style array (lines 32-46) with:
```tsx
style={[
  {
    borderRadius: 16,
    overflow: 'hidden' as const,
    borderWidth: 1,
    borderColor: glass.border,
    ...(!isDark && {
      shadowColor: '#6366f1',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
    }),
  },
  activeGlow && {
    shadowColor: glowColor ?? defaultGlow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 8,
  },
  style,
]}
```

Note: On Android, `overflow: 'hidden'` clips shadows. We add `elevation: 3` as the Android equivalent. The `overflow: 'hidden'` is needed for BlurView clipping — shadows will still render on iOS via the shadow* props and on Android via elevation.

**Step 2: Commit**

```bash
git add components/GlassCard.tsx
git commit -m "style: add subtle indigo shadow to GlassCard in light mode"
```

---

### Task 7: Improve text contrast in light mode

**Files:**
- Modify: `components/SettingsSection.tsx`
- Modify: `app/(tabs)/stats.tsx`
- Modify: `app/(tabs)/index.tsx`
- Modify: `app/(tabs)/settings.tsx`

**Step 1: Darken section titles**

In `components/SettingsSection.tsx` line 13, change:
```tsx
<Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
```
to:
```tsx
<Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
```

In `app/(tabs)/stats.tsx` line 91, change:
```tsx
<Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
```
to:
```tsx
<Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
```

**Step 2: Darken muted labels on Timer screen**

In `app/(tabs)/index.tsx` line 144, change:
```tsx
style={{ color: isDark ? 'rgba(255,255,255,0.4)' : '#94a3b8' }}
```
to:
```tsx
style={{ color: isDark ? 'rgba(255,255,255,0.4)' : '#64748b' }}
```

**Step 3: Darken inactive button/chip text in Settings**

In `app/(tabs)/settings.tsx`, there are 3 places with inactive text color `'#64748b'`. Change all 3 to `'#475569'`:

Line 111 (preset chips):
```tsx
style={{ color: active ? accentColor : (isDark ? 'rgba(255,255,255,0.5)' : '#475569') }}
```

Line 191 (sound chips):
```tsx
style={{ color: active ? accentColor : (isDark ? 'rgba(255,255,255,0.5)' : '#475569') }}
```

Line 245 (theme chips):
```tsx
style={{ color: active ? accentColor : (isDark ? 'rgba(255,255,255,0.5)' : '#475569') }}
```

**Step 4: Darken inactive chip borders in Settings**

In `app/(tabs)/settings.tsx`, change inactive border color from `'#94a3b8'` to `'#cbd5e1'` (slate-300, more visible on the new colorful background) in 3 places:

Line 99 (preset chips):
```tsx
borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
```

Line 179 (sound chips):
```tsx
borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
```

Line 234 (theme chips):
```tsx
borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
```

**Step 5: Darken non-today bar chart bars in Stats**

In `app/(tabs)/stats.tsx` line 113, change the non-today bar opacity from `40` (25%) to `70` (44%):
```tsx
: isDark ? 'rgba(255,255,255,0.15)' : `${modeColor}70`,
```

And line 129, darken non-today day label:
```tsx
: (isDark ? 'rgba(255,255,255,0.3)' : '#64748b'),
```

**Step 6: Commit**

```bash
git add components/SettingsSection.tsx app/(tabs)/stats.tsx app/(tabs)/index.tsx app/(tabs)/settings.tsx
git commit -m "style: improve text and border contrast in light mode"
```

---

### Task 8: Final verification

**Step 1: Run app and test both themes**

Run: `npx expo start --clear`

Verify light mode:
- [ ] Gradient background is visibly indigo/lavender/teal (not white)
- [ ] Pastel orbs visible behind content
- [ ] Glass cards have visible indigo-tinted borders and subtle shadows
- [ ] Section titles readable
- [ ] Inactive chips/buttons text is readable
- [ ] Bar chart non-today bars are visible
- [ ] All three screens — content doesn't overlap with tab bar
- [ ] Theme switcher in Settings is fully visible and tappable

Verify dark mode (regression check):
- [ ] No visual changes — everything looks the same as before
- [ ] Tab bar spacing is correct

**Step 2: Final commit (if any tweaks needed)**

```bash
git add -A
git commit -m "style: finalize light mode glassmorphism contrast fixes"
```
