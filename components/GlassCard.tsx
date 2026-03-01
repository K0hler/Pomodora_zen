import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useIsDark } from '@/hooks/useIsDark';
import { COLORS } from '@/constants/colors';

interface GlassCardProps {
  children: React.ReactNode;
  intensity?: number;
  style?: ViewStyle;
  className?: string;
  activeGlow?: boolean;
  glowColor?: string;
}

export default function GlassCard({
  children,
  intensity,
  style,
  className,
  activeGlow = false,
  glowColor,
}: GlassCardProps) {
  const isDark = useIsDark();
  const glass = isDark ? COLORS.glass.dark : COLORS.glass.light;
  const blurIntensity = intensity ?? glass.intensity;
  const defaultGlow = isDark ? COLORS.glow.dark : COLORS.glow.light;

  return (
    <View
      className={className}
      style={[
        {
          borderRadius: 16,
          overflow: 'hidden' as const,
          borderWidth: 1,
          borderColor: glass.border,
          ...(!isDark && {
            shadowColor: '#6366f1',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 3,
          }),
        },
        activeGlow && {
          shadowColor: glowColor ?? defaultGlow,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 1,
          shadowRadius: 15,
          elevation: 8,
        },
        style,
      ]}
    >
      <BlurView intensity={blurIntensity} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: glass.background }]} />
      <View style={{ position: 'relative' }}>
        {children}
      </View>
    </View>
  );
}
