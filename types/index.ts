import { RipenessClass } from '@/constants/theme';

export type OperatingMode = 'production' | 'hardware_test' | 'simulation';

export interface ComponentStatus {
  name: string;
  available: boolean;
  configured: boolean;
  ready: boolean;
  safe?: boolean;
  detail: string;
}

export interface RpiHealthResponse {
  status: 'ok' | 'degraded';
  device: string;
  mode: string;
  busy: boolean;
  hardware_ready: boolean;
  model_ready: boolean;
  mic_ready: boolean;
  sample_rate: number;
  components: Record<string, ComponentStatus>;
  error?: string | null;
}

export interface Assessment {
  id: string;
  ts: number;
  cls: RipenessClass;
  conf: number;
  sc: Record<RipenessClass, number>;
  b: string;
  dur: number;
  proc: number;
  att: number;
  audioUri?: string;
  mode?: OperatingMode;
  demo?: boolean;
  sim?: boolean;
}

export interface Batch {
  id: string;
  name: string;
  st: 'active' | 'completed' | 'archived';
  q?: number;
  src?: string;
  notes?: string;
  created: number;
  completed?: number;
  demo?: boolean;
}

export interface AppConfig {
  theme: 'light' | 'dark' | 'system';
  mode: OperatingMode;
  rpiHost: string;
  savedHosts: string[];
  rpiConnected: boolean;
  hardwareReady: boolean;
  lastHeartbeat: number | null;
  lastError: string | null;
  demoMode: boolean;
  lastBackup: number | null;
  onboarded: boolean;
}
