import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CLASSES, RipenessClass } from '@/constants/theme';
import { AppConfig, Assessment, Batch } from '@/types';

const STORAGE_KEY = 'echoripen.native.v1';

const scs = (c: RipenessClass, k: number): Record<RipenessClass, number> => {
  const o = CLASSES.filter((x) => x !== c);
  const a = Math.round((100 - k) * 0.6);
  return { [c]: k, [o[0]]: a, [o[1]]: 100 - k - a } as Record<RipenessClass, number>;
};

const createSeed = () => {
  const n = Date.now();
  const rows: [RipenessClass, number, number, string][] = [
    ['Ripe', 92, 0, 'BATCH-001'], ['Unripe', 85, 0, 'BATCH-001'], ['Ripe', 88, 1, 'BATCH-001'],
    ['Overripe', 81, 2, 'BATCH-001'], ['Ripe', 94, 3, 'BATCH-002'], ['Unripe', 74, 4, 'BATCH-002'],
    ['Ripe', 86, 5, ''], ['Overripe', 90, 6, 'BATCH-002'], ['Unripe', 82, 9, 'BATCH-003'], ['Ripe', 79, 12, ''],
  ];
  const batches: Batch[] = [
    { id: 'BATCH-001', name: 'Tibungco Harvest A', st: 'active', demo: true, q: 50, src: 'Tibungco Grower', notes: 'Morning calibrated lot', created: n - 3 * 864e5 },
    { id: 'BATCH-002', name: 'Calinan Morning Lot', st: 'completed', demo: true, q: 20, src: 'Calinan Farm', notes: 'Completed QA run', created: n - 7 * 864e5, completed: n - 2 * 864e5 },
    { id: 'BATCH-003', name: 'Toril Archive Lot', st: 'archived', demo: true, q: 15, src: 'Toril Co-op', notes: '', created: n - 14 * 864e5 },
  ];
  const recs: Assessment[] = rows.map((r, i) => ({
    id: `DUR-${1001 + i}`, ts: n - r[2] * 864e5 - i * 36e5, cls: r[0], conf: r[1],
    sc: scs(r[0], r[1]), b: r[3], dur: 4800, proc: 1950, att: 1, demo: true, sim: true,
  }));
  return { seq: 1010, batches, recs };
};

interface EchoState {
  hydrated: boolean;
  seq: number;
  recs: Assessment[];
  batches: Batch[];
  cfg: AppConfig;
  draft: Partial<Assessment> | null;
  hydrate: () => Promise<void>;
  persist: () => Promise<void>;
  setCfg: (patch: Partial<AppConfig>) => void;
  setDraft: (d: Partial<Assessment> | null) => void;
  nextDurianId: () => string;
  saveAssessment: (a: Assessment) => void;
  deleteAssessment: (id: string, ts: number) => void;
  saveBatch: (b: Partial<Batch> & { name: string }) => Batch;
  setBatchStatus: (id: string, st: Batch['st']) => void;
  removeDemo: () => void;
  clearHistory: () => void;
  restoreBackup: (data: { seq: number; recs: Assessment[]; batches: Batch[]; cfg?: AppConfig }) => void;
}

const seed = createSeed();

export const useEchoStore = create<EchoState>((set, get) => ({
  hydrated: false,
  seq: seed.seq,
  recs: seed.recs,
  batches: seed.batches,
  cfg: { theme: 'light', rpiHost: '192.168.4.1:8000', rpiConnected: true, demoMode: true, lastBackup: null, onboarded: false },
  draft: null,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({ ...parsed, hydrated: true });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },

  persist: async () => {
    const { seq, recs, batches, cfg } = get();
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ seq, recs, batches, cfg })); } catch {}
  },

  setCfg: (patch) => {
    set((s) => ({ cfg: { ...s.cfg, ...patch } }));
    get().persist();
  },

  setDraft: (draft) => set({ draft }),

  nextDurianId: () => {
    const next = get().seq + 1;
    set({ seq: next });
    get().persist();
    return `DUR-${next}`;
  },

  saveAssessment: (a) => {
    set((s) => ({ recs: [a, ...s.recs] }));
    get().persist();
  },

  deleteAssessment: (id, ts) => {
    set((s) => ({ recs: s.recs.filter((r) => !(r.id === id && r.ts === ts)) }));
    get().persist();
  },

  saveBatch: (input) => {
    let saved: Batch;
    set((s) => {
      const idx = input.id ? s.batches.findIndex((b) => b.id === input.id) : -1;
      if (idx >= 0) {
        saved = { ...s.batches[idx], ...input };
        const copy = [...s.batches];
        copy[idx] = saved;
        return { batches: copy };
      }
      saved = {
        id: `BATCH-${String(s.batches.length + 1).padStart(3, '0')}`,
        st: 'active',
        created: Date.now(),
        ...input,
      };
      return { batches: [saved, ...s.batches] };
    });
    get().persist();
    return saved!;
  },

  setBatchStatus: (id, st) => {
    set((s) => ({
      batches: s.batches.map((b) =>
        b.id === id ? { ...b, st, completed: st === 'completed' ? Date.now() : b.completed } : b
      ),
    }));
    get().persist();
  },

  removeDemo: () => {
    set((s) => ({ recs: s.recs.filter((r) => !r.demo), batches: s.batches.filter((b) => !b.demo) }));
    get().persist();
  },

  clearHistory: () => {
    set({ recs: [] });
    get().persist();
  },

  restoreBackup: (data) => {
    set((s) => ({ seq: data.seq || s.seq, recs: data.recs, batches: data.batches, cfg: data.cfg || s.cfg }));
    get().persist();
  },
}));
