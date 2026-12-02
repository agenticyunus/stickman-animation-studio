import React from 'react';
import { ChalkRoom } from '../room';
import { HangingLamp, AmbientDust } from '../light';

export const KitchenSet: React.FC<{ frame?: number; children?: React.ReactNode }> = ({
  frame = 0,
  children
}) => {
  return (
    <div style={{ width: 1080, height: 1920, position: 'relative' }}>
      <ChalkRoom>
        {/* Overhead Cabinets */}
        <rect x={180} y={350} width={260} height={200} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.7} />
        <line x1={310} y1={350} x2={310} y2={550} stroke="#FFFFFF" strokeWidth={2} opacity={0.7} />

        {/* Kitchen Window looking out to dark night */}
        <rect x={480} y={380} width={220} height={260} fill="#050508" stroke="#FFFFFF" strokeWidth={2.5} />
        <line x1={590} y1={380} x2={590} y2={640} stroke="#FFFFFF" strokeWidth={1.5} />
        <line x1={480} y1={510} x2={700} y2={510} stroke="#FFFFFF" strokeWidth={1.5} />

        {/* Countertop with Jars */}
        <polygon points="160,880 920,880 940,940 140,940" fill="#18181B" stroke="#FFFFFF" strokeWidth={2.5} />
        <rect x={160} y={940} width={760} height={300} fill="#18181B" stroke="#FFFFFF" strokeWidth={2} />
        <line x1={540} y1={940} x2={540} y2={1240} stroke="#FFFFFF" strokeWidth={2} />

        {/* Hanging Warm Pendant Lamp */}
        <HangingLamp x={540} y={120} cordLength={280} coneSpread={540} frame={frame} />

        <AmbientDust count={12} frame={frame} />

        {children}
      </ChalkRoom>
    </div>
  );
};
