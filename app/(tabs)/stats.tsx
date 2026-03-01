import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { useIsDark } from '@/hooks/useIsDark';
import { getModeColor } from '@/constants/colors';
import { getISODate, getLocalISODaysAgo } from '@/utils/time';
import AnimatedCircle from '@/components/AnimatedCircle';
import GlassCard from '@/components/GlassCard';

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
    days.push(getLocalISODaysAgo(i));
  }
  return days;
}

export default function StatsScreen() {
  const todaySessions = useAppStore((s) => s.todaySessions);
  const dailyGoal = useAppStore((s) => s.dailyGoal);
  const streakDays = useAppStore((s) => s.streakDays);
  const weeklyStats = useAppStore((s) => s.weeklyStats);
  const mode = useAppStore((s) => s.mode);

  const isDark = useIsDark();
  const insets = useSafeAreaInsets();

  const modeColor = getModeColor(mode);
  const goalProgress = dailyGoal > 0 ? todaySessions / dailyGoal : 0;
  const last7Days = getLast7Days();
  const today = getISODate();

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}>
        <Text className="mb-6 text-2xl font-bold text-slate-800 dark:text-slate-100">
          Stats
        </Text>

        {/* Daily Goal Ring */}
        <View className="mb-8 items-center">
          <GlassCard style={{ padding: 20 }}>
            <View className="items-center">
              <AnimatedCircle
                progress={goalProgress}
                size={180}
                strokeWidth={10}
                color={isDark ? '#22d3ee' : modeColor}
                secondaryColor={isDark ? '#a78bfa' : undefined}
                glowColor={isDark ? 'rgba(34,211,238,0.4)' : undefined}
                trackColor={isDark ? 'rgba(167,139,250,0.1)' : '#e2e8f0'}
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
          </GlassCard>
        </View>

        {/* Streak */}
        <View className="mb-8">
          <GlassCard style={{ padding: 20 }}>
            <View className="items-center">
              <Text className="text-4xl font-bold" style={{ color: modeColor }}>
                {streakDays > 0 ? `🔥 ${streakDays}` : '—'}
              </Text>
              <Text className="mt-1 text-base text-slate-500 dark:text-slate-400">
                {getStreakMessage(streakDays)}
              </Text>
            </View>
          </GlassCard>
        </View>

        {/* This Week - Bar Chart */}
        <View className="mb-8">
          <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            This Week
          </Text>
          <GlassCard style={{ padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140 }}>
              {last7Days.map((date) => {
                const entry = weeklyStats.find((e) => e.date === date);
                const sessions = entry?.sessions ?? 0;
                const isToday = date === today;
                const maxSessions = Math.max(...last7Days.map(d => weeklyStats.find(e => e.date === d)?.sessions ?? 0), 1);
                const barHeight = Math.max((sessions / maxSessions) * 100, 4);
                const dayLabel = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'narrow' });

                return (
                  <View key={date} style={{ alignItems: 'center', flex: 1, gap: 8 }}>
                    <View
                      style={{
                        width: isToday ? 12 : 10,
                        height: barHeight,
                        borderRadius: 5,
                        backgroundColor: isToday
                          ? modeColor
                          : isDark ? 'rgba(255,255,255,0.15)' : `${modeColor}40`,
                        ...(isToday && {
                          shadowColor: modeColor,
                          shadowOffset: { width: 0, height: 0 },
                          shadowOpacity: 0.5,
                          shadowRadius: 10,
                          elevation: 6,
                        }),
                      }}
                    />
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: isToday
                          ? (isDark ? '#fff' : modeColor)
                          : (isDark ? 'rgba(255,255,255,0.3)' : '#94a3b8'),
                      }}
                    >
                      {isToday ? 'Today' : dayLabel}
                    </Text>
                  </View>
                );
              })}
            </View>
          </GlassCard>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
