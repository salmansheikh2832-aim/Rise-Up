import React, { useCallback, useEffect, useState } from 'react';
import { Check, Pause, Play, SkipForward, Sparkles, Timer, Tv, X } from 'lucide-react';
import type { DailyQuest, DifficultyFeedback } from '../types/riseUp';
import { SystemWindow } from './SystemUi';
import { VectorExercisePlayer } from './VectorExercisePlayer';

interface WorkoutArenaProps {
  quest: DailyQuest;
  isPremium: boolean;
  onExerciseComplete: (exerciseIndex: number, xpEarned: number) => void;
  onQuestFinished: (feedback: DifficultyFeedback, totalXp: number) => void;
  onExit: () => void;
}

export const WorkoutArena: React.FC<WorkoutArenaProps> = ({
  quest,
  isPremium,
  onExerciseComplete,
  onQuestFinished,
  onExit,
}) => {
  // Strict Free-Tier Ad Gate: exactly 2 short pre-workout ads, 0 mid-workout ads
  const [adIndex, setAdIndex] = useState<number>(isPremium ? 0 : 1);
  const [adSecondsLeft, setAdSecondsLeft] = useState(3);

  const [exIndex, setExIndex] = useState(Math.min(quest.completed_count, quest.exercises.length - 1));
  const [currentSet, setCurrentSet] = useState(1);
  const [completedRepsInSet, setCompletedRepsInSet] = useState(0);
  const [resting, setResting] = useState(false);
  const [restSeconds, setRestSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [xpPopup, setXpPopup] = useState<string | null>(null);
  const [sessionXp, setSessionXp] = useState(quest.xp_earned);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);

  const exercise = quest.exercises[exIndex];

  useEffect(() => {
    if (adIndex === 0 || adSecondsLeft <= 0) return;
    const t = setTimeout(() => setAdSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [adIndex, adSecondsLeft]);

  useEffect(() => {
    if (!resting || paused) return;
    if (restSeconds <= 0) {
      setResting(false);
      return;
    }
    const t = setTimeout(() => setRestSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resting, restSeconds, paused]);

  const handleRepCycleComplete = useCallback(() => {
    setCompletedRepsInSet((r) => (exercise ? Math.min(exercise.base_reps, r + 1) : r + 1));
  }, [exercise]);

  const triggerXpPopup = (amount: number) => {
    setXpPopup(`+${amount} XP`);
    setTimeout(() => setXpPopup(null), 1400);
  };

  const advanceExercise = (awardXp: boolean) => {
    if (!exercise) return;
    let nextTotal = sessionXp;
    if (awardXp) {
      nextTotal += exercise.base_xp;
      setSessionXp(nextTotal);
      triggerXpPopup(exercise.base_xp);
      onExerciseComplete(exIndex, exercise.base_xp);
    }

    if (exIndex >= quest.exercises.length - 1) {
      setShowDifficultyModal(true);
      return;
    }

    setExIndex(exIndex + 1);
    setCurrentSet(1);
    setCompletedRepsInSet(0);
    setResting(true);
    setRestSeconds(exercise.rest_seconds);
  };

  const handleCompleteSet = () => {
    if (!exercise) return;
    if (currentSet < exercise.base_sets) {
      setCurrentSet((s) => s + 1);
      setCompletedRepsInSet(0);
      setResting(true);
      setRestSeconds(exercise.rest_seconds);
    } else {
      advanceExercise(true);
    }
  };

  if (adIndex > 0) {
    return (
      <div className="fixed inset-0 z-50 bg-[#13171C]/95 flex items-center justify-center p-4">
        <SystemWindow variant="warning" className="w-full max-w-md space-y-4 text-center">
          <div className="flex items-center justify-between text-xs font-mono text-[#FFC800]">
            <span className="flex items-center gap-1.5">
              <Tv className="w-4 h-4" /> SPONSORED BRIEFING ({adIndex} / 2)
            </span>
            <span>ZERO MID-WORKOUT ADS</span>
          </div>
          <div className="h-44 bg-[#13171C] border border-[#FFC800]/30 flex flex-col items-center justify-center p-4 space-y-2">
            <Sparkles className="w-8 h-8 text-[#FFC800]" />
            <p className="font-bold text-sm text-[#F4F6F8]">
              {adIndex === 1
                ? 'Spartan Hydration & Electrolytes — Fuel Your Phalanx'
                : 'Upgrade to RISE UP Premium — Instant Drill Launches & Vision Trio'}
            </p>
            <p className="text-xs text-[#F4F6F8]/60 font-mono">
              {adSecondsLeft > 0 ? `Continuing in ${adSecondsLeft}s...` : 'Ready to proceed'}
            </p>
          </div>
          <button
            disabled={adSecondsLeft > 0}
            onClick={() => {
              if (adIndex === 1) {
                setAdIndex(2);
                setAdSecondsLeft(3);
              } else {
                setAdIndex(0);
              }
            }}
            className="w-full py-3 bg-[#FF5500] hover:bg-[#ff6a1a] disabled:opacity-40 text-white font-bold text-xs font-mono tracking-wider cursor-pointer"
          >
            {adIndex === 1 ? 'CONTINUE TO AD 2 OF 2' : 'ENTER WORKOUT ARENA →'}
          </button>
        </SystemWindow>
      </div>
    );
  }

  if (showDifficultyModal) {
    const options: { id: DifficultyFeedback; label: string; desc: string }[] = [
      { id: 'easy', label: 'Too Easy', desc: '2 consecutive ratings auto-upgrade reps/tier' },
      { id: 'right', label: 'Just Right', desc: 'Maintain current progression curve' },
      { id: 'hard', label: 'Too Hard', desc: 'Safely scale down intensity next quest' },
    ];
    return (
      <div className="fixed inset-0 z-50 bg-[#13171C]/95 flex items-center justify-center p-4">
        <SystemWindow variant="hazard" className="w-full max-w-md space-y-4">
          <div className="text-center space-y-1">
            <p className="text-xs font-mono text-[#FFC800]">[20 / 20 DRILLS COMPLETE]</p>
            <h3 className="text-2xl font-black text-[#F4F6F8]">Difficulty Check-In</h3>
            <p className="text-xs text-[#F4F6F8]/70">
              Earned <span className="text-[#FFC800] font-bold">{sessionXp} Exercise XP</span> + 160 Completion Bonus!
            </p>
          </div>
          <div className="space-y-2">
            {options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => onQuestFinished(opt.id, sessionXp)}
                className="w-full p-3 bg-[#13171C] border border-[#00B4D8]/40 hover:border-[#FF5500] text-left transition cursor-pointer"
              >
                <div className="font-bold text-sm text-[#F4F6F8]">{opt.label}</div>
                <div className="text-xs text-[#F4F6F8]/60">{opt.desc}</div>
              </button>
            ))}
          </div>
        </SystemWindow>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-[#13171C] overflow-y-auto p-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-[#00B4D8] uppercase">
              DRILL {exIndex + 1} / {quest.exercises.length} • {exercise.phase.toUpperCase()}
            </span>
            <h2 className="text-xl font-black text-[#F4F6F8]">{exercise.name}</h2>
          </div>
          <button
            onClick={onExit}
            className="p-2 border border-[#00B4D8]/30 text-[#F4F6F8]/70 hover:text-white cursor-pointer"
            title="Exit Arena"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="h-2 bg-[#1D232B] border border-[#00B4D8]/30 overflow-hidden">
          <div
            className="h-full bg-[#FF5500] transition-all"
            style={{ width: `${((exIndex + 1) / quest.exercises.length) * 100}%` }}
          />
        </div>

        <SystemWindow variant={resting ? 'warning' : 'cyan'} className="relative space-y-4">
          {xpPopup && (
            <div className="animate-xp-popup absolute top-4 right-5 text-lg font-black font-mono text-[#FFC800] pointer-events-none">
              {xpPopup}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <VectorExercisePlayer
              exercise={exercise}
              paused={paused}
              resting={resting}
              onRepCycleComplete={handleRepCycleComplete}
              className="w-full sm:w-64 shrink-0"
            />

            <div className="flex-1 space-y-3 w-full">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 bg-[#00B4D8]/15 border border-[#00B4D8]/40 text-[#00B4D8]">
                  {exercise.muscle_group}
                </span>
                <span className="px-2 py-0.5 bg-[#FFC800]/15 border border-[#FFC800]/40 text-[#FFC800]">
                  +{exercise.base_xp} XP
                </span>
              </div>

              <p className="text-xs text-[#F4F6F8]/80 leading-relaxed">{exercise.cue}</p>

              {resting ? (
                <div className="p-3 bg-[#13171C] border border-[#FFC800]/60 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#FFC800] font-mono text-sm font-bold">
                    <Timer className="w-4 h-4 animate-pulse" />
                    REST RECOVERY
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-black font-mono text-[#FFC800]">{restSeconds}s</span>
                    <button
                      onClick={() => setResting(false)}
                      className="px-2.5 py-1 text-xs font-mono bg-[#FFC800] text-[#13171C] font-bold cursor-pointer"
                    >
                      SKIP REST
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#13171C] border border-[#00B4D8]/30 p-2.5">
                    <div className="text-[10px] font-mono text-[#00B4D8]">SET</div>
                    <div className="text-lg font-black">
                      {currentSet} / {exercise.base_sets}
                    </div>
                  </div>
                  <div className="bg-[#13171C] border border-[#00B4D8]/30 p-2.5">
                    <div className="text-[10px] font-mono text-[#00B4D8]">SYNCED REPS</div>
                    <div className="text-lg font-black text-[#FF5500]">
                      {completedRepsInSet} / {exercise.base_reps}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#00B4D8]/20">
            <button
              onClick={() => setPaused((p) => !p)}
              className="flex items-center justify-center gap-1.5 py-2.5 border border-[#00B4D8]/40 text-xs font-mono cursor-pointer"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              {paused ? 'RESUME' : 'PAUSE'}
            </button>
            <button
              onClick={() => advanceExercise(false)}
              className="flex items-center justify-center gap-1.5 py-2.5 border border-[#00B4D8]/40 text-xs font-mono text-[#F4F6F8]/70 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              SKIP
            </button>
            <button
              disabled={resting}
              onClick={handleCompleteSet}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-[#FF5500] hover:bg-[#ff6a1a] disabled:opacity-40 text-white font-bold text-xs font-mono cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {currentSet < exercise.base_sets ? 'NEXT SET' : 'COMPLETE'}
            </button>
          </div>
        </SystemWindow>
      </div>
    </div>
  );
};
