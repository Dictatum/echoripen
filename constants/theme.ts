import { useColorScheme } from 'react-native';
import { useEchoStore } from '@/stores/useEchoStore';

export const LIGHT_COLORS = {
  bg: '#F4F4F2',
  sf: '#FFFFFF',
  sf2: '#EAEAE6',
  tx: '#0A0A0A',
  tx2: '#666664',
  bd: '#E2E2DE',
  primary: '#0A0A0A',
  onPrimary: '#FFFFFF',
  accent: '#B6F442',
  signal: '#16A34A',
  heroBg: '#0B0C0B',
  navBg: '#0E0F0E',
  red: '#DC2626',
  unripe: { main: '#3B82F6', bg: '#EAF2FF', text: '#1E40AF' },
  ripe: { main: '#22C55E', bg: '#E8F7ED', text: '#166534' },
  overripe: { main: '#F97316', bg: '#FFF0E4', text: '#9A3412' },
} as const;

export const DARK_COLORS = {
  bg: '#090A09',
  sf: '#141614',
  sf2: '#1E211E',
  tx: '#F5F5F3',
  tx2: '#9A9E9A',
  bd: '#252925',
  primary: '#FFFFFF',
  onPrimary: '#0A0A0A',
  accent: '#B6F442',
  signal: '#4ADE80',
  heroBg: '#141714',
  navBg: '#161916',
  red: '#DC2626',
  unripe: { main: '#3B82F6', bg: '#17253D', text: '#93C5FD' },
  ripe: { main: '#22C55E', bg: '#132E1C', text: '#86EFAC' },
  overripe: { main: '#F97316', bg: '#381E10', text: '#FDBA74' },
} as const;

export const COLORS = LIGHT_COLORS;

export function useTheme() {
  const mode = useEchoStore((s) => s.cfg.theme || 'light');
  const sys = useColorScheme();
  const isDark = mode === 'dark' || (mode === 'system' && sys === 'dark');
  return { C: isDark ? DARK_COLORS : LIGHT_COLORS, isDark };
}

export const CLASSES = ['Unripe', 'Ripe', 'Overripe'] as const;
export type RipenessClass = (typeof CLASSES)[number];

export const LOCAL_TERM: Record<RipenessClass, string> = {
  Unripe: 'Hilaw',
  Ripe: 'Hinog',
  Overripe: 'Overhinog',
};

export const RECOMMENDATION: Record<RipenessClass, string> = {
  Unripe: 'Allow further ripening.',
  Ripe: 'Prioritize for sale or consumption.',
  Overripe: 'Inspect further and prioritize immediate handling.',
};

export const classColor = (c: RipenessClass, isDark = false) => {
  const pal = isDark ? DARK_COLORS : LIGHT_COLORS;
  return c === 'Unripe' ? pal.unripe : c === 'Ripe' ? pal.ripe : pal.overripe;
};
