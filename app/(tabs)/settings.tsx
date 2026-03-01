import React from 'react';
import { View, Text, ScrollView, Pressable, Switch, useColorScheme } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { getModeColor } from '@/constants/colors';
import { useIsDark } from '@/hooks/useIsDark';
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
import Stepper from '@/components/Stepper';
import SettingsSection from '@/components/SettingsSection';

const PRESETS: Preset[] = ['classic', 'shortSprint', 'deepWork', 'custom'];
const SOUNDS: SoundOption[] = ['bell', 'gong', 'birds', 'none'];
const THEMES: ThemeOption[] = ['system', 'light', 'dark'];

function ToggleRow({
  label,
  value,
  onToggle,
  accentColor,
  isDark = false,
}: {
  label: string;
  value: boolean;
  onToggle: () => void;
  accentColor: string;
  isDark?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between py-3">
      <Text className="text-base text-slate-700 dark:text-slate-300">{label}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ true: accentColor, false: isDark ? 'rgba(255,255,255,0.15)' : '#94a3b8' }}
        accessibilityLabel={label}
      />
    </View>
  );
}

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

  const isDark = useIsDark();
  const insets = useSafeAreaInsets();
  const accentColor = getModeColor(mode);
  const isCustom = preset === 'custom';

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}>
        <Text className="mb-6 text-2xl font-bold text-slate-800 dark:text-slate-100">
          Settings
        </Text>

        {/* Preset Selector */}
        <View className="mb-6 flex-row flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = preset === p;
            return (
              <Pressable
                key={p}
                onPress={() => setPreset(p)}
                accessibilityLabel={`Select ${PRESET_LABELS[p]} preset`}
                accessibilityRole="button"
                className="rounded-lg px-3 py-2"
                style={{
                  backgroundColor: active ? `${accentColor}33` : 'transparent',
                  borderWidth: 1,
                  borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#94a3b8',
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
                  style={{ color: active ? accentColor : (isDark ? 'rgba(255,255,255,0.5)' : '#64748b') }}
                >
                  {PRESET_LABELS[p]}
                </Text>
              </Pressable>
            );
          })}
        </View>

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
            <Text className="mb-2 text-base text-slate-700 dark:text-slate-300">
              Completion Sound
            </Text>
            <View className="flex-row gap-2">
              {SOUNDS.map((s) => {
                const active = soundOption === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => {
                      setSoundOption(s);
                      playSound(s);
                    }}
                    accessibilityLabel={`Select ${SOUND_LABELS[s]} sound`}
                    accessibilityRole="button"
                    className="rounded-lg px-3 py-1.5"
                    style={{
                      backgroundColor: active ? `${accentColor}33` : 'transparent',
                      borderWidth: 1,
                      borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#94a3b8',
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
                      className="text-sm"
                      style={{ color: active ? accentColor : (isDark ? 'rgba(255,255,255,0.5)' : '#64748b') }}
                    >
                      {SOUND_LABELS[s]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <ToggleRow label="Sound" value={soundEnabled} onToggle={toggleSound} accentColor={accentColor} isDark={isDark} />
          <ToggleRow label="Vibration" value={vibrationEnabled} onToggle={toggleVibration} accentColor={accentColor} isDark={isDark} />
          <ToggleRow label="Notifications" value={notificationsEnabled} onToggle={toggleNotifications} accentColor={accentColor} isDark={isDark} />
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
          <View className="flex-row gap-2 py-3">
            {THEMES.map((t) => {
              const active = themeValue === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setTheme(t)}
                  accessibilityLabel={`Select ${THEME_LABELS[t]} theme`}
                  accessibilityRole="button"
                  className="flex-1 items-center rounded-lg py-2"
                  style={{
                    backgroundColor: active ? `${accentColor}33` : 'transparent',
                    borderWidth: 1,
                    borderColor: active ? accentColor : isDark ? 'rgba(255,255,255,0.15)' : '#94a3b8',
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
                    style={{ color: active ? accentColor : (isDark ? 'rgba(255,255,255,0.5)' : '#64748b') }}
                  >
                    {THEME_LABELS[t]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SettingsSection>

      </ScrollView>
    </SafeAreaView>
  );
}
