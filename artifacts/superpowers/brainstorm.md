## Goal
Change the layout of the `DurationWidget` so that the increment (+) and decrement (-) buttons are displayed side-by-side horizontally rather than stacked vertically. Also, remove the purple border styles that currently surround them, aligning the UI with the desired clean look in the target screenshot.

## Constraints
- The component must still function exactly the same (increment/decrement values between min and max).
- Changes must be confined to the presentation of `DurationWidget.tsx` without breaking the props API.
- The UI must adapt smoothly to edge cases like dark/light mode context.

## Known context
- The duration fields are rendered via the `DurationWidget` component in `components/DurationWidget.tsx`.
- The stepper buttons are currently wrapped in a `<View style={{ flexDirection: 'column', ... }}>`.
- The buttons currently have explicit backgrounds (`${accentColor}25`) and borders (`${accentColor}4D`) when active, which resemble "purple borders" if `accentColor` defaults to `#6366f1` (indigo/purple).
- The new design features clean circular buttons placed horizontally.

## Risks
- Accessibility labels and hit targets (min 40x40) for the buttons must remain adequate when placed side-by-side to avoid misclicks.
- Removing borders might reduce discoverability if there isn't sufficient contrast, so we must rely on appropriate neutral background shades.

## Options (2???4)
1. **Flex-row with simplified styling:** Change the wrapping `View`'s `flexDirection` to `'row'` with `gap: 12`. Remove the border completely and switch the background of the buttons to a cleaner, neutral color and adjust `borderRadius` to make them spherical (`borderRadius: 20`).
2. **Pill-shaped unified control:** Combine both buttons into a single pill-shaped container with a divider in the middle (like an iOS stepper). This modifies the visual quite a bit from the "separate circular buttons", but is a common pattern.
3. **Absolute positioning:** Use absolute positioning to place the buttons at the center-right of the card. Not recommended due to potential responsiveness issues.

## Recommendation
Go with **Option 1 (Flex-row with simplified styling)**. Change the stepper buttons layout container to `flexDirection: 'row'`, increase the gap to comfortably fit fingers, and update the button styles to have `borderRadius: 20` (perfect circle for a 40x40 element) with neutral backgrounds (removing the `${accentColor}4D` border) to eliminate the "purple border" while preserving the functional states.

## Acceptance criteria
- `DurationWidget` displays "+" and "-" buttons side-by-side horizontally.
- The purple/accent-colored borders around the increment and decrement buttons are removed.
- The buttons are visually distinct as actionable items but blend perfectly smoothly into the background (e.g. rounded solid shapes).
- The buttons correctly grey out / become disabled when reaching minimum or maximum duration thresholds.
