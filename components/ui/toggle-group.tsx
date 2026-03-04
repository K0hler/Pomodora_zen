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
