import React from 'react';

/**
 * Clean perspective chalk-line room backdrop
 */
export const ChalkRoom: React.FC<{
  vanishingX?: number;
  vanishingY?: number;
  children?: React.ReactNode;
}> = ({ vanishingX = 540, vanishingY = 700, children }) => {
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', top: 0, left: 0 }}>
      {/* Pitch Black Void Background */}
      <rect width="1080" height="1920" fill="#000000" />

      {/* Back Wall Rect */}
      <rect x={160} y={320} width={760} height={750} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.65} />

      {/* Ceiling Vanishing Lines */}
      <line x1={0} y1={0} x2={160} y2={320} stroke="#FFFFFF" strokeWidth={2} opacity={0.4} />
      <line x1={1080} y1={0} x2={920} y2={320} stroke="#FFFFFF" strokeWidth={2} opacity={0.4} />

      {/* Floor Corner Vanishing Lines */}
      <line x1={0} y1={1480} x2={160} y2={1070} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.65} />
      <line x1={1080} y1={1480} x2={920} y2={1070} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.65} />

      {/* Floor Baseboard Line */}
      <line x1={160} y1={1070} x2={920} y2={1070} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.8} />

      {children}
    </svg>
  );
};

export const ChalkCouch: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Couch Backrest */}
      <rect x={-260} y={-140} width={520} height={130} rx={12} fill="#18181B" stroke="#FFFFFF" strokeWidth={2.5} />
      {/* Cushions */}
      <rect x={-250} y={-20} width={240} height={90} rx={10} fill="#27272A" stroke="#FFFFFF" strokeWidth={2.5} />
      <rect x={10} y={-20} width={240} height={90} rx={10} fill="#27272A" stroke="#FFFFFF" strokeWidth={2.5} />
      {/* Armrests */}
      <rect x={-290} y={-90} width={45} height={160} rx={14} fill="#18181B" stroke="#FFFFFF" strokeWidth={2.5} />
      <rect x={245} y={-90} width={45} height={160} rx={14} fill="#18181B" stroke="#FFFFFF" strokeWidth={2.5} />
      {/* Base & Legs */}
      <rect x={-260} y={70} width={520} height={35} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
      <line x1={-240} y1={105} x2={-240} y2={125} stroke="#FFFFFF" strokeWidth={3} />
      <line x1={240} y1={105} x2={240} y2={125} stroke="#FFFFFF" strokeWidth={3} />
    </g>
  );
};

export const ChalkTable: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Tabletop Perspective */}
      <polygon
        points="-200,-30 200,-30 230,25 -230,25"
        fill="#18181B"
        stroke="#FFFFFF"
        strokeWidth={2.5}
      />
      {/* Table Legs */}
      <line x1={-215} y1={25} x2={-215} y2={140} stroke="#FFFFFF" strokeWidth={3} />
      <line x1={215} y1={25} x2={215} y2={140} stroke="#FFFFFF" strokeWidth={3} />
      <line x1={-185} y1={-10} x2={-185} y2={95} stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
      <line x1={185} y1={-10} x2={185} y2={95} stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
    </g>
  );
};

export const ChalkBookshelf: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Frame */}
      <rect x={-120} y={-240} width={240} height={480} fill="#18181B" stroke="#FFFFFF" strokeWidth={2.5} />
      {/* Shelves */}
      <line x1={-120} y1={-120} x2={120} y2={-120} stroke="#FFFFFF" strokeWidth={2} />
      <line x1={-120} y1={0} x2={120} y2={0} stroke="#FFFFFF" strokeWidth={2} />
      <line x1={-120} y1={120} x2={120} y2={120} stroke="#FFFFFF" strokeWidth={2} />
      
      {/* Row of Books */}
      <rect x={-105} y={-115} width={22} height={85} fill="#27272A" stroke="#FFFFFF" strokeWidth={1.5} />
      <rect x={-80} y={-115} width={26} height={75} fill="#27272A" stroke="#FFFFFF" strokeWidth={1.5} />
      <rect x={-50} y={-115} width={18} height={90} fill="#27272A" stroke="#FFFFFF" strokeWidth={1.5} />
      {/* Trailing Plant on Top Shelf */}
      <ellipse cx={60} cy={-135} rx={22} ry={14} fill="#27272A" stroke="#FFFFFF" strokeWidth={2} />
      <path d="M 60 -120 Q 80 -80 75 -40" fill="none" stroke="#A1A1AA" strokeWidth={2} />
      <path d="M 70 -120 Q 95 -90 90 -60" fill="none" stroke="#A1A1AA" strokeWidth={2} />
    </g>
  );
};
