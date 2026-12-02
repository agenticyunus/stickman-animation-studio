import React from 'react';
import { BedsideLamp } from '../light';

export const CourtroomSet: React.FC<{ frame?: number; children?: React.ReactNode }> = ({
  frame = 0,
  children
}) => {
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', top: 0, left: 0 }}>
      {/* Void Black Backdrop */}
      <rect width="1080" height="1920" fill="#000000" />

      {/* Dark Wall Wood Paneling Grid */}
      <rect x={120} y={280} width={840} height={700} fill="#09090C" stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
      <line x1={380} y1={280} x2={380} y2={980} stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5} />
      <line x1={700} y1={280} x2={700} y2={980} stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5} />

      {/* Scales of Justice Silhouette in Center Niche */}
      <g transform="translate(540, 520) scale(1.4)" opacity={0.75}>
        <line x1={0} y1={-80} x2={0} y2={60} stroke="#FFFFFF" strokeWidth={3} />
        <line x1={-70} y1={-50} x2={70} y2={-50} stroke="#FFFFFF" strokeWidth={3} />
        {/* Left Pan */}
        <line x1={-70} y1={-50} x2={-90} y2={0} stroke="#FFFFFF" strokeWidth={1.5} />
        <line x1={-70} y1={-50} x2={-50} y2={0} stroke="#FFFFFF" strokeWidth={1.5} />
        <path d="M -95 0 Q -70 25 -45 0 Z" fill="#27272A" stroke="#FFFFFF" strokeWidth={2} />
        {/* Right Pan */}
        <line x1={70} y1={-50} x2={50} y2={0} stroke="#FFFFFF" strokeWidth={1.5} />
        <line x1={70} y1={-50} x2={90} y2={0} stroke="#FFFFFF" strokeWidth={1.5} />
        <path d="M 45 0 Q 70 25 95 0 Z" fill="#27272A" stroke="#FFFFFF" strokeWidth={2} />
      </g>

      {/* Large Mahogany Boardroom Table Surface */}
      <polygon
        points="0,1100 1080,1100 1080,1920 0,1920"
        fill="#14110E"
        stroke="#FFFFFF"
        strokeWidth={3}
      />
      {/* Specular Table Edge Highlight */}
      <line x1={0} y1={1100} x2={1080} y2={1100} stroke="#FFFFFF" strokeWidth={3} />

      {children}
    </svg>
  );
};
