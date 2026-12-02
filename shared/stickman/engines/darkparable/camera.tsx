import React from 'react';
import { interpolate } from 'remotion';

interface CameraProps {
  frame: number;
  zoom?: number;
  panX?: number;
  panY?: number;
  shake?: number;
  originX?: number;
  originY?: number;
  children: React.ReactNode;
}

export const CameraContainer: React.FC<CameraProps> = ({
  frame,
  zoom = 1.0,
  panX = 0,
  panY = 0,
  shake = 0,
  originX = 540,
  originY = 960,
  children
}) => {
  // Compute shake jitter if present
  let shakeX = 0;
  let shakeY = 0;
  if (shake > 0) {
    shakeX = Math.sin(frame * 12.3) * shake * 6;
    shakeY = Math.cos(frame * 15.7) * shake * 6;
  }

  const transform = `
    translate(${panX + shakeX}px, ${panY + shakeY}px)
    scale(${zoom})
  `;

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: '#000000',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: `${originX}px ${originY}px`,
          transform,
          transition: 'none'
        }}
      >
        {children}
      </div>

      {/* Subtle Cinematic Vignette */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(circle at 50% 50%, transparent 65%, rgba(0, 0, 0, 0.75) 100%)'
        }}
      />
    </div>
  );
};
