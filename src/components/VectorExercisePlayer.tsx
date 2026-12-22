import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Exercise, JointPose } from '../types/riseUp';
import { getCachedVectorRig } from '../engine/vectorRigCatalog';

interface VectorExercisePlayerProps {
  exercise: Exercise;
  paused?: boolean;
  resting?: boolean;
  onRepCycleComplete?: () => void;
  className?: string;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function interpolatePose(a: JointPose, b: JointPose, t: number): JointPose {
  return {
    torsoLean: lerp(a.torsoLean, b.torsoLean, t),
    headTilt: lerp(a.headTilt, b.headTilt, t),
    hipY: lerp(a.hipY, b.hipY, t),
    shoulderL: lerp(a.shoulderL, b.shoulderL, t),
    elbowL: lerp(a.elbowL, b.elbowL, t),
    shoulderR: lerp(a.shoulderR, b.shoulderR, t),
    elbowR: lerp(a.elbowR, b.elbowR, t),
    hipL: lerp(a.hipL, b.hipL, t),
    kneeL: lerp(a.kneeL, b.kneeL, t),
    hipR: lerp(a.hipR, b.hipR, t),
    kneeR: lerp(a.kneeR, b.kneeR, t),
  };
}

/**
 * 2D Vector Puppet Animation Engine:
 * - Plain #13171C solid background, zero drop shadows on character body
 * - Normal athletic workout clothing (charcoal compression tee w/ #FF5500 seam, dark shorts, black wrist wraps, sneakers)
 * - Cubic easeInOut interpolation + continuous chest breathing + floor-anchored feet/hands
 */
export const VectorExercisePlayer: React.FC<VectorExercisePlayerProps> = ({
  exercise,
  paused = false,
  resting = false,
  onRepCycleComplete,
  className = '',
}) => {
  const rig = useMemo(() => getCachedVectorRig(exercise), [exercise]);
  const [speed, setSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [phaseLabel, setPhaseLabel] = useState(rig.rep_phase_labels[0]);
  const [pose, setPose] = useState<JointPose>(rig.keyframes[0]);
  const [breathOffset, setBreathOffset] = useState(0);

  const cycleRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    elapsedRef.current = 0;
    cycleRef.current = 0;
    lastTimeRef.current = null;
    setPose(rig.keyframes[0]);
    setPhaseLabel(rig.rep_phase_labels[0]);
  }, [rig]);

  useEffect(() => {
    let rafId = 0;
    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = now - lastTimeRef.current;
      lastTimeRef.current = now;

      // Continuous slow chest breathing motion
      setBreathOffset(Math.sin(now * 0.0024) * 2.1);

      if (!paused && !resting) {
        elapsedRef.current += dt * speed;
        const cycleDur = rig.duration_ms;
        const completedCycles = Math.floor(elapsedRef.current / cycleDur);
        if (completedCycles > cycleRef.current) {
          cycleRef.current = completedCycles;
          onRepCycleComplete?.();
        }

        const progress = (elapsedRef.current % cycleDur) / cycleDur;
        if (progress < 0.5) {
          const t = easeInOutCubic(progress * 2);
          setPose(interpolatePose(rig.keyframes[0], rig.keyframes[1], t));
          setPhaseLabel(progress < 0.15 ? rig.rep_phase_labels[0] : rig.rep_phase_labels[1]);
        } else {
          const t = easeInOutCubic((progress - 0.5) * 2);
          setPose(interpolatePose(rig.keyframes[1], rig.keyframes[2], t));
          setPhaseLabel(rig.rep_phase_labels[2]);
        }
      } else if (resting) {
        setPhaseLabel('BREATHE');
        setPose(rig.keyframes[0]);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, resting, speed, rig, onRepCycleComplete]);

  const isPlank = rig.anchor_type === 'floor_plank';
  const floorY = 216;

  return (
    <div className={`bg-[#13171C] flex flex-col items-center ${className}`}>
      <svg viewBox="0 0 260 236" className="w-full max-w-[280px] h-60 select-none">
        {/* Plain high-contrast solid floor line */}
        <line x1="28" y1={floorY} x2="232" y2={floorY} stroke="#2D3642" strokeWidth="2" />

        {isPlank ? (
          <g>
            {/* Anchored sneakers/toes & hands */}
            <path d={`M 42 ${floorY} L 56 ${floorY} L 52 ${floorY - 9} Z`} fill="#181E26" stroke="#2D3642" strokeWidth="1" />
            <circle cx="198" cy={floorY - 4} r="5" fill="#D9AB8E" />
            <rect x="193" y={floorY - 12} width="9" height="5" rx="2" fill="#0F1317" />

            <g transform={`translate(48, ${floorY - 8}) rotate(${-14 + pose.hipY * 0.45})`}>
              {/* Legs + Dark Shorts */}
              <line x1="0" y1="0" x2="34" y2="0" stroke="#D9AB8E" strokeWidth="10" strokeLinecap="round" />
              <rect x="34" y="-7" width="32" height="14" rx="5" fill="#1A2028" />
              {/* Charcoal compression tee + #FF5500 seam */}
              <g transform={`translate(66, 0) rotate(${pose.torsoLean * 0.25})`}>
                <rect
                  x="0"
                  y={-11 - breathOffset * 0.35}
                  width="64"
                  height={21 + breathOffset * 0.35}
                  rx="7"
                  fill="#222933"
                />
                <line x1="48" y1="-9" x2="58" y2="8" stroke="#FF5500" strokeWidth="2" />
                {/* Neck + Head + Short dark hair */}
                <g transform={`translate(68, -2) rotate(${pose.headTilt})`}>
                  <rect x="-4" y="-4" width="10" height="8" rx="3" fill="#D9AB8E" />
                  <circle cx="14" cy="-2" r="13" fill="#D9AB8E" />
                  <path d="M 2 -8 Q 14 -18 26 -8" fill="#181B20" />
                  <circle cx="20" cy="-3" r="1.6" fill="#13171C" />
                </g>
              </g>
            </g>

            {/* Articulated Arm */}
            <polyline
              points={`174,${floorY - 38 + pose.hipY * 0.7} ${188 + pose.shoulderL * 0.15},${floorY - 18 + pose.hipY * 0.4} 198,${floorY - 5}`}
              fill="none"
              stroke="#D9AB8E"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <g>
            {/* Firmly Anchored Sneakers (y = floorY, zero sliding) */}
            <g transform={`translate(110, ${floorY})`}>
              <path d="M -10 0 L 14 0 L 11 -9 L -7 -9 Z" fill="#181E26" stroke="#2D3642" strokeWidth="1" />
              <line x1="-10" y1="-1" x2="14" y2="-1" stroke="#F4F6F8" strokeWidth="2" />
            </g>
            <g transform={`translate(150, ${floorY})`}>
              <path d="M -10 0 L 14 0 L 11 -9 L -7 -9 Z" fill="#181E26" stroke="#2D3642" strokeWidth="1" />
              <line x1="-10" y1="-1" x2="14" y2="-1" stroke="#F4F6F8" strokeWidth="2" />
            </g>

            {(() => {
              const hipX = 130;
              const hipBaseY = 128 + pose.hipY;
              const kneeLX = 110 - pose.hipL * 0.35;
              const kneeLY = (hipBaseY + floorY - 9) / 2 + pose.kneeL * 0.12;
              const kneeRX = 150 + pose.hipR * 0.35;
              const kneeRY = (hipBaseY + floorY - 9) / 2 + pose.kneeR * 0.12;

              return (
                <g>
                  {/* Calves */}
                  <line x1={kneeLX} y1={kneeLY} x2={110} y2={floorY - 9} stroke="#D9AB8E" strokeWidth="11" strokeLinecap="round" />
                  <line x1={kneeRX} y1={kneeRY} x2={150} y2={floorY - 9} stroke="#D9AB8E" strokeWidth="11" strokeLinecap="round" />
                  {/* Thighs / Shorts */}
                  <line x1={hipX - 10} y1={hipBaseY} x2={kneeLX} y2={kneeLY} stroke="#1A2028" strokeWidth="15" strokeLinecap="round" />
                  <line x1={hipX + 10} y1={hipBaseY} x2={kneeRX} y2={kneeRY} stroke="#1A2028" strokeWidth="15" strokeLinecap="round" />
                  {/* Shorts waist */}
                  <rect x={hipX - 19} y={hipBaseY - 7} width="38" height="16" rx="5" fill="#1A2028" />

                  {/* Torso + Arms + Head */}
                  <g transform={`translate(${hipX}, ${hipBaseY - 4}) rotate(${pose.torsoLean})`}>
                    {/* Charcoal Compression T-Shirt */}
                    <rect
                      x={-19 - breathOffset * 0.25}
                      y={-56 - breathOffset * 0.45}
                      width={38 + breathOffset * 0.5}
                      height={54 + breathOffset * 0.45}
                      rx="9"
                      fill="#222933"
                    />
                    {/* #FF5500 Shoulder/Chest Seam Piping */}
                    <path d="M -15 -54 L -6 -41 L 6 -41 L 15 -54" fill="none" stroke="#FF5500" strokeWidth="2.2" strokeLinecap="round" />

                    {/* Left Arm + Black Wrist Wrap */}
                    <g transform={`translate(-21, -48) rotate(${pose.shoulderL})`}>
                      <line x1="0" y1="0" x2="0" y2="28" stroke="#D9AB8E" strokeWidth="10" strokeLinecap="round" />
                      <g transform={`translate(0, 28) rotate(${pose.elbowL})`}>
                        <line x1="0" y1="0" x2="0" y2="25" stroke="#D9AB8E" strokeWidth="8.5" strokeLinecap="round" />
                        <rect x="-5" y="17" width="10" height="6" rx="1.5" fill="#0F1317" />
                        <circle cx="0" cy="27" r="5" fill="#D9AB8E" />
                      </g>
                    </g>

                    {/* Right Arm + Black Wrist Wrap */}
                    <g transform={`translate(21, -48) rotate(${pose.shoulderR})`}>
                      <line x1="0" y1="0" x2="0" y2="28" stroke="#D9AB8E" strokeWidth="10" strokeLinecap="round" />
                      <g transform={`translate(0, 28) rotate(${pose.elbowR})`}>
                        <line x1="0" y1="0" x2="0" y2="25" stroke="#D9AB8E" strokeWidth="8.5" strokeLinecap="round" />
                        <rect x="-5" y="17" width="10" height="6" rx="1.5" fill="#0F1317" />
                        <circle cx="0" cy="27" r="5" fill="#D9AB8E" />
                      </g>
                    </g>

                    {/* Neck + Head + Short Dark Hair */}
                    <g transform={`translate(0, -60) rotate(${pose.headTilt})`}>
                      <rect x="-5" y="-6" width="10" height="10" rx="3" fill="#D9AB8E" />
                      <circle cx="0" cy="-19" r="14" fill="#D9AB8E" />
                      <path d="M -14 -21 Q -12 -35 0 -35 Q 12 -35 14 -21 Q 8 -27 0 -26 Q -8 -27 -14 -21 Z" fill="#181B20" />
                      <circle cx="-4" cy="-19" r="1.5" fill="#13171C" />
                      <circle cx="4" cy="-19" r="1.5" fill="#13171C" />
                    </g>
                  </g>
                </g>
              );
            })()}
          </g>
        )}
      </svg>

      {/* Subtle phase & speed selector */}
      <div className="flex items-center gap-3 text-[11px] font-mono text-[#9AA5B4] pb-1">
        <span className="text-[#00B4D8]">{phaseLabel}</span>
        <div className="flex items-center gap-1">
          {([0.75, 1, 1.25] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                speed === s
                  ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500] font-bold'
                  : 'border-[#2D3642] text-[#9AA5B4]'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
