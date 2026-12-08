import { CLASSES, RipenessClass } from '@/constants/theme';

export interface RpiResult {
  cls: RipenessClass;
  conf: number;
  sc: Record<RipenessClass, number>;
  dur: number;
  proc: number;
  audioUrl?: string;
  sim: boolean;
}

export async function pingRpi(host: string, timeoutMs = 900): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`http://${host}/health`, { signal: ctrl.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function startRpiRecording(host: string, durianId: string): Promise<void> {
  const res = await fetch(`http://${host}/record/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ durian_id: durianId }),
  });
  if (!res.ok) throw new Error('Failed to start RPi 4 chamber microphone');
}

export async function cancelRpiRecording(host: string): Promise<void> {
  try {
    await fetch(`http://${host}/record/cancel`, { method: 'POST' });
  } catch {}
}

export async function stopAndAssessOnRpi(host: string, durianId: string, demoMode: boolean): Promise<RpiResult> {
  if (!demoMode) {
    const res = await fetch(`http://${host}/record/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ durian_id: durianId }),
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => 'RPi 4 inference failed');
      throw new Error(msg || 'RPi 4 inference failed');
    }
    const data = await res.json();
    const mapCls = (k: string): RipenessClass =>
      k.toLowerCase() === 'unripe' ? 'Unripe' : k.toLowerCase() === 'overripe' ? 'Overripe' : 'Ripe';
    return {
      cls: mapCls(data.classification),
      conf: Math.round((data.confidence || 0) * 100),
      sc: {
        Unripe: Math.round((data.scores?.unripe || 0) * 100),
        Ripe: Math.round((data.scores?.ripe || 0) * 100),
        Overripe: Math.round((data.scores?.overripe || 0) * 100),
      },
      dur: data.recording_duration_ms || 4800,
      proc: data.processing_duration_ms || 1800,
      audioUrl: data.audio_url ? `http://${host}${data.audio_url}` : undefined,
      sim: false,
    };
  }
  const w = [Math.random() * 0.8 + 0.2, Math.random(), Math.random() * 0.7 + 0.1];
  const cls = CLASSES[w.indexOf(Math.max(...w))];
  const conf = 68 + Math.floor(Math.random() * 28);
  const o = CLASSES.filter((x) => x !== cls);
  const a = Math.round((100 - conf) * 0.6);
  return {
    cls,
    conf,
    sc: { [cls]: conf, [o[0]]: a, [o[1]]: 100 - conf - a } as Record<RipenessClass, number>,
    dur: 4800,
    proc: 1950,
    sim: true,
  };
}
