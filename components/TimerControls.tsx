import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TimerState } from '@/types';

interface TimerControlsProps {
  timerState: TimerState;
  accentColor: string;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkip: () => void;
}

function ControlButton({
  onPress,
  label,
  icon,
  color,
  size = 'normal',
}: {
  onPress: () => void;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  size?: 'normal' | 'large';
}) {
  const isLarge = size === 'large';
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityRole="button"
      className={`items-center justify-center rounded-full ${
        isLarge ? 'h-20 w-20' : 'h-14 w-14'
      }`}
      style={isLarge ? {
        backgroundColor: `${color}33`,
        borderWidth: 1,
        borderColor: `${color}80`,
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 15,
        elevation: 8,
      } : {
        backgroundColor: `${color}15`,
        borderWidth: 1,
        borderColor: `${color}4D`,
      }}
    >
      <Ionicons name={icon} size={isLarge ? 32 : 24} color={color} />
    </Pressable>
  );
}

export default function TimerControls({
  timerState,
  accentColor,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
}: TimerControlsProps) {
  if (timerState === 'idle' || timerState === 'transitioning') {
    return (
      <View className="flex-row items-center justify-center">
        <ControlButton
          onPress={onStart}
          label="Start timer"
          icon="play"
          color={accentColor}
          size="large"
        />
      </View>
    );
  }

  if (timerState === 'paused') {
    return (
      <View className="flex-row items-center justify-center gap-6">
        <ControlButton onPress={onReset} label="Reset timer" icon="refresh" color={accentColor} />
        <ControlButton
          onPress={onResume}
          label="Resume timer"
          icon="play"
          color={accentColor}
          size="large"
        />
        <ControlButton onPress={onSkip} label="Skip session" icon="play-skip-forward" color={accentColor} />
      </View>
    );
  }

  // running
  return (
    <View className="flex-row items-center justify-center gap-6">
      <ControlButton onPress={onReset} label="Reset timer" icon="refresh" color={accentColor} />
      <ControlButton
        onPress={onPause}
        label="Pause timer"
        icon="pause"
        color={accentColor}
        size="large"
      />
      <ControlButton onPress={onSkip} label="Skip session" icon="play-skip-forward" color={accentColor} />
    </View>
  );
}
