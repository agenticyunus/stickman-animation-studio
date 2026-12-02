import React from 'react';
import { HeroExprId, HeroPoseId, PropId } from '../../types';

export interface WhiteboardSceneProps {
  frame: number;
  shotDuration: number;
  set: string;
  expr: HeroExprId;
  pose: HeroPoseId;
  prop: PropId;
  hudLabel?: string;
  beatText: string;
  startZoom?: number;
  endZoom?: number;
  panX?: number;
  panY?: number;
  shake?: boolean;
}

const STROKE = '#1E293B';
const ACCENT = '#2563EB';
const WARM = '#F59E0B';

export const WhiteboardScene: React.FC<WhiteboardSceneProps> = ({
  frame,
  shotDuration,
  set,
  expr,
  pose,
  prop,
  hudLabel,
  startZoom = 1,
  endZoom = 1.06,
  panX = 0,
  panY = 0,
  shake = false,
}) => {
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, shotDuration)));
  const drawIn = Math.min(1, frame / 10);
  const zoom = startZoom + (endZoom - startZoom) * progress;
  const bob = pose === 'walk' ? Math.abs(Math.sin(frame * 0.25)) * 10 : Math.sin(frame * 0.1) * 3;
  const walkSwing = pose === 'walk' ? Math.sin(frame * 0.25) * 24 : 0;
  const shakeX = shake && frame < 10 ? Math.sin(frame * 3.1) * (10 - frame) * 1.1 : 0;
  const shakeY = shake && frame < 10 ? Math.cos(frame * 4.2) * (10 - frame) * 0.8 : 0;
  const blink = frame % 72 < 3 ? 0.15 : 1;

  // Arm pose angles
  let armLAngle = 22 - walkSwing * 0.6;
  let armRAngle = -22 + walkSwing * 0.6;
  if (pose === 'point') {
    armRAngle = -82;
    armLAngle = 25;
  } else if (pose === 'celebrate') {
    armLAngle = 135;
    armRAngle = -135;
  } else if (pose === 'think') {
    armRAngle = -115;
    armLAngle = 28;
  } else if (pose === 'shock') {
    armLAngle = 110;
    armRAngle = -110;
  }

  const headTilt = pose === 'think' ? -8 : expr === 'worried' || expr === 'sad' ? 6 : Math.sin(frame * 0.08) * 2;

  return (
    <svg
      viewBox="0 0 1200 1200"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: '100%', height: '100%', backgroundColor: '#FAF8F3' }}
    >
      <defs>
        <pattern id="wbGrid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
        </pattern>
      </defs>

      {/* Paper background + grid */}
      <rect width="1200" height="1200" fill="#FAF8F3" />
      <rect width="1200" height="1200" fill="url(#wbGrid)" opacity={0.75} />

      <g transform={`translate(${600 + panX + shakeX} ${610 + panY + shakeY}) scale(${zoom}) translate(-600 -610)`}>
        {/* Ground sketch line */}
        <path
          d="M 120 845 Q 600 838 1080 846"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={5}
          strokeLinecap="round"
        />

        {/* Environment sketch hint */}
        {set === 'desk' || set === 'stage' ? (
          <g opacity={0.85}>
            <rect x="690" y="655" width="230" height="18" rx="4" fill="#DBEAFE" stroke={STROKE} strokeWidth={4} />
            <line x1="720" y1="673" x2="720" y2="842" stroke={STROKE} strokeWidth={5} strokeLinecap="round" />
            <line x1="890" y1="673" x2="890" y2="842" stroke={STROKE} strokeWidth={5} strokeLinecap="round" />
          </g>
        ) : (
          <g opacity={0.8}>
            <rect x="740" y="340" width="280" height="200" rx="14" fill="#EFF6FF" stroke={ACCENT} strokeWidth={4} strokeDasharray="10 6" />
            <path d="M 780 485 L 840 430 L 900 455 L 975 385" fill="none" stroke={ACCENT} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="975" cy="385" r="9" fill={WARM} stroke={STROKE} strokeWidth={3} />
          </g>
        )}

        {/* HUD Sketch Tag */}
        {hudLabel ? (
          <g transform={`translate(830 ${265 - Math.sin(frame * 0.08) * 4}) scale(${0.85 + drawIn * 0.15})`}>
            <rect x="-135" y="-36" width="270" height="72" rx="18" fill="#FEF3C7" stroke={WARM} strokeWidth={4} />
            <text
              y="10"
              textAnchor="middle"
              fontFamily="'Fragment Mono', monospace"
              fontWeight={700}
              fontSize={30}
              fill={STROKE}
            >
              {hudLabel.slice(0, 14)}
            </text>
          </g>
        ) : null}

        {/* Prop on desk or beside stickman */}
        {prop !== 'none' ? (
          <g transform="translate(795 610)">
            {prop === 'mug' ? (
              <>
                <rect x="-26" y="-12" width="52" height="54" rx="8" fill="#FFFFFF" stroke={STROKE} strokeWidth={5} />
                <path d="M 26 0 C 48 0 48 30 26 30" fill="none" stroke={STROKE} strokeWidth={5} />
              </>
            ) : prop === 'clock' ? (
              <>
                <circle cx="0" cy="10" r="38" fill="#FFFFFF" stroke={STROKE} strokeWidth={5} />
                <path d="M 0 10 L 0 -14 M 0 10 L 20 14" stroke={ACCENT} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : prop === 'money' ? (
              <>
                <rect x="-46" y="-8" width="92" height="52" rx="6" fill="#DCFCE7" stroke="#15803D" strokeWidth={4} />
                <text y="28" textAnchor="middle" fontWeight={800} fontSize={34} fill="#15803D">$</text>
              </>
            ) : (
              <>
                <rect x="-42" y="-12" width="84" height="58" rx="6" fill="#FFFFFF" stroke={STROKE} strokeWidth={4} />
                <line x1="-26" y1="6" x2="26" y2="6" stroke={ACCENT} strokeWidth={4} strokeLinecap="round" />
                <line x1="-26" y1="22" x2="14" y2="22" stroke="#64748B" strokeWidth={4} strokeLinecap="round" />
              </>
            )}
          </g>
        ) : null}

        {/* Articulated Whiteboard Stickman */}
        <g transform={`translate(470 ${620 - bob})`}>
          {/* Shadow */}
          <ellipse cx="0" cy={224 + bob} rx="78" ry="14" fill="#CBD5E1" opacity={0.7} />

          {/* Legs */}
          <g transform={`rotate(${walkSwing} 0 45)`}>
            <path d="M -12 45 L -34 138 L -42 215" fill="none" stroke={STROKE} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -42 215 L -66 215" fill="none" stroke={STROKE} strokeWidth={11} strokeLinecap="round" />
          </g>
          <g transform={`rotate(${-walkSwing} 0 45)`}>
            <path d="M 12 45 L 34 138 L 42 215" fill="none" stroke={STROKE} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 42 215 L 68 215" fill="none" stroke={STROKE} strokeWidth={11} strokeLinecap="round" />
          </g>

          {/* Torso */}
          <path d="M 0 -95 Q 4 -25 0 48" fill="none" stroke={STROKE} strokeWidth={12} strokeLinecap="round" />

          {/* Accent Tie / Scarf Marker */}
          <path d="M -8 -85 L 8 -85 L 5 -38 L 0 -24 L -5 -38 Z" fill={ACCENT} opacity={0.9} />

          {/* Left Arm */}
          <g transform={`translate(0 -75) rotate(${armLAngle})`}>
            <path d="M 0 0 L -22 65 L -18 122" fill="none" stroke={STROKE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="-18" cy="126" r="8" fill={STROKE} />
          </g>

          {/* Right Arm */}
          <g transform={`translate(0 -75) rotate(${armRAngle})`}>
            <path d="M 0 0 L 24 65 L 28 122" fill="none" stroke={STROKE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="28" cy="126" r="8" fill={STROKE} />
          </g>

          {/* Head */}
          <g transform={`translate(0 -162) rotate(${headTilt})`}>
            <circle
              cx="0"
              cy="0"
              r="68"
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={11}
              strokeDasharray={440}
              strokeDashoffset={440 * (1 - drawIn)}
            />
            {/* Eyes */}
            <ellipse cx="-22" cy="-10" rx="7" ry={9 * blink} fill={STROKE} />
            <ellipse cx="22" cy="-10" rx="7" ry={9 * blink} fill={STROKE} />

            {/* Eyebrows */}
            {expr === 'worried' || expr === 'sad' ? (
              <>
                <path d="M -36 -26 L -12 -34" stroke={STROKE} strokeWidth={5} strokeLinecap="round" />
                <path d="M 36 -26 L 12 -34" stroke={STROKE} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : expr === 'smug' || expr === 'cool' ? (
              <>
                <path d="M -36 -28 L -10 -24" stroke={STROKE} strokeWidth={5} strokeLinecap="round" />
                <path d="M 10 -32 L 36 -30" stroke={STROKE} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : null}

            {/* Mouth */}
            {expr === 'happy' || expr === 'cool' ? (
              <path d="M -22 18 Q 0 38 22 18" fill="none" stroke={STROKE} strokeWidth={6} strokeLinecap="round" />
            ) : expr === 'shock' || expr === 'oops' ? (
              <ellipse cx="0" cy="24" rx="12" ry="15" fill="none" stroke={STROKE} strokeWidth={6} />
            ) : expr === 'worried' || expr === 'sad' ? (
              <path d="M -20 28 Q 0 12 20 28" fill="none" stroke={STROKE} strokeWidth={6} strokeLinecap="round" />
            ) : (
              <path d="M -18 22 Q 0 26 18 22" fill="none" stroke={STROKE} strokeWidth={6} strokeLinecap="round" />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
};
