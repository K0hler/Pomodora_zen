import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { playSound } from '@/constants/sounds';
import {
  DAILY_GOAL_BOUNDS,
  SoundOption,
  SOUND_LABELS,
  ThemeOption,
  THEME_LABELS,
} from '@/types';
import { Text } from '@/components/ui/text';
import { ToggleRow } from '@/components/ui/toggle-row';
import { GroupedSection } from '@/components/GroupedSection';
import { SelectRow } from '@/components/ui/select-row';

const SOUND_OPTIONS: { value: SoundOption; label: string }[] = [
  { value: 'bell', label: SOUND_LABELS.bell },
  { value: 'gong', label: SOUND_LABELS.gong },
  { value: 'birds', label: SOUND_LABELS.birds },
  { value: 'none', label: SOUND_LABELS.none },
];

const THEME_OPTIONS: { value: ThemeOption; label: string }[] = [
  { value: 'system', label: THEME_LABELS.system },
  { value: 'light', label: THEME_LABELS.light },
  { value: 'dark', label: THEME_LABELS.dark },
];

const DAILY_GOAL_OPTIONS = Array.from(
  { length: DAILY_GOAL_BOUNDS.max - DAILY_GOAL_BOUNDS.min + 1 },
  (_, i) => {
    const v = DAILY_GOAL_BOUNDS.min + i;
    return { value: String(v), label: `${v} session${v === 1 ? '' : 's'}` };
  }
);

export default function SettingsScreen() {
  const soundOption = useAppStore((s) => s.soundOption);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const vibrationEnabled = useAppStore((s) => s.vibrationEnabled);
  const notificationsEnabled = useAppStore((s) => s.notificationsEnabled);
  const themeValue = useAppStore((s) => s.theme);
  const dailyGoal = useAppStore((s) => s.dailyGoal);

  const setSoundOption = useAppStore((s) => s.setSoundOption);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const toggleVibration = useAppStore((s) => s.toggleVibration);
  const toggleNotifications = useAppStore((s) => s.toggleNotifications);
  const setTheme = useAppStore((s) => s.setTheme);
  const setDailyGoal = useAppStore((s) => s.setDailyGoal);

  const insets = useSafeAreaInsets();

  const handleSoundChange = (value: SoundOption) => {
    setSoundOption(value);
    playSound(value);
  };

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}
      >
        <Text className="mb-6 text-2xl font-bold">Settings</Text>

        {/* Sound & Haptics */}
        <GroupedSection title="Sound & Haptics">
          <SelectRow
            label="Completion Sound"
            value={soundOption}
            onValueChange={handleSoundChange}
            options={SOUND_OPTIONS}
          />
          <ToggleRow label="Sound" value={soundEnabled} onToggle={toggleSound} />
          <ToggleRow label="Vibration" value={vibrationEnabled} onToggle={toggleVibration} />
          <ToggleRow label="Notifications" value={notificationsEnabled} onToggle={toggleNotifications} />
        </GroupedSection>

        {/* Goals */}
        <GroupedSection title="Goals">
          <SelectRow
            label="Daily Goal"
            value={String(dailyGoal)}
            onValueChange={(v) => setDailyGoal(Number(v))}
            options={DAILY_GOAL_OPTIONS}
          />
        </GroupedSection>

        {/* Appearance */}
        <GroupedSection title="Appearance">
          <SelectRow
            label="Theme"
            value={themeValue}
            onValueChange={setTheme}
            options={THEME_OPTIONS}
          />
        </GroupedSection>
      </ScrollView>
    </SafeAreaView>
  );
}
