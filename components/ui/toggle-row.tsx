import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Switch } from '@/components/ui/switch';
import { useIsDark } from '@/hooks/useIsDark';
import { cn } from '@/lib/utils';

interface ToggleRowProps {
  label: string;
  value: boolean;
  onToggle: () => void;
  className?: string;
}

export function ToggleRow({ label, value, onToggle, className }: ToggleRowProps) {
  const isDark = useIsDark();

  return (
    <View className={cn('flex-row items-center justify-between py-3', className)}>
      <Text className="text-base text-foreground">{label}</Text>
      <Switch
        checked={value}
        onCheckedChange={onToggle}
        isDark={isDark}
        accessibilityLabel={label}
      />
    </View>
  );
}
