import React from 'react';
import { THEME, SIM_RECORDS, SIM_BATCHES, SUMMARY_COUNTS, HARDWARE_SPECS, RipenessClass } from '../data';
import { SafeAsset, DonutChart, WaveformBars } from '../components/MotionPrimitives';
import { Settings, Mic, ChevronRight, Check, Search, Download, Wifi, ShieldAlert, OctagonX, Activity, Database, Info } from 'lucide-react';

const palette = (dark: boolean) => (dark ? THEME.dark : THEME.light);

const clsPal = (c: RipenessClass, dark: boolean) => {
  const m = THEME.classes[c];
  return { main: m.main, bg: dark ? m.bgDark : m.bg, text: dark ? m.textDark : m.text };
};

export const AppHeader: React.FC<{
  dark?: boolean;
  wifiStatus?: 'ready' | 'sim' | 'degraded' | 'offline';
}> = ({ dark = false, wifiStatus = 'sim' }) => {
  const C = palette(dark);
  const dotColor =
    wifiStatus === 'ready' || wifiStatus === 'sim' ? THEME.accent : wifiStatus === 'degraded' ? '#F59E0B' : '#EF4444';
  const label =
    wifiStatus === 'sim'
      ? 'Simulation'
      : wifiStatus === 'ready'
      ? 'RPi 4 Ready'
      : wifiStatus === 'degraded'
      ? 'RPi 4 Degraded'
      : 'RPi 4 Offline';

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px 8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <SafeAsset file="01-logo.svg" size={26} />
        <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.02em', color: C.tx }}>ECHORIPEN</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            background: '#0E0F0E',
            padding: '5px 10px',
            borderRadius: 99,
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div style={{ width: 7, height: 7, borderRadius: 99, background: dotColor }} />
          <span style={{ fontSize: 10, fontWeight: 700, color: '#fff' }}>{label}</span>
        </div>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 99,
            background: C.sf,
            border: `1px solid ${C.bd}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Settings size={14} color={C.tx} />
        </div>
      </div>
    </div>
  );
};

export const BottomTabs: React.FC<{ active: 'home' | 'history' | 'add' | 'batches' | 'more'; dark?: boolean }> = ({
  active,
  dark = false,
}) => {
  const C = palette(dark);
  const items: Array<{ k: typeof active; l: string }> = [
    { k: 'home', l: 'Home' },
    { k: 'history', l: 'History' },
    { k: 'add', l: 'Assess' },
    { k: 'batches', l: 'Batches' },
    { k: 'more', l: 'More' },
  ];
  return (
    <div
      style={{
        height: 46,
        background: C.sf,
        borderTop: `1px solid ${C.bd}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '0 6px',
      }}
    >
      {items.map((it) => {
        const on = it.k === active;
        if (it.k === 'add') {
          return (
            <div
              key={it.k}
              style={{
                background: THEME.accent,
                color: '#0A0A0A',
                borderRadius: 99,
                padding: '5px 12px',
                fontSize: 10,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Mic size={11} color="#0A0A0A" />
              {it.l}
            </div>
          );
        }
        return (
          <div
            key={it.k}
            style={{
              fontSize: 10,
              fontWeight: on ? 800 : 600,
              color: on ? C.tx : C.tx2,
            }}
          >
            {it.l}
          </div>
        );
      })}
    </div>
  );
};

export const DashboardScreen: React.FC<{
  dark?: boolean;
  wifiStatus?: 'ready' | 'sim' | 'degraded' | 'offline';
  countProgress?: number;
}> = ({ dark = false, wifiStatus = 'sim', countProgress = 1 }) => {
  const C = palette(dark);
  const b = SIM_BATCHES[0];
  const total = Math.round(SUMMARY_COUNTS.total * countProgress);
  const today = Math.round(SUMMARY_COUNTS.today * countProgress);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx }}>
      <AppHeader dark={dark} wifiStatus={wifiStatus} />
      <div style={{ flex: 1, padding: '4px 14px 10px', display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
        {/* Hero Card */}
        <div
          style={{
            background: C.heroBg,
            borderRadius: 20,
            padding: '14px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#fff',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.18 }}>Assess durian ripeness</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.68)', marginTop: 4 }}>
              Record tapping sounds via RPi 4.
            </div>
            <div
              style={{
                marginTop: 10,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: THEME.accent,
                color: '#0A0A0A',
                padding: '7px 12px',
                borderRadius: 99,
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              <Mic size={12} color="#0A0A0A" /> Add Durian
            </div>
          </div>
          <SafeAsset file="04-dashboard-hero.svg" size={92} />
        </div>

        {/* Summary Card */}
        <div style={{ background: C.sf, borderRadius: 18, padding: 12, border: `1px solid ${C.bd}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{total}</div>
              <div style={{ fontSize: 10, color: C.tx2, marginTop: 3 }}>Total saved assessments · Sim</div>
            </div>
            <div
              style={{
                background: THEME.accent,
                color: '#0A0A0A',
                padding: '4px 9px',
                borderRadius: 99,
                fontSize: 10,
                fontWeight: 800,
              }}
            >
              {today} today
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {(['Unripe', 'Ripe', 'Overripe'] as RipenessClass[]).map((k) => {
              const p = clsPal(k, dark);
              const val = k === 'Ripe' ? SUMMARY_COUNTS.ripe : k === 'Unripe' ? SUMMARY_COUNTS.unripe : SUMMARY_COUNTS.overripe;
              return (
                <div key={k} style={{ flex: 1, background: p.bg, borderRadius: 10, padding: '6px 8px' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, color: p.text }}>{k}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: p.text }}>{Math.round(val * countProgress)}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Batch */}
        <div style={{ background: C.sf, borderRadius: 16, padding: '10px 12px', border: `1px solid ${C.bd}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800 }}>{b.name}</div>
              <div style={{ fontSize: 10, color: C.tx2 }}>
                {b.id} · 4/{b.target} assessed
              </div>
            </div>
            <ChevronRight size={15} color={C.tx2} />
          </div>
          <div style={{ height: 6, background: C.sf2, borderRadius: 99, marginTop: 8, overflow: 'hidden' }}>
            <div style={{ width: '40%', height: '100%', background: THEME.signal, borderRadius: 99 }} />
          </div>
        </div>

        {/* Recent Record */}
        <div style={{ background: C.sf, borderRadius: 16, padding: '9px 12px', border: `1px solid ${C.bd}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800 }}>{SIM_RECORDS[0].id}</div>
            <div style={{ fontSize: 10, color: C.tx2 }}>{SIM_RECORDS[0].batchId} · {SIM_RECORDS[0].dateLabel}</div>
          </div>
          <div style={{ background: clsPal('Ripe', dark).bg, color: clsPal('Ripe', dark).text, padding: '4px 10px', borderRadius: 99, fontSize: 10, fontWeight: 800 }}>
            Ripe · 89%
          </div>
        </div>
      </div>
      <BottomTabs active="home" dark={dark} />
    </div>
  );
};

export const AddDurianScreen: React.FC<{ dark?: boolean; batchAssigned?: boolean }> = ({ dark = false, batchAssigned = true }) => {
  const C = palette(dark);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx }}>
      <AppHeader dark={dark} wifiStatus="sim" />
      <div style={{ flex: 1, padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <SafeAsset file="08-acoustic-assessment.svg" size={68} />
          <div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>Add Durian</div>
            <div style={{ fontSize: 11, color: C.tx2 }}>Prepare automatic chamber run</div>
          </div>
        </div>

        <div style={{ background: C.sf, borderRadius: 16, padding: 12, border: `1px solid ${C.bd}` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.tx2 }}>GENERATED DURIAN ID</div>
          <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>DUR-1012</div>
        </div>

        <div style={{ background: C.sf, borderRadius: 16, padding: 12, border: `1px solid ${C.bd}` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.tx2 }}>OPTIONAL BATCH</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            <div style={{ padding: '6px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700, background: batchAssigned ? THEME.accent : C.sf2, color: '#0A0A0A' }}>
              Tibungco Harvest A
            </div>
            <div style={{ padding: '6px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700, background: C.sf2, color: C.tx2 }}>
              Standalone
            </div>
          </div>
        </div>

        <div style={{ background: C.sf, borderRadius: 16, padding: 12, border: `1px solid ${C.bd}` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.tx2 }}>HARDWARE & MODE STATUS</div>
          <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4, color: THEME.signal }}>
            Simulation Mode · Deterministic Fixture
          </div>
          <div style={{ fontSize: 10, color: C.tx2, marginTop: 2 }}>
            Production host: {HARDWARE_SPECS.host} (POST /assess/auto)
          </div>
        </div>

        <div
          style={{
            marginTop: 'auto',
            marginBottom: 8,
            background: '#0A0A0A',
            color: '#fff',
            borderRadius: 16,
            padding: '13px 16px',
            textAlign: 'center',
            fontSize: 13,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Mic size={15} color={THEME.accent} /> Start Assessment
        </div>
      </div>
      <BottomTabs active="add" dark={dark} />
    </div>
  );
};

export const ProcessingScreen: React.FC<{ activeStage: number; dark?: boolean }> = ({ activeStage, dark = false }) => {
  const C = palette(dark);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        background: C.bg,
        color: C.tx,
        padding: '18px 20px',
      }}
    >
      <SafeAsset file="10-processing.svg" size={126} />
      <div style={{ fontSize: 18, fontWeight: 800, marginTop: 10 }}>Automatic Assessment</div>
      <div style={{ fontSize: 11, color: C.tx2, marginTop: 3 }}>RPi 4 ({HARDWARE_SPECS.host}) · Guided Sequence</div>

      <div style={{ width: '100%', marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {HARDWARE_SPECS.processingStages.map((s, i) => {
          const done = i <= activeStage;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 99,
                  background: done ? THEME.signal : C.bd,
                  flexShrink: 0,
                }}
              />
              <div style={{ fontSize: 11, fontWeight: done ? 700 : 500, color: done ? C.tx : C.tx2 }}>{s}</div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 22,
          width: '100%',
          background: '#FEE2E2',
          color: THEME.red,
          borderRadius: 14,
          padding: '10px 0',
          textAlign: 'center',
          fontSize: 12,
          fontWeight: 800,
        }}
      >
        Cancel Assessment
      </div>
    </div>
  );
};

export const ResultScreen: React.FC<{ dark?: boolean; barProgress?: number }> = ({ dark = true, barProgress = 1 }) => {
  const C = palette(dark);
  const ripe = clsPal('Ripe', dark);
  const scores: Array<[RipenessClass, number]> = [
    ['Unripe', 7],
    ['Ripe', 89],
    ['Overripe', 4],
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx, padding: '10px 14px', gap: 9 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 16, fontWeight: 800 }}>Assessment Result</div>
        <div style={{ background: THEME.accent, color: '#0A0A0A', fontSize: 9, fontWeight: 800, padding: '3px 8px', borderRadius: 99 }}>
          SIMULATION MODE
        </div>
      </div>

      <div style={{ background: ripe.bg, borderRadius: 18, padding: '12px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SafeAsset file="06-ripe.svg" size={102} />
        <div style={{ fontSize: 24, fontWeight: 800, color: ripe.text, marginTop: 2 }}>Ripe</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: ripe.text, opacity: 0.85 }}>Hinog · 89% confidence</div>
      </div>

      <div style={{ background: C.sf, borderRadius: 16, padding: 12, border: `1px solid ${C.bd}` }}>
        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Classification scores</div>
        {scores.map(([k, val]) => {
          const p = clsPal(k, dark);
          return (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ width: 54, fontSize: 10, fontWeight: 700 }}>{k}</div>
              <div style={{ flex: 1, height: 7, background: C.sf2, borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ width: `${val * barProgress}%`, height: '100%', background: p.main, borderRadius: 99 }} />
              </div>
              <div style={{ width: 30, fontSize: 10, fontWeight: 800, textAlign: 'right' }}>{val}%</div>
            </div>
          );
        })}
      </div>

      <div style={{ background: ripe.bg, borderRadius: 14, padding: '10px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: ripe.text }}>Recommendation</div>
        <div style={{ fontSize: 11, color: ripe.text, marginTop: 2 }}>Prioritize for sale or consumption.</div>
      </div>

      <div
        style={{
          marginTop: 'auto',
          background: dark ? '#FFFFFF' : '#0A0A0A',
          color: dark ? '#0A0A0A' : '#FFFFFF',
          borderRadius: 14,
          padding: '11px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          fontSize: 12,
          fontWeight: 800,
        }}
      >
        <Check size={14} /> Save Result
      </div>
    </div>
  );
};

export const SuccessScreen: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const C = palette(dark);
  return (
    <div style={{ height: '100%', background: C.bg, color: C.tx, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center' }}>
      <SafeAsset file="12-assessment-success.svg" size={140} />
      <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10 }}>Assessment Saved</div>
      <div style={{ fontSize: 11, color: C.tx2, marginTop: 4 }}>DUR-1011 · Ripe (89%) · Simulation Mode</div>
      <div style={{ marginTop: 20, width: '100%', background: '#0A0A0A', color: '#fff', borderRadius: 14, padding: '11px 0', fontSize: 12, fontWeight: 800 }}>
        View in History
      </div>
    </div>
  );
};

export const HistoryScreen: React.FC<{ dark?: boolean; filter?: 'All' | 'Ripe' }> = ({ dark = false, filter = 'All' }) => {
  const C = palette(dark);
  const rows = filter === 'Ripe' ? SIM_RECORDS.filter((r) => r.cls === 'Ripe') : SIM_RECORDS;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx }}>
      <AppHeader dark={dark} wifiStatus="sim" />
      <div style={{ flex: 1, padding: '4px 14px', display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 17, fontWeight: 800 }}>History</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 700, background: C.sf, padding: '4px 8px', borderRadius: 8, border: `1px solid ${C.bd}` }}>
            <Download size={11} /> CSV
          </div>
        </div>
        <div style={{ background: C.sf, borderRadius: 12, padding: '7px 10px', border: `1px solid ${C.bd}`, display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: C.tx2 }}>
          <Search size={13} /> Search DUR-1011 or batch…
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['All', 'Ripe', 'Unripe', 'Overripe'] as const).map((chip) => {
            const on = chip === filter;
            return (
              <div key={chip} style={{ padding: '4px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700, background: on ? '#0A0A0A' : C.sf, color: on ? '#fff' : C.tx2, border: `1px solid ${C.bd}` }}>
                {chip}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {rows.slice(0, 5).map((r) => {
            const p = clsPal(r.cls, dark);
            return (
              <div key={r.id} style={{ background: C.sf, borderRadius: 14, padding: '9px 11px', border: `1px solid ${C.bd}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800 }}>{r.id}</div>
                  <div style={{ fontSize: 10, color: C.tx2 }}>{r.batchId} · {r.dateLabel}</div>
                </div>
                <div style={{ background: p.bg, color: p.text, padding: '4px 9px', borderRadius: 99, fontSize: 10, fontWeight: 800 }}>
                  {r.cls} · {r.conf}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <BottomTabs active="history" dark={dark} />
    </div>
  );
};

export const BatchesScreen: React.FC<{ dark?: boolean; mode?: 'list' | 'detail' }> = ({ dark = true, mode = 'list' }) => {
  const C = palette(dark);
  const b = SIM_BATCHES[0];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx }}>
      <AppHeader dark={dark} wifiStatus="sim" />
      <div style={{ flex: 1, padding: '6px 14px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 17, fontWeight: 800 }}>{mode === 'detail' ? b.name : 'Batches'}</div>
          <SafeAsset file="11-batch.svg" size={34} />
        </div>

        {mode === 'list' ? (
          SIM_BATCHES.map((item) => {
            const count = item.counts.Ripe + item.counts.Unripe + item.counts.Overripe;
            const pct = Math.min(100, Math.round((count / item.target) * 100));
            return (
              <div key={item.id} style={{ background: C.sf, borderRadius: 16, padding: 11, border: `1px solid ${C.bd}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 12, fontWeight: 800 }}>{item.name}</div>
                  <div style={{ fontSize: 9, fontWeight: 800, padding: '3px 7px', borderRadius: 99, background: item.status === 'active' ? THEME.accent : C.sf2, color: item.status === 'active' ? '#0A0A0A' : C.tx2 }}>
                    {item.status.toUpperCase()}
                  </div>
                </div>
                <div style={{ fontSize: 10, color: C.tx2, marginTop: 3 }}>{item.source} · {count}/{item.target}</div>
                <div style={{ height: 5, background: C.sf2, borderRadius: 99, marginTop: 7, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: THEME.signal, borderRadius: 99 }} />
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ background: C.sf, borderRadius: 16, padding: 12, border: `1px solid ${C.bd}`, display: 'flex', alignItems: 'center', gap: 12 }}>
              <DonutChart ripe={b.counts.Ripe} unripe={b.counts.Unripe} overripe={b.counts.Overripe} size={86} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>4 / {b.target} Assessed</div>
                <div style={{ fontSize: 10, color: C.tx2, marginTop: 3 }}>Ripe: 1 · Unripe: 1 · Overripe: 2</div>
              </div>
            </div>
            <div style={{ background: C.sf, borderRadius: 14, padding: 11, border: `1px solid ${C.bd}`, fontSize: 11, fontWeight: 700 }}>
              Lifecycle: Mark Completed · Archive · Export CSV
            </div>
          </div>
        )}
      </div>
      <BottomTabs active="batches" dark={dark} />
    </div>
  );
};

export const ReportsScreen: React.FC<{ dark?: boolean; chartProgress?: number }> = ({ dark = false, chartProgress = 1 }) => {
  const C = palette(dark);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx, padding: '10px 14px', gap: 9 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 17, fontWeight: 800 }}>Reports</div>
        <div style={{ background: THEME.accent, color: '#0A0A0A', fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 99 }}>
          Export CSV
        </div>
      </div>

      <div style={{ display: 'flex', gap: 5 }}>
        {['Today', 'Week', 'Month', 'Custom'].map((t, i) => (
          <div key={t} style={{ padding: '4px 9px', borderRadius: 99, fontSize: 10, fontWeight: 700, background: i === 1 ? '#0A0A0A' : C.sf, color: i === 1 ? '#fff' : C.tx2, border: `1px solid ${C.bd}` }}>
            {t}
          </div>
        ))}
      </div>

      <div style={{ background: C.sf, borderRadius: 18, padding: 12, border: `1px solid ${C.bd}`, display: 'flex', alignItems: 'center', gap: 12 }}>
        <DonutChart ripe={SUMMARY_COUNTS.ripe} unripe={SUMMARY_COUNTS.unripe} overripe={SUMMARY_COUNTS.overripe} size={104} progress={chartProgress} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>{SUMMARY_COUNTS.total} Simulated Runs</div>
          <div style={{ fontSize: 10, color: C.tx2, marginTop: 4 }}>Ripe 50% · Unripe 25% · Overripe 25%</div>
        </div>
      </div>

      <div style={{ background: C.sf, borderRadius: 18, padding: 12, border: `1px solid ${C.bd}`, flex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 8 }}>Activity Trend</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 86, paddingTop: 6 }}>
          {[35, 62, 48, 84, 52, 95, 76].map((h, i) => (
            <div key={i} style={{ flex: 1, height: `${h * chartProgress}%`, background: i === 5 ? THEME.accent : C.tx, borderRadius: 6, opacity: i === 5 ? 1 : 0.78 }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const DiagnosticsScreen: React.FC<{ dark?: boolean }> = ({ dark = true }) => {
  const C = palette(dark);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx, padding: '10px 14px', gap: 8 }}>
      <div style={{ fontSize: 17, fontWeight: 800 }}>Diagnostics</div>

      <div style={{ background: C.sf, borderRadius: 16, padding: 11, border: `1px solid ${C.bd}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 800 }}>Raspberry Pi 4</span>
          <span style={{ fontSize: 10, fontWeight: 800, color: THEME.accent }}>{HARDWARE_SPECS.host}</span>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          {(['Production', 'HW Test', 'Simulation'] as const).map((m, i) => (
            <div key={m} style={{ flex: 1, textAlign: 'center', padding: '5px 4px', borderRadius: 8, fontSize: 9, fontWeight: 800, background: i === 2 ? THEME.accent : C.sf2, color: i === 2 ? '#0A0A0A' : C.tx2 }}>
              {m}
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: C.sf, borderRadius: 16, padding: 11, border: `1px solid ${C.bd}`, display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ fontSize: 11, fontWeight: 800 }}>Hardware Components</div>
        {[
          ['Chamber Microphone', 'Unverified until Pi test', '#F59E0B'],
          ['TFLite MFCC-CNN', 'echoripen_model.tflite', THEME.signalDark],
          ['Calibrated Tapper', 'Disabled (configured: false)', C.tx2],
        ].map(([name, detail, col]) => (
          <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: C.sf2, borderRadius: 10, padding: '6px 9px' }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800 }}>{name}</div>
              <div style={{ fontSize: 9, color: C.tx2 }}>{detail}</div>
            </div>
            <div style={{ width: 8, height: 8, borderRadius: 99, background: col }} />
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <div style={{ flex: 1, background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 12, padding: '9px 0', textAlign: 'center', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <ShieldAlert size={12} /> Self-Test
        </div>
        <div style={{ flex: 1, background: '#7F1D1D', color: '#FCA5A5', borderRadius: 12, padding: '9px 0', textAlign: 'center', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <OctagonX size={12} /> Stop All
        </div>
      </div>
    </div>
  );
};

export const SettingsScreen: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const C = palette(dark);
  const rows = [
    { icon: Wifi, title: 'RPi 4 & Box Mic', sub: HARDWARE_SPECS.host },
    { icon: Activity, title: 'Audio Configuration', sub: '22,050 Hz · Mono · 4.5s' },
    { icon: Database, title: 'Model Information', sub: '40 MFCC × 128 · TFLite CNN' },
    { icon: Download, title: 'Backup & Restore', sub: 'Local JSON & CSV export' },
    { icon: Info, title: 'About ECHORIPEN', sub: 'Offline-first · v1.0.0' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, color: C.tx, padding: '10px 14px', gap: 8 }}>
      <div style={{ fontSize: 17, fontWeight: 800 }}>Settings</div>
      <div style={{ background: C.sf, borderRadius: 14, padding: '9px 11px', border: `1px solid ${C.bd}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 800 }}>Theme</span>
        <div style={{ display: 'flex', gap: 5 }}>
          {['Light', 'Dark'].map((t) => {
            const on = (t === 'Dark') === dark;
            return (
              <div key={t} style={{ padding: '4px 10px', borderRadius: 99, fontSize: 10, fontWeight: 800, background: on ? THEME.accent : C.sf2, color: on ? '#0A0A0A' : C.tx2 }}>
                {t}
              </div>
            );
          })}
        </div>
      </div>
      {rows.map((r) => {
        const Icon = r.icon;
        return (
          <div key={r.title} style={{ background: C.sf, borderRadius: 14, padding: '9px 11px', border: `1px solid ${C.bd}`, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icon size={15} color={C.tx} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 800 }}>{r.title}</div>
              <div style={{ fontSize: 9, color: C.tx2 }}>{r.sub}</div>
            </div>
            <ChevronRight size={13} color={C.tx2} />
          </div>
        );
      })}
    </div>
  );
};
