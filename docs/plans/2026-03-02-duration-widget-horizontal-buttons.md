# DurationWidget Horizontal Neumorphic Buttons — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rearrange DurationWidget stepper buttons to horizontal layout with neumorphic circle styling.

**Architecture:** Single-file styling change in `components/DurationWidget.tsx`. No logic, API, or test changes. Visual verification only.

**Tech Stack:** React Native, Expo, TypeScript

---

### Task 1: Swap button order and change layout direction

**Files:**
- Modify: `components/DurationWidget.tsx:97` (stepper container and button JSX)

**Step 1: Change container flexDirection and swap button order**

In the stepper container (line 97), change `flexDirection: 'column'` to `'row'` and `gap: 8` to `gap: 12`.

Then swap the two `<Pressable>` blocks so that the **decrement** button (`name="remove"`) renders **before** the **increment** button (`name="add"`).

```tsx
{/* Right side: stepper buttons */}
<View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
  {/* Decrement button (left) */}
  <Pressable
    onPress={canDecrease ? onDecrement : undefined}
    disabled={!canDecrease}
    accessibilityLabel={`Decrease ${title}`}
    accessibilityRole="button"
    style={{
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 20,
      backgroundColor: canDecrease
        ? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.85)')
        : 'rgba(148,163,184,0.08)',
      ...(canDecrease ? {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
      } : {
        elevation: 0,
      }),
    }}
  >
    <Ionicons
      name="remove"
      size={22}
      color={canDecrease ? (isDark ? '#cbd5e1' : '#475569') : mutedColor}
    />
  </Pressable>

  {/* Increment button (right) */}
  <Pressable
    onPress={canIncrease ? onIncrement : undefined}
    disabled={!canIncrease}
    accessibilityLabel={`Increase ${title}`}
    accessibilityRole="button"
    style={{
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 20,
      backgroundColor: canIncrease
        ? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.85)')
        : 'rgba(148,163,184,0.08)',
      ...(canIncrease ? {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
      } : {
        elevation: 0,
      }),
    }}
  >
    <Ionicons
      name="add"
      size={22}
      color={canIncrease ? (isDark ? '#cbd5e1' : '#475569') : mutedColor}
    />
  </Pressable>
</View>
```

Key changes from current code:
- `flexDirection: 'column'` → `'row'`, `gap: 8` → `gap: 12`
- Decrement button moved before increment button
- `borderRadius: 12` → `20` (perfect circle)
- Removed `borderWidth` and `borderColor` properties
- `backgroundColor` changed from accent-based to white/neutral
- Added neumorphic shadow (`shadowColor`, `shadowOffset`, `shadowOpacity`, `shadowRadius`, `elevation`)
- Icon `color` changed from `accentColor` to neutral slate (`#475569` light / `#cbd5e1` dark)
- Disabled state: transparent bg, no shadow

**Step 2: Verify visually**

Run: `npx expo start --clear`

Check on device/simulator:
- [ ] Buttons render horizontally: `-` left, `+` right
- [ ] Buttons are white circles with subtle shadow (light mode)
- [ ] No purple/accent borders visible
- [ ] Disabled buttons are dimmed, no shadow
- [ ] Dark mode: buttons have dark circle bg with light icons
- [ ] Hit targets still comfortable (40×40)

**Step 3: Commit**

```bash
git add components/DurationWidget.tsx
git commit -m "style: horizontal neumorphic stepper buttons in DurationWidget"
```
