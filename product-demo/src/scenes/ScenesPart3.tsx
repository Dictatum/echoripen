import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CapturePanel, FILM, FilmStage, ScreenFeature } from '../components/FilmLayout';
import { SafeAsset } from '../components/MotionPrimitives';

export const BatchesScene: React.FC = () => (
  <ScreenFeature
    wide
    screenLeft
    tone="green"
    title="Track a harvest by batch"
    detail="Open a batch to check its target, progress, and mix of ripeness stages."
    note="Sample batch · Tibungco Harvest A"
  >
    <CapturePanel name="batches" alt="EchoRipen Batches list" width={378} />
    <CapturePanel name="batch-detail" alt="Tibungco Harvest A batch details and ripeness distribution" width={414} />
  </ScreenFeature>
);

export const ReportsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const week = frame >= 4.1 * fps;
  return (
    <ScreenFeature
      title="Compare assessment periods"
      detail="Choose a date range to see the total assessments and how they break down by ripeness."
      note="Sample records"
    >
      <CapturePanel
        name={week ? 'reports-week' : 'reports'}
        alt={week ? 'Reports filtered to the past week' : 'Reports showing all assessments'}
        tap={{ x: 28, y: 12, second: 3.8 }}
      />
    </ScreenFeature>
  );
};

export const DiagnosticsScene: React.FC = () => (
  <ScreenFeature
    screenLeft
    tone="dark"
    title="Check hardware before a run"
    detail="See whether the Raspberry Pi is connected and inspect component and self-test controls."
    note="Captured with hardware offline"
  >
    <CapturePanel name="diagnostics" alt="Diagnostics with offline Raspberry Pi and component controls" />
  </ScreenFeature>
);

export const OfflineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const second = frame / fps;
  return (
    <ScreenFeature
      title="Keep records on the device"
      detail="Switch between light and dark, or open Data Management to see what’s stored locally and remove sample records."
      tone={second < 3.85 ? 'paper' : 'green'}
    >
      <CapturePanel
        name={second < 3.85 ? 'settings' : second < 6 ? 'settings-dark' : 'data-dark'}
        alt={second < 6 ? 'EchoRipen Appearance settings' : 'EchoRipen Data Management in dark mode'}
        tap={second < 3.85 ? { x: 65, y: 14, second: 3.56 } : undefined}
      />
    </ScreenFeature>
  );
};

const finale = [
  { name: 'home', label: 'Dashboard' },
  { name: 'result', label: 'Assessment Result' },
  { name: 'reports', label: 'Reports' },
] as const;

export const FinaleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const offset = interpolate(frame, [1.4 * fps, 3.5 * fps], [0, 420], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
  return (
    <FilmStage tone="dark" style={{
      display: 'grid', placeItems: 'center',
      backgroundImage: 'radial-gradient(ellipse at 50% 44%, #304724, #111a13 67%)',
    }}>
      {offset < 420 && (
        <div style={{ display: 'flex', gap: 34, opacity: 1 - offset / 420, translate: `0px ${offset}px` }}>
          {finale.map(screen => <CapturePanel key={screen.name} name={screen.name} alt={screen.label} width={338} />)}
        </div>
      )}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 282, textAlign: 'center',
        opacity: interpolate(frame, [2.1 * fps, 3.6 * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
      }}>
        <SafeAsset file="01-logo.svg" size={150} style={{ margin: '0 auto 30px' }} />
        <div style={{ fontSize: 120, lineHeight: 1.06, fontWeight: 800, letterSpacing: '-0.047em' }}>EchoRipen</div>
        <div style={{ fontSize: 32, fontWeight: 600, color: FILM.accent, marginTop: 24 }}>
          Hear the difference. Know the ripeness.
        </div>
      </div>
    </FilmStage>
  );
};
