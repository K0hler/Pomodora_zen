# Stats Screen Redesign — Design Doc

**Date:** 2026-03-08
**Status:** Approved

## Goals

1. Bring Stats screen to shadcn style (consistent with Settings)
2. Expand data model for richer visualizations
3. Add GitHub-style contribution heatmap as the "wow" widget

## Data Model Changes

### DayStats (types/index.ts)

```ts
type DayStats = {
  date: string;         // ISO "YYYY-MM-DD" (existing)
  sessions: number;     // session count (existing)
  focusMinutes: number; // NEW — total focus minutes for the day
};
```

### StatsSlice changes

- Rename `weeklyStats` → `dailyHistory: DayStats[]` (max 90 entries, trimmed on write)
- Add `totalFocusMinutes: number` — lifetime total
- `incrementSession(durationMs: number)` — now accepts session duration, updates focusMinutes in current day entry + totalFocusMinutes

### Migration

Existing `weeklyStats` entries get `focusMinutes: 0` on hydration (backward compat).

## UI Design

All sections use `GroupedSection` (shadcn card style: `bg-card rounded-xl`). No more `GlassCard` on Stats.

### Screen layout (top to bottom)

#### 1. Header
- "Stats" — `text-2xl font-bold`, same as Settings

#### 2. "Today" — GroupedSection
Three rows in one card:

| Row | Left | Right |
|-----|------|-------|
| Sessions | "Sessions" | `4 / 8` + thin progress bar (h-1.5, modeColor) |
| Focus Time | "Focus Time" | `1h 40m` |
| Streak | "Streak" | `🔥 7 days` (or "Start today!" if 0) |

#### 3. "Last 30 Days" — GroupedSection (Heatmap)
GitHub-style contribution grid:
- 7 rows (Mon–Sun) × ~5 columns = last 30–35 days
- Each cell: small rounded square (~12×12px)
- Color intensity by session count:
  - 0 sessions = `bg-muted` (empty)
  - 1–2 = light shade
  - 3–4 = medium shade
  - 5+ = full saturated
- Color = indigo palette (or modeColor)
- Legend below: `Less ▪▪▪▪ More`
- Built with pure `View` + NativeWind classes, no SVG needed

#### 4. "This Week" — GroupedSection (Bar Chart)
- Existing bar chart logic, wrapped in GroupedSection
- 7 bars with day labels, today highlighted with modeColor
- Remove GlassCard wrapper

## Components

### New: `ContributionHeatmap.tsx`
- Props: `data: DayStats[]`, `days?: number` (default 30), `color?: string`
- Pure View-based grid
- Calculates intensity from sessions count

### Modified: `stats.tsx`
- Replace GlassCard with GroupedSection
- Replace Daily Goal Ring with compact "Today" summary rows
- Add ContributionHeatmap
- Wrap bar chart in GroupedSection

### New: `StatRow.tsx` (optional)
- Reusable row for Today section: label + value + optional progress bar
- Similar to ToggleRow but for display

## Dependencies

No new dependencies. Uses existing:
- `react-native-svg` (AnimatedCircle stays available but unused on Stats)
- NativeWind classes
- GroupedSection, Separator from ui/

## What's Removed

- GlassCard usage on Stats screen
- AnimatedCircle (Daily Goal Ring) from Stats screen
- Direct mode-color dependency for streak display
