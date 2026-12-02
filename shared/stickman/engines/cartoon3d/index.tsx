import React from 'react';
import { HeroExprId, HeroPoseId, PropId } from '../../types';

export interface Cartoon3DSceneProps {
  frame: number;
  shotDuration: number;
  set: string;
  expr: HeroExprId;
  pose: HeroPoseId;
  prop: PropId;
  hudLabel?: string;
  startZoom?: number;
  endZoom?: number;
  panX?: number;
  panY?: number;
  shake?: boolean;
}

const PLUM_INK = '#241726';

export const Cartoon3DScene: React.FC<Cartoon3DSceneProps> = ({
  frame,
  shotDuration,
  set,
  expr,
  pose,
  hudLabel,
  startZoom = 1,
  endZoom = 1.08,
  panX = 0,
  panY = 0,
  shake = false,
}) => {
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, shotDuration)));
  const zoom = startZoom + (endZoom - startZoom) * progress;
  const isGolden = set === 'sunset' || set === 'bridge';
  const walkPhase = frame * 0.28;
  const bob = pose === 'walk' ? Math.abs(Math.sin(walkPhase)) * 12 : Math.sin(frame * 0.09) * 3;
  const stride = pose === 'walk' ? Math.sin(walkPhase) * 26 : 0;
  const blink = frame % 68 < 4 ? 0.12 : 1;
  const shakeX = shake && frame < 8 ? Math.sin(frame * 4.5) * (8 - frame) * 1.4 : 0;
  const shakeY = shake && frame < 8 ? Math.cos(frame * 5.2) * (8 - frame) * 1.1 : 0;

  return (
    <svg
      viewBox="0 0 1200 1200"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="c3dSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isGolden ? '#8a6f8a' : '#3e7fd2'} />
          <stop offset="100%" stopColor={isGolden ? '#ffc47c' : '#b8d0ec'} />
        </linearGradient>
        <linearGradient id="c3dGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isGolden ? '#846858' : '#7FA06D'} />
          <stop offset="100%" stopColor={isGolden ? '#4A3B47' : '#58784A'} />
        </linearGradient>
      </defs>

      <rect width="1200" height="1200" fill="url(#c3dSky)" />

      {/* Sun / Halo */}
      {isGolden ? (
        <circle cx="880" cy="430" r="140" fill="#ffcf9e" opacity={0.85} />
      ) : (
        <g opacity={0.85}>
          <ellipse cx={260 + frame * 0.25} cy="250" rx="120" ry="44" fill="#FFFFFF" />
          <ellipse cx={880 - frame * 0.18} cy="200" rx="145" ry="50" fill="#FFFFFF" />
        </g>
      )}

      <g transform={`translate(${600 + panX + shakeX} ${650 + panY + shakeY}) scale(${zoom}) translate(-600 -650)`}>
        {/* Distant stylized town skyline with ink lines */}
        <g stroke={PLUM_INK} strokeWidth={4} strokeLinejoin="round">
          <rect x="80" y="420" width="150" height="260" fill={isGolden ? '#444380' : '#D98E73'} />
          <polygon points="65,420 155,345 245,420" fill={isGolden ? '#2E2B57' : '#A64D3E'} />
          <rect x="260" y="470" width="130" height="210" fill={isGolden ? '#58528C' : '#E7D4B5'} />
          <rect x="810" y="410" width="170" height="270" fill={isGolden ? '#444380' : '#C98A5B'} />
          <polygon points="795,410 895,330 995,410" fill={isGolden ? '#2E2B57' : '#8A3E33'} />
          <rect x="1010" y="460" width="140" height="220" fill={isGolden ? '#58528C' : '#D9B88C'} />
        </g>

        {/* Ground plane & perspective road/deck */}
        <rect x="-100" y="670" width="1400" height="600" fill="url(#c3dGround)" />
        <polygon points="410,670 790,670 1080,1200 120,1200" fill="#C79F6B" stroke={PLUM_INK} strokeWidth={5} />
        <line x1="600" y1="670" x2="600" y2="1200" stroke="#7A5A35" strokeWidth={4} strokeDasharray="24 18" />

        {/* Bridge / railing prop for depth */}
        {set === 'bridge' || set === 'town' ? (
          <g stroke={PLUM_INK} strokeWidth={4}>
            <line x1="120" y1="790" x2="410" y2="670" strokeWidth={7} />
            <line x1="1080" y1="790" x2="790" y2="670" strokeWidth={7} />
          </g>
        ) : null}

        {/* Background crowd character for scale */}
        <g transform="translate(380 715) scale(0.65)">
          <ellipse cx="0" cy="115" rx="34" ry="10" fill="rgba(0,0,0,0.28)" />
          <line x1="-10" y1="45" x2="-14" y2="112" stroke={PLUM_INK} strokeWidth={8} strokeLinecap="round" />
          <line x1="10" y1="45" x2="14" y2="112" stroke={PLUM_INK} strokeWidth={8} strokeLinecap="round" />
          <rect x="-24" y="-22" width="48" height="70" rx="14" fill="#3B82F6" stroke={PLUM_INK} strokeWidth={5} />
          <path d="M -38 -72 C -38 -118 38 -118 38 -72 C 42 -36 28 -22 0 -22 C -28 -22 -42 -36 -38 -72 Z" fill="#FDE6C4" stroke={PLUM_INK} strokeWidth={5} />
        </g>

        {/* Main Bean-Head Stick-Limb Card Hero */}
        <g transform={`translate(610 ${780 - bob})`}>
          {/* Contact shadow + sunlight tail */}
          <ellipse cx="14" cy={182 + bob} rx="64" ry="16" fill="rgba(24, 16, 32, 0.35)" />

          {/* Stick legs */}
          <g transform={`rotate(${stride} 0 40)`}>
            <line x1="-16" y1="40" x2="-22" y2="176" stroke={PLUM_INK} strokeWidth={11} strokeLinecap="round" />
            <ellipse cx="-26" cy="178" rx="14" ry="8" fill={PLUM_INK} />
          </g>
          <g transform={`rotate(${-stride} 0 40)`}>
            <line x1="16" y1="40" x2="22" y2="176" stroke={PLUM_INK} strokeWidth={11} strokeLinecap="round" />
            <ellipse cx="26" cy="178" rx="14" ry="8" fill={PLUM_INK} />
          </g>

          {/* Torso */}
          <rect
            x="-36"
            y="-48"
            width="72"
            height="94"
            rx="22"
            fill={isGolden ? '#D97706' : '#E11D48'}
            stroke={PLUM_INK}
            strokeWidth={7}
          />

          {/* Stick arms + ink-dot hands */}
          <g transform={`rotate(${pose === 'celebrate' ? -130 : pose === 'point' ? -78 : -18 - stride * 0.5} -36 -28)`}>
            <line x1="-36" y1="-28" x2="-84" y2="34" stroke={PLUM_INK} strokeWidth={10} strokeLinecap="round" />
            <circle cx="-86" cy="36" r="9" fill={PLUM_INK} />
          </g>
          <g transform={`rotate(${pose === 'celebrate' ? 130 : 18 + stride * 0.5} 36 -28)`}>
            <line x1="36" y1="-28" x2="84" y2="34" stroke={PLUM_INK} strokeWidth={10} strokeLinecap="round" />
            <circle cx="86" cy="36" r="9" fill={PLUM_INK} />
          </g>

          {/* Bean head (h/w ~0.94, narrower chin, pointier crown, plum ink) */}
          <g transform="translate(0 -132)">
            <path
              d="M -64 -10 C -64 -76 0 -92 0 -92 C 0 -92 64 -76 64 -10 C 64 42 36 68 0 68 C -36 68 -64 42 -64 -10 Z"
              fill="#F3DEC0"
              stroke={PLUM_INK}
              strokeWidth={7}
            />
            {isGolden ? (
              <path
                d="M 28 -78 C 52 -58 58 -24 54 14"
                fill="none"
                stroke="#FFD8A8"
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.8}
              />
            ) : null}
            {/* Eyes (~0.26 W apart, no blush) */}
            <ellipse cx="-18" cy="-8" rx="6" ry={9 * blink} fill={PLUM_INK} />
            <ellipse cx="18" cy="-8" rx="6" ry={9 * blink} fill={PLUM_INK} />
            {/* Mouth */}
            {expr === 'happy' || expr === 'smug' ? (
              <path d="M -18 22 Q 0 38 18 22" fill="none" stroke={PLUM_INK} strokeWidth={6} strokeLinecap="round" />
            ) : expr === 'shock' || expr === 'oops' ? (
              <circle cx="0" cy="28" r="11" fill={PLUM_INK} />
            ) : expr === 'worried' || expr === 'sad' ? (
              <path d="M -18 32 Q 0 18 18 32" fill="none" stroke={PLUM_INK} strokeWidth={6} strokeLinecap="round" />
            ) : (
              <line x1="-14" y1="26" x2="14" y2="26" stroke={PLUM_INK} strokeWidth={6} strokeLinecap="round" />
            )}
          </g>
        </g>

        {/* Optional HUD pill */}
        {hudLabel ? (
          <g transform="translate(600 220)">
            <rect x="-150" y="-32" width="300" height="64" rx="32" fill="rgba(36, 23, 38, 0.84)" />
            <text y="11" textAnchor="middle" fill="#FFF7ED" fontSize={28} fontWeight={800} fontFamily="'Inter', sans-serif">
              {hudLabel}
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  );
};
