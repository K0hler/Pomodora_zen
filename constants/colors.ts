import { TimerMode } from '@/types';

export const COLORS = {
  // Mode accent colors (unchanged semantics, refreshed values)
  mode: {
    focus: '#6366f1',       // indigo-500 (keep)
    shortBreak: '#22c55e',  // green-500 (keep)
    longBreak: '#14b8a6',   // teal-500 (keep)
  },

  // Primary accents per theme
  primary: {
    light: '#30e8c9',       // teal/cyan
    dark: '#2DD4BF',        // teal
  },
  accent: {
    light: '#6366f1',       // indigo
    dark: '#A78BFA',        // violet
  },

  // Background gradients
  gradient: {
    light: ['#c7d2fe', '#e0e7ff', '#d5f5f1'] as const,
    dark: ['#1e1b4b', '#0f172a', '#020617'] as const,
  },

  // Orb colors (dark mode floating blurred circles)
  orbs: {
    one: '#6366f1',     // indigo-500
    two: '#581c87',     // purple-900
    three: '#164e63',   // cyan-900
  },

  // Orb colors (light mode floating blurred circles)
  orbsLight: {
    one: '#a5b4fc',     // indigo-300
    two: '#c4b5fd',     // violet-300
    three: '#99f6e4',   // teal-200
  },

  // Glass card
  glass: {
    light: {
      background: 'rgba(255,255,255,0.55)',
      border: 'rgba(99,102,241,0.15)',
      intensity: 20,
    },
    dark: {
      background: 'rgba(25,27,38,0.6)',
      border: 'rgba(255,255,255,0.08)',
      intensity: 16,
    },
  },

  // Text
  text: {
    light: '#1e293b',       // slate-800
    dark: '#ffffff',
  },
  textSecondary: {
    light: '#64748b',       // slate-500
    dark: 'rgba(255,255,255,0.5)',
  },

  // Misc
  muted: '#94a3b8',
  border: {
    light: 'rgba(99,102,241,0.12)',
    dark: 'rgba(255,255,255,0.08)',
  },
  tabBar: {
    light: 'rgba(255,255,255,0.7)',
    dark: 'rgba(25,27,38,0.6)',
  },

  // Ring track
  ringTrack: {
    light: '#e2e8f0',
    dark: 'rgba(167,139,250,0.1)',
  },

  // Neon glow shadow color
  glow: {
    light: 'rgba(48,232,201,0.4)',
    dark: 'rgba(167,139,250,0.4)',
  },
} as const;

export function getModeColor(mode: TimerMode): string {
  return COLORS.mode[mode];
}
