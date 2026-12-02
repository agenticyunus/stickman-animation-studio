import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile } from 'remotion';
import {
  ASPECT_RATIO_DIMENSIONS,
  DynamicStickmanComposition,
  SceneBlueprint,
  compileToBlueprint,
} from '../../../shared/stickman';
import { CustomEpisodeComposition } from './CustomOverride';

const defaultBlueprint: SceneBlueprint = compileToBlueprint({
  topicOrScript: 'What if you could pause time for ten seconds?',
  style: 'what-if',
  aspectRatio: '16:9',
  targetDurationSec: 15,
});

export interface RootInputProps {
  blueprint?: SceneBlueprint;
  audioFile?: string;
  useCustomTsx?: boolean;
}

const UnifiedEntry: React.FC<RootInputProps> = ({ blueprint, audioFile, useCustomTsx }) => {
  const bp = blueprint || defaultBlueprint;
  const audioSrc = audioFile ? staticFile(audioFile) : undefined;
  if (useCustomTsx) {
    return (
      <AbsoluteFill style={{ backgroundColor: bp.style === 'whiteboard-sketch' ? '#FAF8F3' : '#000000' }}>
        <CustomEpisodeComposition />
        {audioSrc ? <Audio src={audioSrc} /> : null}
      </AbsoluteFill>
    );
  }
  return <DynamicStickmanComposition blueprint={bp} audioSrc={audioSrc} />;
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="DynamicStickman"
      component={UnifiedEntry as React.FC<Record<string, unknown>>}
      durationInFrames={defaultBlueprint.totalFrames}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        blueprint: defaultBlueprint,
      }}
      calculateMetadata={({ props }) => {
        const p = props as RootInputProps;
        const bp = p.blueprint || defaultBlueprint;
        const dims = ASPECT_RATIO_DIMENSIONS[bp.aspectRatio] || ASPECT_RATIO_DIMENSIONS['16:9'];
        return {
          durationInFrames: Math.max(15, bp.totalFrames || bp.targetDurationSec * 30),
          fps: bp.fps || 30,
          width: dims.width,
          height: dims.height,
          props: {
            blueprint: bp,
            audioFile: p.audioFile,
            useCustomTsx: Boolean(p.useCustomTsx),
          },
        };
      }}
    />
  );
};
