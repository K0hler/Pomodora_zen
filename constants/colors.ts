import { TimerMode } from '@/types';

export const COLORS = {
  mode: {
    focus: '#6366f1',       // indigo-500
    shortBreak: '#22c55e',  // green-500
    longBreak: '#14b8a6',   // teal-500
  },
  background: {
    light: '#ffffff',
    dark: '#0f172a',       // slate-900
  },
  surface: {
    light: '#f8fafc',      // slate-50
    dark: '#1e293b',       // slate-800
  },
  text: {
    light: '#0f172a',      // slate-900
    dark: '#f8fafc',       // slate-50
  },
  textSecondary: {
    light: '#64748b',      // slate-500
    dark: '#94a3b8',       // slate-400
  },
  muted: '#94a3b8',        // slate-400
  border: {
    light: '#e2e8f0',      // slate-200
    dark: '#334155',       // slate-700
  },
  tabBar: {
    light: '#ffffff',
    dark: '#1e293b',
  },
} as const;

export function getModeColor(mode: TimerMode): string {
  return COLORS.mode[mode];
}
