import '../global.css';
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { useColorScheme as useNWColorScheme } from 'nativewind';
import { View, ActivityIndicator, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAppStore } from '@/stores/useAppStore';
import { useTimer } from '@/hooks/useTimer';
import { requestPermissions } from '@/hooks/useNotifications';
import GradientBackground from '@/components/GradientBackground';
import { PortalHost } from '@rn-primitives/portal';

const STORYBOOK_ENABLED = process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === 'true';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const StorybookUI = STORYBOOK_ENABLED ? require('../.rnstorybook').default : null;

export default function RootLayout() {
  if (STORYBOOK_ENABLED && StorybookUI) {
    return <StorybookUI />;
  }

  const _hasHydrated = useAppStore((s) => s._hasHydrated);
  const theme = useAppStore((s) => s.theme);
  const resetDailyIfNeeded = useAppStore((s) => s.resetDailyIfNeeded);
  const recoverFromBackground = useAppStore((s) => s.recoverFromBackground);

  const systemScheme = useColorScheme();
  const { setColorScheme } = useNWColorScheme();

  const [forcedHydrated, setForcedHydrated] = useState(false);

  // Rehydration timeout (FM-8): force-hydrate after 3 seconds
  useEffect(() => {
    const t = setTimeout(() => setForcedHydrated(true), 3000);
    return () => clearTimeout(t);
  }, []);

  // Post-hydration recovery
  useEffect(() => {
    if (!_hasHydrated) return;
    resetDailyIfNeeded();
    recoverFromBackground();
  }, [_hasHydrated]);

  // Request notification permissions on mount
  useEffect(() => {
    requestPermissions().then((granted) => {
      if (!granted) {
        useAppStore.getState().setNotificationsEnabled(false);
      }
    });
  }, []);

  // Theme override
  useEffect(() => {
    if (theme === 'system') {
      setColorScheme('system');
    } else {
      setColorScheme(theme);
    }
  }, [theme, setColorScheme]);

  // Host timer in root layout (ADR-12)
  useTimer();

  const isReady = _hasHydrated || forcedHydrated;

  if (!isReady) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <GradientBackground>
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#30e8c9" />
            <Text className="mt-4 text-slate-500">Loading...</Text>
          </View>
        </GradientBackground>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GradientBackground>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
        <StatusBar style="auto" />
        <PortalHost />
      </GradientBackground>
    </GestureHandlerRootView>
  );
}
