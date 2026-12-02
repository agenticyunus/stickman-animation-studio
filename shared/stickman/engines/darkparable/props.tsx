import React from 'react';

export const MoneyBill: React.FC<{ x: number; y: number; scale?: number; rotation?: number }> = ({
  x,
  y,
  scale = 1,
  rotation = 0
}) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Bill Body */}
      <rect x={-80} y={-45} width={160} height={90} rx={4} fill="#85BB65" stroke="#FFFFFF" strokeWidth={2.5} />
      {/* Inner Border */}
      <rect x={-72} y={-38} width={144} height={76} fill="none" stroke="#2D5A27" strokeWidth={2} strokeDasharray="4 2" />
      {/* Center Oval & Portrait */}
      <ellipse cx={0} cy={0} rx={28} ry={32} fill="#B8D8A4" stroke="#2D5A27" strokeWidth={2} />
      <circle cx={0} cy={-6} r={14} fill="#2D5A27" />
      <path d="M -14 18 Q 0 8 14 18 Z" fill="#2D5A27" />
      {/* 100 Numerals */}
      <text x={-64} y={-20} fontSize={18} fontWeight="bold" fill="#1C3B18" fontFamily="sans-serif">100</text>
      <text x={42} y={32} fontSize={18} fontWeight="bold" fill="#1C3B18" fontFamily="sans-serif">100</text>
    </g>
  );
};

export const WeddingRings: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Left Ring */}
      <ellipse cx={-18} cy={0} rx={28} ry={16} fill="none" stroke="#FFD700" strokeWidth={7} />
      <ellipse cx={-18} cy={0} rx={26} ry={14} fill="none" stroke="#FFF3A8" strokeWidth={2} />
      {/* Right Ring (Interlocking/Adjacent) */}
      <ellipse cx={18} cy={0} rx={28} ry={16} fill="none" stroke="#E6BE00" strokeWidth={7} />
      <ellipse cx={18} cy={0} rx={26} ry={14} fill="none" stroke="#FFF3A8" strokeWidth={2} />
      {/* Specular White Sparkle Glare */}
      <circle cx={-32} cy={-8} r={3} fill="#FFFFFF" />
      <circle cx={8} cy={-8} r={3} fill="#FFFFFF" />
    </g>
  );
};

export const TornAgreement: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Left Half of Contract */}
      <path
        d="M -110 -75 L -8 -75 L 0 -50 L -12 -25 L 2 0 L -10 25 L 0 50 L -8 75 L -110 75 Z"
        fill="#F4F4F5"
        stroke="#18181B"
        strokeWidth={2}
      />
      {/* Left Text Lines */}
      <line x1={-90} y1={-45} x2={-25} y2={-45} stroke="#71717A" strokeWidth={3} />
      <line x1={-90} y1={-25} x2={-30} y2={-25} stroke="#71717A" strokeWidth={3} />
      <line x1={-90} y1={-5} x2={-20} y2={-5} stroke="#71717A" strokeWidth={3} />
      <line x1={-90} y1={15} x2={-35} y2={15} stroke="#71717A" strokeWidth={3} />

      {/* Right Half of Contract (Separated Gap) */}
      <path
        d="M 110 -75 L 18 -75 L 26 -50 L 14 -25 L 28 0 L 16 25 L 26 50 L 18 75 L 110 75 Z"
        fill="#F4F4F5"
        stroke="#18181B"
        strokeWidth={2}
      />
      {/* Right Text Lines */}
      <line x1={38} y1={-45} x2={90} y2={-45} stroke="#71717A" strokeWidth={3} />
      <line x1={42} y1={-25} x2={90} y2={-25} stroke="#71717A" strokeWidth={3} />
      <line x1={35} y1={-5} x2={90} y2={-5} stroke="#71717A" strokeWidth={3} />
      <line x1={45} y1={15} x2={90} y2={15} stroke="#71717A" strokeWidth={3} />
    </g>
  );
};

export const PigCarcass: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Pig Torso */}
      <ellipse cx={0} cy={0} rx={110} ry={65} fill="#D4D4D8" stroke="#18181B" strokeWidth={3} />
      {/* Snout & Head */}
      <path d="M 80 -25 Q 130 -10 135 15 Q 110 40 85 30 Z" fill="#D4D4D8" stroke="#18181B" strokeWidth={3} />
      <ellipse cx={135} cy={15} rx={14} ry={18} fill="#A1A1AA" stroke="#18181B" strokeWidth={2} />
      <circle cx={131} cy={12} r={3} fill="#18181B" />
      <circle cx={137} cy={16} r={3} fill="#18181B" />
      {/* Dead 'X' Eye */}
      <line x1={95} y1={-5} x2={105} y2={5} stroke="#18181B" strokeWidth={3} />
      <line x1={105} y1={-5} x2={95} y2={5} stroke="#18181B" strokeWidth={3} />
      {/* Limbs (Folded/Dead) */}
      <path d="M -40 45 L -45 80 L -30 80 L -25 45 Z" fill="#D4D4D8" stroke="#18181B" strokeWidth={2.5} />
      <path d="M 30 45 L 25 80 L 40 80 L 45 45 Z" fill="#D4D4D8" stroke="#18181B" strokeWidth={2.5} />
      {/* Curly Tail */}
      <path d="M -105 -15 Q -130 -25 -125 -40 Q -115 -45 -115 -30" fill="none" stroke="#18181B" strokeWidth={3} />
    </g>
  );
};

export const RatSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  redEyes?: boolean;
}> = ({ x, y, scale = 1, rotation = 0, redEyes = true }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Tail */}
      <path d="M -40 10 Q -70 25 -80 0 Q -90 -20 -105 -15" fill="none" stroke="#A1A1AA" strokeWidth={2.5} />
      {/* Body */}
      <ellipse cx={0} cy={0} rx={42} ry={24} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
      {/* Head & Snout */}
      <polygon points="25,-12 55,0 25,12" fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
      {/* Ear */}
      <ellipse cx={15} cy={-16} rx={7} ry={9} fill="#27272A" stroke="#FFFFFF" strokeWidth={1.5} />
      {/* Glowing Eye */}
      <circle
        cx={38}
        cy={-4}
        r={3.5}
        fill={redEyes ? '#FF1F3D' : '#FFFFFF'}
        style={redEyes ? { filter: 'drop-shadow(0 0 6px #FF1F3D)' } : {}}
      />
    </g>
  );
};

export const Shovel: React.FC<{ x: number; y: number; rotation?: number; scale?: number }> = ({
  x,
  y,
  rotation = 0,
  scale = 1
}) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Handle T-bar */}
      <line x1={-18} y1={-150} x2={18} y2={-150} stroke="#FFFFFF" strokeWidth={4} />
      {/* Wooden Shaft */}
      <line x1={0} y1={-150} x2={0} y2={30} stroke="#D4A373" strokeWidth={5} />
      {/* Metal Spade Blade */}
      <path d="M -24 30 L 24 30 L 20 80 Q 0 95 -20 80 Z" fill="#71717A" stroke="#FFFFFF" strokeWidth={2.5} />
    </g>
  );
};
