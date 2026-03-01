import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/stores/useAppStore';
import { useIsDark } from '@/hooks/useIsDark';
import { getModeColor, COLORS } from '@/constants/colors';

export default function TabLayout() {
  const mode = useAppStore((s) => s.mode);

  const isDark = useIsDark();
  const activeTintColor = getModeColor(mode);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarActiveTintColor: isDark ? COLORS.primary.dark : COLORS.primary.light,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: isDark ? COLORS.tabBar.dark : COLORS.tabBar.light,
          borderTopColor: isDark ? COLORS.border.dark : COLORS.border.light,
          borderTopWidth: 1,
          position: 'absolute',
          elevation: 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Timer',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="timer-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="stats-chart-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
