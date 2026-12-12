import React from 'react';
import { Img, staticFile } from 'remotion';

export type CaptureName =
  | 'home' | 'add' | 'add-batch' | 'processing' | 'result' | 'saved'
  | 'history' | 'history-ripe' | 'batches' | 'batch-detail' | 'reports' | 'reports-week'
  | 'diagnostics' | 'settings' | 'settings-dark' | 'data-dark';

export const AppCapture: React.FC<{ name: CaptureName; alt: string }> = ({ name, alt }) => (
  <Img
    src={staticFile(`app-captures/${name}.png`)}
    alt={alt}
    style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }}
  />
);
