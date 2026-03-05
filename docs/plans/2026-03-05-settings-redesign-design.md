# Settings Screen Redesign — shadcn/RNR Style

**Date:** 2026-03-05
**Status:** Approved

## Goal

Redesign the Settings screen to use a clean shadcn-style UI with React Native Reusables (RNR) components, removing glassmorphism from settings (kept only on tab bar).

## What Changes

### Removed from Settings
- **Presets block** (Classic/Short Sprint/Deep Work/Custom) — now on Timer screen
- **Timer Durations block** (Focus/Short Break/Long Break steppers) — now on Timer screen
- **GlassCard / SettingsSection wrappers** — replaced with grouped rows

### Remaining Sections (3)
1. **Sound & Haptics** — completion sound select, sound/vibration/notifications toggles
2. **Goals** — daily goal select (1–12 sessions)
3. **Appearance** — theme select (System/Light/Dark)

## Visual Style: iOS-Grouped Rows

```
SOUND & HAPTICS

╭─────────────────────────────────────╮
│ Completion Sound         Bell    ▾  │
├─────────────────────────────────────┤
│ Sound                         [ON]  │
├─────────────────────────────────────┤
│ Vibration                     [ON]  │
├─────────────────────────────────────┤
│ Notifications                [OFF]  │
╰─────────────────────────────────────╯

GOALS

╭─────────────────────────────────────╮
│ Daily Goal            8 sessions ▾  │
╰─────────────────────────────────────╯

APPEARANCE

╭─────────────────────────────────────╮
│ Theme                    System  ▾  │
╰─────────────────────────────────────╯
```

- `bg-card` background on group, `rounded-xl` on container
- `Separator` between rows within a group
- Section titles: muted, uppercase, tracking-wider (existing style)
- No blur, no GlassCard

## Component Mapping

| Row | Type | RNR Component |
|---|---|---|
| Completion Sound | Label + Select | `Select` from RNR |
| Sound | Label + Switch | `ToggleRow` (existing) |
| Vibration | Label + Switch | `ToggleRow` |
| Notifications | Label + Switch | `ToggleRow` |
| Daily Goal | Label + Select (1–12) | `Select` from RNR |
| Theme | Label + Select | `Select` from RNR |

## New Component

**`GroupedSection`** — wraps children in `bg-card rounded-xl` with a muted section title above. Adds `Separator` between children automatically.

## Components No Longer Used in Settings
- `OptionPills` — removed from this screen (still used elsewhere if needed)
- `Stepper` — removed from this screen (used on Timer screen)
- `GlassCard` / `SettingsSection` — replaced by `GroupedSection`

## Glassmorphism
Stays **only on tab bar** — no changes to `app/(tabs)/_layout.tsx`.
