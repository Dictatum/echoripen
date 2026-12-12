import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import captions from '../captions.json';

export const CaptionOverlay: React.FC<{ enabled?: boolean }> = ({ enabled = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!enabled) return null;
  const t = frame / fps;
  const active = captions.find((c) => t >= c.start && t <= c.end + 0.12);
  if (!active) return null;

  const op = interpolate(t, [active.start, active.start + 0.12, active.end, active.end + 0.12], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 52,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: op,
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: 'rgba(10,10,10,0.84)',
          color: '#F5F5F3',
          padding: '12px 26px',
          borderRadius: 14,
          border: '1px solid rgba(206,255,121,0.35)',
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontSize: 26,
          fontWeight: 600,
          maxWidth: 1220,
          textAlign: 'center',
          boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
