import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores/useAppStore';
import { useIsDark } from '@/hooks/useIsDark';
import { getModeColor } from '@/constants/colors';
import { getISODate, getLocalISODaysAgo, formatFocusTime } from '@/utils/time';
import { GroupedSection } from '@/components/GroupedSection';
import { StatRow } from '@/components/ui/stat-row';
import ContributionHeatmap from '@/components/ContributionHeatmap';
import { Text } from '@/components/ui/text';

function getStreakText(streak: number): string {
  if (streak === 0) return 'Start today!';
  return `🔥 ${streak} day${streak !== 1 ? 's' : ''}`;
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
  const dailyHistory = useAppStore((s) => s.dailyHistory);
  const mode = useAppStore((s) => s.mode);

  const isDark = useIsDark();
  const insets = useSafeAreaInsets();
  const modeColor = getModeColor(mode);
  const goalProgress = dailyGoal > 0 ? todaySessions / dailyGoal : 0;
  const today = getISODate();
  const todayEntry = dailyHistory.find((e) => e.date === today);
  const todayFocusMinutes = todayEntry?.focusMinutes ?? 0;
  const last7Days = getLast7Days();

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}
      >
        <Text className="mb-6 text-2xl font-bold">Stats</Text>

        {/* Today Summary */}
        <GroupedSection title="Today">
          <StatRow
            label="Sessions"
            value={`${todaySessions} / ${dailyGoal}`}
            progress={goalProgress}
            progressColor={modeColor}
          />
          <StatRow
            label="Focus Time"
            value={formatFocusTime(todayFocusMinutes)}
          />
          <StatRow
            label="Streak"
            value={getStreakText(streakDays)}
          />
        </GroupedSection>

        {/* Contribution Heatmap */}
        <GroupedSection title="Last 30 Days">
          <View className="py-3">
            <ContributionHeatmap
              data={dailyHistory}
              days={35}
              color={modeColor}
            />
          </View>
        </GroupedSection>

        {/* This Week Bar Chart */}
        <GroupedSection title="This Week">
          <View className="py-3">
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 }}>
              {last7Days.map((date) => {
                const entry = dailyHistory.find((e) => e.date === date);
                const sessions = entry?.sessions ?? 0;
                const isToday = date === today;
                const maxSessions = Math.max(
                  ...last7Days.map((d) => dailyHistory.find((e) => e.date === d)?.sessions ?? 0),
                  1
                );
                const barHeight = Math.max((sessions / maxSessions) * 80, 4);
                const dayLabel = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'narrow' });

                return (
                  <View key={date} style={{ alignItems: 'center', flex: 1, gap: 8 }}>
                    <Text className="text-xs font-semibold text-muted-foreground">
                      {sessions > 0 ? sessions : ''}
                    </Text>
                    <View
                      style={{
                        width: isToday ? 12 : 10,
                        height: barHeight,
                        borderRadius: 5,
                        backgroundColor: isToday
                          ? modeColor
                          : isDark ? 'rgba(255,255,255,0.15)' : `${modeColor}40`,
                      }}
                    />
                    <Text
                      className={`text-[10px] font-bold ${
                        isToday ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {isToday ? 'Today' : dayLabel}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </GroupedSection>
      </ScrollView>
    </SafeAreaView>
  );
}
