import * as Notifications from 'expo-notifications';
import { TimerMode, MODE_LABELS } from '@/types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (e) {
    console.warn('Notification permission request failed:', e);
    return false;
  }
}

/**
 * Schedule a notification for when the current session ends.
 * @param endTime - epoch ms when timer expires
 * @param currentMode - the mode currently running
 * @param cycleCount - current focus cycle count (0-3), used to determine if next break is long
 */
export async function scheduleSessionEnd(
  endTime: number,
  currentMode: TimerMode,
  cycleCount = 0,
): Promise<void> {
  try {
    const isBreak = currentMode !== 'focus';
    let title: string;
    let body: string;

    if (isBreak) {
      title = 'Break Over!';
      body = 'Time to get back to focus.';
    } else {
      title = 'Focus Complete!';
      // Determine the actual next break type based on cycle count
      // cycleCount is the count *before* this session completes,
      // so after completion it will be cycleCount+1
      const nextBreak: TimerMode = (cycleCount + 1) >= 4 ? 'longBreak' : 'shortBreak';
      body = `Great work! Time for a ${MODE_LABELS[nextBreak]}.`;
    }

    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(endTime) },
    });
  } catch (e) {
    console.warn('Failed to schedule notification:', e);
  }
}

export async function cancelScheduled(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
    console.warn('Failed to cancel notifications:', e);
  }
}

