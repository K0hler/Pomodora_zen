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
