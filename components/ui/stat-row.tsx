import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

interface StatRowProps {
  label: string;
  value: string;
  progress?: number; // 0-1, optional thin progress bar
  progressColor?: string;
  className?: string;
}

export function StatRow({ label, value, progress, progressColor, className }: StatRowProps) {
  return (
    <View className={cn('py-3', className)}>
      <View className="flex-row items-center justify-between">
        <Text className="text-base text-foreground">{label}</Text>
        <Text className="text-base font-semibold text-foreground">{value}</Text>
      </View>
      {progress !== undefined && (
        <View className="mt-2 h-1.5 rounded-full bg-muted">
          <View
            className="h-1.5 rounded-full"
            style={{
              width: `${Math.min(100, Math.max(0, progress * 100))}%`,
              backgroundColor: progressColor ?? '#6366f1',
            }}
          />
        </View>
      )}
    </View>
  );
}
