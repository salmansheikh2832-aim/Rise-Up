import type { DailyQuest, Exercise, UserProfile } from '../types/riseUp';
import { tierForLevel } from './rpgEngine';

function isEquipmentCompatible(exerciseEquip: Exercise['equipment'], userEquip: UserProfile['equipment']): boolean {
  if (exerciseEquip === 'none') return true;
  if (userEquip === 'gym') return true;
  if (userEquip === 'dumbbell') return exerciseEquip === 'dumbbell';
  return false;
}

function isLocationCompatible(exerciseLoc: Exercise['location'], userLoc: UserProfile['location']): boolean {
  if (exerciseLoc === 'both') return true;
  return exerciseLoc === userLoc;
}

function hasInjuryConflict(exercise: Exercise, userInjuries: UserProfile['injuries']): boolean {
  if (userInjuries.length === 0) return false;
  return exercise.injury_flags.some((flag) => userInjuries.includes(flag));
}

function scoreExercise(
  exercise: Exercise,
  goals: [UserProfile['goals'][0], UserProfile['goals'][1]],
  targetTier: number
): number {
  let score = 0;
  if (exercise.goal_tags.includes(goals[0])) score += 30;
  if (exercise.goal_tags.includes(goals[1])) score += 30;
  const tierDiff = Math.abs(exercise.difficulty_tier - targetTier);
  score += Math.max(0, 20 - tierDiff * 5);
  return score;
}

function pickNWithFallback(
  scored: { ex: Exercise; score: number }[],
  count: number,
  alreadySelectedIds: Set<string>,
  fallbackPool: Exercise[]
): Exercise[] {
  const picked: Exercise[] = [];
  for (const item of scored) {
    if (picked.length >= count) break;
    if (!alreadySelectedIds.has(item.ex.id)) {
      picked.push(item.ex);
      alreadySelectedIds.add(item.ex.id);
    }
  }
  for (const ex of fallbackPool) {
    if (picked.length >= count) break;
    if (!alreadySelectedIds.has(ex.id)) {
      picked.push(ex);
      alreadySelectedIds.add(ex.id);
    }
  }
  return picked;
}

/**
 * FR-ALGO-02: Deterministic 120-to-20 Selector.
 * Filters by location, equipment, and injury_flags, scores against 2 goals & level tier,
 * and outputs 20 exercises: 3 warm-up, 14 primary training, 3 cooldown.
 */
export function selectDailyQuest(
  catalog: Exercise[],
  profile: Pick<UserProfile, 'goals' | 'location' | 'equipment' | 'injuries'>,
  level: number,
  dateStr: string,
  difficultyOffset = 0
): DailyQuest {
  const baseTier = tierForLevel(level);
  const targetTier = Math.max(1, Math.min(5, baseTier + difficultyOffset));

  const safePool = catalog.filter(
    (ex) =>
      isLocationCompatible(ex.location, profile.location) &&
      isEquipmentCompatible(ex.equipment, profile.equipment) &&
      !hasInjuryConflict(ex, profile.injuries)
  );

  // Injury-safe fallback if user has extreme filter combinations
  const injurySafeFallback = catalog.filter((ex) => !hasInjuryConflict(ex, profile.injuries));
  const workingPool = safePool.length >= 20 ? safePool : injurySafeFallback.length >= 20 ? injurySafeFallback : catalog;

  const repScale = 1 + Math.max(-0.15, Math.min(0.3, difficultyOffset * 0.1 + (baseTier - 1) * 0.05));

  const rankBucket = (phase: Exercise['phase']) =>
    workingPool
      .filter((ex) => ex.phase === phase)
      .map((ex) => ({ ex, score: scoreExercise(ex, profile.goals, targetTier) }))
      .sort((a, b) => b.score - a.score || a.ex.id.localeCompare(b.ex.id));

  const used = new Set<string>();
  const warmups = pickNWithFallback(
    rankBucket('warmup'),
    3,
    used,
    catalog.filter((e) => e.phase === 'warmup' && !hasInjuryConflict(e, profile.injuries))
  );
  const primaries = pickNWithFallback(
    rankBucket('primary'),
    14,
    used,
    catalog.filter((e) => e.phase === 'primary' && !hasInjuryConflict(e, profile.injuries))
  );
  const cooldowns = pickNWithFallback(
    rankBucket('cooldown'),
    3,
    used,
    catalog.filter((e) => e.phase === 'cooldown' && !hasInjuryConflict(e, profile.injuries))
  );

  const combined = [...warmups, ...primaries, ...cooldowns].slice(0, 20).map((ex) => ({
    ...ex,
    base_reps: Math.max(5, Math.round(ex.base_reps * repScale)),
    base_xp: ex.phase === 'primary' ? 20 : 10,
  }));

  return {
    date: dateStr,
    exercise_ids: combined.map((e) => e.id),
    completed_ids: [],
    exercises: combined,
    completed_count: 0,
    status: 'pending',
    xp_earned: 0,
  };
}
