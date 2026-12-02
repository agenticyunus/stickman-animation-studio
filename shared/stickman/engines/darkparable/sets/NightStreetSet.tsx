import React from 'react';
import { StreetLight, AmbientDust } from '../light';

export const NightStreetSet: React.FC<{ frame?: number; children?: React.ReactNode }> = ({
  frame = 0,
  children
}) => {
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', top: 0, left: 0 }}>
      {/* Void Sky */}
      <rect width="1080" height="1920" fill="#000000" />

      {/* Background Building Silhouettes in Perspective */}
      <polygon points="0,500 450,750 450,1400 0,1400" fill="#0A0A0E" stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
      <polygon points="630,750 1080,500 1080,1400 630,1400" fill="#0A0A0E" stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />

      {/* Right Storefront Window with Warm Display Lighting */}
      <g>
        <rect x={660} y={720} width={380} height={580} fill="#14120E" stroke="#FFFFFF" strokeWidth={3} />
        {/* Warm Display Interior Glow */}
        <rect x={670} y={730} width={360} height={560} fill="url(#storeGlow)" />
        {/* T-Shirt on Display Hanger */}
        <path d="M 820 840 L 860 840 L 880 870 L 860 890 L 850 880 L 850 960 L 830 960 L 830 880 L 820 890 L 800 870 Z" fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
        <ellipse cx={840} cy={835} rx={12} ry={6} fill="none" stroke="#FFFFFF" strokeWidth={2} />
      </g>

      {/* Sidewalk & Wet Street Lines */}
      <line x1={0} y1={1380} x2={1080} y2={1380} stroke="#FFFFFF" strokeWidth={3} />
      <line x1={0} y1={1550} x2={1080} y2={1550} stroke="#FFFFFF" strokeWidth={2} opacity={0.4} />

      {/* Street Lamppost on Left */}
      <StreetLight x={140} y={480} />

      <AmbientDust count={15} frame={frame} />

      <defs>
        <radialGradient id="storeGlow">
          <stop offset="0%" stopColor="#FFAE19" stopOpacity={0.45} />
          <stop offset="80%" stopColor="#FFAE19" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.0} />
        </radialGradient>
      </defs>

      {children}
    </svg>
  );
};
