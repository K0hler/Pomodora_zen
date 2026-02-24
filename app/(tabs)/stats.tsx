import React from 'react';
import { View, Text, ScrollView, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { getModeColor, COLORS } from '@/constants/colors';
import { getISODate } from '@/utils/time';
import AnimatedCircle from '@/components/AnimatedCircle';

function getStreakMessage(streak: number): string {
  if (streak === 0) return 'Start your streak today!';
  if (streak >= 30) return 'Incredible!';
  if (streak >= 14) return 'Two weeks!';
  if (streak >= 7) return 'One week!';
  if (streak >= 3) return 'Nice start!';
  return `${streak}-day streak!`;
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function formatDayLabel(dateStr: string): string {
  const today = getISODate();
  if (dateStr === today) return 'Today';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function StatsScreen() {
  const todaySessions = useAppStore((s) => s.todaySessions);
  const dailyGoal = useAppStore((s) => s.dailyGoal);
  const streakDays = useAppStore((s) => s.streakDays);
  const weeklyStats = useAppStore((s) => s.weeklyStats);
  const mode = useAppStore((s) => s.mode);
  const theme = useAppStore((s) => s.theme);

  const systemScheme = useColorScheme();
  const isDark = theme === 'dark' || (theme === 'system' && systemScheme === 'dark');

  const modeColor = getModeColor(mode);
  const goalProgress = dailyGoal > 0 ? todaySessions / dailyGoal : 0;
  const last7Days = getLast7Days();
  const today = getISODate();

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900" edges={['top']}>
      <ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false}>
        <Text className="mb-6 text-2xl font-bold text-slate-800 dark:text-slate-100">
          Stats
        </Text>

        {/* Daily Goal Ring */}
        <View className="mb-8 items-center">
          <AnimatedCircle
            progress={goalProgress}
            size={180}
            strokeWidth={10}
            color={modeColor}
            trackColor={isDark ? '#334155' : '#e2e8f0'}
          >
            <View className="items-center">
              <Text className="text-3xl font-bold text-slate-800 dark:text-slate-100">
                {todaySessions}/{dailyGoal}
              </Text>
              <Text className="text-sm text-slate-400 dark:text-slate-500">
                sessions today
              </Text>
            </View>
          </AnimatedCircle>
        </View>

        {/* Streak */}
        <View className="mb-8 items-center rounded-xl bg-slate-50 px-6 py-5 dark:bg-slate-800">
          <Text className="text-4xl font-bold" style={{ color: modeColor }}>
            {streakDays > 0 ? `🔥 ${streakDays}` : '—'}
          </Text>
          <Text className="mt-1 text-base text-slate-500 dark:text-slate-400">
            {getStreakMessage(streakDays)}
          </Text>
        </View>

        {/* This Week */}
        <View className="mb-8">
          <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            This Week
          </Text>
          <View className="rounded-xl bg-slate-50 dark:bg-slate-800">
            {last7Days.map((date) => {
              const entry = weeklyStats.find((e) => e.date === date);
              const sessions = entry?.sessions ?? 0;
              const isToday = date === today;
              return (
                <View
                  key={date}
                  className="flex-row items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700"
                  style={isToday ? { backgroundColor: modeColor + '10' } : undefined}
                >
                  <Text
                    className="text-base text-slate-600 dark:text-slate-300"
                    style={isToday ? { fontWeight: '600', color: modeColor } : undefined}
                  >
                    {formatDayLabel(date)}
                  </Text>
                  <Text
                    className="text-base font-medium text-slate-800 dark:text-slate-200"
                    style={isToday ? { color: modeColor } : undefined}
                  >
                    {sessions} {sessions === 1 ? 'session' : 'sessions'}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
