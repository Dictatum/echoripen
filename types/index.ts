import { RipenessClass } from '@/constants/theme';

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
  rpiHost: string;
  rpiConnected: boolean;
  demoMode: boolean;
  lastBackup: number | null;
  onboarded: boolean;
}
