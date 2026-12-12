import React from 'react';
import { Composition } from 'remotion';
import { EchoripenDemo } from './Demo';
import { TOTAL_FRAMES, TOTAL_SECONDS, FPS } from './timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EchoripenDemoDraft"
        component={EchoripenDemo}
        durationInFrames={TOTAL_SECONDS * 30}
        fps={30}
        width={960}
        height={540}
        defaultProps={{ captions: false }}
      />
      <Composition
        id="EchoripenDemo1080p"
        component={EchoripenDemo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ captions: false }}
      />
      <Composition
        id="EchoripenDemo1080pCaptioned"
        component={EchoripenDemo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ captions: true }}
      />
      <Composition
        id="EchoripenDemo4K"
        component={EchoripenDemo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={3840}
        height={2160}
        defaultProps={{ captions: false }}
      />
    </>
  );
};
