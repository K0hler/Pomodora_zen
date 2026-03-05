# React Native Reusables Integration — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Integrate React Native Reusables (RNR) as the standardized UI primitive layer, keeping glassmorphism aesthetics, and rebuild the Settings screen on RNR components.

**Architecture:** RNR components live in `components/ui/`. They use CSS variable design tokens in `global.css` mapped to the existing color palette. Glassmorphism layer (`GlassCard`, `GradientBackground`) wraps RNR primitives. `PortalHost` added to root layout enables modals/dialogs.

**Tech Stack:** React Native 0.81, Expo SDK 54, NativeWind 4, Tailwind 3.4, React Native Reusables (@rn-primitives/*), class-variance-authority, clsx, tailwind-merge

**Design doc:** `docs/plans/2026-03-03-rnr-integration-design.md`

---

## Task 1: Install RNR Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install base utilities**

```bash
npx expo install class-variance-authority clsx tailwind-merge tailwindcss-animate @rn-primitives/portal @rn-primitives/types @rn-primitives/slot
```

**Step 2: Install component primitives**

```bash
npx expo install @rn-primitives/switch @rn-primitives/select @rn-primitives/dialog @rn-primitives/alert-dialog @rn-primitives/separator @rn-primitives/label @rn-primitives/toggle-group
```

**Step 3: Verify installation**

```bash
npx expo start --clear
```

Expected: Dev server starts without errors.

**Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install React Native Reusables dependencies"
```

---

## Task 2: Create `cn()` Utility

**Files:**
- Create: `lib/utils.ts`

**Step 1: Create the utility file**

```ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**Step 2: Verify TypeScript resolves the import**

Open any file and add a temporary `import { cn } from '@/lib/utils';` — no TS error should appear. Remove after verification.

**Step 3: Commit**

```bash
git add lib/utils.ts
git commit -m "feat: add cn() utility for className merging"
```

---

## Task 3: Add CSS Variable Design Tokens to `global.css`

**Files:**
- Modify: `global.css`

**Step 1: Replace global.css with design tokens**

The HSL values below are mapped from `constants/colors.ts`. RNR components reference these via `hsl(var(--primary))` etc.

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 213 31% 17%;
    --card: 0 0% 100%;
    --card-foreground: 213 31% 17%;
    --popover: 0 0% 100%;
    --popover-foreground: 213 31% 17%;
    --primary: 239 84% 67%;
    --primary-foreground: 0 0% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 213 31% 17%;
    --muted: 210 40% 96%;
    --muted-foreground: 215 16% 47%;
    --accent: 210 40% 96%;
    --accent-foreground: 213 31% 17%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 98%;
    --border: 214 32% 91%;
    --input: 214 32% 91%;
    --ring: 239 84% 67%;
    --radius: 0.625rem;
  }

  .dark:root {
    --background: 232 33% 12%;
    --foreground: 0 0% 100%;
    --card: 232 33% 12%;
    --card-foreground: 0 0% 100%;
    --popover: 232 33% 12%;
    --popover-foreground: 0 0% 100%;
    --primary: 263 70% 76%;
    --primary-foreground: 0 0% 9%;
    --secondary: 215 25% 20%;
    --secondary-foreground: 0 0% 100%;
    --muted: 215 25% 20%;
    --muted-foreground: 0 0% 50%;
    --accent: 215 25% 20%;
    --accent-foreground: 0 0% 100%;
    --destructive: 0 71% 59%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 15%;
    --input: 0 0% 15%;
    --ring: 263 70% 76%;
  }
}
```

**Color mapping rationale:**
- `--primary` light = indigo-500 (#6366f1) = `239 84% 67%` — matches `COLORS.accent.light`
- `--primary` dark = violet-400 (#A78BFA) = `263 70% 76%` — matches `COLORS.accent.dark`
- `--foreground` light = slate-800 (#1e293b) = `213 31% 17%` — matches `COLORS.text.light`
- `--muted-foreground` light = slate-500 (#64748b) = `215 16% 47%` — matches `COLORS.textSecondary.light`
- `--background` dark = approximate of `rgba(25,27,38)` = `232 33% 12%`
- `--destructive` = red-500 for reset/delete confirmations

**Step 2: Verify app starts with tokens**

```bash
npx expo start --clear
```

Expected: No visual changes yet — tokens are defined but not consumed.

**Step 3: Commit**

```bash
git add global.css
git commit -m "feat: add CSS variable design tokens for RNR theming"
```

---

## Task 4: Extend Tailwind Config with Semantic Colors

**Files:**
- Modify: `tailwind.config.js`

**Step 1: Update tailwind.config.js**

```js
const { hairlineWidth } = require('nativewind/theme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{tsx,ts}', './components/**/*.{tsx,ts}', './lib/**/*.{tsx,ts}'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
```

Key changes from current config:
- Added `lib/**/*.{tsx,ts}` to `content` paths
- Added all semantic color tokens referencing CSS variables
- Added `hairlineWidth` from `nativewind/theme`
- Added `tailwindcss-animate` plugin

**Step 2: Clear cache and verify**

```bash
npx expo start --clear
```

Expected: App starts normally. Existing Tailwind classes still work. New classes like `bg-primary` now resolve.

**Step 3: Commit**

```bash
git add tailwind.config.js
git commit -m "feat: extend tailwind config with RNR semantic color tokens"
```

---

## Task 5: Add PortalHost to Root Layout

**Files:**
- Modify: `app/_layout.tsx`

**Step 1: Add PortalHost import and component**

Add import at the top of `app/_layout.tsx`:
```ts
import { PortalHost } from '@rn-primitives/portal';
```

In the main return block (line ~83-92), add `<PortalHost />` after `<StatusBar>`:

```tsx
return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GradientBackground>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
        <StatusBar style="auto" />
        <PortalHost />
      </GradientBackground>
    </GestureHandlerRootView>
  );
```

**Step 2: Verify app renders correctly**

```bash
npx expo start --clear
```

Expected: App renders exactly as before. PortalHost is invisible until a portal consumer (Dialog, Select) mounts.

**Step 3: Commit**

```bash
git add app/_layout.tsx
git commit -m "feat: add PortalHost to root layout for RNR modals"
```

---

## Task 6: Create `components.json` (shadcn Config)

**Files:**
- Create: `components.json`

**Step 1: Create the config file in project root**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "global.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

**Step 2: Commit**

```bash
git add components.json
git commit -m "chore: add components.json shadcn config"
```

---

## Task 7: Create RNR Text Component

**Files:**
- Create: `components/ui/text.tsx`

This is the base Text primitive used by all other RNR components.

**Step 1: Create the component**

```tsx
import * as Slot from '@rn-primitives/slot';
import { SlottableTextProps, TextRef } from '@rn-primitives/types';
import * as React from 'react';
import { Text as RNText } from 'react-native';
import { cn } from '@/lib/utils';

const TextClassContext = React.createContext<string | undefined>(undefined);

const Text = React.forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const textClass = React.useContext(TextClassContext);
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        className={cn('text-base text-foreground web:select-text', textClass, className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Text.displayName = 'Text';

export { Text, TextClassContext };
```

**Step 2: Verify import resolves**

```ts
import { Text } from '@/components/ui/text';
```

No TS errors.

**Step 3: Commit**

```bash
git add components/ui/text.tsx
git commit -m "feat: add RNR Text component"
```

---

## Task 8: Create RNR Button Component

**Files:**
- Create: `components/ui/button.tsx`

**Step 1: Create the component**

```tsx
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Pressable } from 'react-native';
import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'group flex items-center justify-center rounded-md web:ring-offset-background web:transition-colors web:focus-visible:outline-none web:focus-visible:ring-2 web:focus-visible:ring-ring web:focus-visible:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-primary web:hover:opacity-90 active:opacity-90',
        destructive: 'bg-destructive web:hover:opacity-90 active:opacity-90',
        outline:
          'border border-input bg-background web:hover:bg-accent web:hover:text-accent-foreground active:bg-accent',
        secondary: 'bg-secondary web:hover:opacity-80 active:opacity-80',
        ghost: 'web:hover:bg-accent web:hover:text-accent-foreground active:bg-accent',
        link: 'web:underline-offset-4 web:hover:underline web:focus:underline',
      },
      size: {
        default: 'h-10 px-4 py-2 native:h-12 native:px-5 native:py-3',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8 native:h-14',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const buttonTextVariants = cva('web:whitespace-nowrap text-sm native:text-base font-medium text-foreground', {
  variants: {
    variant: {
      default: 'text-primary-foreground',
      destructive: 'text-destructive-foreground',
      outline: 'group-active:text-accent-foreground',
      secondary: 'text-secondary-foreground group-active:text-secondary-foreground',
      ghost: 'group-active:text-accent-foreground',
      link: 'text-primary group-active:underline',
    },
    size: {
      default: '',
      sm: '',
      lg: 'native:text-lg',
      icon: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

type ButtonProps = React.ComponentPropsWithoutRef<typeof Pressable> &
  VariantProps<typeof buttonVariants> & {
    textClass?: string;
  };

const Button = React.forwardRef<React.ElementRef<typeof Pressable>, ButtonProps>(
  ({ className, variant, size, textClass, ...props }, ref) => {
    return (
      <TextClassContext.Provider
        value={cn(
          props.disabled && 'web:pointer-events-none',
          buttonTextVariants({ variant, size }),
          textClass
        )}
      >
        <Pressable
          className={cn(
            props.disabled && 'opacity-50 web:pointer-events-none',
            buttonVariants({ variant, size, className })
          )}
          ref={ref}
          role="button"
          {...props}
        />
      </TextClassContext.Provider>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
```

**Step 2: Commit**

```bash
git add components/ui/button.tsx
git commit -m "feat: add RNR Button component with variants"
```

---

## Task 9: Create RNR Separator Component

**Files:**
- Create: `components/ui/separator.tsx`

**Step 1: Create the component**

```tsx
import * as React from 'react';
import { View } from 'react-native';
import { cn } from '@/lib/utils';

const Separator = React.forwardRef<
  React.ElementRef<typeof View>,
  React.ComponentPropsWithoutRef<typeof View> & {
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
  }
>(({ className, orientation = 'horizontal', decorative = true, ...props }, ref) => (
  <View
    ref={ref}
    role={decorative ? 'none' : 'separator'}
    accessibilityValue={{ text: orientation }}
    className={cn(
      'shrink-0 bg-border',
      orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
      className
    )}
    {...props}
  />
));
Separator.displayName = 'Separator';

export { Separator };
```

**Step 2: Commit**

```bash
git add components/ui/separator.tsx
git commit -m "feat: add RNR Separator component"
```

---

## Task 10: Create RNR Label Component

**Files:**
- Create: `components/ui/label.tsx`

**Step 1: Create the component**

```tsx
import * as LabelPrimitive from '@rn-primitives/label';
import * as React from 'react';
import { cn } from '@/lib/utils';

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Text>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Text>
>(({ className, onPress, onLongPress, onPressIn, onPressOut, ...props }, ref) => (
  <LabelPrimitive.Root
    className="web:cursor-default"
    onPress={onPress}
    onLongPress={onLongPress}
    onPressIn={onPressIn}
    onPressOut={onPressOut}
  >
    <LabelPrimitive.Text
      ref={ref}
      className={cn(
        'text-sm text-foreground native:text-base font-medium leading-none web:peer-disabled:cursor-not-allowed web:peer-disabled:opacity-70',
        className
      )}
      {...props}
    />
  </LabelPrimitive.Root>
));
Label.displayName = 'LabelText';

export { Label };
```

**Step 2: Commit**

```bash
git add components/ui/label.tsx
git commit -m "feat: add RNR Label component"
```

---

## Task 11: Create RNR Switch Component

**Files:**
- Create: `components/ui/switch.tsx`

**Step 1: Create the component**

```tsx
import * as SwitchPrimitive from '@rn-primitives/switch';
import * as React from 'react';
import { Platform } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import { cn } from '@/lib/utils';

const SwitchWeb = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    className={cn(
      'peer flex-row h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      props.checked ? 'bg-primary' : 'bg-input',
      props.disabled && 'cursor-not-allowed opacity-50',
      className
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-md shadow-foreground/5 ring-0 transition-transform',
        props.checked ? 'translate-x-5' : 'translate-x-0'
      )}
    />
  </SwitchPrimitive.Root>
));
SwitchWeb.displayName = 'SwitchWeb';

const RGB_COLORS = {
  light: {
    primary: 'rgb(99, 102, 241)',   // indigo-500
    input: 'rgb(228, 228, 231)',    // zinc-200
  },
  dark: {
    primary: 'rgb(167, 139, 250)',  // violet-400
    input: 'rgb(63, 63, 70)',       // zinc-700
  },
} as const;

const SwitchNative = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> & {
    isDark?: boolean;
  }
>(({ className, isDark = false, ...props }, ref) => {
  const translateX = useDerivedValue(() => (props.checked ? 18 : 0));
  const colors = isDark ? RGB_COLORS.dark : RGB_COLORS.light;

  const animatedRootStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      translateX.value,
      [0, 18],
      [colors.input, colors.primary]
    ),
  }));

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(translateX.value, { duration: 200 }) }],
  }));

  return (
    <Animated.View
      style={animatedRootStyle}
      className={cn('h-8 w-[46px] rounded-full', props.disabled && 'opacity-50')}
    >
      <SwitchPrimitive.Root
        className={cn(
          'flex-row h-8 w-[46px] shrink-0 items-center rounded-full border-2 border-transparent',
          className
        )}
        {...props}
        ref={ref}
      >
        <Animated.View style={animatedThumbStyle}>
          <SwitchPrimitive.Thumb
            className="h-7 w-7 rounded-full bg-background shadow-md shadow-foreground/5 ring-0"
          />
        </Animated.View>
      </SwitchPrimitive.Root>
    </Animated.View>
  );
});
SwitchNative.displayName = 'SwitchNative';

const Switch = Platform.select({
  web: SwitchWeb,
  default: SwitchNative,
});

export { Switch };
```

**Step 2: Quick visual test**

Replace one `<Switch>` in `settings.tsx` with RNR Switch temporarily to verify it renders. Revert after.

**Step 3: Commit**

```bash
git add components/ui/switch.tsx
git commit -m "feat: add RNR Switch component with native animation"
```

---

## Task 12: Create RNR Select Component

**Files:**
- Create: `components/ui/select.tsx`

**Step 1: Create the component**

```tsx
import * as SelectPrimitive from '@rn-primitives/select';
import * as React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { cn } from '@/lib/utils';

type Option = SelectPrimitive.Option;

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      'flex flex-row h-10 native:h-12 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground web:ring-offset-background web:focus:outline-none web:focus:ring-2 web:focus:ring-ring web:focus:ring-offset-2 [&>span]:line-clamp-1',
      props.disabled && 'web:cursor-not-allowed opacity-50',
      className
    )}
    {...props}
  >
    <>{children}</>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content> & { portalHost?: string }
>(({ className, children, position = 'popper', portalHost, ...props }, ref) => {
  const { open } = SelectPrimitive.useRootContext();

  return (
    <SelectPrimitive.Portal hostName={portalHost}>
      <SelectPrimitive.Overlay style={Platform.OS !== 'web' ? StyleSheet.absoluteFill : undefined}>
        <Animated.View entering={FadeIn} exiting={FadeOut}>
          <SelectPrimitive.Content
            ref={ref}
            className={cn(
              'relative z-50 max-h-96 min-w-[8rem] rounded-md border border-border bg-popover shadow-md shadow-foreground/10 py-2 px-1',
              position === 'popper' &&
                'web:data-[side=bottom]:translate-y-1 web:data-[side=left]:-translate-x-1 web:data-[side=right]:translate-x-1 web:data-[side=top]:-translate-y-1',
              open ? 'web:zoom-in-95 web:animate-in web:fade-in-0' : 'web:zoom-out-95 web:animate-out web:fade-out-0',
              className
            )}
            position={position}
            {...props}
          >
            <SelectPrimitive.Viewport
              className={cn(
                'p-1',
                position === 'popper' &&
                  'max-h-[var(--radix-select-content-available-height)]'
              )}
            >
              {children}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </Animated.View>
      </SelectPrimitive.Overlay>
    </SelectPrimitive.Portal>
  );
});
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      'relative flex w-full web:cursor-default flex-row items-center rounded-sm py-1.5 native:py-2 pl-8 pr-2 web:select-none web:hover:bg-accent/50 active:bg-accent web:outline-none web:focus:bg-accent',
      props.disabled && 'web:pointer-events-none opacity-50',
      className
    )}
    {...props}
  >
    <View className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <View className="h-2 w-2 rounded-full bg-primary" />
      </SelectPrimitive.ItemIndicator>
    </View>
    <SelectPrimitive.ItemText className="text-sm native:text-base text-popover-foreground" />
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('py-1.5 native:pb-2 pl-8 pr-2 text-sm native:text-base text-popover-foreground font-semibold', className)}
    {...props}
  />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-muted', className)}
    {...props}
  />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type Option,
};
```

**Step 2: Commit**

```bash
git add components/ui/select.tsx
git commit -m "feat: add RNR Select component"
```

---

## Task 13: Create RNR AlertDialog Component

**Files:**
- Create: `components/ui/alert-dialog.tsx`

**Step 1: Create the component**

```tsx
import * as AlertDialogPrimitive from '@rn-primitives/alert-dialog';
import * as React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { cn } from '@/lib/utils';
import { buttonTextVariants, buttonVariants } from '@/components/ui/button';
import { TextClassContext } from '@/components/ui/text';

const AlertDialog = AlertDialogPrimitive.Root;
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
const AlertDialogPortal = AlertDialogPrimitive.Portal;

const AlertDialogOverlay = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay> & {
    portalHost?: string;
  }
>(({ className, portalHost, ...props }, ref) => {
  const { open } = AlertDialogPrimitive.useRootContext();
  return (
    <AlertDialogPortal hostName={portalHost}>
      <AlertDialogPrimitive.Overlay
        style={Platform.OS !== 'web' ? StyleSheet.absoluteFill : undefined}
        className={cn(
          'z-50 flex items-end justify-center bg-black/60 p-2',
          open ? 'web:animate-in web:fade-in-0' : 'web:animate-out web:fade-out-0',
          className
        )}
        {...props}
        ref={ref}
      />
    </AlertDialogPortal>
  );
});
AlertDialogOverlay.displayName = 'AlertDialogOverlay';

const AlertDialogContent = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content> & {
    portalHost?: string;
  }
>(({ className, portalHost, ...props }, ref) => {
  const { open } = AlertDialogPrimitive.useRootContext();
  return (
    <AlertDialogOverlay portalHost={portalHost}>
      <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)}>
        <AlertDialogPrimitive.Content
          ref={ref}
          className={cn(
            'z-50 max-w-lg gap-4 rounded-lg border border-border bg-background p-6 shadow-lg shadow-foreground/10 web:duration-200',
            open
              ? 'web:animate-in web:fade-in-0 web:zoom-in-95'
              : 'web:animate-out web:fade-out-0 web:zoom-out-95',
            className
          )}
          {...props}
        />
      </Animated.View>
    </AlertDialogOverlay>
  );
});
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName;

const AlertDialogHeader = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof View>) => (
  <View className={cn('flex flex-col gap-2', className)} {...props} />
);
AlertDialogHeader.displayName = 'AlertDialogHeader';

const AlertDialogFooter = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof View>) => (
  <View
    className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
    {...props}
  />
);
AlertDialogFooter.displayName = 'AlertDialogFooter';

const AlertDialogTitle = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn('text-lg native:text-xl text-foreground font-semibold', className)}
    {...props}
  />
));
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName;

const AlertDialogDescription = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn('text-sm native:text-base text-muted-foreground', className)}
    {...props}
  />
));
AlertDialogDescription.displayName = AlertDialogPrimitive.Description.displayName;

const AlertDialogAction = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
>(({ className, ...props }, ref) => (
  <TextClassContext.Provider value={buttonTextVariants({ className })}>
    <AlertDialogPrimitive.Action
      ref={ref}
      className={cn(buttonVariants(), className)}
      {...props}
    />
  </TextClassContext.Provider>
));
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName;

const AlertDialogCancel = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, ...props }, ref) => (
  <TextClassContext.Provider value={buttonTextVariants({ variant: 'outline', className })}>
    <AlertDialogPrimitive.Cancel
      ref={ref}
      className={cn(buttonVariants({ variant: 'outline' }), className)}
      {...props}
    />
  </TextClassContext.Provider>
));
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName;

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
};
```

**Step 2: Commit**

```bash
git add components/ui/alert-dialog.tsx
git commit -m "feat: add RNR AlertDialog component"
```

---

## Task 14: Create Reusable ToggleGroup / OptionPills Component

**Files:**
- Create: `components/ui/toggle-group.tsx`

The Settings screen uses Pressable pills in 3 places (presets, sounds, themes). Create a reusable `OptionPills` component that wraps RNR Button variants, supporting dynamic accent colors.

**Step 1: Create the component**

```tsx
import * as React from 'react';
import { View, Pressable } from 'react-native';
import { cn } from '@/lib/utils';
import { useIsDark } from '@/hooks/useIsDark';

interface OptionPillsProps<T extends string> {
  options: T[];
  selected: T;
  onSelect: (value: T) => void;
  labels: Record<T, string>;
  accentColor: string;
  accessibilityPrefix?: string;
  className?: string;
  pillClassName?: string;
}

export function OptionPills<T extends string>({
  options,
  selected,
  onSelect,
  labels,
  accentColor,
  accessibilityPrefix = 'Select',
  className,
  pillClassName,
}: OptionPillsProps<T>) {
  const isDark = useIsDark();

  return (
    <View className={cn('flex-row flex-wrap gap-2', className)}>
      {options.map((option) => {
        const active = selected === option;
        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            accessibilityLabel={`${accessibilityPrefix} ${labels[option]}`}
            accessibilityRole="button"
            className={cn('rounded-lg px-3 py-2', pillClassName)}
            style={{
              backgroundColor: active ? `${accentColor}33` : 'transparent',
              borderWidth: 1,
              borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
              ...(active && {
                shadowColor: accentColor,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              }),
            }}
          >
            <View>
              <Pressable disabled>
                <View>
                  <android_import_text_here />
                </View>
              </Pressable>
            </View>
            {/* Text is rendered by the caller or via label */}
            <android_text
              className="text-sm font-medium"
              style={{ color: active ? accentColor : isDark ? 'rgba(255,255,255,0.5)' : '#475569' }}
            >
              {labels[option]}
            </android_text>
          </Pressable>
        );
      })}
    </View>
  );
}
```

Wait — this component has a styling pattern that mixes inline styles (for dynamic accent color) with Tailwind classes. Since the accent color is **runtime-dynamic** (changes per timer mode), this is the correct approach. But the Text import needs to be correct.

**Step 1 (corrected): Create the component**

```tsx
import * as React from 'react';
import { View, Pressable, Text } from 'react-native';
import { cn } from '@/lib/utils';
import { useIsDark } from '@/hooks/useIsDark';

interface OptionPillsProps<T extends string> {
  options: T[];
  selected: T;
  onSelect: (value: T) => void;
  labels: Record<T, string>;
  accentColor: string;
  accessibilityPrefix?: string;
  className?: string;
  onExtra?: (value: T) => void;
}

export function OptionPills<T extends string>({
  options,
  selected,
  onSelect,
  labels,
  accentColor,
  accessibilityPrefix = 'Select',
  className,
  onExtra,
}: OptionPillsProps<T>) {
  const isDark = useIsDark();

  return (
    <View className={cn('flex-row flex-wrap gap-2', className)}>
      {options.map((option) => {
        const active = selected === option;
        return (
          <Pressable
            key={option}
            onPress={() => {
              onSelect(option);
              onExtra?.(option);
            }}
            accessibilityLabel={`${accessibilityPrefix} ${labels[option]}`}
            accessibilityRole="button"
            className="rounded-lg px-3 py-2"
            style={{
              backgroundColor: active ? `${accentColor}33` : 'transparent',
              borderWidth: 1,
              borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
              ...(active && {
                shadowColor: accentColor,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              }),
            }}
          >
            <Text
              className="text-sm font-medium"
              style={{ color: active ? accentColor : isDark ? 'rgba(255,255,255,0.5)' : '#475569' }}
            >
              {labels[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
```

**Step 2: Commit**

```bash
git add components/ui/toggle-group.tsx
git commit -m "feat: add OptionPills component for settings selectors"
```

---

## Task 15: Create RNR-based ToggleRow Component

**Files:**
- Create: `components/ui/toggle-row.tsx`

Replaces the inline `ToggleRow` in `settings.tsx` with a standardized version using RNR Switch.

**Step 1: Create the component**

```tsx
import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Switch } from '@/components/ui/switch';
import { useIsDark } from '@/hooks/useIsDark';
import { cn } from '@/lib/utils';

interface ToggleRowProps {
  label: string;
  value: boolean;
  onToggle: () => void;
  className?: string;
}

export function ToggleRow({ label, value, onToggle, className }: ToggleRowProps) {
  const isDark = useIsDark();

  return (
    <View className={cn('flex-row items-center justify-between py-3', className)}>
      <Text className="text-base text-foreground">{label}</Text>
      <Switch
        checked={value}
        onCheckedChange={onToggle}
        isDark={isDark}
        accessibilityLabel={label}
      />
    </View>
  );
}
```

**Step 2: Commit**

```bash
git add components/ui/toggle-row.tsx
git commit -m "feat: add ToggleRow component with RNR Switch"
```

---

## Task 16: Rebuild Settings Screen with RNR Components

**Files:**
- Modify: `app/(tabs)/settings.tsx`

This is the largest task. Replace inline Pressable pills, RN Switch, and custom ToggleRow with RNR components.

**Step 1: Rewrite settings.tsx**

Replace the full file content with:

```tsx
import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { getModeColor } from '@/constants/colors';
import { playSound } from '@/constants/sounds';
import { msToMinutes } from '@/utils/time';
import {
  Preset,
  PRESET_LABELS,
  DURATION_BOUNDS,
  DAILY_GOAL_BOUNDS,
  SoundOption,
  SOUND_LABELS,
  ThemeOption,
  THEME_LABELS,
} from '@/types';
import { Text } from '@/components/ui/text';
import { Separator } from '@/components/ui/separator';
import { OptionPills } from '@/components/ui/toggle-group';
import { ToggleRow } from '@/components/ui/toggle-row';
import Stepper from '@/components/Stepper';
import SettingsSection from '@/components/SettingsSection';

const PRESETS: Preset[] = ['classic', 'shortSprint', 'deepWork', 'custom'];
const SOUNDS: SoundOption[] = ['bell', 'gong', 'birds', 'none'];
const THEMES: ThemeOption[] = ['system', 'light', 'dark'];

export default function SettingsScreen() {
  const preset = useAppStore((s) => s.preset);
  const focusDuration = useAppStore((s) => s.focusDuration);
  const shortBreakDuration = useAppStore((s) => s.shortBreakDuration);
  const longBreakDuration = useAppStore((s) => s.longBreakDuration);
  const soundOption = useAppStore((s) => s.soundOption);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const vibrationEnabled = useAppStore((s) => s.vibrationEnabled);
  const notificationsEnabled = useAppStore((s) => s.notificationsEnabled);
  const themeValue = useAppStore((s) => s.theme);
  const dailyGoal = useAppStore((s) => s.dailyGoal);
  const mode = useAppStore((s) => s.mode);

  const setPreset = useAppStore((s) => s.setPreset);
  const setCustomDuration = useAppStore((s) => s.setCustomDuration);
  const setSoundOption = useAppStore((s) => s.setSoundOption);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const toggleVibration = useAppStore((s) => s.toggleVibration);
  const toggleNotifications = useAppStore((s) => s.toggleNotifications);
  const setTheme = useAppStore((s) => s.setTheme);
  const setDailyGoal = useAppStore((s) => s.setDailyGoal);

  const insets = useSafeAreaInsets();
  const accentColor = getModeColor(mode);
  const isCustom = preset === 'custom';

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}
      >
        <Text className="mb-6 text-2xl font-bold">Settings</Text>

        {/* Preset Selector */}
        <OptionPills
          options={PRESETS}
          selected={preset}
          onSelect={setPreset}
          labels={PRESET_LABELS}
          accentColor={accentColor}
          accessibilityPrefix="Select preset"
          className="mb-6"
        />

        {/* Timer Durations */}
        <SettingsSection title="Timer Durations">
          <Stepper
            label="Focus"
            value={msToMinutes(focusDuration)}
            min={DURATION_BOUNDS.focus.min}
            max={DURATION_BOUNDS.focus.max}
            step={DURATION_BOUNDS.focus.step}
            formatValue={(v) => `${v} min`}
            onChange={(v) => setCustomDuration('focus', v)}
            disabled={!isCustom}
            accentColor={accentColor}
          />
          <Separator className="my-1" />
          <Stepper
            label="Short Break"
            value={msToMinutes(shortBreakDuration)}
            min={DURATION_BOUNDS.shortBreak.min}
            max={DURATION_BOUNDS.shortBreak.max}
            step={DURATION_BOUNDS.shortBreak.step}
            formatValue={(v) => `${v} min`}
            onChange={(v) => setCustomDuration('shortBreak', v)}
            disabled={!isCustom}
            accentColor={accentColor}
          />
          <Separator className="my-1" />
          <Stepper
            label="Long Break"
            value={msToMinutes(longBreakDuration)}
            min={DURATION_BOUNDS.longBreak.min}
            max={DURATION_BOUNDS.longBreak.max}
            step={DURATION_BOUNDS.longBreak.step}
            formatValue={(v) => `${v} min`}
            onChange={(v) => setCustomDuration('longBreak', v)}
            disabled={!isCustom}
            accentColor={accentColor}
          />
        </SettingsSection>

        {/* Sound & Haptics */}
        <SettingsSection title="Sound & Haptics">
          <View className="py-2">
            <Text className="mb-2 text-base text-muted-foreground">Completion Sound</Text>
            <OptionPills
              options={SOUNDS}
              selected={soundOption}
              onSelect={setSoundOption}
              labels={SOUND_LABELS}
              accentColor={accentColor}
              accessibilityPrefix="Select sound"
              onExtra={(s) => playSound(s)}
            />
          </View>
          <Separator className="my-1" />
          <ToggleRow label="Sound" value={soundEnabled} onToggle={toggleSound} />
          <Separator className="my-1" />
          <ToggleRow label="Vibration" value={vibrationEnabled} onToggle={toggleVibration} />
          <Separator className="my-1" />
          <ToggleRow label="Notifications" value={notificationsEnabled} onToggle={toggleNotifications} />
        </SettingsSection>

        {/* Goals */}
        <SettingsSection title="Goals">
          <Stepper
            label="Daily Goal"
            value={dailyGoal}
            min={DAILY_GOAL_BOUNDS.min}
            max={DAILY_GOAL_BOUNDS.max}
            step={DAILY_GOAL_BOUNDS.step}
            formatValue={(v) => `${v} sessions`}
            onChange={setDailyGoal}
            accentColor={accentColor}
          />
        </SettingsSection>

        {/* Appearance */}
        <SettingsSection title="Appearance">
          <View className="py-3">
            <OptionPills
              options={THEMES}
              selected={themeValue}
              onSelect={setTheme}
              labels={THEME_LABELS}
              accentColor={accentColor}
              accessibilityPrefix="Select theme"
            />
          </View>
        </SettingsSection>
      </ScrollView>
    </SafeAreaView>
  );
}
```

Key changes:
- Removed inline `ToggleRow` component (now imported from `@/components/ui/toggle-row`)
- Replaced 3 inline Pressable pill groups with `<OptionPills>` component
- Added `<Separator>` between rows within each `SettingsSection`
- Used RNR `<Text>` for "Settings" title and "Completion Sound" label
- Removed `useIsDark` import (no longer needed directly — delegated to sub-components)
- Removed `useColorScheme` import (was unused)

**Step 2: Verify the Settings screen renders**

```bash
npx expo start --clear
```

Navigate to Settings tab. Verify:
- Preset pills work (tap to select, visual highlight)
- Sound pills work (tap plays sound, visual highlight)
- Theme pills work
- Switch toggles animate
- Steppers work (increase/decrease values)
- Separators visible between items
- Dark mode: toggle theme to dark, verify all components adapt

**Step 3: Commit**

```bash
git add app/(tabs)/settings.tsx
git commit -m "refactor: rebuild Settings screen with RNR components"
```

---

## Task 17: Add inlineRem to Metro Config

**Files:**
- Modify: `metro.config.js`

RNR uses rem-based sizing. NativeWind needs `inlineRem` for proper scaling on native.

**Step 1: Update metro.config.js**

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css', inlineRem: 16 });
```

**Step 2: Restart dev server with cache clear**

```bash
npx expo start --clear
```

Expected: All rem-based sizing renders correctly on native devices.

**Step 3: Commit**

```bash
git add metro.config.js
git commit -m "fix: add inlineRem to metro config for RNR sizing"
```

---

## Task 18: Verify Full App Flow

**Files:** None (manual testing)

**Step 1: Full smoke test checklist**

Run through these on a device or emulator:

- [ ] Timer screen: start/pause/resume/reset/skip all work
- [ ] Timer screen: mode transitions (focus → short break → focus → ... → long break)
- [ ] Timer screen: animated circle progress renders
- [ ] Settings screen: all preset pills selectable
- [ ] Settings screen: custom preset unlocks duration steppers
- [ ] Settings screen: sound pills play preview sound
- [ ] Settings screen: all switches toggle correctly (Sound, Vibration, Notifications)
- [ ] Settings screen: theme toggle switches app theme
- [ ] Settings screen: daily goal stepper works
- [ ] Stats screen: daily goal ring renders
- [ ] Stats screen: streak counter displays
- [ ] Dark mode: all screens look correct
- [ ] Light mode: all screens look correct
- [ ] Tab bar: accent color changes with timer mode

**Step 2: Fix any issues found**

Address each issue as a separate commit.

**Step 3: Final commit**

```bash
git add -A
git commit -m "test: verify full app flow after RNR integration"
```

---

## Summary

| Task | Description | Estimated Effort |
|------|-------------|-----------------|
| 1 | Install dependencies | 2 min |
| 2 | Create `cn()` utility | 2 min |
| 3 | CSS variable tokens | 5 min |
| 4 | Tailwind config extension | 3 min |
| 5 | PortalHost in root layout | 2 min |
| 6 | components.json | 1 min |
| 7 | RNR Text component | 3 min |
| 8 | RNR Button component | 5 min |
| 9 | RNR Separator | 2 min |
| 10 | RNR Label | 3 min |
| 11 | RNR Switch (with native animation) | 5 min |
| 12 | RNR Select | 5 min |
| 13 | RNR AlertDialog | 5 min |
| 14 | OptionPills (reusable pill selector) | 5 min |
| 15 | ToggleRow (RNR Switch wrapper) | 3 min |
| 16 | Settings screen rebuild | 10 min |
| 17 | Metro inlineRem config | 2 min |
| 18 | Full app smoke test | 10 min |

**Total: ~18 tasks, ~70 minutes**

**Dependencies graph:**
```
Task 1 (deps) → Task 2 (cn) → Tasks 3,4 (tokens) → Task 5,6 (portal, config)
                                                         ↓
Tasks 7-13 (components, can be parallel) → Task 14,15 (composite components)
                                                         ↓
                                        Task 16 (settings rebuild) → Task 17 (metro) → Task 18 (test)
```
