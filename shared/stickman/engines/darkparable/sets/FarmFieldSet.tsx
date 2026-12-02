import React from 'react';

export const FarmFieldSet: React.FC<{ frame?: number; children?: React.ReactNode }> = ({
  children
}) => {
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', top: 0, left: 0 }}>
      {/* Black Sky */}
      <rect width="1080" height="1920" fill="#000000" />

      {/* Burning Sun / Dry Moon */}
      <g>
        <circle cx={850} cy={320} r={55} fill="#FFE27A" style={{ filter: 'drop-shadow(0 0 25px rgba(255, 200, 50, 0.6))' }} />
        <circle cx={850} cy={320} r={75} fill="none" stroke="#FFE27A" strokeWidth={1} opacity={0.3} />
      </g>

      {/* Horizon & Distant Hills */}
      <path d="M 0 950 Q 300 900 600 940 T 1080 910" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
      <line x1={0} y1={980} x2={1080} y2={980} stroke="#FFFFFF" strokeWidth={2.5} />

      {/* Field Perspective Fence */}
      <line x1={80} y1={980} x2={0} y2={1920} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.7} />
      <line x1={1000} y1={980} x2={1080} y2={1920} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.7} />

      {/* Dug Crater Mounds on Dry Cracked Soil */}
      {[-300, 0, 300].map((dx, i) => (
        <g key={i} transform={`translate(${540 + dx}, 1300)`}>
          <ellipse cx={0} cy={0} rx={140} ry={60} fill="#382214" stroke="#FFFFFF" strokeWidth={2} />
          <ellipse cx={0} cy={-5} rx={80} ry={35} fill="#000000" stroke="#FFFFFF" strokeWidth={1.5} />
        </g>
      ))}

      {children}
    </svg>
  );
};
