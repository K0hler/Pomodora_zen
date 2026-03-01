import React from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsDark } from '@/hooks/useIsDark';
import { COLORS } from '@/constants/colors';

const { width, height } = Dimensions.get('window');

function Orb({ color, size, top, left, opacity = 0.35 }: { color: string; size: number; top: number; left: number; opacity?: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
        top,
        left,
      }}
    />
  );
}

interface GradientBackgroundProps {
  children: React.ReactNode;
}

export default function GradientBackground({ children }: GradientBackgroundProps) {
  const isDark = useIsDark();

  return (
    <View style={StyleSheet.absoluteFill}>
      {isDark ? (
        <>
          <LinearGradient
            colors={[...COLORS.gradient.dark] as [string, string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Orb color={COLORS.orbs.one} size={250} top={-80} left={-60} />
          <Orb color={COLORS.orbs.two} size={280} top={height * 0.5} left={width - 100} />
          <Orb color={COLORS.orbs.three} size={200} top={height * 0.35} left={width * 0.3} />
        </>
      ) : (
        <Image
          source={require('@/assets/images/light-bg.jpg')}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}
      <View style={[StyleSheet.absoluteFill, { zIndex: 1 }]}>
        {children}
      </View>
    </View>
  );
}
