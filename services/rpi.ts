import { RipenessClass } from '@/constants/theme';
import { OperatingMode, RpiHealthResponse } from '@/types';

export const DEFAULT_HOTSPOT_HOST = '10.42.0.1:8000';
const DISCOVERY_CANDIDATES = [
  '10.42.0.1:8000',
  '192.168.4.1:8000',
  'echoripen.local:8000',
  'raspberrypi.local:8000',
];

export interface RpiResult {
  cls: RipenessClass;
  conf: number;
  sc: Record<RipenessClass, number>;
  dur: number;
  proc: number;
  audioUrl?: string;
  sim: boolean;
  mode: OperatingMode;
}

export interface ApiReply<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function normalizeHost(host: string): string {
  const cleaned = host.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  if (!cleaned) return '';
  return cleaned.includes(':') ? cleaned : `${cleaned}:8000`;
}

async function fetchJson<T>(url: string, init: RequestInit = {}, timeoutMs = 2500): Promise<ApiReply<T>> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal });
    const text = await res.text();
    let parsed: any = null;
    try { parsed = text ? JSON.parse(text) : null; } catch {}
    if (!res.ok) {
      return { ok: false, error: parsed?.detail || parsed?.error || text || `HTTP ${res.status}` };
    }
    return { ok: true, data: parsed as T };
  } catch (e: any) {
    if (e?.name === 'AbortError') return { ok: false, error: `Connection timed out (${timeoutMs}ms)` };
    return { ok: false, error: e?.message || 'Unable to reach Raspberry Pi 4' };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkRpiHealth(host: string, timeoutMs = 2500): Promise<ApiReply<RpiHealthResponse>> {
  const h = normalizeHost(host);
  if (!h) return { ok: false, error: 'No Raspberry Pi host configured' };
  return fetchJson<RpiHealthResponse>(`http://${h}/health`, { method: 'GET' }, timeoutMs);
}

export async function discoverRpi(savedHosts: string[] = []): Promise<{ host: string; health: RpiHealthResponse } | null> {
  const unique = Array.from(new Set([...savedHosts.map(normalizeHost), ...DISCOVERY_CANDIDATES].filter(Boolean)));
  for (const host of unique) {
    const res = await checkRpiHealth(host, 1800);
    if (res.ok && res.data) return { host, health: res.data };
  }
  return null;
}

export async function pingRpi(host: string, timeoutMs = 2500): Promise<boolean> {
  const res = await checkRpiHealth(host, timeoutMs);
  return res.ok;
}

function mapClass(k: string): RipenessClass {
  const low = (k || '').toLowerCase();
  if (low === 'unripe') return 'Unripe';
  if (low === 'overripe') return 'Overripe';
  return 'Ripe';
}

// Deterministic simulation fixture (never used as fallback for failed production runs)
const SIM_FIXTURES: RpiResult[] = [
  { cls: 'Ripe', conf: 89, sc: { Ripe: 89, Unripe: 7, Overripe: 4 }, dur: 4500, proc: 1200, sim: true, mode: 'simulation' },
  { cls: 'Unripe', conf: 84, sc: { Unripe: 84, Ripe: 11, Overripe: 5 }, dur: 4500, proc: 1150, sim: true, mode: 'simulation' },
  { cls: 'Overripe', conf: 81, sc: { Overripe: 81, Ripe: 13, Unripe: 6 }, dur: 4500, proc: 1250, sim: true, mode: 'simulation' },
];

export async function runAutomaticAssessment(
  host: string,
  durianId: string,
  mode: OperatingMode
): Promise<RpiResult> {
  if (mode === 'simulation') {
    await new Promise((r) => setTimeout(r, 900));
    const idx = parseInt(durianId.replace(/\D/g, ''), 10) || 0;
    return { ...SIM_FIXTURES[idx % SIM_FIXTURES.length] };
  }

  // Production / Hardware Test: strictly execute on Raspberry Pi 4 — never silently fake results
  const h = normalizeHost(host);
  const res = await fetchJson<any>(
    `http://${h}/assess/auto`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ durian_id: durianId, mode }),
    },
    20000
  );
  if (!res.ok || !res.data) {
    throw new Error(res.error || 'Automatic assessment failed on Raspberry Pi 4');
  }
  const d = res.data;
  return {
    cls: mapClass(d.classification),
    conf: Math.round((d.confidence || 0) * 100),
    sc: {
      Unripe: Math.round((d.scores?.unripe || 0) * 100),
      Ripe: Math.round((d.scores?.ripe || 0) * 100),
      Overripe: Math.round((d.scores?.overripe || 0) * 100),
    },
    dur: d.recording_duration_ms || 4500,
    proc: d.processing_duration_ms || 1500,
    audioUrl: d.audio_url ? `http://${h}${d.audio_url}` : undefined,
    sim: Boolean(d.simulated),
    mode,
  };
}

export async function cancelRpiAssessment(host: string): Promise<ApiReply<{ status: string }>> {
  return fetchJson(`http://${normalizeHost(host)}/assess/cancel`, { method: 'POST' }, 2500);
}

export async function testRpiComponent(host: string, component: string, allowMechanical = false): Promise<ApiReply<any>> {
  return fetchJson(
    `http://${normalizeHost(host)}/hardware/test/${component}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ allow_mechanical: allowMechanical }),
    },
    10000
  );
}

export async function runRpiSelfTest(host: string): Promise<ApiReply<any>> {
  return fetchJson(`http://${normalizeHost(host)}/hardware/self-test`, { method: 'POST' }, 15000);
}

export async function stopAllRpiHardware(host: string): Promise<ApiReply<any>> {
  return fetchJson(`http://${normalizeHost(host)}/hardware/stop-all`, { method: 'POST' }, 3000);
}

export async function configureRpiStepper(
  host: string,
  stepPin: number,
  directionPin: number,
  testSteps = 40,
  mountedAndSafe = true,
  stepDelayUs = 900
): Promise<ApiReply<any>> {
  return fetchJson(
    `http://${normalizeHost(host)}/hardware/stepper/config`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        step_pin: stepPin,
        direction_pin: directionPin,
        test_steps: testSteps,
        mounted_and_safe: mountedAndSafe,
        step_delay_us: stepDelayUs,
      }),
    },
    3000
  );
}
