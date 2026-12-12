import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../data';

export const SafeAsset: React.FC<{
  file: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ file, size = 120, style }) => (
  <Img
    src={staticFile(`assets/${file}`)}
    style={{ width: size, height: size, objectFit: 'contain', display: 'block', ...style }}
  />
);

export const PhoneMockup: React.FC<{
  children: React.ReactNode;
  dark?: boolean;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  scale?: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  dark = false,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  width = 370,
  height = 770,
  style,
}) => {
  const bezel = dark ? '#1C1E1C' : '#141514';
  const screenBg = dark ? THEME.dark.bg : THEME.light.bg;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 48,
        padding: 11,
        background: `linear-gradient(145deg, #2D302D 0%, ${bezel} 50%, #090A09 100%)`,
        boxShadow: '0 40px 90px rgba(0,0,0,0.42), 0 0 0 1px rgba(255,255,255,0.12) inset',
        transform: `perspective(1400px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
        transformStyle: 'preserve-3d',
        position: 'relative',
        flexShrink: 0,
        ...style,
      }}
    >
      {/* Screen */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 38,
          overflow: 'hidden',
          background: screenBg,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: '"Plus Jakarta Sans", sans-serif',
        }}
      >
        {/* Dynamic Island + Status Bar */}
        <div
          style={{
            height: 36,
            padding: '10px 22px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 11,
            fontWeight: 700,
            color: dark ? '#F5F5F3' : '#0A0A0A',
            zIndex: 10,
            flexShrink: 0,
          }}
        >
          <span>9:41</span>
          <div style={{ width: 84, height: 22, borderRadius: 14, background: '#0A0A0A' }} />
          <span style={{ fontSize: 10, opacity: 0.75 }}>Wi-Fi</span>
        </div>

        {/* Screen Body */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>{children}</div>

        {/* Home Indicator */}
        <div
          style={{
            height: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 110,
              height: 4,
              borderRadius: 2,
              background: dark ? 'rgba(255,255,255,0.28)' : 'rgba(10,10,10,0.22)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export const CameraRig: React.FC<{
  children: React.ReactNode;
  zoom?: number;
  x?: number;
  y?: number;
  bg: string;
}> = ({ children, zoom = 1, x = 0, y = 0, bg }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Snappy 12-frame entry & exit cross-fade/whip
  const enter = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const exit = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        background: bg,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '"Plus Jakarta Sans", sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translate(${x}px, ${y}px) scale(${zoom})`,
          transformOrigin: '50% 50%',
          opacity: Math.min(enter, exit),
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const KineticHeadline: React.FC<{
  title: string;
  sub?: string;
  dark?: boolean;
  align?: 'left' | 'center';
  delay?: number;
  size?: number;
}> = ({ title, sub, dark = true, align = 'left', delay = 4, size = 64 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 140 } });
  const y = interpolate(p, [0, 1], [28, 0]);

  return (
    <div style={{ textAlign: align, opacity: p, transform: `translateY(${y}px)` }}>
      <div
        style={{
          fontSize: size,
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: '-0.03em',
          color: dark ? THEME.dark.tx : THEME.light.tx,
          maxWidth: align === 'center' ? 1100 : 720,
          margin: align === 'center' ? '0 auto' : undefined,
        }}
      >
        {title}
      </div>
      {sub && (
        <div
          style={{
            marginTop: 14,
            fontSize: 22,
            fontWeight: 500,
            lineHeight: 1.4,
            color: dark ? THEME.dark.tx2 : THEME.light.tx2,
            maxWidth: align === 'center' ? 760 : 620,
            margin: align === 'center' ? '14px auto 0' : undefined,
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

export const TapIndicator: React.FC<{
  x: number;
  y: number;
  triggerFrame: number;
}> = ({ x, y, triggerFrame }) => {
  const frame = useCurrentFrame();
  if (frame < triggerFrame - 8 || frame > triggerFrame + 32) return null;
  const rel = frame - triggerFrame;
  const ringScale = rel >= 0 ? interpolate(rel, [0, 26], [0.4, 2.1], { extrapolateRight: 'clamp' }) : 0;
  const ringOp = rel >= 0 ? interpolate(rel, [0, 26], [0.9, 0], { extrapolateRight: 'clamp' }) : 0;
  const dotScale = rel < 0 ? interpolate(rel, [-8, 0], [1.3, 0.85]) : interpolate(rel, [0, 10], [0.85, 1], { extrapolateRight: 'clamp' });

  return (
    <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', zIndex: 50 }}>
      <div
        style={{
          width: 44,
          height: 44,
          marginLeft: -22,
          marginTop: -22,
          borderRadius: 99,
          border: `3px solid ${THEME.accent}`,
          transform: `scale(${ringScale})`,
          opacity: ringOp,
        }}
      />
      <div
        style={{
          width: 24,
          height: 24,
          marginLeft: -12,
          marginTop: -12,
          borderRadius: 99,
          background: THEME.accent,
          boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
          transform: `scale(${dotScale})`,
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      />
    </div>
  );
};

export const AnimatedCounter: React.FC<{
  target: number;
  suffix?: string;
  startFrame?: number;
  duration?: number;
}> = ({ target, suffix = '', startFrame = 10, duration = 34 }) => {
  const frame = useCurrentFrame();
  const v = Math.round(
    interpolate(frame, [startFrame, startFrame + duration], [0, target], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    })
  );
  return (
    <span>
      {v}
      {suffix}
    </span>
  );
};

export const DonutChart: React.FC<{
  ripe: number;
  unripe: number;
  overripe: number;
  size?: number;
  progress?: number;
}> = ({ ripe, unripe, overripe, size = 120, progress = 1 }) => {
  const total = Math.max(1, ripe + unripe + overripe);
  const r = size * 0.36;
  const c = 2 * Math.PI * r;
  const segments = [
    { val: unripe, color: THEME.classes.Unripe.main },
    { val: ripe, color: THEME.classes.Ripe.main },
    { val: overripe, color: THEME.classes.Overripe.main },
  ];
  let acc = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(128,128,128,0.16)" strokeWidth={14} />
      {segments.map((seg, i) => {
        const len = (seg.val / total) * c * progress;
        const offset = -acc;
        acc += (seg.val / total) * c * progress;
        return (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={14}
            strokeDasharray={`${len} ${c}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

export const WaveformBars: React.FC<{
  count?: number;
  height?: number;
  color?: string;
  active?: boolean;
  seedOffset?: number;
}> = ({ count = 42, height = 72, color = THEME.accent, active = true, seedOffset = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, height }}>
      {Array.from({ length: count }).map((_, i) => {
        const phase = frame * (active ? 0.22 : 0) + i * 0.45 + seedOffset;
        const amp = active
          ? 0.22 + 0.78 * Math.abs(Math.sin(phase) * Math.cos(i * 0.27 + frame * 0.08))
          : 0.25 + 0.55 * Math.abs(Math.sin(i * 0.6));
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: Math.max(6, amp * height),
              borderRadius: 4,
              background: color,
              opacity: 0.45 + amp * 0.55,
            }}
          />
        );
      })}
    </div>
  );
};
