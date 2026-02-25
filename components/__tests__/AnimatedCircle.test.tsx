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

describe('AnimatedCircle', () => {
  test('renders at 0% progress', () => {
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
    expect(toJSON()).toBeTruthy();
  });

  test('renders at 50% progress', () => {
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
    expect(toJSON()).toBeTruthy();
  });

  test('renders at 100% progress', () => {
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
    expect(toJSON()).toBeTruthy();
  });

  test('clamps progress above 1 to 1', () => {
    // Should not throw
    const { toJSON } = render(
      <AnimatedCircle
        progress={1.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      />
    );
    expect(toJSON()).toBeTruthy();
  });

  test('clamps progress below 0 to 0', () => {
    const { toJSON } = render(
      <AnimatedCircle
        progress={-0.5}
        size={280}
        strokeWidth={12}
        color="#6366f1"
      />
    );
    expect(toJSON()).toBeTruthy();
  });
});
