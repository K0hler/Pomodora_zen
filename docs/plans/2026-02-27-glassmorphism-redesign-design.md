# Glassmorphism UI Redesign

## Goal

Transform Pomodora Zen from a functional but plain UI into a polished glassmorphism design inspired by Zen Timer references. Visual-only changes — no logic, state, or navigation changes.

## Approach

Use `expo-blur` (BlurView) for native glass effects and `expo-linear-gradient` for gradient backgrounds. Both are standard Expo libraries compatible with Expo Go.

## New Dependencies

- `expo-blur` — native backdrop blur for glass cards
- `expo-linear-gradient` — gradient backgrounds

## Color Palette

### Light Mode (Soft Zen)

- Background gradient: `#e0f7f4 -> #f6f8f8 -> #f0f4ff` (diagonal)
- Glass: `rgba(255,255,255,0.4)` + blur(12) + border `rgba(255,255,255,0.3)`
- Primary accent: `#30e8c9` (teal/cyan)
- Text primary: slate-800
- Text secondary: slate-500

### Dark Mode (Night Zen)

- Background gradient: radial `#1e1b4b -> #0f172a -> #020617`
- Orbs: indigo-500, purple-900, cyan-900 (absolute positioned, blurred, opacity 0.3-0.4)
- Glass: `rgba(25,27,38,0.6)` + blur(16) + border `rgba(255,255,255,0.08)`
- Primary: `#2DD4BF` (teal)
- Accent: `#A78BFA` (violet)
- Neon glow: `box-shadow 0 0 15px` on active elements
- Text primary: white
- Text secondary: `rgba(255,255,255,0.5)`

## New Components

### GlassCard

Reusable glass container wrapping BlurView with theme-aware overlay and border.

Props: `intensity?`, `className?`, `children`

### GradientBackground

Full-screen wrapper providing LinearGradient background + orbs in dark mode.

Props: `children`

## Screen Changes

### Timer Screen

- Background: solid -> GradientBackground
- Time display: plain text -> glow-text effect (text-shadow cyan in dark, subtle in light)
- Progress ring: solid stroke -> gradient stroke (cyan->violet) with drop-shadow glow
- Mode label: plain text -> uppercase tracking-widest, font-light
- Session label: add "Session X of 4" subtitle
- Controls: solid circles -> neon-button style (translucent bg + glow border)
- Cycle dots: add glow on active dots
- Duration info: show current focus/rest duration in glass cards below ring (read-only, like reference)

### Stats Screen

- Background: solid -> GradientBackground
- Summary: add 2-column glass cards (Total Focus hours, Sessions count) with trend indicators
- Streak: wrap in GlassCard
- Daily goal ring: gradient stroke + glow (reuse updated AnimatedCircle)
- Weekly stats: table rows -> vertical bar chart in GlassCard (7 bars, glow on current day)

### Settings Screen

- Background: solid -> GradientBackground
- SettingsSection: plain surface -> GlassCard wrapper
- Preset chips: solid buttons -> glass + active-glow border
- Sound chips: same treatment
- Theme chips: same treatment
- Stepper buttons: glass circles with glow icons
- Switches: use primary color for track

### Tab Bar

- Solid background -> BlurView glass-nav style
- Translucent background + thin border-top
- Active icon color matches primary accent

## Modified Components

| Component | Change |
|-----------|--------|
| `AnimatedCircle` | Gradient stroke via SVG linearGradient + drop-shadow filter |
| `TimerControls` | Neon-button style: translucent bg, glow border, glow icons |
| `CycleDots` | Glow shadow on active dots |
| `Stepper` | Glass buttons with glow icons |
| `SettingsSection` | Wrap content in GlassCard |
| `colors.ts` | Complete rewrite with new palette |
| `(tabs)/_layout.tsx` | Glass tab bar styling |
| `_layout.tsx` | Wrap in GradientBackground |

## Typography

- Timer time: font-extralight, text-5xl, glow effect
- Mode title: font-light, text-2xl
- Section labels: uppercase, tracking-widest, text-xs, font-bold
- Body: text-base, font-medium

## Animation Enhancements

- Keep existing: pulse near-end, color transition on mode change
- Add: subtle glow pulse on ring stroke during running state
- Keep: withTiming on progress ring

## Not Changing

- Navigation structure (3 tabs: Timer / Stats / Settings)
- Zustand store, slices, persistence
- Timer engine (useTimer hook)
- Notification logic
- Sound/haptics logic
- Accessibility features (announcements, roles, labels)
- Test structure
