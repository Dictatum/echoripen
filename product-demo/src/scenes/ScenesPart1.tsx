import React from 'react';
import { Easing, Interactive, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cpu, Mic, Smartphone, Wifi } from 'lucide-react';
import { SafeAsset, CameraRig } from '../components/MotionPrimitives';
import { CapturePanel, FILM, FilmStage, FilmTitle, ScreenFeature } from '../components/FilmLayout';

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tap = frame / fps - 1.8;
  return (
    <FilmStage tone="dark" style={{ backgroundImage: 'radial-gradient(circle at 71% 46%, #344a2b, #111a13 57%)' }}>
      <div style={{ position: 'absolute', left: 120, top: 330, width: 720 }}>
        <FilmTitle title="What does ripeness sound like?" detail="An acoustic approach to assessing durian." size={100} />
      </div>
      <div style={{ position: 'absolute', right: 148, top: 104, width: 820, height: 820, display: 'grid', placeItems: 'center' }}>
        {[230, 300, 370].map(radius => (
          <div key={radius} style={{
            position: 'absolute', width: radius * 2, height: radius * 2,
            border: '1px solid #a2be85', borderRadius: '50%', opacity: 0.27,
          }} />
        ))}
        {tap >= 0 && tap < 1.55 && (
          <div style={{
            position: 'absolute', width: 430 + tap * 235, height: 430 + tap * 235,
            borderRadius: '50%', border: '3px solid #ceff79', opacity: 1 - tap / 1.55,
          }} />
        )}
        <SafeAsset file="02-whole-durian.svg" size={458} style={{
          scale: interpolate(frame, [0, 7 * fps], [0.9, 1.025], { extrapolateRight: 'clamp' }),
          filter: 'drop-shadow(0 28px 40px #0006)',
        }} />
      </div>
    </FilmStage>
  );
};

// Scene 02 — Product reveal driven by the opening tap.
export const RevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const waveform = Array.from({ length: 151 }, (_, index) => {
    const x = index * 5;
    const offset = (index - 74) / 28;
    const envelope = Math.exp(-Math.abs(offset) * 1.5);
    const y = 380 + Math.sin(index * 1.32) * Math.cos(index * 0.24) * envelope * 235;
    return `${x},${y.toFixed(2)}`;
  }).join(' ');

  return (
    <CameraRig bg="#10170f">
      <Interactive.Div
        name="Signal field"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 77% 46%, #304724, #192719 37%, #10170f 73%)',
        }}
      />
      <Interactive.Div
        name="Acoustic signal"
        style={{
          position: 'absolute', top: 112, right: 102, width: 770, height: 770,
          opacity: interpolate(frame, [0, 0.65 * fps], [0, 1], {
            extrapolateRight: 'clamp',
          }),
          scale: interpolate(frame, [0, 8 * fps], [0.91, 1.02], {
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <svg width="770" height="770" viewBox="0 0 770 770" aria-hidden>
          {[106, 186, 266, 346].map((radius) => (
            <circle key={radius} cx={375} cy={380} r={radius} fill="none" stroke="#acce8b" strokeOpacity={0.19} />
          ))}
          <path d="M 375 30 V 730 M 25 380 H 725" fill="none" stroke="#acce8b" strokeOpacity={0.18} />
          <polyline
            points={waveform}
            fill="none"
            stroke="#ceff79"
            strokeWidth={3}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={interpolate(frame, [0.13 * fps, 1.7 * fps], [1, 0], {
              extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
            })}
          />
        </svg>
      </Interactive.Div>

      <Interactive.Div
        name="Meet EchoRipen title"
        style={{
          position: 'absolute', left: 124, top: 300, color: '#f6f8eb',
          opacity: interpolate(frame, [0.25 * fps, 0.8 * fps], [0, 1], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
          }),
          translate: interpolate(frame, [0.25 * fps, 0.9 * fps], ['0px 34px', '0px 0px'], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
          }),
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 600, lineHeight: 1.1 }}>Meet</div>
        <div style={{ fontSize: 144, fontWeight: 800, letterSpacing: '-0.047em', lineHeight: 1.08, marginLeft: -7 }}>EchoRipen</div>
        <div style={{ width: 82, height: 3, background: '#ceff79', marginTop: 38 }} />
        <div style={{ fontSize: 30, fontWeight: 500, color: '#d9e8cc', marginTop: 33 }}>
          Acoustic durian ripeness assessment
        </div>
      </Interactive.Div>
    </CameraRig>
  );
};


const categories = [
  { asset: '05-unripe.svg', label: 'Unripe', term: 'Hilaw', detail: 'Allow further ripening.', color: '#dce6c8' },
  { asset: '06-ripe.svg', label: 'Ripe', term: 'Hinog', detail: 'Prioritize for sale or consumption.', color: '#d0edab' },
  { asset: '07-overripe.svg', label: 'Overripe', term: 'Overhinog', detail: 'Handle promptly.', color: '#f1d7a7' },
];

export const ClassesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <FilmStage style={{ padding: '95px 110px', boxSizing: 'border-box' }}>
      <FilmTitle title="Three stages of ripeness" size={78} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26, marginTop: 75 }}>
        {categories.map((category, index) => (
          <div key={category.label} style={{
            background: category.color, borderRadius: '110px 110px 26px 26px',
            padding: '34px 38px 42px', minHeight: 580, boxSizing: 'border-box',
            opacity: interpolate(frame, [index * 0.18 * fps, (0.65 + index * 0.18) * fps], [0, 1], {
              extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
            }),
          }}>
            <SafeAsset file={category.asset} size={278} style={{ margin: '0 auto 36px' }} />
            <div style={{ borderTop: '1px solid #52634d', paddingTop: 20 }}>
              <div style={{ fontWeight: 800, fontSize: 54, letterSpacing: '-0.045em' }}>{category.label}</div>
              <div style={{ fontWeight: 700, fontSize: 24, marginTop: 3 }}>{category.term}</div>
              <div style={{ fontSize: 22, marginTop: 15 }}>{category.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </FilmStage>
  );
};

export const DashboardScene: React.FC = () => (
  <ScreenFeature
    title="Your assessment workspace"
    detail="Start a run, check ripeness distribution, and see recent activity from the dashboard."
    note="Sample records · Simulation mode"
  >
    <CapturePanel name="home" alt="EchoRipen home dashboard" />
  </ScreenFeature>
);

const hardware = [
  { Icon: Mic, title: 'Chamber mic', detail: 'Captures the sound' },
  { Icon: Cpu, title: 'Raspberry Pi 4', detail: 'Runs the assessment' },
  { Icon: Wifi, title: 'Local Wi-Fi', detail: 'Carries the result' },
  { Icon: Smartphone, title: 'EchoRipen', detail: 'Shows the result' },
];

export const HardwareScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0.5 * fps, 5 * fps], [0, 100], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return (
    <FilmStage tone="green" style={{ padding: '100px 116px', boxSizing: 'border-box' }}>
      <FilmTitle title="From chamber to phone" detail="The Raspberry Pi sends results over a local Wi-Fi connection." />
      <div style={{ position: 'relative', marginTop: 97 }}>
        <div style={{ position: 'absolute', top: 88, left: '12.5%', right: '12.5%', height: 2, background: '#718e70' }}>
          <div style={{ background: FILM.accent, width: `${progress}%`, height: '100%' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {hardware.map(({ Icon, title, detail }, index) => (
            <div key={title} style={{ position: 'relative', textAlign: 'center' }}>
              <div style={{
                display: 'grid', placeItems: 'center', margin: '0 auto 36px',
                width: 172, height: 172, borderRadius: '50%', background: '#193321',
                border: `2px solid ${progress >= index * 33 ? FILM.accent : '#718e70'}`,
              }}>
                <Icon size={72} strokeWidth={1.35} color={FILM.accent} />
              </div>
              <div style={{ fontSize: 37, fontWeight: 800, letterSpacing: '-0.04em' }}>{title}</div>
              <div style={{ fontSize: 23, marginTop: 12, color: '#d0dece' }}>{detail}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 116, bottom: 140, fontSize: 19, fontWeight: 700, color: '#d0dece' }}>
        Hardware workflow diagram
      </div>
    </FilmStage>
  );
};
