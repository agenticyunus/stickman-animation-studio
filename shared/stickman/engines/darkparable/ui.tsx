import React from 'react';
import { interpolate } from 'remotion';

export interface WordTiming {
  w: string;
  s: number;
  e: number;
  p?: string;
}

interface SyncedCaptionsProps {
  words: WordTiming[];
  frame: number;
  fps?: number;
  yPercent?: number; // default 52% (center screen)
}

export const SyncedCaptions: React.FC<SyncedCaptionsProps> = ({
  words,
  frame,
  fps = 30,
  yPercent = 52
}) => {
  const currentTime = frame / fps;

  // Find active word
  const activeWord = words.find((w) => currentTime >= w.s && currentTime <= w.e + 0.15);

  if (!activeWord) return null;

  // Onset animation: gentle scale pop
  const timeIntoWord = currentTime - activeWord.s;
  const frameIntoWord = Math.max(0, timeIntoWord * fps);
  const scale = interpolate(frameIntoWord, [0, 4, 12], [1.14, 1.0, 1.0], {
    extrapolateRight: 'clamp'
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: `${yPercent}%`,
        left: 0,
        right: 0,
        transform: 'translateY(-50%)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 100
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          fontFamily: 'Inter, Montserrat, sans-serif',
          fontSize: 62,
          fontWeight: 900,
          color: '#FFFFFF',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          textAlign: 'center',
          textShadow: `
            0 0 12px rgba(0, 0, 0, 0.95),
            -3px -3px 0 #000000,
             3px -3px 0 #000000,
            -3px  3px 0 #000000,
             3px  3px 0 #000000,
             0    4px 10px rgba(0, 0, 0, 0.8)
          `
        }}
      >
        {activeWord.w}
      </div>
    </div>
  );
};
