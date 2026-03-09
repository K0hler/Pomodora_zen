# Stats Screen Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the Stats screen to shadcn style, expand data model with focusMinutes and dailyHistory, add GitHub-style contribution heatmap.

**Architecture:** Extend StatsSlice with `dailyHistory` (replaces `weeklyStats`), `totalFocusMinutes`, and `focusMinutes` per day. Build ContributionHeatmap as pure View-based grid. Rewrite stats.tsx using GroupedSection (same as Settings).

**Tech Stack:** React Native, NativeWind v4 (Tailwind classes), Zustand 5, GroupedSection component

---

### Task 1: Extend DayStats type and StatsSlice interface

**Files:**
- Modify: `types/index.ts:9-12` (DayStats type)
- Modify: `types/index.ts:61-70` (StatsSlice interface)
- Modify: `types/index.ts:132-140` (DEFAULT_STATS)

**Step 1: Update DayStats type**

In `types/index.ts`, replace the DayStats type:

```ts
export type DayStats = {
  date: string; // ISO "YYYY-MM-DD"
  sessions: number;
  focusMinutes: number;
};
```

**Step 2: Update StatsSlice interface**

Replace the StatsSlice interface:

```ts
export interface StatsSlice {
  todaySessions: number;
  todayDate: string;
  dailyHistory: DayStats[]; // was weeklyStats, now 90-day rolling
  streakDays: number;
  lastSessionDate: string | null;
  totalFocusMinutes: number;

  incrementSession: (durationMs: number) => void;
  resetDailyIfNeeded: () => void;
}
```

**Step 3: Update DEFAULT_STATS**

```ts
export const DEFAULT_STATS: Pick<StatsSlice,
  'todaySessions' | 'todayDate' | 'dailyHistory' | 'streakDays' | 'lastSessionDate' | 'totalFocusMinutes'
> = {
  todaySessions: 0,
  todayDate: '',
  dailyHistory: [],
  streakDays: 0,
  lastSessionDate: null,
  totalFocusMinutes: 0,
};
```

**Step 4: Commit**

```bash
git add types/index.ts
git commit -m "feat(types): extend DayStats with focusMinutes, rename weeklyStats to dailyHistory"
```

---

### Task 2: Add `isWithinLastNDays` utility

**Files:**
- Modify: `utils/time.ts:50-57`

**Step 1: Replace `isWithinLast7Days` with parameterized `isWithinLastNDays`**

In `utils/time.ts`, replace the `isWithinLast7Days` function:

```ts
export function isWithinLastNDays(dateStr: string, n: number = 7): boolean {
  const date = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - n);
  cutoff.setHours(0, 0, 0, 0);
  return date >= cutoff;
}
```

Also keep exporting `isWithinLast7Days` as a wrapper for backward compat:

```ts
export function isWithinLast7Days(dateStr: string): boolean {
  return isWithinLastNDays(dateStr, 7);
}
```

**Step 2: Commit**

```bash
git add utils/time.ts
git commit -m "feat(utils): add isWithinLastNDays with configurable window"
```

---

### Task 3: Update store — incrementSession and resetDailyIfNeeded

**Files:**
- Modify: `stores/useAppStore.ts:248-292` (Stats Slice section)
- Modify: `stores/useAppStore.ts:17` (import isWithinLastNDays)

**Step 1: Update import**

In `stores/useAppStore.ts` line 17, change:
```ts
import { getISODate, getYesterdayISO, isWithinLast7Days, minutesToMs } from '@/utils/time';
```
to:
```ts
import { getISODate, getYesterdayISO, isWithinLastNDays, minutesToMs } from '@/utils/time';
```

**Step 2: Update incrementSession to accept durationMs**

Replace the `incrementSession` function (lines 248-272):

```ts
      incrementSession: (durationMs: number) => {
        const s = get();
        get().resetDailyIfNeeded();
        const state = get();
        const today = getISODate();
        const prevLastSessionDate = state.lastSessionDate;
        const newTodaySessions = state.todaySessions + 1;
        const focusMins = Math.round(durationMs / 60000);

        // Update dailyHistory
        const dailyHistory = state.dailyHistory.map((e) =>
          e.date === today
            ? { ...e, sessions: e.sessions + 1, focusMinutes: e.focusMinutes + focusMins }
            : e
        );
        if (!dailyHistory.some((e) => e.date === today)) {
          dailyHistory.push({ date: today, sessions: 1, focusMinutes: focusMins });
        }

        set({
          todaySessions: newTodaySessions,
          dailyHistory,
          lastSessionDate: today,
          totalFocusMinutes: state.totalFocusMinutes + focusMins,
        });

        calculateStreak(get, set, prevLastSessionDate);
      },
```

**Step 3: Update resetDailyIfNeeded to use dailyHistory and 90-day window**

Replace `resetDailyIfNeeded` (lines 274-292):

```ts
      resetDailyIfNeeded: () => {
        const s = get();
        const today = getISODate();
        if (s.todayDate !== today) {
          const yesterday = getYesterdayISO();
          let streakDays = s.streakDays;
          if (s.lastSessionDate !== yesterday && s.lastSessionDate !== today) {
            streakDays = 0;
          }

          set({
            todayDate: today,
            todaySessions: 0,
            dailyHistory: s.dailyHistory.filter((e) => isWithinLastNDays(e.date, 90)),
            streakDays,
          });
        }
      },
```

**Step 4: Add migration in persist config**

In the persist config (around line 295), add a `migrate` function to handle old `weeklyStats` data:

After the `storage: createJSONStorage(() => AsyncStorage),` line, add:

```ts
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0 || !version) {
          // Migrate weeklyStats → dailyHistory
          if (persistedState.weeklyStats && !persistedState.dailyHistory) {
            persistedState.dailyHistory = persistedState.weeklyStats.map((e: any) => ({
              ...e,
              focusMinutes: e.focusMinutes ?? 0,
            }));
            delete persistedState.weeklyStats;
          }
          if (persistedState.totalFocusMinutes === undefined) {
            persistedState.totalFocusMinutes = 0;
          }
        }
        return persistedState;
      },
```

**Step 5: Commit**

```bash
git add stores/useAppStore.ts
git commit -m "feat(store): update incrementSession with focusMinutes, dailyHistory 90-day window"
```

---

### Task 4: Update completeSession to pass duration to incrementSession

**Files:**
- Modify: `stores/useAppStore.ts:124-162` (completeSession)

**Step 1: Pass focus duration to incrementSession**

In `completeSession`, line 134, change:
```ts
          get().incrementSession();
```
to:
```ts
          get().incrementSession(getDurationForMode('focus', s));
```

This passes the configured focus duration (in ms) so we know how many minutes were focused.

**Step 2: Commit**

```bash
git add stores/useAppStore.ts
git commit -m "feat(store): pass focus duration to incrementSession for tracking"
```

---

### Task 5: Update existing tests for new incrementSession signature

**Files:**
- Modify: `stores/__tests__/useAppStore.test.ts`

**Step 1: Update all `incrementSession()` calls to pass a duration**

Search for all `incrementSession()` calls in the test file and replace with `incrementSession(1500000)` (25 min = 1,500,000 ms, the classic focus duration).

Also update assertions that reference `weeklyStats` to use `dailyHistory`.

Key changes:

1. Line 246: `useAppStore.getState().incrementSession()` → `useAppStore.getState().incrementSession(1500000)`
2. Line 251: `state.weeklyStats.some(...)` → `state.dailyHistory.some(...)`
3. Line 268: same incrementSession signature change
4. Line 284: same
5. Line 298: `weeklyStats: []` → `dailyHistory: []`
6. Line 301: same incrementSession signature change
7. Lines 516-530: weeklyStats immutability test — update to dailyHistory, entries need `focusMinutes: 0`

For the immutability test (around line 516), update the entry to include `focusMinutes`:
```ts
const originalEntry = { date: today, sessions: 2, focusMinutes: 50 };
```
And change `weeklyStats` references to `dailyHistory`.

**Step 2: Add new test for focusMinutes tracking**

Add after the existing Stats tests:

```ts
  test('incrementSession tracks focusMinutes in dailyHistory and totalFocusMinutes', () => {
    const today = new Date().toISOString().slice(0, 10);
    useAppStore.setState({ todayDate: today, todaySessions: 0, totalFocusMinutes: 0, dailyHistory: [] });

    useAppStore.getState().incrementSession(1500000); // 25 min
    useAppStore.getState().incrementSession(3000000); // 50 min

    const state = useAppStore.getState();
    expect(state.totalFocusMinutes).toBe(75);
    const todayEntry = state.dailyHistory.find((e) => e.date === today);
    expect(todayEntry?.focusMinutes).toBe(75);
    expect(todayEntry?.sessions).toBe(2);
  });
```

**Step 3: Update resetDailyIfNeeded test**

In the `resetDailyIfNeeded` describe block, update `weeklyStats` references to `dailyHistory` and ensure entries have `focusMinutes`.

**Step 4: Run tests**

Run: `npx jest stores/__tests__/useAppStore.test.ts --no-coverage`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add stores/__tests__/useAppStore.test.ts
git commit -m "test(store): update tests for new incrementSession signature and dailyHistory"
```

---

### Task 6: Create StatRow component

**Files:**
- Create: `components/ui/stat-row.tsx`

**Step 1: Create the component**

```tsx
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

interface StatRowProps {
  label: string;
  value: string;
  progress?: number; // 0-1, optional thin progress bar
  progressColor?: string;
  className?: string;
}

export function StatRow({ label, value, progress, progressColor, className }: StatRowProps) {
  return (
    <View className={cn('py-3', className)}>
      <View className="flex-row items-center justify-between">
        <Text className="text-base text-foreground">{label}</Text>
        <Text className="text-base font-semibold text-foreground">{value}</Text>
      </View>
      {progress !== undefined && (
        <View className="mt-2 h-1.5 rounded-full bg-muted">
          <View
            className="h-1.5 rounded-full"
            style={{
              width: `${Math.min(100, Math.max(0, progress * 100))}%`,
              backgroundColor: progressColor ?? '#6366f1',
            }}
          />
        </View>
      )}
    </View>
  );
}
```

**Step 2: Commit**

```bash
git add components/ui/stat-row.tsx
git commit -m "feat(ui): add StatRow component for stats display rows"
```

---

### Task 7: Create ContributionHeatmap component

**Files:**
- Create: `components/ContributionHeatmap.tsx`

**Step 1: Create the component**

```tsx
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { DayStats } from '@/types';

interface ContributionHeatmapProps {
  data: DayStats[];
  days?: number;
  color?: string;
}

const CELL_SIZE = 12;
const CELL_GAP = 3;
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getIntensity(sessions: number): number {
  if (sessions === 0) return 0;
  if (sessions <= 2) return 1;
  if (sessions <= 4) return 2;
  return 3;
}

function getColor(intensity: number, baseColor: string): string {
  switch (intensity) {
    case 0: return 'transparent'; // will use bg-muted via style
    case 1: return `${baseColor}40`; // 25% opacity
    case 2: return `${baseColor}80`; // 50% opacity
    case 3: return baseColor;        // full
    default: return 'transparent';
  }
}

export default function ContributionHeatmap({
  data,
  days = 35,
  color = '#6366f1',
}: ContributionHeatmapProps) {
  // Build a map of date → sessions
  const sessionMap = new Map<string, number>();
  data.forEach((d) => sessionMap.set(d.date, d.sessions));

  // Generate grid: columns = weeks, rows = days of week (Mon=0, Sun=6)
  // Start from (days) ago, fill forward to today
  const today = new Date();
  const cells: { date: string; sessions: number; dayOfWeek: number; weekIndex: number }[] = [];

  // Find the Monday of the week containing (today - days)
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - days);
  // Adjust to Monday (getDay: 0=Sun, 1=Mon, ...)
  const startDow = startDate.getDay();
  const mondayOffset = startDow === 0 ? -6 : 1 - startDow;
  startDate.setDate(startDate.getDate() + mondayOffset);

  let weekIndex = 0;
  const d = new Date(startDate);
  while (d <= today) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dow = d.getDay();
    const dayOfWeek = dow === 0 ? 6 : dow - 1; // Mon=0, Sun=6

    cells.push({
      date: iso,
      sessions: sessionMap.get(iso) ?? 0,
      dayOfWeek,
      weekIndex,
    });

    d.setDate(d.getDate() + 1);
    if (d.getDay() === 1 && d <= today) weekIndex++; // new week on Monday
  }

  const numWeeks = weekIndex + 1;

  return (
    <View>
      <View style={{ flexDirection: 'row' }}>
        {/* Day labels column */}
        <View style={{ marginRight: CELL_GAP, justifyContent: 'space-between' }}>
          {DAY_LABELS.map((label, i) => (
            <View key={i} style={{ height: CELL_SIZE, justifyContent: 'center' }}>
              <Text className="text-[9px] text-muted-foreground">{i % 2 === 0 ? label : ''}</Text>
            </View>
          ))}
        </View>

        {/* Grid */}
        <View style={{ flexDirection: 'row', gap: CELL_GAP }}>
          {Array.from({ length: numWeeks }, (_, wi) => (
            <View key={wi} style={{ gap: CELL_GAP }}>
              {Array.from({ length: 7 }, (_, di) => {
                const cell = cells.find((c) => c.weekIndex === wi && c.dayOfWeek === di);
                const intensity = cell ? getIntensity(cell.sessions) : 0;
                const bgColor = intensity === 0 ? undefined : getColor(intensity, color);

                return (
                  <View
                    key={di}
                    className={intensity === 0 ? 'bg-muted' : undefined}
                    style={{
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      borderRadius: 2,
                      ...(bgColor ? { backgroundColor: bgColor } : {}),
                    }}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {/* Legend */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 8, gap: 4 }}>
        <Text className="text-[10px] text-muted-foreground">Less</Text>
        {[0, 1, 2, 3].map((level) => (
          <View
            key={level}
            className={level === 0 ? 'bg-muted' : undefined}
            style={{
              width: CELL_SIZE,
              height: CELL_SIZE,
              borderRadius: 2,
              ...(level > 0 ? { backgroundColor: getColor(level, color) } : {}),
            }}
          />
        ))}
        <Text className="text-[10px] text-muted-foreground">More</Text>
      </View>
    </View>
  );
}
```

**Step 2: Commit**

```bash
git add components/ContributionHeatmap.tsx
git commit -m "feat(components): add ContributionHeatmap GitHub-style widget"
```

---

### Task 8: Add `formatFocusTime` utility

**Files:**
- Modify: `utils/time.ts`

**Step 1: Add formatFocusTime function**

Add at the end of `utils/time.ts`:

```ts
export function formatFocusTime(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
```

**Step 2: Commit**

```bash
git add utils/time.ts
git commit -m "feat(utils): add formatFocusTime helper"
```

---

### Task 9: Rewrite Stats screen

**Files:**
- Modify: `app/(tabs)/stats.tsx` (complete rewrite)

**Step 1: Rewrite stats.tsx**

Replace the entire file with:

```tsx
import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { useIsDark } from '@/hooks/useIsDark';
import { getModeColor } from '@/constants/colors';
import { getISODate, getLocalISODaysAgo, formatFocusTime } from '@/utils/time';
import { GroupedSection } from '@/components/GroupedSection';
import { StatRow } from '@/components/ui/stat-row';
import ContributionHeatmap from '@/components/ContributionHeatmap';
import { Text } from '@/components/ui/text';

function getStreakText(streak: number): string {
  if (streak === 0) return 'Start today!';
  return `🔥 ${streak} day${streak !== 1 ? 's' : ''}`;
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    days.push(getLocalISODaysAgo(i));
  }
  return days;
}

export default function StatsScreen() {
  const todaySessions = useAppStore((s) => s.todaySessions);
  const dailyGoal = useAppStore((s) => s.dailyGoal);
  const streakDays = useAppStore((s) => s.streakDays);
  const dailyHistory = useAppStore((s) => s.dailyHistory);
  const mode = useAppStore((s) => s.mode);

  const isDark = useIsDark();
  const insets = useSafeAreaInsets();
  const modeColor = getModeColor(mode);
  const goalProgress = dailyGoal > 0 ? todaySessions / dailyGoal : 0;
  const today = getISODate();
  const todayEntry = dailyHistory.find((e) => e.date === today);
  const todayFocusMinutes = todayEntry?.focusMinutes ?? 0;
  const last7Days = getLast7Days();

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}
      >
        <Text className="mb-6 text-2xl font-bold">Stats</Text>

        {/* Today Summary */}
        <GroupedSection title="Today">
          <StatRow
            label="Sessions"
            value={`${todaySessions} / ${dailyGoal}`}
            progress={goalProgress}
            progressColor={modeColor}
          />
          <StatRow
            label="Focus Time"
            value={formatFocusTime(todayFocusMinutes)}
          />
          <StatRow
            label="Streak"
            value={getStreakText(streakDays)}
          />
        </GroupedSection>

        {/* Contribution Heatmap */}
        <GroupedSection title="Last 30 Days">
          <View className="py-3">
            <ContributionHeatmap
              data={dailyHistory}
              days={35}
              color={modeColor}
            />
          </View>
        </GroupedSection>

        {/* This Week Bar Chart */}
        <GroupedSection title="This Week">
          <View className="py-3">
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 }}>
              {last7Days.map((date) => {
                const entry = dailyHistory.find((e) => e.date === date);
                const sessions = entry?.sessions ?? 0;
                const isToday = date === today;
                const maxSessions = Math.max(
                  ...last7Days.map((d) => dailyHistory.find((e) => e.date === d)?.sessions ?? 0),
                  1
                );
                const barHeight = Math.max((sessions / maxSessions) * 80, 4);
                const dayLabel = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'narrow' });

                return (
                  <View key={date} style={{ alignItems: 'center', flex: 1, gap: 8 }}>
                    <Text className="text-xs font-semibold text-muted-foreground">
                      {sessions > 0 ? sessions : ''}
                    </Text>
                    <View
                      style={{
                        width: isToday ? 12 : 10,
                        height: barHeight,
                        borderRadius: 5,
                        backgroundColor: isToday
                          ? modeColor
                          : isDark ? 'rgba(255,255,255,0.15)' : `${modeColor}40`,
                      }}
                    />
                    <Text
                      className={`text-[10px] font-bold ${
                        isToday ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {isToday ? 'Today' : dayLabel}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </GroupedSection>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add app/(tabs)/stats.tsx
git commit -m "feat(stats): redesign screen with shadcn style, heatmap, and summary rows"
```

---

### Task 10: Run all tests and fix any issues

**Step 1: Run full test suite**

Run: `npx jest --no-coverage`
Expected: All tests PASS

**Step 2: Fix any failures**

If tests fail due to `weeklyStats` references in other test files, update them to `dailyHistory`.

**Step 3: Run dev server to visually verify**

Run: `npx expo start --clear`
Check Stats tab — verify:
- Today section shows sessions, focus time, streak
- Heatmap renders (will be mostly empty with no historical data)
- Bar chart shows current week
- Style matches Settings screen (GroupedSection cards)

**Step 4: Final commit if any fixes were needed**

```bash
git add -A
git commit -m "fix: resolve test and compatibility issues from stats redesign"
```

---

## Summary of all changes

| File | Action | Description |
|------|--------|-------------|
| `types/index.ts` | Modify | Add focusMinutes to DayStats, rename weeklyStats→dailyHistory, add totalFocusMinutes |
| `utils/time.ts` | Modify | Add isWithinLastNDays, formatFocusTime |
| `stores/useAppStore.ts` | Modify | Update incrementSession(durationMs), resetDailyIfNeeded, add migration |
| `stores/__tests__/useAppStore.test.ts` | Modify | Update tests for new signature and field names |
| `components/ui/stat-row.tsx` | Create | StatRow display component |
| `components/ContributionHeatmap.tsx` | Create | GitHub-style heatmap widget |
| `app/(tabs)/stats.tsx` | Rewrite | Full shadcn redesign with 3 GroupedSections |
