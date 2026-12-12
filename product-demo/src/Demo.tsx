import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { SCENES, FPS } from './timeline';
import { loadDemoFonts } from './fonts';
import { CaptionOverlay } from './components/CaptionOverlay';
import { IntroScene, RevealScene, ClassesScene, DashboardScene, HardwareScene } from './scenes/ScenesPart1';
import { AddScene, IntelligenceScene, ProcessingScene, ResultScene, HistoryScene } from './scenes/ScenesPart2';
import { BatchesScene, ReportsScene, DiagnosticsScene, OfflineScene, FinaleScene } from './scenes/ScenesPart3';

export interface DemoProps {
  captions?: boolean;
}

const SCENE_MAP: Record<string, React.FC> = {
  intro: IntroScene,
  reveal: RevealScene,
  classes: ClassesScene,
  dashboard: DashboardScene,
  hardware: HardwareScene,
  add: AddScene,
  intelligence: IntelligenceScene,
  processing: ProcessingScene,
  result: ResultScene,
  history: HistoryScene,
  batches: BatchesScene,
  reports: ReportsScene,
  diagnostics: DiagnosticsScene,
  offline: OfflineScene,
  finale: FinaleScene,
};

export const EchoripenDemo: React.FC<DemoProps> = ({ captions = false }) => {
  loadDemoFonts();
  const { width, fps } = useVideoConfig();
  const scale = width / 1920;
  const ratio = fps / FPS; // supports 30fps draft & 60fps master cleanly

  return (
    <div style={{ width: '100%', height: '100%', background: '#090A09', position: 'relative', overflow: 'hidden' }}>
      <Audio src={staticFile('audio/master-mix.wav')} />
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'relative',
        }}
      >
        {SCENES.map((sc) => {
          const Comp = SCENE_MAP[sc.id];
          return (
            <Sequence
              key={sc.id}
              from={Math.round(sc.startFrame * ratio)}
              durationInFrames={Math.round(sc.durationFrames * ratio)}
            >
              <Comp />
            </Sequence>
          );
        })}
        <CaptionOverlay enabled={captions} />
      </div>
    </div>
  );
};
