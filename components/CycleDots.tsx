import React from 'react';
import { View } from 'react-native';

interface CycleDotsProps {
  completed: number; // 0-4
  total?: number;
  activeColor: string;
  inactiveColor?: string;
}

export default function CycleDots({
  completed,
  total = 4,
  activeColor,
  inactiveColor = '#cbd5e1', // slate-300
}: CycleDotsProps) {
  return (
    <View className="flex-row items-center justify-center gap-2">
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: i < completed ? activeColor : inactiveColor,
          }}
        />
      ))}
    </View>
  );
}
