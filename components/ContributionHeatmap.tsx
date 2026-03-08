import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { DayStats } from '@/types';

interface ContributionHeatmapProps {
  data: DayStats[];
  days?: number;
  color?: string;
}

const CELL_SIZE = 12;
const CELL_GAP = 3;
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getIntensity(sessions: number): number {
  if (sessions === 0) return 0;
  if (sessions <= 2) return 1;
  if (sessions <= 4) return 2;
  return 3;
}

function getColor(intensity: number, baseColor: string): string {
  switch (intensity) {
    case 0: return 'transparent';
    case 1: return `${baseColor}40`;
    case 2: return `${baseColor}80`;
    case 3: return baseColor;
    default: return 'transparent';
  }
}

export default function ContributionHeatmap({
  data,
  days = 35,
  color = '#6366f1',
}: ContributionHeatmapProps) {
  const sessionMap = new Map<string, number>();
  data.forEach((d) => sessionMap.set(d.date, d.sessions));

  const today = new Date();
  const cells: { date: string; sessions: number; dayOfWeek: number; weekIndex: number }[] = [];

  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - days);
  const startDow = startDate.getDay();
  const mondayOffset = startDow === 0 ? -6 : 1 - startDow;
  startDate.setDate(startDate.getDate() + mondayOffset);

  let weekIndex = 0;
  const d = new Date(startDate);
  while (d <= today) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dow = d.getDay();
    const dayOfWeek = dow === 0 ? 6 : dow - 1;

    cells.push({
      date: iso,
      sessions: sessionMap.get(iso) ?? 0,
      dayOfWeek,
      weekIndex,
    });

    d.setDate(d.getDate() + 1);
    if (d.getDay() === 1 && d <= today) weekIndex++;
  }

  const numWeeks = weekIndex + 1;

  return (
    <View>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ marginRight: CELL_GAP, justifyContent: 'space-between' }}>
          {DAY_LABELS.map((label, i) => (
            <View key={i} style={{ height: CELL_SIZE, justifyContent: 'center' }}>
              <Text className="text-[9px] text-muted-foreground">{i % 2 === 0 ? label : ''}</Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', gap: CELL_GAP }}>
          {Array.from({ length: numWeeks }, (_, wi) => (
            <View key={wi} style={{ gap: CELL_GAP }}>
              {Array.from({ length: 7 }, (_, di) => {
                const cell = cells.find((c) => c.weekIndex === wi && c.dayOfWeek === di);
                const intensity = cell ? getIntensity(cell.sessions) : 0;
                const bgColor = intensity === 0 ? undefined : getColor(intensity, color);

                return (
                  <View
                    key={di}
                    className={intensity === 0 ? 'bg-muted' : undefined}
                    style={{
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      borderRadius: 2,
                      ...(bgColor ? { backgroundColor: bgColor } : {}),
                    }}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 8, gap: 4 }}>
        <Text className="text-[10px] text-muted-foreground">Less</Text>
        {[0, 1, 2, 3].map((level) => (
          <View
            key={level}
            className={level === 0 ? 'bg-muted' : undefined}
            style={{
              width: CELL_SIZE,
              height: CELL_SIZE,
              borderRadius: 2,
              ...(level > 0 ? { backgroundColor: getColor(level, color) } : {}),
            }}
          />
        ))}
        <Text className="text-[10px] text-muted-foreground">More</Text>
      </View>
    </View>
  );
}
