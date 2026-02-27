import { useColorScheme } from 'react-native';
import { useAppStore } from '@/stores/useAppStore';

export function useIsDark(): boolean {
  const theme = useAppStore((s) => s.theme);
  const systemScheme = useColorScheme();
  return theme === 'dark' || (theme === 'system' && systemScheme === 'dark');
}
