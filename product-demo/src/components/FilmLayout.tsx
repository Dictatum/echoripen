import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppCapture, type CaptureName } from '../screens/AppCapture';

export const FILM = {
  paper: '#eff1e4',
  ink: '#172419',
  dark: '#111a13',
  green: '#23442d',
  accent: '#ceff79',
  muted: '#bcccbb',
};

type Tone = 'paper' | 'dark' | 'green';

export const FilmStage: React.FC<{
  children: React.ReactNode;
  tone?: Tone;
  style?: React.CSSProperties;
}> = ({ children, tone = 'paper', style }) => (
  <div style={{
    position: 'absolute', inset: 0, overflow: 'hidden',
    backgroundColor: FILM[tone], color: tone === 'paper' ? FILM.ink : FILM.paper,
    fontFamily: '"Plus Jakarta Sans", sans-serif', ...style,
  }}>
    {children}
  </div>
);

export const FilmTitle: React.FC<{
  title: string;
  detail?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ title, detail, size = 84, style }) => (
  <div style={style}>
    <h1 style={{ fontSize: size, lineHeight: 1.03, letterSpacing: '-0.052em', margin: 0, fontWeight: 800 }}>
      {title}
    </h1>
    {detail && <p style={{ fontSize: 28, lineHeight: 1.5, maxWidth: 650, margin: '28px 0 0', opacity: 0.84 }}>{detail}</p>}
  </div>
);

export const CapturePanel: React.FC<{
  name: CaptureName;
  alt: string;
  width?: number;
  tap?: { x: number; y: number; second: number };
}> = ({ name, alt, width = 424, tap }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = tap ? frame / fps - tap.second : -1;
  return (
    <div style={{
      background: '#151b16', borderRadius: 29, padding: 7, flex: '0 0 auto',
      border: '1px solid #5f6d61', boxShadow: '0 24px 66px #09100a44',
    }}>
      <div style={{ width, height: width * 2, position: 'relative', overflow: 'hidden', borderRadius: 22 }}>
        <AppCapture name={name} alt={alt} />
        {tap && elapsed >= 0 && elapsed < 0.55 && (
          <div style={{
            position: 'absolute', left: `${tap.x}%`, top: `${tap.y}%`,
            width: 54, height: 54, border: '3px solid #ceff79', borderRadius: '50%',
            translate: '-50% -50%', boxShadow: '0 0 0 2px #14221980',
            opacity: 1 - elapsed / 0.55, scale: 0.42 + elapsed * 2,
          }} />
        )}
      </div>
    </div>
  );
};

export const ScreenFeature: React.FC<{
  title: string;
  detail: string;
  children: React.ReactNode;
  note?: string;
  tone?: Tone;
  screenLeft?: boolean;
  wide?: boolean;
  extra?: React.ReactNode;
}> = ({ title, detail, children, note, tone = 'paper', screenLeft = false, wide = false, extra }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <FilmStage tone={tone} style={{ display: 'flex', flexDirection: screenLeft ? 'row-reverse' : 'row' }}>
      <div style={{
        width: wide ? '40%' : '47%', padding: '0 88px 54px 108px', boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
      }}>
        <FilmTitle title={title} detail={detail} size={wide ? 70 : 84} />
        {extra}
        {note && (
          <div style={{
            fontSize: 19, fontWeight: 700, alignSelf: 'flex-start', marginTop: 38,
            borderTop: `1px solid ${tone === 'paper' ? '#8b9c89' : '#90ad8e'}`, paddingTop: 12,
          }}>{note}</div>
        )}
      </div>
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: tone === 'paper'
          ? 'radial-gradient(ellipse at 52% 50%, #c7dfae, #dce7d0 52%, #d1ddc7)'
          : 'radial-gradient(ellipse at 52% 50%, #3a5e3a, #223d2b 56%, #192f22)',
        paddingBottom: 60, boxSizing: 'border-box', position: 'relative',
      }}>
        <div aria-hidden style={{
          position: 'absolute', inset: 0, opacity: 0.19,
          backgroundImage: 'radial-gradient(#42644a 1.25px, transparent 1.25px)',
          backgroundSize: '24px 24px',
        }} />
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30,
          translate: interpolate(frame, [0, 0.75 * fps], ['0px 32px', '0px 0px'], {
            extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
          }),
        }}>
          {children}
        </div>
      </div>
    </FilmStage>
  );
};
