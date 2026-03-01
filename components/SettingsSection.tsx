import React from 'react';
import { View, Text } from 'react-native';
import GlassCard from './GlassCard';

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export default function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View className="mb-6">
      <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
        {title}
      </Text>
      <GlassCard style={{ paddingHorizontal: 16 }}>
        {children}
      </GlassCard>
    </View>
  );
}
