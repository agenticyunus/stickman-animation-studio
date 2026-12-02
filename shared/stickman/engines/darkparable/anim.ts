import { interpolate, spring } from 'remotion';

/**
 * Breathing idle bob: smooth sine wave
 */
export function idleBob(frame: number, period = 45, amplitude = 4): number {
  return Math.sin((frame * 2 * Math.PI) / period) * amplitude;
}

/**
 * Head tilt oscillation: returns angle in degrees
 */
export function headTilt(frame: number, period = 60, maxDeg = 4): number {
  return Math.sin((frame * 2 * Math.PI) / period) * maxDeg;
}

/**
 * 4-frame eye blink cycle
 * returns: 1.0 (fully open), 0.5 (half shut), 0.0 (closed line)
 */
export function eyeBlink(frame: number, interval = 75): number {
  const mod = frame % interval;
  if (mod === 0) return 0.5;
  if (mod === 1) return 0.0;
  if (mod === 2) return 0.5;
  return 1.0;
}

/**
 * Walk cycle parameters at 30 FPS
 * @param frame current frame
 * @param stridePeriod frames per half step (default 18)
 */
export function walkCycle(frame: number, stridePeriod = 18) {
  const phase = (frame % (stridePeriod * 2)) / (stridePeriod * 2);
  const angle = Math.sin(phase * 2 * Math.PI) * 24; // leg swing -24 to +24 deg
  const hipBob = Math.abs(Math.sin(phase * 2 * Math.PI)) * 6; // vertical bounce
  const bagSwing = Math.sin((phase - 0.1) * 2 * Math.PI) * 14; // delayed prop pendulum
  return {
    leftLegAngle: angle,
    rightLegAngle: -angle,
    leftArmAngle: -angle * 0.8,
    rightArmAngle: angle * 0.8,
    hipBob,
    bagSwing
  };
}

/**
 * Camera slow dolly-in interpolation
 */
export function cameraDolly(frame: number, duration: number, startScale = 1.0, endScale = 1.08) {
  return interpolate(frame, [0, duration], [startScale, endScale], {
    extrapolateRight: 'clamp'
  });
}
