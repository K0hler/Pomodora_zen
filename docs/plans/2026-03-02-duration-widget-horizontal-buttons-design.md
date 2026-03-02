# Design: DurationWidget horizontal neumorphic buttons

**Date:** 2026-03-02
**Component:** `components/DurationWidget.tsx`
**Scope:** Styling only — no API or logic changes

## Goal

Rearrange DurationWidget stepper buttons from vertical (column) to horizontal (row), replace accent-colored bordered squares with clean neumorphic circles.

## Current state

- Buttons stacked vertically (`flexDirection: 'column'`), `+` on top, `-` below
- Rounded squares (`borderRadius: 12`) with accent-colored borders (`${accentColor}4D`) and semi-transparent accent backgrounds (`${accentColor}25`)

## Target state (per approved screenshots)

- Buttons side-by-side horizontally, `-` on left, `+` on right
- Circular (`borderRadius: 20` for 40×40), white with subtle shadow (neumorphic)
- No accent-colored borders or backgrounds on buttons
- Icon color: neutral dark gray

## Changes

### 1. Button container layout
- `flexDirection: 'column'` → `'row'`
- `gap: 8` → `gap: 12`

### 2. Button order
- Swap: decrement (`-`) renders first (left), increment (`+`) renders second (right)

### 3. Active button style
- `borderRadius: 12` → `20` (perfect circle)
- Remove `borderWidth` and `borderColor` entirely
- `backgroundColor`:
  - Light: `rgba(255,255,255,0.85)`
  - Dark: `rgba(255,255,255,0.1)`
- Add shadow: `shadowColor: '#000'`, `shadowOffset: {width: 0, height: 2}`, `shadowOpacity: 0.08`, `shadowRadius: 4`, `elevation: 2`
- Icon color:
  - Light: `#475569` (slate-600)
  - Dark: `#cbd5e1` (slate-300)

### 4. Disabled button style
- `backgroundColor: rgba(148,163,184,0.08)`
- No shadow (`elevation: 0`)
- Icon color: unchanged (`mutedColor`)

## Not changed
- Props interface (`DurationWidgetProps`)
- Title, subtitle, value display
- `canIncrease` / `canDecrease` logic
- Accessibility labels and roles
- Hit target size (remains 40×40)

## Acceptance criteria
- Buttons render horizontally: `-` left, `+` right
- No accent-colored borders visible on buttons
- Buttons appear as neumorphic white circles in light mode
- Buttons correctly disable at min/max thresholds
- Dark mode adapts appropriately
