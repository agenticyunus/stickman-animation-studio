import React from 'react';
import { idleBob, eyeBlink, headTilt, walkCycle } from './anim';

export type HeroExpression = 'neutral' | 'happy' | 'sad' | 'worried' | 'shocked' | 'sweating';
export type HeroPose = 'standing' | 'walking' | 'lounging' | 'holding_prop' | 'digging';

interface SmileyHeroProps {
  x: number;
  y: number;
  scale?: number;
  expression?: HeroExpression;
  pose?: HeroPose;
  t?: number;
  flipX?: boolean;
}

export const SmileyHero: React.FC<SmileyHeroProps> = ({
  x,
  y,
  scale = 1,
  expression = 'neutral',
  pose = 'standing',
  t = 0,
  flipX = false
}) => {
  const bob = pose === 'walking' ? walkCycle(t).hipBob : idleBob(t, 45, 3);
  const tilt = headTilt(t, 60, 3);
  const blink = eyeBlink(t, 80);
  const walk = walkCycle(t);

  // Expression eyebrow parameters
  let leftBrowY = -18;
  let rightBrowY = -18;
  let browAngle = 0;
  if (expression === 'worried') {
    leftBrowY = -22;
    rightBrowY = -22;
    browAngle = -15; // tilted up inward
  } else if (expression === 'sad') {
    browAngle = 12;
  } else if (expression === 'shocked') {
    leftBrowY = -28;
    rightBrowY = -28;
  } else if (expression === 'happy') {
    leftBrowY = -15;
    rightBrowY = -15;
  }

  // Mouth path
  let mouthD = "M -16 16 Q 0 24 16 16"; // smile
  if (expression === 'sad' || expression === 'worried') {
    mouthD = "M -16 22 Q 0 12 16 22"; // frown
  } else if (expression === 'shocked') {
    mouthD = "M 0 18 m -8, 0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0"; // 'O'
  }

  const transformFlip = flipX ? 'scale(-1, 1)' : '';

  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${scale}) ${transformFlip}`}>
      {/* 1. Legs */}
      {pose === 'walking' ? (
        <g>
          {/* Left Leg */}
          <g transform={`rotate(${walk.leftLegAngle} 0 160)`}>
            <rect x={-22} y={160} width={18} height={130} rx={9} fill="#FFCC00" stroke="#E5A800" strokeWidth={2} />
            {/* Dark Shorts with White Stripe */}
            <rect x={-24} y={150} width={22} height={80} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
            <line x1={-13} y1={150} x2={-13} y2={230} stroke="#FFFFFF" strokeWidth={2.5} />
            {/* Sneaker */}
            <path d="M -30 280 L 5 280 L 10 295 L -32 295 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth={2} />
          </g>
          {/* Right Leg */}
          <g transform={`rotate(${walk.rightLegAngle} 0 160)`}>
            <rect x={6} y={160} width={18} height={130} rx={9} fill="#FFCC00" stroke="#E5A800" strokeWidth={2} />
            <rect x={4} y={150} width={22} height={80} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
            <line x1={15} y1={150} x2={15} y2={230} stroke="#FFFFFF" strokeWidth={2.5} />
            <path d="M 2 280 L 37 280 L 42 295 L 0 295 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth={2} />
          </g>
        </g>
      ) : pose === 'lounging' ? (
        <g>
          {/* Extended Relaxed Legs */}
          <path d="M 0 140 Q 80 150 160 170 Q 220 180 280 180" fill="none" stroke="#FFCC00" strokeWidth={24} strokeLinecap="round" />
          <path d="M 0 140 Q 60 145 130 155" fill="none" stroke="#18181B" strokeWidth={32} strokeLinecap="round" />
          {/* Double White Stripes on Shorts */}
          <path d="M 5 135 Q 60 142 125 150" fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
          <path d="M 8 140 Q 60 147 125 155" fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
          {/* White Socks / Feet */}
          <ellipse cx={290} cy={175} rx={22} ry={14} fill="#FFFFFF" stroke="#27272A" strokeWidth={2} />
        </g>
      ) : (
        <g>
          {/* Standing Legs */}
          <rect x={-26} y={150} width={20} height={140} rx={8} fill="#FFCC00" stroke="#E5A800" strokeWidth={2} />
          <rect x={6} y={150} width={20} height={140} rx={8} fill="#FFCC00" stroke="#E5A800" strokeWidth={2} />
          {/* Shorts with White Stripes */}
          <rect x={-30} y={140} width={28} height={90} rx={4} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
          <line x1={-16} y1={140} x2={-16} y2={230} stroke="#FFFFFF" strokeWidth={2.5} />
          <rect x={2} y={140} width={28} height={90} rx={4} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
          <line x1={16} y1={140} x2={16} y2={230} stroke="#FFFFFF" strokeWidth={2.5} />
          {/* Sneakers */}
          <path d="M -34 280 L 0 280 L 2 295 L -36 295 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth={2} />
          <path d="M 0 280 L 34 280 L 36 295 L -2 295 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth={2} />
        </g>
      )}

      {/* 2. Torso (Black T-shirt) */}
      <path
        d="M -45 50 L 45 50 L 35 155 L -35 155 Z"
        fill="#18181B"
        stroke="#FFFFFF"
        strokeWidth={2.5}
      />

      {/* 3. Arms */}
      {pose === 'lounging' ? (
        <g>
          {/* Hands Behind Head */}
          <path d="M -40 60 Q -70 10 -40 -10 Q -10 -25 0 -20" fill="none" stroke="#FFCC00" strokeWidth={18} strokeLinecap="round" />
          <path d="M 40 60 Q 70 10 40 -10 Q 10 -25 0 -20" fill="none" stroke="#FFCC00" strokeWidth={18} strokeLinecap="round" />
        </g>
      ) : pose === 'walking' ? (
        <g>
          <line x1={-40} y1={60} x2={-40 + walk.leftArmAngle} y2={130} stroke="#FFCC00" strokeWidth={16} strokeLinecap="round" />
          <line x1={40} y1={60} x2={40 + walk.rightArmAngle} y2={130} stroke="#FFCC00" strokeWidth={16} strokeLinecap="round" />
          {/* Shopping Bag hanging on arm */}
          <g transform={`translate(${40 + walk.rightArmAngle}, 130) rotate(${walk.bagSwing})`}>
            <rect x={-20} y={15} width={40} height={55} rx={3} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
            <path d="M -10 15 Q 0 -5 10 15" fill="none" stroke="#FFFFFF" strokeWidth={2} />
          </g>
        </g>
      ) : (
        <g>
          {/* Standing Arms */}
          <line x1={-42} y1={60} x2={-46} y2={135} stroke="#FFCC00" strokeWidth={16} strokeLinecap="round" />
          <line x1={42} y1={60} x2={46} y2={135} stroke="#FFCC00" strokeWidth={16} strokeLinecap="round" />
        </g>
      )}

      {/* 4. Head (Iconic Yellow Smiley with Aura) */}
      <g transform={`translate(0, 0) rotate(${tilt})`}>
        {/* Glow Halo */}
        <circle
          cx={0}
          cy={0}
          r={56}
          fill="#FFCC00"
          stroke="#E5A800"
          strokeWidth={3}
          style={{ filter: 'drop-shadow(0 0 12px rgba(255, 204, 0, 0.45))' }}
        />

        {/* Eyebrows */}
        <line
          x1={-24}
          y1={leftBrowY}
          x2={-8}
          y2={leftBrowY - browAngle * 0.4}
          stroke="#18181B"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <line
          x1={8}
          y1={rightBrowY - browAngle * 0.4}
          x2={24}
          y2={rightBrowY}
          stroke="#18181B"
          strokeWidth={3.5}
          strokeLinecap="round"
        />

        {/* Eyes (With Blink) */}
        {blink < 0.2 ? (
          <g>
            <line x1={-20} y1={-2} x2={-10} y2={-2} stroke="#18181B" strokeWidth={3} strokeLinecap="round" />
            <line x1={10} y1={-2} x2={20} y2={-2} stroke="#18181B" strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <circle cx={-15} cy={-2} r={5 * blink} fill="#18181B" />
            <circle cx={15} cy={-2} r={5 * blink} fill="#18181B" />
          </g>
        )}

        {/* Mouth */}
        <path d={mouthD} fill="none" stroke="#18181B" strokeWidth={3.5} strokeLinecap="round" />

        {/* Sweat Droplet if Expression Requires */}
        {(expression === 'sweating' || expression === 'worried') && (
          <path
            d="M 28 -10 Q 34 2 28 8 Q 22 2 28 -10 Z"
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth={1.5}
          />
        )}
      </g>
    </g>
  );
};

export const MatronFigure: React.FC<{ x: number; y: number; scale?: number; t?: number }> = ({
  x,
  y,
  scale = 1,
  t = 0
}) => {
  const bob = idleBob(t, 50, 2);
  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${scale})`}>
      {/* Dress */}
      <path d="M -40 60 L 40 60 L 65 260 L -65 260 Z" fill="#18181B" stroke="#FFFFFF" strokeWidth={2.5} />
      {/* White Apron */}
      <path d="M -25 90 L 25 90 L 35 240 L -35 240 Z" fill="#F4F4F5" stroke="#18181B" strokeWidth={2} />
      <line x1={-25} y1={90} x2={-45} y2={60} stroke="#FFFFFF" strokeWidth={2} />
      <line x1={25} y1={90} x2={45} y2={60} stroke="#FFFFFF" strokeWidth={2} />
      
      {/* Head & High Bun */}
      <circle cx={0} cy={-10} r={34} fill="#F4F4F5" stroke="#18181B" strokeWidth={2.5} />
      {/* Hair */}
      <path d="M -34 -15 Q 0 -45 34 -15 Q 0 -30 -34 -15 Z" fill="#18181B" />
      <circle cx={0} cy={-50} r={18} fill="#18181B" stroke="#FFFFFF" strokeWidth={1.5} />

      {/* Gentle Facial Features */}
      <circle cx={-12} cy={-10} r={3} fill="#18181B" />
      <circle cx={12} cy={-10} r={3} fill="#18181B" />
      <path d="M -8 8 Q 0 16 8 8" fill="none" stroke="#18181B" strokeWidth={2.5} strokeLinecap="round" />

      {/* Extended Hand Offering Gift */}
      <path d="M 35 70 Q 75 80 110 75" fill="none" stroke="#F4F4F5" strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};
