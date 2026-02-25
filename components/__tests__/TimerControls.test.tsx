import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import TimerControls from '../TimerControls';

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name, ...props }: any) => <Text testID={`icon-${name}`} {...props} />,
  };
});

const mockHandlers = {
  onStart: jest.fn(),
  onPause: jest.fn(),
  onResume: jest.fn(),
  onReset: jest.fn(),
  onSkip: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('TimerControls', () => {
  test('idle state: shows only Start button', () => {
    render(
      <TimerControls timerState="idle" accentColor="#6366f1" {...mockHandlers} />
    );

    expect(screen.getByLabelText('Start timer')).toBeTruthy();
    expect(screen.queryByLabelText('Pause timer')).toBeNull();
    expect(screen.queryByLabelText('Reset timer')).toBeNull();
    expect(screen.queryByLabelText('Skip session')).toBeNull();
  });

  test('running state: shows Pause, Reset, Skip buttons', () => {
    render(
      <TimerControls timerState="running" accentColor="#6366f1" {...mockHandlers} />
    );

    expect(screen.getByLabelText('Pause timer')).toBeTruthy();
    expect(screen.getByLabelText('Reset timer')).toBeTruthy();
    expect(screen.getByLabelText('Skip session')).toBeTruthy();
    expect(screen.queryByLabelText('Start timer')).toBeNull();
  });

  test('paused state: shows Resume, Reset, Skip buttons', () => {
    render(
      <TimerControls timerState="paused" accentColor="#6366f1" {...mockHandlers} />
    );

    expect(screen.getByLabelText('Resume timer')).toBeTruthy();
    expect(screen.getByLabelText('Reset timer')).toBeTruthy();
    expect(screen.getByLabelText('Skip session')).toBeTruthy();
    expect(screen.queryByLabelText('Pause timer')).toBeNull();
  });

  test('transitioning state: shows only Start button', () => {
    render(
      <TimerControls timerState="transitioning" accentColor="#6366f1" {...mockHandlers} />
    );

    expect(screen.getByLabelText('Start timer')).toBeTruthy();
    expect(screen.queryByLabelText('Pause timer')).toBeNull();
  });

  test('button presses call correct handlers', () => {
    render(
      <TimerControls timerState="running" accentColor="#6366f1" {...mockHandlers} />
    );

    fireEvent.press(screen.getByLabelText('Pause timer'));
    expect(mockHandlers.onPause).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByLabelText('Reset timer'));
    expect(mockHandlers.onReset).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByLabelText('Skip session'));
    expect(mockHandlers.onSkip).toHaveBeenCalledTimes(1);
  });
});
