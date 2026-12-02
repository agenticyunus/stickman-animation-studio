import React from 'react';
import { interpolate } from 'remotion';

interface HangingLampProps {
  x: number;
  y: number;
  cordLength?: number;
  coneSpread?: number;
  intensity?: number;
  color?: string;
  frame?: number;
}

export const HangingLamp: React.FC<HangingLampProps> = ({
  x,
  y,
  cordLength = 240,
  coneSpread = 500,
  intensity = 0.85,
  color = '#FFAE19',
  frame = 0
}) => {
  const sway = Math.sin((frame * 2 * Math.PI) / 90) * 1.5;
  const bottomY = y + cordLength;

  return (
    <g transform={`rotate(${sway} ${x} ${y})`}>
      {/* Ceiling Cord */}
      <line x1={x} y1={y} x2={x} y2={bottomY} stroke="#FFFFFF" strokeWidth={2} />
      
      {/* Lamp Fixture Shade */}
      <path
        d={`M ${x - 45} ${bottomY} Q ${x} ${bottomY - 30} ${x + 45} ${bottomY} Z`}
        fill="#18181B"
        stroke="#FFFFFF"
        strokeWidth={2.5}
      />
      {/* Bulb Core */}
      <circle cx={x} cy={bottomY + 5} r={12} fill="#FFE27A" />

      {/* Volumetric Conical Light Beam */}
      <polygon
        points={`${x - 30},${bottomY + 10} ${x + 30},${bottomY + 10} ${x + coneSpread},${bottomY + 1200} ${x - coneSpread},${bottomY + 1200}`}
        fill={`url(#lampCone_${x}_${y})`}
        style={{ mixBlendMode: 'screen', opacity: intensity }}
      />

      {/* Floor Light Puddle */}
      <ellipse
        cx={x}
        cy={bottomY + 1150}
        rx={coneSpread * 0.9}
        ry={120}
        fill={`url(#floorPuddle_${x}_${y})`}
        style={{ mixBlendMode: 'screen', opacity: intensity * 0.9 }}
      />

      <defs>
        <linearGradient id={`lampCone_${x}_${y}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.65} />
          <stop offset="40%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0.0} />
        </linearGradient>
        <radialGradient id={`floorPuddle_${x}_${y}`}>
          <stop offset="0%" stopColor={color} stopOpacity={0.45} />
          <stop offset="60%" stopColor={color} stopOpacity={0.15} />
          <stop offset="100%" stopColor={color} stopOpacity={0.0} />
        </radialGradient>
      </defs>
    </g>
  );
};

export const BedsideLamp: React.FC<{ x: number; y: number; frame?: number }> = ({ x, y }) => {
  return (
    <g>
      {/* Lamp Base & Stem */}
      <ellipse cx={x} cy={y + 120} rx={25} ry={8} fill="#27272A" stroke="#FFFFFF" strokeWidth={2} />
      <line x1={x} y1={y + 120} x2={x} y2={y + 30} stroke="#FFFFFF" strokeWidth={3} />
      
      {/* Lampshade */}
      <polygon
        points={`${x - 30},${y + 30} ${x + 30},${y + 30} ${x + 45},${y + 100} ${x - 45},${y + 100}`}
        fill="#FFE89E"
        stroke="#FFFFFF"
        strokeWidth={2}
      />

      {/* Radial Warm Glow */}
      <circle cx={x} cy={y + 65} r={320} fill="url(#bedsideGlow)" style={{ mixBlendMode: 'screen', opacity: 0.7 }} />
      <defs>
        <radialGradient id="bedsideGlow">
          <stop offset="0%" stopColor="#FFAE19" stopOpacity={0.5} />
          <stop offset="50%" stopColor="#FFAE19" stopOpacity={0.15} />
          <stop offset="100%" stopColor="#FFAE19" stopOpacity={0.0} />
        </radialGradient>
      </defs>
    </g>
  );
};

export const StreetLight: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  return (
    <g>
      {/* Post */}
      <line x1={x} y1={y + 900} x2={x} y2={y + 80} stroke="#FFFFFF" strokeWidth={4} />
      {/* Arm Curve */}
      <path d={`M ${x} ${y + 120} C ${x} ${y} ${x + 60} ${y} ${x + 60} ${y + 40}`} fill="none" stroke="#FFFFFF" strokeWidth={4} />
      {/* Lantern */}
      <polygon points={`${x + 45},${y + 40} ${x + 75},${y + 40} ${x + 70},${y + 85} ${x + 50},${y + 85}`} fill="#FFD859" stroke="#FFFFFF" strokeWidth={2} />
      
      {/* Street Puddle Glow */}
      <ellipse cx={x + 60} cy={y + 890} rx={160} ry={45} fill="url(#streetPuddle)" style={{ mixBlendMode: 'screen', opacity: 0.6 }} />
      <defs>
        <radialGradient id="streetPuddle">
          <stop offset="0%" stopColor="#FFAE19" stopOpacity={0.4} />
          <stop offset="70%" stopColor="#FFAE19" stopOpacity={0.08} />
          <stop offset="100%" stopColor="#FFAE19" stopOpacity={0.0} />
        </radialGradient>
      </defs>
    </g>
  );
};

export const AmbientDust: React.FC<{ count?: number; frame: number }> = ({ count = 16, frame }) => {
  const particles = Array.from({ length: count }, (_, i) => {
    const seed = i * 137.5;
    const baseX = (seed * 17) % 900 + 90;
    const baseY = (seed * 23) % 1500 + 200;
    const speed = 0.8 + (i % 5) * 0.3;
    const y = ((baseY - frame * speed) % 1500 + 1500) % 1500;
    const x = baseX + Math.sin((frame + seed) * 0.05) * 15;
    const r = 1.5 + (i % 3) * 0.8;
    const opacity = interpolate(Math.sin((frame + seed) * 0.08), [-1, 1], [0.15, 0.6]);
    return { x, y, r, opacity };
  });

  return (
    <g>
      {particles.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#FFEAA0" opacity={p.opacity} />
      ))}
    </g>
  );
};
