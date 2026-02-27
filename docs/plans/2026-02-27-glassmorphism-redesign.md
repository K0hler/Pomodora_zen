# Glassmorphism UI Redesign — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform Pomodora Zen's flat UI into a polished glassmorphism design with gradient backgrounds, blur-glass cards, neon glows, and theme-aware light/dark palettes.

**Architecture:** Visual-only changes. No logic, state, or navigation modifications. Two new Expo packages (`expo-blur`, `expo-linear-gradient`) provide native blur and gradients. Two new wrapper components (`GlassCard`, `GradientBackground`) encapsulate glass/gradient logic for reuse across all screens. Existing components get restyled in place.

**Tech Stack:** React Native 0.81, Expo SDK 54, NativeWind 4 / Tailwind 3.4, expo-blur, expo-linear-gradient, react-native-svg, react-native-reanimated 4.

**Design doc:** `docs/plans/2026-02-27-glassmorphism-redesign-design.md`

---

## Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install expo-blur and expo-linear-gradient**

Run:
```bash
npx expo install expo-blur expo-linear-gradient
```

**Step 2: Verify installation**

Run:
```bash
npx expo start --clear
```
Expected: Metro starts without errors, no native rebuild needed (both packages are in Expo Go).

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add expo-blur and expo-linear-gradient"
```

---

## Task 2: Rewrite Color Palette

**Files:**
- Modify: `constants/colors.ts`

**Step 1: Rewrite colors.ts with new glassmorphism palette**

Replace entire file with:

```typescript
import { TimerMode } from '@/types';

export const COLORS = {
  // Mode accent colors (unchanged semantics, refreshed values)
  mode: {
    focus: '#6366f1',       // indigo-500 (keep)
    shortBreak: '#22c55e',  // green-500 (keep)
    longBreak: '#14b8a6',   // teal-500 (keep)
  },

  // Primary accents per theme
  primary: {
    light: '#30e8c9',       // teal/cyan
    dark: '#2DD4BF',        // teal
  },
  accent: {
    light: '#6366f1',       // indigo
    dark: '#A78BFA',        // violet
  },

  // Background gradients
  gradient: {
    light: ['#e0f7f4', '#f6f8f8', '#f0f4ff'] as const,
    dark: ['#1e1b4b', '#0f172a', '#020617'] as const,
  },

  // Orb colors (dark mode floating blurred circles)
  orbs: {
    one: '#6366f1',     // indigo-500
    two: '#581c87',     // purple-900
    three: '#164e63',   // cyan-900
  },

  // Glass card
  glass: {
    light: {
      background: 'rgba(255,255,255,0.4)',
      border: 'rgba(255,255,255,0.3)',
      intensity: 12,
    },
    dark: {
      background: 'rgba(25,27,38,0.6)',
      border: 'rgba(255,255,255,0.08)',
      intensity: 16,
    },
  },

  // Text
  text: {
    light: '#1e293b',       // slate-800
    dark: '#ffffff',
  },
  textSecondary: {
    light: '#64748b',       // slate-500
    dark: 'rgba(255,255,255,0.5)',
  },

  // Misc
  muted: '#94a3b8',
  border: {
    light: 'rgba(255,255,255,0.3)',
    dark: 'rgba(255,255,255,0.08)',
  },
  tabBar: {
    light: 'rgba(255,255,255,0.6)',
    dark: 'rgba(25,27,38,0.6)',
  },

  // Ring track
  ringTrack: {
    light: '#e2e8f0',
    dark: 'rgba(167,139,250,0.1)',
  },

  // Neon glow shadow color
  glow: {
    light: 'rgba(48,232,201,0.4)',
    dark: 'rgba(167,139,250,0.4)',
  },
} as const;

export function getModeColor(mode: TimerMode): string {
  return COLORS.mode[mode];
}
```

**Step 2: Run existing tests to verify nothing breaks**

Run: `npx jest --passWithNoTests`
Expected: All existing tests pass (colors.ts is not deeply tested, but imports must resolve).

**Step 3: Commit**

```bash
git add constants/colors.ts
git commit -m "style: rewrite color palette for glassmorphism theme"
```

---

## Task 3: Create GlassCard Component

**Files:**
- Create: `components/GlassCard.tsx`

**Step 1: Create the component**

```typescript
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useIsDark } from '@/hooks/useIsDark';
import { COLORS } from '@/constants/colors';

interface GlassCardProps {
  children: React.ReactNode;
  intensity?: number;
  style?: ViewStyle;
  className?: string;
  activeGlow?: boolean;
  glowColor?: string;
}

export default function GlassCard({
  children,
  intensity,
  style,
  className,
  activeGlow = false,
  glowColor,
}: GlassCardProps) {
  const isDark = useIsDark();
  const glass = isDark ? COLORS.glass.dark : COLORS.glass.light;
  const blurIntensity = intensity ?? glass.intensity;
  const defaultGlow = isDark ? COLORS.glow.dark : COLORS.glow.light;

  return (
    <View
      className={className}
      style={[
        {
          borderRadius: 16,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: glass.border,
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
    >
      <BlurView intensity={blurIntensity} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: glass.background }]} />
      <View style={{ position: 'relative' }}>
        {children}
      </View>
    </View>
  );
}
```

**Step 2: Smoke-test by importing in a screen (manual)**

Temporarily add `<GlassCard><Text>Test</Text></GlassCard>` to Timer screen, verify it renders in Expo Go, then remove.

**Step 3: Commit**

```bash
git add components/GlassCard.tsx
git commit -m "feat: add GlassCard glassmorphism component"
```

---

## Task 4: Create GradientBackground Component

**Files:**
- Create: `components/GradientBackground.tsx`

**Step 1: Create the component**

```typescript
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsDark } from '@/hooks/useIsDark';
import { COLORS } from '@/constants/colors';

const { width, height } = Dimensions.get('window');

function Orb({ color, size, top, left }: { color: string; size: number; top: number; left: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: 0.35,
        top,
        left,
        // React Native doesn't have CSS blur on views, so we use large borderRadius + opacity
        // The blur effect comes from the large soft circle against the gradient
      }}
    />
  );
}

interface GradientBackgroundProps {
  children: React.ReactNode;
}

export default function GradientBackground({ children }: GradientBackgroundProps) {
  const isDark = useIsDark();
  const colors = isDark ? [...COLORS.gradient.dark] : [...COLORS.gradient.light];

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {isDark && (
        <>
          <Orb color={COLORS.orbs.one} size={250} top={-80} left={-60} />
          <Orb color={COLORS.orbs.two} size={280} top={height * 0.5} left={width - 100} />
          <Orb color={COLORS.orbs.three} size={200} top={height * 0.35} left={width * 0.3} />
        </>
      )}
      <View style={[StyleSheet.absoluteFill, { zIndex: 1 }]}>
        {children}
      </View>
    </View>
  );
}
```

**Step 2: Commit**

```bash
git add components/GradientBackground.tsx
git commit -m "feat: add GradientBackground with orbs for dark mode"
```

---

## Task 5: Apply GradientBackground to Root Layout

**Files:**
- Modify: `app/_layout.tsx`

**Step 1: Import and wrap content**

Add import at top:
```typescript
import GradientBackground from '@/components/GradientBackground';
```

In the returned JSX, wrap both the loading state and main content with `GradientBackground`. Replace the outer `<View className="flex-1 ... bg-white dark:bg-slate-900">` in the loading state with `<GradientBackground>`. Wrap the `<>` fragment with `<GradientBackground>` in the main return.

The loading state becomes:
```tsx
if (!isReady) {
  return (
    <GradientBackground>
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#30e8c9" />
        <Text className="mt-4 text-slate-500">Loading...</Text>
      </View>
    </GradientBackground>
  );
}
```

The main return becomes:
```tsx
return (
  <GradientBackground>
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
    <StatusBar style="auto" />
  </GradientBackground>
);
```

**Step 2: Verify in Expo Go**

Run: `npx expo start`
Expected: Gradient background visible on all tabs. Light mode: mint gradient. Dark mode: deep indigo with orbs.

**Step 3: Commit**

```bash
git add app/_layout.tsx
git commit -m "style: apply gradient background to root layout"
```

---

## Task 6: Restyle Tab Bar with Glass Effect

**Files:**
- Modify: `app/(tabs)/_layout.tsx`

**Step 1: Replace tab bar styling**

Add import:
```typescript
import { COLORS } from '@/constants/colors';
```

Already imported. Update `tabBarStyle` to use glass colors:

```typescript
tabBarStyle: {
  backgroundColor: isDark ? COLORS.tabBar.dark : COLORS.tabBar.light,
  borderTopColor: isDark ? COLORS.border.dark : COLORS.border.light,
  borderTopWidth: 1,
  position: 'absolute',
  elevation: 0,
},
```

Update `tabBarActiveTintColor`:
```typescript
tabBarActiveTintColor: isDark ? COLORS.primary.dark : COLORS.primary.light,
```

Note: True BlurView in tab bar requires a custom tabBar component which is complex. The translucent `rgba` background achieves 90% of the glass effect for much less effort. If the result isn't glassy enough, a custom `tabBar` render prop can be added later as a follow-up.

**Step 2: Verify in Expo Go**

Expected: Tab bar is translucent, content scrolls behind it.

**Step 3: Commit**

```bash
git add app/\(tabs\)/_layout.tsx
git commit -m "style: glass-effect tab bar with translucent background"
```

---

## Task 7: Restyle Timer Screen

**Files:**
- Modify: `app/(tabs)/index.tsx`

**Step 1: Remove solid background**

Remove `bg-white dark:bg-slate-900` from the `SafeAreaView`. Change to:
```tsx
<SafeAreaView className="flex-1" edges={['top']}>
```
The gradient is provided by the root layout's `GradientBackground`.

**Step 2: Update typography**

- Mode label: change `text-lg font-semibold` to `text-2xl font-light`
- Add session subtitle below mode label:
```tsx
<Text
  className="text-xs font-bold uppercase tracking-widest"
  style={{ color: isDark ? 'rgba(255,255,255,0.4)' : '#94a3b8' }}
>
  Session {cycleCount + 1} of 4
</Text>
```
- Timer text: change `text-5xl font-light` to `text-5xl font-extralight` and add glow style:
```tsx
style={isDark ? { textShadowColor: 'rgba(34,211,238,0.6)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 } : undefined}
```

**Step 3: Update track color on AnimatedCircle**

```tsx
trackColor={isDark ? 'rgba(167,139,250,0.1)' : '#e2e8f0'}
```

**Step 4: Verify in Expo Go**

Expected: Timer screen has gradient bg, glowing time text in dark mode, updated typography.

**Step 5: Commit**

```bash
git add app/\(tabs\)/index.tsx
git commit -m "style: restyle Timer screen with glassmorphism typography"
```

---

## Task 8: Upgrade AnimatedCircle with Gradient Stroke

**Files:**
- Modify: `components/AnimatedCircle.tsx`

**Step 1: Add gradient definition and glow filter to SVG**

Add a `gradientId` prop (optional) and default gradient. Inside the `<Svg>`, add a `<Defs>` block:

```tsx
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
```

Add props:
```typescript
interface AnimatedCircleProps {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  secondaryColor?: string;  // NEW: for gradient end color
  trackColor?: string;
  glowColor?: string;       // NEW: for drop-shadow on ring
  children?: React.ReactNode;
}
```

Inside the `<Svg>`, before the track circle, add:
```tsx
<Defs>
  <SvgGradient id="ringGradient" x1="0" y1="0" x2="1" y2="0">
    <Stop offset="0" stopColor={color} />
    <Stop offset="1" stopColor={secondaryColor ?? color} />
  </SvgGradient>
</Defs>
```

Change the progress circle's `stroke` from `{color}` to `"url(#ringGradient)"`.

Optionally, if `glowColor` is provided, wrap the progress circle stroke with a subtle visual glow. Since React Native SVG doesn't support `filter: drop-shadow`, we add a second slightly thicker, semi-transparent circle behind the progress circle:

```tsx
{glowColor && (
  <AnimatedCircleComponent
    cx={center}
    cy={center}
    r={radius}
    stroke={glowColor}
    strokeWidth={strokeWidth + 6}
    fill="none"
    strokeDasharray={circumference}
    animatedProps={animatedProps}
    strokeLinecap="round"
    rotation="-90"
    origin={`${center}, ${center}`}
    opacity={0.3}
  />
)}
```

**Step 2: Update Timer screen call**

In `app/(tabs)/index.tsx`, pass the new props:
```tsx
<AnimatedCircle
  progress={progress}
  size={280}
  strokeWidth={12}
  color={isDark ? '#22d3ee' : modeColor}
  secondaryColor={isDark ? '#a78bfa' : undefined}
  glowColor={isDark ? 'rgba(34,211,238,0.4)' : undefined}
  trackColor={isDark ? 'rgba(167,139,250,0.1)' : '#e2e8f0'}
>
```

**Step 3: Update existing AnimatedCircle test**

Read `components/__tests__/AnimatedCircle.test.tsx` and ensure it still passes. The new props are optional so existing tests shouldn't break. Run:
```bash
npx jest components/__tests__/AnimatedCircle.test.tsx
```
Expected: PASS

**Step 4: Commit**

```bash
git add components/AnimatedCircle.tsx app/\(tabs\)/index.tsx
git commit -m "style: gradient stroke and glow on AnimatedCircle"
```

---

## Task 9: Restyle TimerControls with Neon Buttons

**Files:**
- Modify: `components/TimerControls.tsx`

**Step 1: Update ControlButton styling**

Replace the `style` prop logic in `ControlButton`:

For `large` buttons:
```tsx
style={{
  backgroundColor: `${color}33`,  // 20% opacity
  borderWidth: 1,
  borderColor: `${color}80`,      // 50% opacity
  shadowColor: color,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.4,
  shadowRadius: 15,
  elevation: 8,
}}
```
Icon color for large: `{color}` (not white).

For `normal` buttons:
```tsx
style={{
  backgroundColor: `${color}15`,  // ~8% opacity
  borderWidth: 1,
  borderColor: `${color}4D`,      // 30% opacity
}}
```

**Step 2: Run existing test**

```bash
npx jest components/__tests__/TimerControls.test.tsx
```
Expected: PASS (test checks behavior not styles)

**Step 3: Commit**

```bash
git add components/TimerControls.tsx
git commit -m "style: neon glass buttons for timer controls"
```

---

## Task 10: Restyle CycleDots with Glow

**Files:**
- Modify: `components/CycleDots.tsx`

**Step 1: Add glow shadow to active dots**

Update the active dot's style:
```tsx
style={{
  width: 10,
  height: 10,
  borderRadius: 5,
  backgroundColor: i < completed ? activeColor : inactiveColor,
  ...(i < completed && {
    shadowColor: activeColor,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  }),
}}
```

Also increase dot size from 8 to 10 for better visibility.

**Step 2: Commit**

```bash
git add components/CycleDots.tsx
git commit -m "style: add glow shadow to active cycle dots"
```

---

## Task 11: Restyle Stats Screen

**Files:**
- Modify: `app/(tabs)/stats.tsx`

**Step 1: Remove solid background, import GlassCard**

Remove `bg-white dark:bg-slate-900` from SafeAreaView. Add import:
```typescript
import GlassCard from '@/components/GlassCard';
```

**Step 2: Wrap sections in GlassCard**

- Streak section: wrap in `<GlassCard style={{ padding: 20 }}>`
- Daily Goal ring: wrap in `<GlassCard style={{ padding: 20 }}>`
- Weekly stats: wrap in `<GlassCard style={{ padding: 20 }}>`

Replace the existing `bg-slate-50 dark:bg-slate-800` containers.

**Step 3: Convert weekly table to bar chart**

Replace the `last7Days.map(...)` table rows with vertical bars:

```tsx
<View className="mb-8">
  <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
    This Week
  </Text>
  <GlassCard style={{ padding: 20 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140 }}>
      {last7Days.map((date) => {
        const entry = weeklyStats.find((e) => e.date === date);
        const sessions = entry?.sessions ?? 0;
        const isToday = date === today;
        const maxSessions = Math.max(...last7Days.map(d => weeklyStats.find(e => e.date === d)?.sessions ?? 0), 1);
        const barHeight = Math.max((sessions / maxSessions) * 100, 4);
        const dayLabel = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'narrow' });

        return (
          <View key={date} style={{ alignItems: 'center', flex: 1, gap: 8 }}>
            <View
              style={{
                width: isToday ? 12 : 10,
                height: barHeight,
                borderRadius: 5,
                backgroundColor: isToday
                  ? modeColor
                  : isDark ? 'rgba(255,255,255,0.15)' : `${modeColor}40`,
                ...(isToday && {
                  shadowColor: modeColor,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.5,
                  shadowRadius: 10,
                  elevation: 6,
                }),
              }}
            />
            <Text
              style={{
                fontSize: 10,
                fontWeight: '700',
                color: isToday
                  ? (isDark ? '#fff' : modeColor)
                  : (isDark ? 'rgba(255,255,255,0.3)' : '#94a3b8'),
              }}
            >
              {isToday ? 'Today' : dayLabel}
            </Text>
          </View>
        );
      })}
    </View>
  </GlassCard>
</View>
```

**Step 4: Verify in Expo Go**

Expected: Stats screen with glass cards, bar chart, gradient background.

**Step 5: Commit**

```bash
git add app/\(tabs\)/stats.tsx
git commit -m "style: glassmorphism Stats screen with bar chart"
```

---

## Task 12: Restyle Settings Screen

**Files:**
- Modify: `app/(tabs)/settings.tsx`
- Modify: `components/SettingsSection.tsx`
- Modify: `components/Stepper.tsx`

**Step 1: Update SettingsSection to use GlassCard**

```typescript
import React from 'react';
import { View, Text } from 'react-native';
import GlassCard from './GlassCard';

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export default function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View className="mb-6">
      <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {title}
      </Text>
      <GlassCard style={{ paddingHorizontal: 16 }}>
        {children}
      </GlassCard>
    </View>
  );
}
```

**Step 2: Update Stepper buttons**

In `components/Stepper.tsx`, change the +/- button backgrounds to glass style:

Replace `backgroundColor: canDecrease ? accentColor + '20' : '#e2e8f020'` with:
```tsx
backgroundColor: canDecrease ? `${accentColor}25` : 'rgba(255,255,255,0.1)',
borderWidth: 1,
borderColor: canDecrease ? `${accentColor}4D` : 'rgba(255,255,255,0.05)',
borderRadius: 10,
```

Same for the increase button.

**Step 3: Update Settings screen — remove solid bg, restyle chips**

In `app/(tabs)/settings.tsx`:
- Remove `bg-white dark:bg-slate-900` from SafeAreaView.
- Update preset/sound/theme chip buttons: change `backgroundColor` for active from `accentColor` to `${accentColor}33`, add `borderColor: active ? accentColor : 'rgba(255,255,255,0.15)'`, and for active add shadow glow.
- Update switch trackColor: `{ true: accentColor, false: isDark ? 'rgba(255,255,255,0.15)' : '#94a3b8' }`

**Step 4: Run existing settings test**

```bash
npx jest components/__tests__/Settings.test.tsx
```
Expected: PASS

**Step 5: Commit**

```bash
git add components/SettingsSection.tsx components/Stepper.tsx app/\(tabs\)/settings.tsx
git commit -m "style: glassmorphism Settings screen, stepper, and sections"
```

---

## Task 13: Final Polish and Visual QA

**Files:**
- Possibly tweak any file from Tasks 2-12

**Step 1: Run full test suite**

```bash
npx jest
```
Expected: All tests pass.

**Step 2: Visual QA in Expo Go**

Check in both light and dark modes:
- [ ] Timer screen: gradient bg, glass ring glow, neon buttons, glow dots, glow text
- [ ] Stats screen: glass cards, bar chart, gradient bg
- [ ] Settings screen: glass sections, glass chips, glass steppers
- [ ] Tab bar: translucent, correct active color
- [ ] Transitions between tabs: no visual glitches
- [ ] Mode changes (focus -> break): colors update smoothly

**Step 3: Final commit**

If any tweaks were made:
```bash
git add -A
git commit -m "style: glassmorphism visual polish and QA fixes"
```

---

## Summary

| Task | Description | Key Files |
|------|-------------|-----------|
| 1 | Install deps | package.json |
| 2 | Color palette | constants/colors.ts |
| 3 | GlassCard component | components/GlassCard.tsx |
| 4 | GradientBackground component | components/GradientBackground.tsx |
| 5 | Root layout gradient | app/_layout.tsx |
| 6 | Glass tab bar | app/(tabs)/_layout.tsx |
| 7 | Timer screen typography | app/(tabs)/index.tsx |
| 8 | AnimatedCircle gradient ring | components/AnimatedCircle.tsx |
| 9 | Timer controls neon buttons | components/TimerControls.tsx |
| 10 | CycleDots glow | components/CycleDots.tsx |
| 11 | Stats screen glass + bars | app/(tabs)/stats.tsx |
| 12 | Settings screen glass | app/(tabs)/settings.tsx, components/SettingsSection.tsx, components/Stepper.tsx |
| 13 | Polish and QA | all |
