export type RipenessClass = 'Unripe' | 'Ripe' | 'Overripe';

export const THEME = {
  light: {
    bg: '#F4F4F2',
    sf: '#FFFFFF',
    sf2: '#EAEAE6',
    tx: '#0A0A0A',
    tx2: '#666664',
    bd: '#E2E2DE',
    heroBg: '#0B0C0B',
  },
  dark: {
    bg: '#090A09',
    sf: '#141614',
    sf2: '#1E211E',
    tx: '#F5F5F3',
    tx2: '#9A9E9A',
    bd: '#252925',
    heroBg: '#141714',
  },
  accent: '#B6F442',
  signal: '#16A34A',
  signalDark: '#4ADE80',
  red: '#DC2626',
  classes: {
    Unripe: { main: '#3B82F6', bg: '#EAF2FF', bgDark: '#17253D', text: '#1E40AF', textDark: '#93C5FD', local: 'Hilaw', rec: 'Allow further ripening.' },
    Ripe: { main: '#22C55E', bg: '#E8F7ED', bgDark: '#132E1C', text: '#166534', textDark: '#86EFAC', local: 'Hinog', rec: 'Prioritize for sale or consumption.' },
    Overripe: { main: '#F97316', bg: '#FFF0E4', bgDark: '#381E10', text: '#9A3412', textDark: '#FDBA74', local: 'Overhinog', rec: 'Inspect further and prioritize immediate handling.' },
  },
} as const;

export interface SimRecord {
  id: string;
  cls: RipenessClass;
  conf: number;
  sc: Record<RipenessClass, number>;
  batchId: string;
  dateLabel: string;
  durMs: number;
  procMs: number;
  mode: 'simulation';
}

export interface SimBatch {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'archived';
  target: number;
  source: string;
  counts: Record<RipenessClass, number>;
}

// One shared deterministic dataset (consistent across Dashboard, Result, History, Batches, Reports)
export const SIM_RECORDS: SimRecord[] = [
  {
    id: 'DUR-1011',
    cls: 'Ripe',
    conf: 89,
    sc: { Ripe: 89, Unripe: 7, Overripe: 4 },
    batchId: 'BATCH-001',
    dateLabel: 'Today · Sim',
    durMs: 4500,
    procMs: 120,
    mode: 'simulation',
  },
  {
    id: 'DUR-1010',
    cls: 'Unripe',
    conf: 84,
    sc: { Unripe: 84, Ripe: 11, Overripe: 5 },
    batchId: 'BATCH-001',
    dateLabel: 'Today · Sim',
    durMs: 4500,
    procMs: 118,
    mode: 'simulation',
  },
  {
    id: 'DUR-1009',
    cls: 'Overripe',
    conf: 81,
    sc: { Overripe: 81, Ripe: 13, Unripe: 6 },
    batchId: 'BATCH-001',
    dateLabel: 'Today · Sim',
    durMs: 4500,
    procMs: 124,
    mode: 'simulation',
  },
  {
    id: 'DUR-1008',
    cls: 'Ripe',
    conf: 89,
    sc: { Ripe: 89, Unripe: 7, Overripe: 4 },
    batchId: 'BATCH-002',
    dateLabel: 'Yesterday · Sim',
    durMs: 4500,
    procMs: 121,
    mode: 'simulation',
  },
  {
    id: 'DUR-1007',
    cls: 'Unripe',
    conf: 84,
    sc: { Unripe: 84, Ripe: 11, Overripe: 5 },
    batchId: 'BATCH-002',
    dateLabel: '2d ago · Sim',
    durMs: 4500,
    procMs: 116,
    mode: 'simulation',
  },
  {
    id: 'DUR-1006',
    cls: 'Ripe',
    conf: 89,
    sc: { Ripe: 89, Unripe: 7, Overripe: 4 },
    batchId: 'BATCH-002',
    dateLabel: '3d ago · Sim',
    durMs: 4500,
    procMs: 119,
    mode: 'simulation',
  },
  {
    id: 'DUR-1005',
    cls: 'Overripe',
    conf: 81,
    sc: { Overripe: 81, Ripe: 13, Unripe: 6 },
    batchId: 'BATCH-001',
    dateLabel: '4d ago · Sim',
    durMs: 4500,
    procMs: 123,
    mode: 'simulation',
  },
  {
    id: 'DUR-1004',
    cls: 'Ripe',
    conf: 89,
    sc: { Ripe: 89, Unripe: 7, Overripe: 4 },
    batchId: 'BATCH-003',
    dateLabel: '6d ago · Sim',
    durMs: 4500,
    procMs: 120,
    mode: 'simulation',
  },
];

export const SIM_BATCHES: SimBatch[] = [
  {
    id: 'BATCH-001',
    name: 'Tibungco Harvest A',
    status: 'active',
    target: 10,
    source: 'Tibungco Grower · Sim',
    counts: { Ripe: 1, Unripe: 1, Overripe: 2 },
  },
  {
    id: 'BATCH-002',
    name: 'Calinan Morning Lot',
    status: 'completed',
    target: 3,
    source: 'Calinan Farm · Sim',
    counts: { Ripe: 2, Unripe: 1, Overripe: 0 },
  },
  {
    id: 'BATCH-003',
    name: 'Toril Archive Lot',
    status: 'archived',
    target: 1,
    source: 'Toril Co-op · Sim',
    counts: { Ripe: 1, Unripe: 0, Overripe: 0 },
  },
];

export const SUMMARY_COUNTS = {
  total: SIM_RECORDS.length, // 8
  today: SIM_RECORDS.filter((r) => r.dateLabel.startsWith('Today')).length, // 3
  ripe: SIM_RECORDS.filter((r) => r.cls === 'Ripe').length, // 4
  unripe: SIM_RECORDS.filter((r) => r.cls === 'Unripe').length, // 2
  overripe: SIM_RECORDS.filter((r) => r.cls === 'Overripe').length, // 2
};

export const HARDWARE_SPECS = {
  host: '10.42.0.1:8000',
  sampleRateHz: 22050,
  channels: 'Mono',
  captureSeconds: 4.5,
  tapCount: 3,
  tapIntervalMs: 600,
  nMfcc: 40,
  timeFrames: 128,
  model: 'echoripen_model.tflite',
  tapperConfigured: false,
  processingStages: [
    'Connecting to Raspberry Pi 4',
    'Capturing chamber microphone audio',
    'Validating acoustic signal',
    'Extracting 40 MFCCs & running TFLite',
    'Sending result to mobile app',
  ],
};
