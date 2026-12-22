import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, Pause, Play, SkipForward } from 'lucide-react';
import type { Exercise } from '../types/riseUp';
import { VectorExercisePlayer } from './VectorExercisePlayer';

interface Screen03Props {
  exercises: Exercise[];
  initialIndex?: number;
  onExerciseAwardXp: (index: number, xp: number) => void;
  onCompleteAll: () => void;
  onBack: () => void;
}

export const Screen03VectorArena: React.FC<Screen03Props> = ({
  exercises,
  initialIndex = 7, // 08 / 20 default preview matching mockup
  onExerciseAwardXp,
  onCompleteAll,
  onBack,
}) => {
  const [exIndex, setExIndex] = useState(Math.min(initialIndex, exercises.length - 1));
  const [repsDone, setRepsDone] = useState(12);
  const [secondsLeft, setSecondsLeft] = useState(32);
  const [totalSeconds] = useState(48);
  const [paused, setPaused] = useState(false);
  const [showXpPopup, setShowXpPopup] = useState(true);

  const exercise = exercises[exIndex] ?? exercises[0];
  const targetReps = exercise?.base_reps ?? 20;

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [paused]);

  const handleRepCycle = useCallback(() => {
    setRepsDone((r) => (r < targetReps ? r + 1 : 1));
  }, [targetReps]);

  const handleSkipNext = () => {
    onExerciseAwardXp(exIndex, 20);
    setShowXpPopup(true);
    if (exIndex >= exercises.length - 1) {
      onCompleteAll();
      return;
    }
    setExIndex((i) => i + 1);
    setRepsDone(0);
    setSecondsLeft(48);
  };

  // Circular timer SVG math (76px)
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - secondsLeft / totalSeconds);

  const fmt = (sec: number) => `00:${String(sec).padStart(2, '0')}`;

  return (
    <div className="min-h-screen bg-[#13171C] text-[#F4F6F8] max-w-md mx-auto px-4 pt-4 pb-8 flex flex-col justify-between">
      {/* 1. Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="p-1.5 text-[#9AA5B4] hover:text-[#F4F6F8] cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <div className="font-display text-xl font-extrabold uppercase tracking-wider">
            PHALANX DRILL
          </div>
          <div className="text-xs text-[#9AA5B4] tabular-nums">
            {String(exIndex + 1).padStart(2, '0')} / {exercises.length}
          </div>
        </div>
        <div className="w-8" />
      </div>

      {/* 2. Exercise Header */}
      <div className="text-center space-y-1 pt-2">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide">
          {exercise?.name ?? 'BODYWEIGHT SQUATS'}
        </h1>
        <p className="text-xs font-semibold text-[#FFC800] tabular-nums">+20 XP per set</p>
      </div>

      {/* 3. Plain #13171C 2D Vector Animation Canvas */}
      <div className="py-2">
        <VectorExercisePlayer
          exercise={exercise}
          paused={paused}
          onRepCycleComplete={handleRepCycle}
        />
      </div>

      {/* 4. Workout Telemetry Row (3 Columns) */}
      <div className="grid grid-cols-3 items-center gap-2 py-2">
        {/* Left: Circular 76px Countdown Timer */}
        <div className="flex justify-center">
          <div className="relative w-[76px] h-[76px] flex items-center justify-center">
            <svg viewBox="0 0 76 76" className="w-full h-full -rotate-90">
              <circle cx="38" cy="38" r={radius} fill="none" stroke="#2D3642" strokeWidth="5" />
              <circle
                cx="38"
                cy="38"
                r={radius}
                fill="none"
                stroke="#FF5500"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="font-display text-lg font-extrabold leading-none">
                {fmt(secondsLeft)}
              </span>
              <span className="text-[10px] text-[#9AA5B4]">{fmt(totalSeconds)}</span>
            </div>
          </div>
        </div>

        {/* Center: REP 12 / 20 */}
        <div className="text-center tabular-nums">
          <div className="text-[11px] font-semibold tracking-wider text-[#9AA5B4] uppercase">
            REP
          </div>
          <div className="font-display text-4xl font-extrabold leading-none">
            {repsDone} / {targetReps}
          </div>
        </div>

        {/* Right: +20 XP Popup Badge */}
        <div className="flex justify-center">
          {showXpPopup && (
            <span className="px-3 py-1 rounded-full bg-[#FFC800]/15 border border-[#FFC800] text-[#FFC800] font-display text-base font-extrabold tabular-nums">
              +20 XP
            </span>
          )}
        </div>
      </div>

      {/* 5. Form Cue Line */}
      <p className="text-center text-sm text-[#9AA5B4] px-4">
        {exercise?.cue ?? 'Keep heels flat, chest high'}
      </p>

      {/* 6. Playback Controls Row */}
      <div className="flex items-center justify-center gap-6 pt-3">
        <button
          onClick={() => setPaused(true)}
          className="w-12 h-12 rounded-full border border-[#2D3642] bg-[#1D232B] flex items-center justify-center text-[#F4F6F8] hover:border-[#FF5500] cursor-pointer"
          aria-label="Pause"
        >
          <Pause className="w-5 h-5" />
        </button>

        <button
          onClick={() => setPaused((p) => !p)}
          className="w-16 h-16 rounded-full bg-[#F4F6F8] text-[#13171C] flex items-center justify-center hover:bg-white transition cursor-pointer"
          aria-label={paused ? 'Resume' : 'Play'}
        >
          <Play className="w-7 h-7 fill-current ml-0.5" />
        </button>

        <button
          onClick={handleSkipNext}
          className="w-12 h-12 rounded-full border border-[#2D3642] bg-[#1D232B] flex items-center justify-center text-[#F4F6F8] hover:border-[#FF5500] cursor-pointer"
          aria-label="Skip Next"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
