export const COLORS = {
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

export const classColor = (c: RipenessClass) =>
  c === 'Unripe' ? COLORS.unripe : c === 'Ripe' ? COLORS.ripe : COLORS.overripe;
