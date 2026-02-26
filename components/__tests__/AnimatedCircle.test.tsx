import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import AnimatedCircle from '../AnimatedCircle';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Animated = {
    createAnimatedComponent: (component: any) => component,
    View,
  };
  return {
    __esModule: true,
    default: Animated,
    useAnimatedProps: (fn: () => any) => fn(),
    useDerivedValue: (fn: () => any) => ({ value: fn() }),
    withTiming: (v: number) => v,
    useSharedValue: (v: number) => ({ value: v }),
  };
});

// Mock react-native-svg
jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: ({ children, ...props }: any) => <View {...props}>{children}</View>,
    Circle: (props: any) => <View testID="svg-circle" {...props} />,
  };
});

// Helper: compute expected strokeDashoffset for a given progress
function expectedOffset(progress: number, size = 280, strokeWidth = 12): number {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  return circumference * (1 - clamped);
}

describe('AnimatedCircle', () => {
  test('renders at 0% progress with correct strokeDashoffset', () => {
    const { toJSON } = render(
      <AnimatedCircle
        progress={0}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      >
        <Text>00:00</Text>
      </AnimatedCircle>
    );
    const tree = toJSON();
    expect(tree).toBeTruthy();

    // Find the progress circle (second svg-circle) and check strokeDashoffset
    const circles = JSON.stringify(tree);
    const offset = expectedOffset(0);
    expect(circles).toContain(`"strokeDashoffset":${offset}`);
  });

  test('renders at 50% progress with correct strokeDashoffset', () => {
    const { toJSON } = render(
      <AnimatedCircle
        progress={0.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      >
        <Text>12:30</Text>
      </AnimatedCircle>
    );
    const tree = toJSON();
    const offset = expectedOffset(0.5);
    expect(JSON.stringify(tree)).toContain(`"strokeDashoffset":${offset}`);
  });

  test('renders at 100% progress with strokeDashoffset of 0', () => {
    const { toJSON } = render(
      <AnimatedCircle
        progress={1}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      >
        <Text>25:00</Text>
      </AnimatedCircle>
    );
    const tree = toJSON();
    expect(JSON.stringify(tree)).toContain(`"strokeDashoffset":0`);
  });

  test('clamps progress above 1 to 1 (offset = 0)', () => {
    const { toJSON } = render(
      <AnimatedCircle
        progress={1.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      />
    );
    const tree = toJSON();
    // Clamped to 1 → offset should be 0
    expect(JSON.stringify(tree)).toContain(`"strokeDashoffset":0`);
  });

  test('clamps progress below 0 to 0 (offset = full circumference)', () => {
    const { toJSON } = render(
      <AnimatedCircle
        progress={-0.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      />
    );
    const tree = toJSON();
    const offset = expectedOffset(0);
    expect(JSON.stringify(tree)).toContain(`"strokeDashoffset":${offset}`);
  });

  test('renders children inside the circle', () => {
    render(
      <AnimatedCircle
        progress={0.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      >
        <Text testID="child-text">12:30</Text>
      </AnimatedCircle>
    );
    expect(screen.getByTestId('child-text')).toBeTruthy();
    expect(screen.getByText('12:30')).toBeTruthy();
  });

  test('passes color prop to progress circle stroke', () => {
    const customColor = '#10b981';
    const { toJSON } = render(
      <AnimatedCircle
        progress={0.5}
        size={280}
        strokeWidth={12}
        color={customColor}
      />
    );
    const tree = JSON.stringify(toJSON());
    expect(tree).toContain(`"stroke":"${customColor}"`);
  });

  test('passes trackColor prop to background circle stroke', () => {
    const customTrack = '#ff0000';
    const { toJSON } = render(
      <AnimatedCircle
        progress={0.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
        trackColor={customTrack}
      />
    );
    const tree = JSON.stringify(toJSON());
    expect(tree).toContain(`"stroke":"${customTrack}"`);
  });

  test('uses default trackColor when not specified', () => {
    const { toJSON } = render(
      <AnimatedCircle
        progress={0.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      />
    );
    const tree = JSON.stringify(toJSON());
    // Default trackColor is #e2e8f0
    expect(tree).toContain(`"stroke":"#e2e8f0"`);
  });
});
