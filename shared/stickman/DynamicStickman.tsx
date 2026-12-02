import React from 'react';
import { AbsoluteFill, Audio, useCurrentFrame } from 'remotion';
import {
  ASPECT_RATIO_DIMENSIONS,
  AspectRatioId,
  HeroExprId,
  HeroPoseId,
  PropId,
  SceneBlueprint,
  SceneShot,
  StickmanStyleId,
} from './types';
import {
  Bedroom,
  BedDuvet,
  Classroom,
  SchoolDesk,
  Desk,
  Hero,
  HudChip,
  Kitchen,
  KitchenIsland,
  KitDefs,
  LOOKS,
  Mug,
  Cookie,
  Paper,
  AlarmClock,
  Phone,
  Rooftop,
  Schematic,
  SetDefs,
  Stairwell,
  Banister,
  Study,
  camT,
  poseAt,
  walkPose,
  DrawOn,
  SchLabel,
} from './engines/whatif';
import {
  CameraContainer,
  CourtroomSet,
  FarmFieldSet,
  KitchenSet,
  LivingRoomSet,
  MoneyBill,
  NightStreetSet,
  Shovel,
  SmileyHero,
  SyncedCaptions,
  TornAgreement,
  WeddingRings,
  WellPitSet,
  cameraDolly,
} from './engines/darkparable';
import { WhiteboardScene } from './engines/whiteboard';
import { Cartoon3DScene } from './engines/cartoon3d';

export interface StickmanShotFrameProps {
  styleId: StickmanStyleId;
  aspectRatio: AspectRatioId;
  set: string;
  expr: HeroExprId;
  pose: HeroPoseId;
  prop: PropId;
  hudLabel?: string;
  camera: SceneShot['camera'];
  frame: number;
  duration: number;
  text: string;
}

function mapExprToWhatIf(expr: HeroExprId): 'neutral' | 'happy' | 'smug' | 'shock' | 'worried' | 'oops' | 'cool' | 'dizzy' | 'tired' {
  if (expr === 'sad') return 'worried';
  return expr;
}

function mapExprToSmiley(expr: HeroExprId): 'neutral' | 'happy' | 'sad' | 'worried' | 'shocked' | 'sweating' {
  if (expr === 'shock' || expr === 'oops') return 'shocked';
  if (expr === 'worried' || expr === 'tired' || expr === 'dizzy') return 'worried';
  if (expr === 'sad') return 'sad';
  if (expr === 'happy' || expr === 'smug' || expr === 'cool') return 'happy';
  return 'neutral';
}

function mapPoseToSmiley(pose: HeroPoseId): 'standing' | 'walking' | 'lounging' | 'holding_prop' | 'digging' {
  if (pose === 'walk') return 'walking';
  if (pose === 'sit') return 'lounging';
  if (pose === 'point' || pose === 'think') return 'holding_prop';
  return 'standing';
}

const WhatIfShotRenderer: React.FC<StickmanShotFrameProps> = ({
  set,
  expr,
  pose,
  prop,
  hudLabel,
  camera,
  frame,
  duration,
}) => {
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, duration)));
  const zoom = (camera.startZoom ?? 1) + ((camera.endZoom ?? 1.08) - (camera.startZoom ?? 1)) * progress;
  const cx = 960 + (camera.panX ?? 0) * progress;
  const cy = 540 + (camera.panY ?? 0) * progress;
  const shakeX = camera.shake && frame < 8 ? Math.sin(frame * 3.4) * (8 - frame) * 1.6 : 0;
  const shakeY = camera.shake && frame < 8 ? Math.cos(frame * 4.1) * (8 - frame) * 1.1 : 0;

  const basePose =
    pose === 'walk'
      ? walkPose(760 + progress * 320, frame * 0.65, 740, 1, { expr: mapExprToWhatIf(expr) }, 1)
      : poseAt(frame, [
          {
            f: 0,
            p: {
              x: 960,
              y: set === 'rooftop' ? 685 : set === 'kitchen' ? 705 : 712,
              yaw: pose === 'think' ? -0.35 : pose === 'point' ? 0.35 : 0.15,
              look: pose === 'point' ? 0.6 : 0.1,
              expr: mapExprToWhatIf(expr),
              armL: pose === 'celebrate' ? { a: 140, b: -15 } : pose === 'shock' ? { a: 118, b: -24 } : { a: 16, b: -12 },
              armR: pose === 'celebrate' ? { a: -140, b: 15 } : pose === 'shock' ? { a: -118, b: 24 } : pose === 'point' ? { a: -78, b: 0 } : pose === 'think' ? { a: -110, b: -45 } : { a: -16, b: 12 },
            },
          },
          {
            f: Math.max(8, Math.floor(duration * 0.5)),
            p: {
              armR: pose === 'point' ? { a: -84, b: 4 } : { a: -24, b: 16 },
              headTilt: pose === 'think' ? -6 : 2,
            },
          },
        ]);

  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: '100%', height: '100%', backgroundColor: '#0E0C1E' }}
    >
      <KitDefs />
      <SetDefs />
      <g transform={camT(cx + shakeX, cy + shakeY, zoom)}>
        {set === 'kitchen' ? (
          <>
            <Kitchen t={frame + 30} id="dyn-kit" />
            <Hero look={LOOKS.pipHood} pose={basePose} rimId="rimR" shadow={0} />
            <KitchenIsland />
          </>
        ) : set === 'bedroom' ? (
          <>
            <Bedroom t={frame + 40} id="dyn-bed" duvet={false} />
            <Hero look={LOOKS.pipHood} pose={basePose} rimId="rimBlue" shadow={0} />
            <BedDuvet />
          </>
        ) : set === 'classroom' ? (
          <>
            <Classroom t={frame + 20} id="dyn-cls" />
            <Hero look={LOOKS.pipHood} pose={basePose} rimId="rimR" shadow={0.25} />
            <SchoolDesk x={960} />
          </>
        ) : set === 'rooftop' ? (
          <>
            <Rooftop t={frame + 20} clock={prop === 'clock'} />
            <Hero look={LOOKS.pipHood} pose={basePose} rimId="rimR" shadow={0.3} />
          </>
        ) : set === 'stairwell' ? (
          <>
            <Stairwell t={frame + 15} id="dyn-stw" />
            <Hero look={LOOKS.pipHood} pose={basePose} rimId="rimR" shadow={0.2} />
            <Banister />
          </>
        ) : set === 'schematic' ? (
          <>
            <Schematic t={frame} id="dyn-sch" />
            <DrawOn d="M 380 620 Q 960 320 1540 620" t={frame} dur={16} />
            <SchLabel x={960} y={290} t={frame} text={hudLabel || 'SYSTEM RULE'} size={48} />
            <Hero look={LOOKS.pipHood} pose={{ ...basePose, y: 745 }} rimId="rimR" shadow={0} />
          </>
        ) : (
          <>
            <Study t={frame + 25} id="dyn-stu" />
            <Hero look={LOOKS.pipHood} pose={basePose} rimId="rimR" shadow={0} />
            <Desk x0={560} x1={1360} y={700} laptop={prop === 'laptop'} />
          </>
        )}

        {/* Props */}
        {prop === 'mug' ? <Mug x={1125} y={678} rot={0} f={frame} /> : null}
        {prop === 'cookie' ? <Cookie x={810} y={685} s={0.7} /> : null}
        {prop === 'paper' ? <Paper x={810} y={675} w={135} /> : null}
        {prop === 'clock' ? <AlarmClock x={1185} y={678} s={0.44} text="00:10" /> : null}
        {prop === 'phone' ? <Phone x={1145} y={672} w={76} on={1} buzz={frame % 12 < 6 ? 1 : 0} f={frame} /> : null}
      </g>

      {hudLabel ? <HudChip f={frame} label={hudLabel} icon="dot" /> : null}
      {camera.flash && frame < 2 ? (
        <rect width={1920} height={1080} fill="#FFFFFF" opacity={frame === 0 ? 0.78 : 0.3} />
      ) : null}
    </svg>
  );
};

const DarkParableShotRenderer: React.FC<StickmanShotFrameProps> = ({
  aspectRatio,
  set,
  expr,
  pose,
  prop,
  camera,
  frame,
  duration,
}) => {
  const { width, height } = ASPECT_RATIO_DIMENSIONS[aspectRatio];
  const dolly = cameraDolly(frame, Math.max(1, duration), camera.startZoom ?? 1.0, camera.endZoom ?? 1.07);
  const heroExpr = mapExprToSmiley(expr);
  const heroPose = mapPoseToSmiley(pose);

  // Dark Parable sets are authored at 1080x1920; scale smoothly inside 16:9 or 1:1 on pure black canvas
  const scaleToFit = aspectRatio === '9:16' ? 1 : aspectRatio === '1:1' ? 1080 / 1920 : 1080 / 1920;
  const stageLeft = (width - 1080 * scaleToFit) / 2;
  const stageTop = (height - 1920 * scaleToFit) / 2;

  const setBody = (
    <>
      <SmileyHero x={540} y={1080} scale={1.1} expression={heroExpr} pose={heroPose} t={frame} />
      {prop === 'money' ? <MoneyBill x={700} y={1150} scale={0.9} /> : null}
      {prop === 'rings' ? <WeddingRings x={690} y={1180} scale={0.95} /> : null}
      {prop === 'paper' ? <TornAgreement x={540} y={1260} scale={0.85} /> : null}
      {prop === 'clock' || prop === 'chart' ? <Shovel x={720} y={1220} scale={0.9} /> : null}
    </>
  );

  return (
    <div style={{ width, height, backgroundColor: '#000000', position: 'relative', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: stageLeft,
          top: stageTop,
          width: 1080,
          height: 1920,
          transformOrigin: 'top left',
          transform: `scale(${scaleToFit})`,
        }}
      >
        <CameraContainer
          frame={frame}
          zoom={dolly}
          panX={camera.panX ?? 0}
          panY={camera.panY ?? 0}
          shake={camera.shake && frame < 10 ? 1 : 0}
        >
          {set === 'kitchen' ? (
            <KitchenSet frame={frame}>{setBody}</KitchenSet>
          ) : set === 'night_street' ? (
            <NightStreetSet frame={frame}>{setBody}</NightStreetSet>
          ) : set === 'farm_field' ? (
            <FarmFieldSet frame={frame}>{setBody}</FarmFieldSet>
          ) : set === 'well_pit' ? (
            <WellPitSet frame={frame}>{setBody}</WellPitSet>
          ) : set === 'courtroom' ? (
            <CourtroomSet frame={frame}>{setBody}</CourtroomSet>
          ) : (
            <LivingRoomSet frame={frame}>{setBody}</LivingRoomSet>
          )}
        </CameraContainer>
      </div>
    </div>
  );
};

export const StickmanShotFrame: React.FC<StickmanShotFrameProps> = (props) => {
  if (props.styleId === 'what-if') return <WhatIfShotRenderer {...props} />;
  if (props.styleId === 'dark-parable') return <DarkParableShotRenderer {...props} />;
  if (props.styleId === 'whiteboard-sketch') {
    return (
      <WhiteboardScene
        frame={props.frame}
        shotDuration={props.duration}
        set={props.set}
        expr={props.expr}
        pose={props.pose}
        prop={props.prop}
        hudLabel={props.hudLabel}
        beatText={props.text}
        startZoom={props.camera.startZoom}
        endZoom={props.camera.endZoom}
        panX={props.camera.panX}
        panY={props.camera.panY}
        shake={props.camera.shake}
      />
    );
  }
  return (
    <Cartoon3DScene
      frame={props.frame}
      shotDuration={props.duration}
      set={props.set}
      expr={props.expr}
      pose={props.pose}
      prop={props.prop}
      hudLabel={props.hudLabel}
      startZoom={props.camera.startZoom}
      endZoom={props.camera.endZoom}
      panX={props.camera.panX}
      panY={props.camera.panY}
      shake={props.camera.shake}
    />
  );
};

export interface DynamicStickmanProps {
  blueprint: SceneBlueprint;
  audioSrc?: string;
}

export const DynamicStickmanComposition: React.FC<DynamicStickmanProps> = ({ blueprint, audioSrc }) => {
  const frame = useCurrentFrame();
  const fps = blueprint.fps || 30;
  const currentSec = frame / fps;

  const activeShot =
    blueprint.shots.find((s) => currentSec >= s.startSec && currentSec < s.endSec) ||
    blueprint.shots[blueprint.shots.length - 1];

  const shotStartFrame = Math.round(activeShot.startSec * fps);
  const shotDurationFrames = Math.max(1, Math.round((activeShot.endSec - activeShot.startSec) * fps));
  const localFrame = Math.max(0, frame - shotStartFrame);

  const isLightBg = blueprint.style === 'whiteboard-sketch';
  const showTitleBanner = frame < Math.min(45, Math.round(blueprint.totalFrames * 0.14));

  return (
    <AbsoluteFill style={{ backgroundColor: isLightBg ? '#FAF8F3' : '#000000' }}>
      <StickmanShotFrame
        styleId={blueprint.style}
        aspectRatio={blueprint.aspectRatio}
        set={activeShot.set}
        expr={activeShot.heroExpr}
        pose={activeShot.heroPose}
        prop={activeShot.prop}
        hudLabel={activeShot.hudLabel}
        camera={activeShot.camera}
        frame={localFrame}
        duration={shotDurationFrames}
        text={activeShot.text}
      />

      {/* Opening title overlay */}
      {showTitleBanner ? (
        <div
          style={{
            position: 'absolute',
            top: blueprint.aspectRatio === '9:16' ? '11%' : '8%',
            left: '6%',
            right: '6%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              backgroundColor: isLightBg ? 'rgba(30, 41, 59, 0.92)' : 'rgba(11, 8, 22, 0.8)',
              border: `2px solid ${isLightBg ? '#2563EB' : '#FFB15A'}`,
              padding: '14px 28px',
              borderRadius: 14,
              textAlign: 'center',
              color: '#F8FAFC',
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
              fontWeight: 800,
              fontSize: blueprint.aspectRatio === '9:16' ? 38 : 42,
              lineHeight: 1.15,
              letterSpacing: '0.03em',
            }}
          >
            <div>{blueprint.title[0]}</div>
            <div style={{ color: isLightBg ? '#93C5FD' : '#FFAE19' }}>{blueprint.title[1]}</div>
          </div>
        </div>
      ) : null}

      {/* Word-synced captions */}
      {blueprint.captionsEnabled && blueprint.words.length > 0 ? (
        blueprint.style === 'dark-parable' ? (
          <SyncedCaptions words={blueprint.words} frame={frame} fps={fps} yPercent={78} />
        ) : (
          <div
            style={{
              position: 'absolute',
              bottom: blueprint.aspectRatio === '9:16' ? '13%' : '8%',
              left: '8%',
              right: '8%',
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                backgroundColor: isLightBg ? 'rgba(255, 255, 255, 0.9)' : 'rgba(9, 9, 11, 0.78)',
                color: isLightBg ? '#0F172A' : '#F8FAFC',
                border: isLightBg ? '2px solid #CBD5E1' : '1px solid rgba(255,255,255,0.18)',
                padding: '12px 24px',
                borderRadius: 12,
                fontFamily: "'Inter', sans-serif",
                fontWeight: 700,
                fontSize: blueprint.aspectRatio === '9:16' ? 32 : 30,
                textAlign: 'center',
                maxWidth: '90%',
                lineHeight: 1.3,
              }}
            >
              {activeShot.text}
            </div>
          </div>
        )
      ) : null}

      {audioSrc ? <Audio src={audioSrc} /> : null}
    </AbsoluteFill>
  );
};
