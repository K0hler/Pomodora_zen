# Settings Screen Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the glassmorphism Settings screen with a clean shadcn/iOS-grouped-rows design using RNR Select components, removing Presets and Timer Durations sections.

**Architecture:** Create a `GroupedSection` component that renders children in `bg-card rounded-xl` groups with auto-separators. Replace `OptionPills` for sound/theme/daily-goal with RNR `Select` dropdowns. Keep `ToggleRow` for boolean switches. Remove Presets and Timer Durations blocks entirely.

**Tech Stack:** React Native Reusables (`Select`, `Separator`, `Text`), NativeWind 4, Zustand store (unchanged)

---

## Task 1: Create GroupedSection Component

**Files:**
- Create: `components/GroupedSection.tsx`

**Step 1: Create the GroupedSection component**

```tsx
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface GroupedSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function GroupedSection({ title, children, className }: GroupedSectionProps) {
  const childArray = React.Children.toArray(children).filter(Boolean);

  return (
    <View className={cn('mb-6', className)}>
      <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </Text>
      <View className="overflow-hidden rounded-xl bg-card">
        {childArray.map((child, index) => (
          <React.Fragment key={index}>
            {index > 0 && (
              <View className="px-4">
                <Separator />
              </View>
            )}
            <View className="px-4">{child}</View>
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}
```

**Step 2: Verify it compiles**

Run: `npx expo start --clear` and confirm no errors in terminal.

**Step 3: Commit**

```bash
git add components/GroupedSection.tsx
git commit -m "feat: add GroupedSection component for iOS-grouped-rows layout"
```

---

## Task 2: Create SelectRow Component

A reusable row that shows a label on the left and an RNR Select trigger on the right, fitting into the grouped-row layout.

**Files:**
- Create: `components/ui/select-row.tsx`

**Step 1: Create the SelectRow component**

```tsx
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type Option,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface SelectRowProps<T extends string> {
  label: string;
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}

export function SelectRow<T extends string>({
  label,
  value,
  onValueChange,
  options,
  className,
}: SelectRowProps<T>) {
  const selectedOption: Option | undefined = options.find((o) => o.value === value)
    ? { value, label: options.find((o) => o.value === value)!.label }
    : undefined;

  return (
    <View className={cn('flex-row items-center justify-between py-3', className)}>
      <Text className="text-base text-foreground">{label}</Text>
      <Select
        value={selectedOption}
        onValueChange={(option) => {
          if (option) onValueChange(option.value as T);
        }}
      >
        <SelectTrigger className="min-w-[120px] border-0 bg-transparent px-0 justify-end">
          <SelectValue
            className="text-sm native:text-base text-muted-foreground"
            placeholder="Select..."
          />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} label={opt.label}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </View>
  );
}
```

**Step 2: Verify it compiles**

Run: `npx expo start` and confirm no errors.

**Step 3: Commit**

```bash
git add components/ui/select-row.tsx
git commit -m "feat: add SelectRow component for label + dropdown rows"
```

---

## Task 3: Rewrite Settings Screen

Replace the entire Settings screen with the new design.

**Files:**
- Modify: `app/(tabs)/settings.tsx` (full rewrite)

**Step 1: Rewrite settings.tsx**

```tsx
import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { playSound } from '@/constants/sounds';
import {
  DAILY_GOAL_BOUNDS,
  SoundOption,
  SOUND_LABELS,
  ThemeOption,
  THEME_LABELS,
} from '@/types';
import { Text } from '@/components/ui/text';
import { ToggleRow } from '@/components/ui/toggle-row';
import { GroupedSection } from '@/components/GroupedSection';
import { SelectRow } from '@/components/ui/select-row';

const SOUND_OPTIONS: { value: SoundOption; label: string }[] = [
  { value: 'bell', label: SOUND_LABELS.bell },
  { value: 'gong', label: SOUND_LABELS.gong },
  { value: 'birds', label: SOUND_LABELS.birds },
  { value: 'none', label: SOUND_LABELS.none },
];

const THEME_OPTIONS: { value: ThemeOption; label: string }[] = [
  { value: 'system', label: THEME_LABELS.system },
  { value: 'light', label: THEME_LABELS.light },
  { value: 'dark', label: THEME_LABELS.dark },
];

const DAILY_GOAL_OPTIONS = Array.from(
  { length: DAILY_GOAL_BOUNDS.max - DAILY_GOAL_BOUNDS.min + 1 },
  (_, i) => {
    const v = DAILY_GOAL_BOUNDS.min + i;
    return { value: String(v), label: `${v} session${v === 1 ? '' : 's'}` };
  }
);

export default function SettingsScreen() {
  const soundOption = useAppStore((s) => s.soundOption);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const vibrationEnabled = useAppStore((s) => s.vibrationEnabled);
  const notificationsEnabled = useAppStore((s) => s.notificationsEnabled);
  const themeValue = useAppStore((s) => s.theme);
  const dailyGoal = useAppStore((s) => s.dailyGoal);

  const setSoundOption = useAppStore((s) => s.setSoundOption);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const toggleVibration = useAppStore((s) => s.toggleVibration);
  const toggleNotifications = useAppStore((s) => s.toggleNotifications);
  const setTheme = useAppStore((s) => s.setTheme);
  const setDailyGoal = useAppStore((s) => s.setDailyGoal);

  const insets = useSafeAreaInsets();

  const handleSoundChange = (value: SoundOption) => {
    setSoundOption(value);
    playSound(value);
  };

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}
      >
        <Text className="mb-6 text-2xl font-bold">Settings</Text>

        {/* Sound & Haptics */}
        <GroupedSection title="Sound & Haptics">
          <SelectRow
            label="Completion Sound"
            value={soundOption}
            onValueChange={handleSoundChange}
            options={SOUND_OPTIONS}
          />
          <ToggleRow label="Sound" value={soundEnabled} onToggle={toggleSound} />
          <ToggleRow label="Vibration" value={vibrationEnabled} onToggle={toggleVibration} />
          <ToggleRow label="Notifications" value={notificationsEnabled} onToggle={toggleNotifications} />
        </GroupedSection>

        {/* Goals */}
        <GroupedSection title="Goals">
          <SelectRow
            label="Daily Goal"
            value={String(dailyGoal)}
            onValueChange={(v) => setDailyGoal(Number(v))}
            options={DAILY_GOAL_OPTIONS}
          />
        </GroupedSection>

        {/* Appearance */}
        <GroupedSection title="Appearance">
          <SelectRow
            label="Theme"
            value={themeValue}
            onValueChange={setTheme}
            options={THEME_OPTIONS}
          />
        </GroupedSection>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Step 2: Verify the screen renders**

Run: `npx expo start` → navigate to Settings tab. Expected:
- No glassmorphism cards
- 3 grouped sections with rounded-xl bg-card containers
- Separators between rows
- Select dropdowns for Sound, Daily Goal, Theme
- Switch toggles for Sound, Vibration, Notifications

**Step 3: Test all Select dropdowns**

- Tap "Completion Sound" → dropdown shows Bell/Gong/Birds/None → select one → plays preview sound
- Tap "Daily Goal" → dropdown shows 1–20 sessions → select one → value updates
- Tap "Theme" → dropdown shows System/Light/Dark → select one → theme changes

**Step 4: Commit**

```bash
git add app/(tabs)/settings.tsx
git commit -m "feat: redesign Settings screen with shadcn grouped rows and Select dropdowns"
```

---

## Task 4: Visual Polish and Cleanup

**Files:**
- Modify: `components/ui/select-row.tsx` (if trigger styling needs adjustment after testing)
- No deletion of old components yet (they may be used elsewhere)

**Step 1: Check OptionPills usage outside Settings**

Search for `OptionPills` imports. If only used in settings.tsx (now removed), the component is unused but harmless — leave it for now.

**Step 2: Check Stepper usage outside Settings**

Search for `Stepper` imports. If used on Timer screen, leave as-is. If only in settings, it's now dead code but harmless.

**Step 3: Check SettingsSection usage outside Settings**

If only used in settings.tsx (now removed), the component is unused. Leave it — can be cleaned up later.

**Step 4: Test dark mode**

Toggle theme to Dark. Verify:
- Section titles use `text-muted-foreground` (correct in both themes)
- Card backgrounds use `bg-card` (respects dark mode CSS variables)
- Select dropdown content uses `bg-popover` (respects dark mode)
- Switches animate correctly in dark mode

**Step 5: Test scroll with tab bar overlap**

Scroll to bottom of Settings. Verify `paddingBottom: insets.bottom + 60` provides enough space above the glassmorphism tab bar.

**Step 6: Commit if any adjustments were made**

```bash
git add -u
git commit -m "fix: polish Settings screen styling and dark mode"
```

---

## Summary

| Task | Description | Est. |
|------|-------------|------|
| 1 | Create `GroupedSection` component | 3 min |
| 2 | Create `SelectRow` component | 3 min |
| 3 | Rewrite Settings screen | 5 min |
| 4 | Visual polish and cleanup | 5 min |

**Total: ~16 min, 4 commits**
