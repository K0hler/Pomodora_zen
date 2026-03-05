# React Native Reusables Integration Design

**Date**: 2026-03-03
**Approach**: Hybrid — shadcn/ui components as base primitives + glassmorphism aesthetic preserved

## Goal

Integrate React Native Reusables (RNR) as the standardized UI component kit for Pomodora Zen. RNR components become the **primitive layer** that glassmorphism styling wraps or extends. This gives us:

- Accessible, well-tested base components (Radix Primitives)
- shadcn/ui design tokens via CSS variables
- Consistent component API across the app
- Glassmorphism preserved as the visual layer on top

## Architecture Decision

### What Changes
- **New primitive layer**: `components/ui/` — RNR components (Button, Switch, Select, Dialog, Card, Separator, Label, Text, Progress)
- **CSS variable theming**: `global.css` gets HSL design tokens mapped to our existing color palette
- **Tailwind config**: Extended with semantic color tokens (`primary`, `secondary`, `muted`, etc.)
- **Root layout**: Add `PortalHost` for modals/dialogs
- **New dependencies**: `tailwindcss-animate`, `class-variance-authority`, `clsx`, `tailwind-merge`, `@rn-primitives/portal` + per-component primitives

### What Stays
- `GlassCard` — remains as-is, becomes a styled wrapper that can contain RNR components
- `AnimatedCircle` — unique SVG animation, no RNR equivalent
- `CycleDots` — custom indicator, no RNR equivalent
- `LottiePlayPause` — Lottie animation, no RNR equivalent
- `SessionCompleteOverlay` — confetti overlay, no RNR equivalent
- `GradientBackground` — theme gradient, no RNR equivalent
- `constants/colors.ts` — stays for dynamic runtime colors (mode accents, glow)
- Timer engine, state management, routing — untouched

### Hybrid Strategy: Glass + shadcn

RNR components provide **behavior and accessibility**. Our glassmorphism provides **visual style**:

```
RNR Card (base structure, padding, border)
  + GlassCard wrapper (blur, glow, transparency)
    = Glass-styled card with proper semantics
```

For Settings screen, RNR components (Switch, Select, Separator, Label) will use the CSS variable tokens directly, styled to feel cohesive with the glass aesthetic via `cn()` class merging.

## Color Token Mapping

Map existing `constants/colors.ts` values to RNR CSS variable tokens in `global.css`:

| CSS Variable | Light Value | Dark Value | Source |
|---|---|---|---|
| `--background` | white (gradient bg) | slate-950 (gradient bg) | App background |
| `--foreground` | slate-800 `#1e293b` | white `#ffffff` | `COLORS.text` |
| `--card` | `rgba(255,255,255,0.55)` | `rgba(25,27,38,0.6)` | `COLORS.glass` |
| `--primary` | indigo-500 `#6366f1` | violet-400 `#A78BFA` | `COLORS.accent` |
| `--secondary` | slate-100 | slate-800 | Neutral surfaces |
| `--muted` | slate-200 | slate-700 | `COLORS.muted` area |
| `--muted-foreground` | slate-500 `#64748b` | white/50% | `COLORS.textSecondary` |
| `--border` | `rgba(255,255,255,0.5)` | `rgba(255,255,255,0.08)` | `COLORS.border` |
| `--ring` | indigo-500 | violet-400 | Focus ring color |
| `--destructive` | red-500 | red-400 | Error/reset actions |

Note: Mode-specific accent colors (focus=indigo, shortBreak=green, longBreak=teal) remain **runtime-dynamic** via inline styles — they don't map to CSS variables.

## Components to Integrate

### Phase 1: Foundation (no visual changes)
1. **Utility `cn()`** — `lib/utils.ts` (clsx + tailwind-merge)
2. **CSS variables** in `global.css` — design tokens
3. **Tailwind config** — semantic color extensions
4. **PortalHost** in root layout
5. **`components.json`** — shadcn config
6. Install base deps: `tailwindcss-animate`, `class-variance-authority`, `clsx`, `tailwind-merge`, `@rn-primitives/portal`

### Phase 2: Base Components
7. **Text** (`components/ui/text.tsx`) — styled Text with Tailwind
8. **Button** (`components/ui/button.tsx`) — variants: default, secondary, outline, ghost, destructive
9. **Card** (`components/ui/card.tsx`) — base card primitive
10. **Separator** (`components/ui/separator.tsx`) — section dividers
11. **Label** (`components/ui/label.tsx`) — form labels

### Phase 3: Form Components (Settings screen)
12. **Switch** (`components/ui/switch.tsx`) — replace custom ToggleRow's RN Switch
13. **Select** (`components/ui/select.tsx`) — replace preset picker, sound picker
14. **Dialog / AlertDialog** (`components/ui/dialog.tsx`, `alert-dialog.tsx`) — confirmations

### Phase 4: Settings Screen Rebuild
15. Refactor `app/(tabs)/settings.tsx` to use RNR components
16. Replace inline Pressable pills with Button variants
17. Replace custom Switch with RNR Switch
18. Replace custom preset/sound selectors with RNR Select
19. Add reset confirmation AlertDialog
20. Wrap sections with Card + GlassCard hybrid

### Phase 5: Polish & Propagation
21. Update TimerControls to use RNR Button (preserve animation)
22. Review Stats screen for applicable components
23. Verify dark mode consistency
24. Test accessibility (screen reader, focus order)

## Dependencies to Install

```bash
npx expo install tailwindcss-animate class-variance-authority clsx tailwind-merge @rn-primitives/portal @rn-primitives/switch @rn-primitives/select @rn-primitives/dialog @rn-primitives/alert-dialog @rn-primitives/separator @rn-primitives/label @rn-primitives/types
```

## Risks & Mitigations

| Risk | Mitigation |
|---|---|
| RN 0.81.5 / Expo 54 compatibility with @rn-primitives | Check peer deps before install; pin versions if needed |
| CSS variable HSL format vs existing hex/rgba colors | Map carefully; keep `constants/colors.ts` for dynamic runtime colors |
| PortalHost conflicts with @gorhom/bottom-sheet | They use different portal systems — should coexist |
| Glassmorphism blur not supported on all Android devices | Already handled — this doesn't change |
| Increased bundle size from Radix primitives | Only install primitives we actually use (switch, select, dialog) |

## Out of Scope

- Replacing AnimatedCircle, CycleDots, or other unique animation components
- Changing the timer engine or state management
- Modifying the routing structure
- Adding new screens or features
- Web support optimization
