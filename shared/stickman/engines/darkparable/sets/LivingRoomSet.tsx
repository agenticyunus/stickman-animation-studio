import React from 'react';
import { ChalkRoom, ChalkCouch, ChalkTable, ChalkBookshelf } from '../room';
import { BedsideLamp, AmbientDust } from '../light';

export const LivingRoomSet: React.FC<{ frame?: number; children?: React.ReactNode }> = ({
  frame = 0,
  children
}) => {
  return (
    <div style={{ width: 1080, height: 1920, position: 'relative' }}>
      <ChalkRoom>
        {/* Bookshelf on Left Wall */}
        <ChalkBookshelf x={230} y={720} scale={1.2} />

        {/* Ambient Bedside / Table Lamp on Side Table */}
        <BedsideLamp x={860} y={780} frame={frame} />

        {/* Couch Centered in Midground */}
        <ChalkCouch x={540} y={1180} scale={1.3} />

        {/* Foreground Coffee Table */}
        <ChalkTable x={540} y={1480} scale={1.2} />

        {/* Ambient Dust Motes floating in lamp light */}
        <AmbientDust count={14} frame={frame} />

        {children}
      </ChalkRoom>
    </div>
  );
};
