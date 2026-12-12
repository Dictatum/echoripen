import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CapturePanel, FILM, FilmStage, FilmTitle, ScreenFeature } from '../components/FilmLayout';

export const AddScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const assigned = frame >= 3.1 * fps;
  return (
    <ScreenFeature
      screenLeft
      title="Start with one durian"
      detail="EchoRipen assigns an ID automatically. Choose a batch and start the assessment."
      note="Simulation mode"
    >
      <CapturePanel
        name={assigned ? 'add-batch' : 'add'}
        alt={assigned ? 'Add Durian with Tibungco Harvest A selected' : 'Add Durian with an automatically generated ID'}
        tap={assigned ? { x: 69, y: 73, second: 9.6 } : { x: 56, y: 50, second: 2.8 }}
      />
    </ScreenFeature>
  );
};

const signalSteps = [
  { title: 'Capture', detail: 'Record the chamber microphone.' },
  { title: 'Extract', detail: 'Summarize the sound with 40 MFCCs.' },
  { title: 'Classify', detail: 'Run the TensorFlow Lite model.' },
];

const signal = Array.from({ length: 230 }, (_, index) => {
  const peakDecay = [55, 115, 175].reduce((amplitude, tap) => (
    amplitude + (index < tap ? 0 : Math.exp((tap - index) / 12) * 108)
  ), 0);
  return `${index * 7.35},${147 + Math.sin(index * 2.55) * (peakDecay + 3)}`;
}).join(' ');

export const IntelligenceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  const activeStep = seconds < 5 ? 0 : seconds < 9.8 ? 1 : 2;
  return (
    <FilmStage tone="dark" style={{ padding: '88px 112px', boxSizing: 'border-box' }}>
      <FilmTitle title="What the model hears" detail="Each tap produces a short burst of sound." size={86} />
      <svg viewBox="0 0 1688 294" width={1696} height={294} style={{ marginTop: 56, display: 'block' }} aria-hidden>
        <defs>
          <pattern id="signal-grid" width="42" height="42" patternUnits="userSpaceOnUse">
            <path d="M 42 0 H 0 V 42" fill="none" stroke="#607a5f" strokeWidth="1" opacity="0.4" />
          </pattern>
        </defs>
        <rect width="1688" height="294" fill="#192d1e" rx="22" />
        <rect width="1688" height="294" fill="url(#signal-grid)" rx="22" />
        <path d="M 0 147 H 1688" stroke="#8eb380" strokeOpacity="0.6" />
        <polyline points={signal} fill="none" stroke={FILM.accent} strokeWidth="3" strokeLinejoin="round"
          pathLength="1" strokeDasharray="1"
          strokeDashoffset={interpolate(frame, [0.45 * fps, 5.6 * fps], [1, 0], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
          })} />
      </svg>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 48, marginTop: 43 }}>
        {signalSteps.map((step, index) => (
          <div key={step.title} style={{
            borderTop: `3px solid ${index === activeStep ? FILM.accent : '#576d58'}`,
            paddingTop: 21,
          }}>
            <div style={{ fontSize: 37, fontWeight: 800, color: index === activeStep ? FILM.accent : FILM.paper }}>
              {step.title}
            </div>
            <div style={{ fontSize: 23, marginTop: 11, color: FILM.muted }}>{step.detail}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', right: 112, bottom: 123, color: FILM.muted, fontSize: 19 }}>
        Illustrative waveform
      </div>
    </FilmStage>
  );
};

export const ProcessingScene: React.FC = () => (
  <ScreenFeature
    tone="green"
    title="Follow the assessment as it runs"
    detail="The app shows the steps from audio capture through classification."
    note="Captured in Simulation mode"
  >
    <CapturePanel name="processing" alt="Running Simulation and the five assessment stages" />
  </ScreenFeature>
);

export const ResultScene: React.FC = () => (
  <ScreenFeature
    tone="dark"
    screenLeft
    title="See the result and what to do next"
    detail="Review the class scores and handling recommendation, then save, reassess, or discard."
    note="Simulated assessment · DUR-1011"
    extra={
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 26, marginTop: 38, color: FILM.accent }}>
        <strong style={{ fontSize: 57, letterSpacing: '-0.045em' }}>Ripe</strong>
        <span style={{ fontSize: 29, fontWeight: 700 }}>89% confidence</span>
      </div>
    }
  >
    <CapturePanel name="result" alt="Ripe assessment result with 89% confidence and Save Result action" />
  </ScreenFeature>
);

export const HistoryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const second = frame / fps;
  const stage = second < 3.35 ? 'saved' : second < 7.55 ? 'history' : 'history-ripe';
  return (
    <ScreenFeature
      title="Find a past assessment"
      detail="Saved results appear in History. Search by ID or filter by ripeness."
      note="Sample records · Stored locally"
    >
      <CapturePanel
        name={stage}
        alt={stage === 'saved' ? 'Assessment saved confirmation' : 'Assessment History'}
        tap={stage === 'history' ? { x: 49, y: 37, second: 7.25 } : undefined}
      />
    </ScreenFeature>
  );
};
