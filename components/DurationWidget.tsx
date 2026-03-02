import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from './GlassCard';
import { useIsDark } from '@/hooks/useIsDark';
import { COLORS } from '@/constants/colors';

interface DurationWidgetProps {
  title: string;
  subtitle?: string;
  valueMinutes: number;
  min: number;
  max: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
  accentColor?: string;
}

export default function DurationWidget({
  title,
  subtitle,
  valueMinutes,
  min,
  max,
  onIncrement,
  onDecrement,
  disabled = false,
  accentColor = '#6366f1',
}: DurationWidgetProps) {
  const isDark = useIsDark();
  const canDecrease = !disabled && valueMinutes > min;
  const canIncrease = !disabled && valueMinutes < max;

  const textColor = isDark ? COLORS.text.dark : COLORS.text.light;
  const secondaryColor = isDark ? COLORS.textSecondary.dark : COLORS.textSecondary.light;
  const mutedColor = COLORS.muted;

  const paddedValue = String(valueMinutes).padStart(2, '0');

  return (
    <GlassCard>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 }}>
        {/* Left side: title, subtitle, value */}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '600',
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: disabled ? mutedColor : secondaryColor,
              marginBottom: subtitle ? 2 : 6,
            }}
          >
            {title}
          </Text>

          {subtitle && (
            <Text
              style={{
                fontSize: 13,
                fontWeight: '500',
                color: disabled ? mutedColor : accentColor,
                marginBottom: 6,
              }}
            >
              {subtitle}
            </Text>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text
              style={{
                fontSize: 36,
                fontWeight: '700',
                color: disabled ? mutedColor : textColor,
                lineHeight: 40,
              }}
            >
              {paddedValue}
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '500',
                color: disabled ? mutedColor : secondaryColor,
                marginLeft: 6,
              }}
            >
              min
            </Text>
          </View>
        </View>

        {/* Right side: stepper buttons */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            onPress={canDecrease ? onDecrement : undefined}
            disabled={!canDecrease}
            accessibilityLabel={`Decrease ${title}`}
            accessibilityRole="button"
            style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 20,
              backgroundColor: canDecrease
                ? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.85)')
                : 'rgba(148,163,184,0.08)',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: canDecrease ? 0.08 : 0,
              shadowRadius: 4,
            }}
          >
            <Ionicons
              name="remove"
              size={22}
              color={canDecrease ? (isDark ? '#cbd5e1' : '#475569') : mutedColor}
            />
          </Pressable>

          <Pressable
            onPress={canIncrease ? onIncrement : undefined}
            disabled={!canIncrease}
            accessibilityLabel={`Increase ${title}`}
            accessibilityRole="button"
            style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 20,
              backgroundColor: canIncrease
                ? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.85)')
                : 'rgba(148,163,184,0.08)',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: canIncrease ? 0.08 : 0,
              shadowRadius: 4,
            }}
          >
            <Ionicons
              name="add"
              size={22}
              color={canIncrease ? (isDark ? '#cbd5e1' : '#475569') : mutedColor}
            />
          </Pressable>
        </View>
      </View>
    </GlassCard>
  );
}
