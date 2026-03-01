import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { useIsDark } from '@/hooks/useIsDark';

interface GradientBackgroundProps {
  children: React.ReactNode;
}

export default function GradientBackground({ children }: GradientBackgroundProps) {
  const isDark = useIsDark();

  return (
    <View style={StyleSheet.absoluteFill}>
      <Image
        source={isDark
          ? require('@/assets/images/dark-bg.jpg')
          : require('@/assets/images/light-bg.jpg')
        }
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <View style={[StyleSheet.absoluteFill, { zIndex: 1 }]}>
        {children}
      </View>
    </View>
  );
}
