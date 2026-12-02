import React from 'react';

export const WellPitSet: React.FC<{ frame?: number; children?: React.ReactNode }> = ({
  children
}) => {
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', top: 0, left: 0 }}>
      {/* Void Black Background */}
      <rect width="1080" height="1920" fill="#000000" />

      {/* Well Circular Brim / Isometric Brick Wall */}
      <g>
        {/* Outer Stone Wall Rings in Perspective */}
        <ellipse cx={540} cy={1400} rx={480} ry={240} fill="none" stroke="#FFFFFF" strokeWidth={3} />
        <ellipse cx={540} cy={1400} rx={440} ry={210} fill="#09090C" stroke="#FFFFFF" strokeWidth={2} />

        {/* Vertical Stone Brick Radial Dividers */}
        {[-380, -260, -130, 0, 130, 260, 380].map((dx, i) => (
          <line
            key={i}
            x1={540 + dx}
            y1={1380}
            x2={540 + dx * 1.1}
            y2={1560}
            stroke="#FFFFFF"
            strokeWidth={1.5}
            opacity={0.6}
          />
        ))}

        {/* Deep Dark Well Cavity Opening */}
        <ellipse cx={540} cy={1380} rx={400} ry={180} fill="#000000" stroke="#FFFFFF" strokeWidth={2.5} />
      </g>

      {/* Distant Farmhouse and Fence on Horizon */}
      <g opacity={0.65}>
        <line x1={0} y1={920} x2={1080} y2={920} stroke="#FFFFFF" strokeWidth={2} />
        {/* Farmhouse Silhouette */}
        <polygon points="820,860 920,810 1020,860" fill="none" stroke="#FFFFFF" strokeWidth={2} />
        <rect x={830} y={860} width={180} height={60} fill="#000000" stroke="#FFFFFF" strokeWidth={2} />
        {/* Illuminated Yellow Windows */}
        <rect x={860} y={875} width={25} height={25} fill="#FFE27A" />
        <rect x={940} y={875} width={25} height={25} fill="#FFE27A" />
      </g>

      {children}
    </svg>
  );
};
