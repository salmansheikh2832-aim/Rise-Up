/**
 * Firebase Cloud Function blueprint for FR-RPG-04 (Spartan Shield Integrity Penalty):
 * Idempotent, timezone-aware 23:59 Daily Quest penalty evaluator.
 */

export interface PenaltyUserDoc {
  uid: string;
  timezone: string;
  level: number;
  rank_title: string;
  rank_tier: 1 | 2 | 3 | 4 | 5 | 6;
  current_xp: number;
  total_xp: number;
  streak_days: number;
  xp_multiplier: number;
  shield_status: 'intact' | 'forged_streak' | 'breached';
  last_penalty_date: string | null;
}

export interface DailyQuestDoc {
  status: 'pending' | 'completed' | 'penalized';
}

export function xpReq(level: number): number {
  const l = Math.max(1, Math.min(100, Math.floor(level)));
  return 250 + 50 * (l - 1);
}

export function spartanRankFor(level: number): { title: string; tier: 1 | 2 | 3 | 4 | 5 | 6 } {
  if (level >= 96) return { title: 'Spartan General', tier: 6 };
  if (level >= 76) return { title: 'Royal Guard', tier: 5 };
  if (level >= 56) return { title: 'Captain', tier: 4 };
  if (level >= 36) return { title: 'Hoplite', tier: 3 };
  if (level >= 16) return { title: 'Spearbearer', tier: 2 };
  return { title: 'Agoge Trainee', tier: 1 };
}

export function evaluateIdempotentPenalty(
  user: PenaltyUserDoc,
  quest: DailyQuestDoc | null,
  penaltyDate: string
): { skipped: boolean; nextUser?: PenaltyUserDoc; penaltyXp?: number; ledgerEventId?: string } {
  if (user.last_penalty_date === penaltyDate) {
    return { skipped: true };
  }
  if (quest && (quest.status === 'completed' || quest.status === 'penalized')) {
    return { skipped: true };
  }

  const penaltyXp = Math.floor(0.2 * xpReq(user.level));
  let level = user.level;
  let currentXp = user.current_xp - penaltyXp;

  while (currentXp < 0 && level > 1) {
    level -= 1;
    currentXp += xpReq(level);
  }
  if (currentXp < 0) currentXp = 0;

  const rank = spartanRankFor(level);

  return {
    skipped: false,
    penaltyXp,
    ledgerEventId: `penalty_${penaltyDate}`,
    nextUser: {
      ...user,
      level,
      rank_title: rank.title,
      rank_tier: rank.tier,
      current_xp: currentXp,
      total_xp: Math.max(0, user.total_xp - penaltyXp),
      streak_days: 0,
      xp_multiplier: 1.0,
      shield_status: 'breached',
      last_penalty_date: penaltyDate,
    },
  };
}
