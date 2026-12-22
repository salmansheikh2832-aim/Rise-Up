import type {
  EquippedGear,
  ExperienceLevel,
  FitnessGoal,
  RpgStats,
  SpartanRankTitle,
  UserProfile,
  WarriorClass,
  XpLedgerEntry,
} from '../types/riseUp';

export const MAX_LEVEL = 100;
export const STAT_POINTS_PER_LEVEL = 3;

export function xpRequiredForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  return 250 + 50 * (clamped - 1);
}

export function spartanRankForLevel(level: number): { title: SpartanRankTitle; tier: 1 | 2 | 3 | 4 | 5 | 6 } {
  if (level >= 96) return { title: 'Spartan General', tier: 6 };
  if (level >= 76) return { title: 'Royal Guard', tier: 5 };
  if (level >= 56) return { title: 'Captain', tier: 4 };
  if (level >= 36) return { title: 'Hoplite', tier: 3 };
  if (level >= 16) return { title: 'Spearbearer', tier: 2 };
  return { title: 'Agoge Trainee', tier: 1 };
}

export function tierForLevel(level: number): 1 | 2 | 3 | 4 | 5 {
  if (level >= 76) return 5;
  if (level >= 56) return 4;
  if (level >= 36) return 3;
  if (level >= 16) return 2;
  return 1;
}

export function streakMultiplierForDays(streakDays: number): number {
  if (streakDays >= 30) return 1.5;
  if (streakDays >= 14) return 1.35;
  if (streakDays >= 7) return 1.25;
  if (streakDays >= 3) return 1.15;
  return 1.0;
}

export function assignWarriorClass(goals: [FitnessGoal, FitnessGoal]): WarriorClass {
  const hasGain = goals.includes('weight_gain');
  const hasMuscle = goals.includes('build_muscle');
  const hasLoss = goals.includes('fat_loss');
  const hasCalisthenics = goals.includes('calisthenics');

  if (hasGain && hasMuscle) return 'shield_wall';
  if (hasLoss && hasCalisthenics) return 'skirmisher';
  if (hasLoss && !hasGain && !hasMuscle) return 'skirmisher';
  if (hasGain && !hasLoss) return 'shield_wall';
  return 'phalanx';
}

export function experienceScoreFor(exp: ExperienceLevel): number {
  switch (exp) {
    case 'beginner': return 0;
    case 'lightly_active': return 2;
    case 'consistent': return 5;
    case 'experienced': return 8;
  }
}

export function computeStartingLevel(exp: ExperienceLevel, tracksNutritionAlready: boolean): number {
  const score = experienceScoreFor(exp);
  const habitBonus = tracksNutritionAlready ? 1 : 0;
  return Math.max(1, Math.min(10, 1 + score + habitBonus));
}

export function gearUnlocksForLevel(level: number, streakDays: number, hasReferral = false): string[] {
  const unlocked = ['tunic_agoge', 'wooden_spear'];
  if (level >= 10) unlocked.push('leather_straps');
  if (level >= 16) unlocked.push('steel_spear', 'light_shield');
  if (level >= 20) unlocked.push('bronze_greaves');
  if (level >= 36) unlocked.push('bronze_cuirass', 'aspis_shield');
  if (level >= 56) unlocked.push('corinthian_helmet', 'hazard_cape');
  if (level >= 76) unlocked.push('obsidian_gold_armor', 'lambda_shield');
  if (level >= 96) unlocked.push('polemarch_armor', 'mythic_spear', 'prestige_visor');
  if (streakDays >= 7) unlocked.push('forged_wrist_guards', 'glowing_spearhead');
  if (streakDays >= 30) unlocked.push('ember_cape_trim');
  if (hasReferral) unlocked.push('squad_lambda_emblem');
  return unlocked;
}

export function defaultEquippedGearForRank(tier: 1 | 2 | 3 | 4 | 5 | 6): EquippedGear {
  return {
    armor: tier >= 6 ? 'polemarch_armor' : tier >= 5 ? 'obsidian_gold_armor' : tier >= 3 ? 'bronze_cuirass' : tier >= 2 ? 'leather_straps' : 'tunic_agoge',
    shield: tier >= 5 ? 'lambda_shield' : tier >= 3 ? 'aspis_shield' : tier >= 2 ? 'light_shield' : 'none',
    weapon: tier >= 6 ? 'mythic_spear' : tier >= 2 ? 'steel_spear' : 'wooden_spear',
    helmet: tier >= 4 ? 'corinthian_helmet' : 'none',
    cape: tier >= 4 ? 'hazard_cape' : 'none',
    emblem: 'none',
  };
}

export function computeStartingStats(
  profile: Pick<UserProfile, 'goals' | 'experience_level' | 'tracks_nutrition_already'>
): RpgStats {
  const startingLevel = computeStartingLevel(profile.experience_level, profile.tracks_nutrition_already);
  const warriorClass = assignWarriorClass(profile.goals);
  const rank = spartanRankForLevel(startingLevel);

  const stats = { str: 10, end: 10, sta: 10, agi: 10 };
  if (warriorClass === 'shield_wall') {
    stats.str += 4;
    stats.end += 2;
  } else if (warriorClass === 'skirmisher') {
    stats.agi += 4;
    stats.sta += 2;
  } else {
    stats.str += 2;
    stats.end += 4;
  }

  return {
    starting_level: startingLevel,
    highest_level_reached: startingLevel,
    level: startingLevel,
    prestige_level: 0,
    rank_title: rank.title,
    rank_tier: rank.tier,
    warrior_class: warriorClass,
    current_xp: 0,
    xp_to_next_level: xpRequiredForLevel(startingLevel),
    total_xp: 0,
    streak_days: 0,
    best_streak_days: 0,
    xp_multiplier: 1.0,
    unspent_stat_points: 0,
    stats,
    equipped_gear: defaultEquippedGearForRank(rank.tier),
    unlocked_gear: gearUnlocksForLevel(startingLevel, 0),
    shield_status: 'intact',
    squad_captain: false,
    is_premium: false,
    last_quest_date: null,
    last_penalty_date: null,
    consecutive_easy_count: 0,
    difficulty_offset: 0,
    ascended: false,
  };
}

export interface XpGainResult {
  nextStats: RpgStats;
  ledgerEntry: XpLedgerEntry | null;
  duplicateSkipped: boolean;
  leveledUp: boolean;
  levelsGained: number;
  newRankUnlocked: SpartanRankTitle | null;
  newlyUnlockedGear: string[];
  shieldReforged: boolean;
  ascendedNow: boolean;
}

export function applyXpEvent(
  stats: RpgStats,
  ledger: XpLedgerEntry[],
  params: {
    eventId: string;
    source: XpLedgerEntry['source'];
    baseXp: number;
    note: string;
    applyStreakMultiplier?: boolean;
    isQuestCompletion?: boolean;
    questDate?: string;
    targetWeightReached?: boolean;
    hasReferral?: boolean;
  }
): XpGainResult {
  // Strict idempotency guard
  if (ledger.some((e) => e.event_id === params.eventId)) {
    return {
      nextStats: stats,
      ledgerEntry: null,
      duplicateSkipped: true,
      leveledUp: false,
      levelsGained: 0,
      newRankUnlocked: null,
      newlyUnlockedGear: [],
      shieldReforged: false,
      ascendedNow: false,
    };
  }

  const nextStreak = params.isQuestCompletion ? stats.streak_days + 1 : stats.streak_days;
  const multiplier = params.applyStreakMultiplier ? streakMultiplierForDays(nextStreak) : 1.0;
  const xpDelta = Math.round(params.baseXp * multiplier);

  const levelBefore = stats.level;
  let level = stats.level;
  let currentXp = stats.current_xp + xpDelta;
  let highestLevel = stats.highest_level_reached;
  let unspentPoints = stats.unspent_stat_points;
  let levelsGained = 0;

  while (level < MAX_LEVEL && currentXp >= xpRequiredForLevel(level)) {
    currentXp -= xpRequiredForLevel(level);
    level += 1;
    levelsGained += 1;
    if (level > highestLevel) {
      highestLevel = level;
      unspentPoints += STAT_POINTS_PER_LEVEL;
    }
  }

  if (level >= MAX_LEVEL) {
    level = MAX_LEVEL;
    currentXp = Math.min(currentXp, xpRequiredForLevel(MAX_LEVEL));
  }

  const nextRank = spartanRankForLevel(level);
  const newRankUnlocked = nextRank.title !== stats.rank_title ? nextRank.title : null;

  const unlockedSet = new Set([
    ...stats.unlocked_gear,
    ...gearUnlocksForLevel(level, nextStreak, params.hasReferral),
  ]);
  const newlyUnlockedGear = [...unlockedSet].filter((g) => !stats.unlocked_gear.includes(g));

  const shieldReforged = params.isQuestCompletion === true && stats.shield_status === 'breached';
  const nextShieldStatus =
    nextStreak >= 7
      ? 'forged_streak'
      : params.isQuestCompletion
      ? 'intact'
      : stats.shield_status;

  const ascendedNow = !stats.ascended && (level >= MAX_LEVEL || Boolean(params.targetWeightReached));

  const nextStats: RpgStats = {
    ...stats,
    level,
    highest_level_reached: highestLevel,
    rank_title: nextRank.title,
    rank_tier: nextRank.tier,
    current_xp: currentXp,
    xp_to_next_level: xpRequiredForLevel(level),
    total_xp: stats.total_xp + xpDelta,
    streak_days: nextStreak,
    best_streak_days: Math.max(stats.best_streak_days, nextStreak),
    xp_multiplier: streakMultiplierForDays(nextStreak),
    unspent_stat_points: unspentPoints,
    unlocked_gear: [...unlockedSet],
    shield_status: nextShieldStatus,
    last_quest_date: params.questDate ?? stats.last_quest_date,
    ascended: stats.ascended || ascendedNow,
  };

  const ledgerEntry: XpLedgerEntry = {
    event_id: params.eventId,
    source: params.source,
    xp_delta: xpDelta,
    multiplier,
    level_before: levelBefore,
    level_after: level,
    note: params.note,
    created_at: new Date().toISOString(),
  };

  return {
    nextStats,
    ledgerEntry,
    duplicateSkipped: false,
    leveledUp: levelsGained > 0,
    levelsGained,
    newRankUnlocked,
    newlyUnlockedGear,
    shieldReforged,
    ascendedNow,
  };
}

export interface PenaltyResult {
  nextStats: RpgStats;
  ledgerEntry: XpLedgerEntry | null;
  xpDeducted: number;
  steppedDown: boolean;
  duplicateSkipped: boolean;
}

/**
 * FR-RPG-04 (Spartan Shield Integrity Penalty):
 * Deducts floor(0.20 * XP_req(level)). Steps down a level if current_xp < 0,
 * clamped at level 1 / 0 XP. Sets shield_status = "breached" and resets streak_days = 0.
 */
export function applyMissedDayPenalty(
  stats: RpgStats,
  ledger: XpLedgerEntry[],
  penaltyDate: string
): PenaltyResult {
  const eventId = `penalty_${penaltyDate}`;
  if (stats.last_penalty_date === penaltyDate || ledger.some((e) => e.event_id === eventId)) {
    return {
      nextStats: stats,
      ledgerEntry: null,
      xpDeducted: 0,
      steppedDown: false,
      duplicateSkipped: true,
    };
  }

  const penalty = Math.floor(0.2 * xpRequiredForLevel(stats.level));
  const levelBefore = stats.level;
  let level = stats.level;
  let currentXp = stats.current_xp - penalty;
  let steppedDown = false;

  while (currentXp < 0 && level > 1) {
    level -= 1;
    steppedDown = true;
    currentXp += xpRequiredForLevel(level);
  }
  if (currentXp < 0) currentXp = 0;

  const nextRank = spartanRankForLevel(level);

  const nextStats: RpgStats = {
    ...stats,
    level,
    rank_title: nextRank.title,
    rank_tier: nextRank.tier,
    current_xp: currentXp,
    xp_to_next_level: xpRequiredForLevel(level),
    total_xp: Math.max(0, stats.total_xp - penalty),
    streak_days: 0,
    xp_multiplier: 1.0,
    shield_status: 'breached',
    last_penalty_date: penaltyDate,
  };

  const ledgerEntry: XpLedgerEntry = {
    event_id: eventId,
    source: 'penalty',
    xp_delta: -penalty,
    multiplier: 1.0,
    level_before: levelBefore,
    level_after: level,
    note: `Missed Daily Quest (${penaltyDate})`,
    created_at: new Date().toISOString(),
  };

  return {
    nextStats,
    ledgerEntry,
    xpDeducted: penalty,
    steppedDown,
    duplicateSkipped: false,
  };
}

export function startPrestigeCampaign(stats: RpgStats): RpgStats {
  const rank = spartanRankForLevel(1);
  return {
    ...stats,
    level: 1,
    prestige_level: stats.prestige_level + 1,
    rank_title: rank.title,
    rank_tier: rank.tier,
    current_xp: 0,
    xp_to_next_level: xpRequiredForLevel(1),
    ascended: false,
    shield_status: 'intact',
  };
}
