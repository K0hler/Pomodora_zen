import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  withTiming,
  useDerivedValue,
} from 'react-native-reanimated';

const AnimatedCircleComponent = Animated.createAnimatedComponent(Circle);

interface AnimatedCircleProps {
  progress: number; // 0-1
  size: number;
  strokeWidth: number;
  color: string;
  secondaryColor?: string;
  trackColor?: string;
  glowColor?: string;
  children?: React.ReactNode;
}

export default function AnimatedCircle({
  progress,
  size,
  strokeWidth,
  color,
  secondaryColor,
  trackColor = '#e2e8f0',
  glowColor,
  children,
}: AnimatedCircleProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Clamp progress (FM-26)
  const clampedProgress = Math.max(0, Math.min(1, progress));

  const animatedProgress = useDerivedValue(() => {
    return withTiming(clampedProgress, { duration: 300 });
  }, [clampedProgress]);

  const animatedProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: circumference * (1 - animatedProgress.value),
    };
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <SvgGradient id="ringGradient" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={color} />
            <Stop offset="1" stopColor={secondaryColor ?? color} />
          </SvgGradient>
        </Defs>
        {/* Track */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Glow behind progress */}
        {glowColor && (
          <AnimatedCircleComponent
            cx={center}
            cy={center}
            r={radius}
            stroke={glowColor}
            strokeWidth={strokeWidth + 6}
            fill="none"
            strokeDasharray={circumference}
            animatedProps={animatedProps}
            strokeLinecap="round"
            rotation="-90"
            origin={`${center}, ${center}`}
            opacity={0.3}
          />
        )}
        {/* Progress */}
        <AnimatedCircleComponent
          cx={center}
          cy={center}
          r={radius}
          stroke="url(#ringGradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          rotation="-90"
          origin={`${center}, ${center}`}
        />
      </Svg>
      {children}
    </View>
  );
}
