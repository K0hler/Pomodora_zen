import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsDark } from '@/hooks/useIsDark';

interface StepperProps {
  value: number;
  min: number;
  max: number;
  step: number;
  label: string;
  formatValue?: (v: number) => string;
  onChange: (v: number) => void;
  disabled?: boolean;
  accentColor?: string;
}

export default function Stepper({
  value,
  min,
  max,
  step,
  label,
  formatValue,
  onChange,
  disabled = false,
  accentColor = '#6366f1',
}: StepperProps) {
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && value < max;
  const displayValue = formatValue ? formatValue(value) : String(value);
  // BUG-2: используем theme-aware цвета, чтобы disabled-кнопки были видимы в light mode
  const isDark = useIsDark();
  const disabledBg = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(148,163,184,0.15)';
  const disabledBorder = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(148,163,184,0.1)';

  return (
    <View className="flex-row items-center justify-between py-3">
      <Text className="flex-1 text-base text-slate-700 dark:text-slate-300">{label}</Text>
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={() => canDecrease && onChange(value - step)}
          accessibilityLabel={`Decrease ${label}`}
          accessibilityRole="button"
          disabled={!canDecrease}
          className="h-9 w-9 items-center justify-center rounded-lg"
          style={{
            backgroundColor: canDecrease ? `${accentColor}25` : disabledBg,
            borderWidth: 1,
            borderColor: canDecrease ? `${accentColor}4D` : disabledBorder,
            borderRadius: 10,
          }}
        >
          <Ionicons
            name="remove"
            size={20}
            color={canDecrease ? accentColor : '#94a3b8'}
          />
        </Pressable>
        <Text
          className="w-16 text-center text-base font-semibold text-slate-800 dark:text-slate-200"
          style={disabled ? { color: '#94a3b8' } : undefined}
        >
          {displayValue}
        </Text>
        <Pressable
          onPress={() => canIncrease && onChange(value + step)}
          accessibilityLabel={`Increase ${label}`}
          accessibilityRole="button"
          disabled={!canIncrease}
          className="h-9 w-9 items-center justify-center rounded-lg"
          style={{
            backgroundColor: canIncrease ? `${accentColor}25` : disabledBg,
            borderWidth: 1,
            borderColor: canIncrease ? `${accentColor}4D` : disabledBorder,
            borderRadius: 10,
          }}
        >
          <Ionicons
            name="add"
            size={20}
            color={canIncrease ? accentColor : '#94a3b8'}
          />
        </Pressable>
      </View>
    </View>
  );
}
