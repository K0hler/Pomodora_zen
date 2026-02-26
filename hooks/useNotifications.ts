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

export async function scheduleSessionEnd(
  endTime: number,
  mode: TimerMode,
  options?: { enabled?: boolean },
): Promise<void> {
  if (options?.enabled === false) return;
  try {
    const isBreak = mode !== 'focus';
    const title = isBreak ? 'Break Over!' : 'Focus Complete!';
    const body = isBreak
      ? 'Time to get back to focus.'
      : `Great work! Time for a ${MODE_LABELS[mode === 'focus' ? 'shortBreak' : mode]}.`;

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

export async function reschedule(
  newEndTime: number,
  mode: TimerMode,
  options?: { enabled?: boolean },
): Promise<void> {
  if (options?.enabled === false) return;
  await cancelScheduled();
  await scheduleSessionEnd(newEndTime, mode, options);
}
