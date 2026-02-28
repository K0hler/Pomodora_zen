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
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: i < completed ? activeColor : inactiveColor,
            ...(i < completed && {
              shadowColor: activeColor,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.6,
              shadowRadius: 6,
              elevation: 4,
            }),
          }}
        />
      ))}
    </View>
  );
}
