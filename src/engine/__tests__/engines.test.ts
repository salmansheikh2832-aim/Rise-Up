import { describe, expect, it } from 'vitest';
import { calculateBmr, calculateDietPlan } from '../dietCalculator';
import {
  applyMissedDayPenalty,
  applyXpEvent,
  assignWarriorClass,
  computeStartingLevel,
  computeStartingStats,
  spartanRankForLevel,
  streakMultiplierForDays,
  xpRequiredForLevel,
} from '../levelingEngine';
import { WORKOUT_CATALOG } from '../workoutCatalog';
import { selectDailyQuest } from '../workoutSelector';

describe('Spartan Soldier Leveling Engine (FR-RPG)', () => {
  it('places starting level between 1 and 10 from onboarding experience & nutrition habit', () => {
    expect(computeStartingLevel('beginner', false)).toBe(1);
    expect(computeStartingLevel('lightly_active', true)).toBe(4);
    expect(computeStartingLevel('experienced', true)).toBe(10);
  });

  it('assigns Warrior Class from Dual-Goal Selection', () => {
    expect(assignWarriorClass(['weight_gain', 'build_muscle'])).toBe('shield_wall');
    expect(assignWarriorClass(['fat_loss', 'calisthenics'])).toBe('skirmisher');
    expect(assignWarriorClass(['build_muscle', 'strength_endurance'])).toBe('phalanx');
  });

  it('computes XP_req(L) = 250 + 50 * (L - 1) and Spartan Rank Tiers 1-6', () => {
    expect(xpRequiredForLevel(1)).toBe(250);
    expect(xpRequiredForLevel(15)).toBe(950);
    expect(xpRequiredForLevel(99)).toBe(5150);

    expect(spartanRankForLevel(1)).toEqual({ title: 'Agoge Trainee', tier: 1 });
    expect(spartanRankForLevel(16)).toEqual({ title: 'Spearbearer', tier: 2 });
    expect(spartanRankForLevel(36)).toEqual({ title: 'Hoplite', tier: 3 });
    expect(spartanRankForLevel(56)).toEqual({ title: 'Captain', tier: 4 });
    expect(spartanRankForLevel(76)).toEqual({ title: 'Royal Guard', tier: 5 });
    expect(spartanRankForLevel(96)).toEqual({ title: 'Spartan General', tier: 6 });
  });

  it('applies exact streak multipliers without pay-to-win boosts', () => {
    expect(streakMultiplierForDays(1)).toBe(1.0);
    expect(streakMultiplierForDays(3)).toBe(1.15);
    expect(streakMultiplierForDays(7)).toBe(1.25);
    expect(streakMultiplierForDays(14)).toBe(1.35);
    expect(streakMultiplierForDays(30)).toBe(1.5);
  });

  it('handles multi-level overflow, +3 stat points, and idempotent XP ledger', () => {
    const start = computeStartingStats({
      goals: ['build_muscle', 'strength_endurance'],
      experience_level: 'beginner',
      tracks_nutrition_already: false,
    });

    // 600 XP at Level 1 (req 250) + Level 2 (req 300) -> Level 3 with 50 XP leftover & +6 stat points
    const res1 = applyXpEvent(start, [], {
      eventId: 'quest_2026-12-22_test',
      source: 'exercise',
      baseXp: 600,
      note: 'Test multi-level',
    });

    expect(res1.nextStats.level).toBe(3);
    expect(res1.nextStats.current_xp).toBe(50);
    expect(res1.nextStats.unspent_stat_points).toBe(6);

    // Replaying same eventId must be skipped idempotently
    const ledger = res1.ledgerEntry ? [res1.ledgerEntry] : [];
    const resDup = applyXpEvent(res1.nextStats, ledger, {
      eventId: 'quest_2026-12-22_test',
      source: 'exercise',
      baseXp: 600,
      note: 'Duplicate',
    });
    expect(resDup.duplicateSkipped).toBe(true);
    expect(resDup.nextStats.total_xp).toBe(600);
  });

  it('applies floor(20%) Shield Breach penalty, steps down if negative, and refuses duplicate penalty', () => {
    const stats = {
      ...computeStartingStats({
        goals: ['weight_gain', 'build_muscle'],
        experience_level: 'lightly_active',
        tracks_nutrition_already: false,
      }),
      level: 5,
      highest_level_reached: 5,
      current_xp: 20, // Lv5 req = 450, 20% = 90 -> steps down to Lv4
      total_xp: 1500,
      streak_days: 7,
    };

    const p1 = applyMissedDayPenalty(stats, [], '2026-12-22');
    expect(p1.xpDeducted).toBe(90);
    expect(p1.steppedDown).toBe(true);
    expect(p1.nextStats.level).toBe(4);
    expect(p1.nextStats.shield_status).toBe('breached');
    expect(p1.nextStats.streak_days).toBe(0);

    // Idempotent check
    const p2 = applyMissedDayPenalty(p1.nextStats, p1.ledgerEntry ? [p1.ledgerEntry] : [], '2026-12-22');
    expect(p2.duplicateSkipped).toBe(true);
  });
});

describe('Deterministic 120-to-20 Selector & ft/in Diet Calculator', () => {
  it('selects 20 exercises totaling 340 base exercise XP (3x10 + 14x20 + 3x10)', () => {
    const quest = selectDailyQuest(
      WORKOUT_CATALOG,
      {
        goals: ['build_muscle', 'calisthenics'],
        location: 'home',
        equipment: 'none',
        injuries: ['knee'],
      },
      10,
      '2026-12-22'
    );

    expect(quest.exercises).toHaveLength(20);
    const totalBaseXp = quest.exercises.reduce((acc, e) => acc + e.base_xp, 0);
    expect(totalBaseXp).toBe(340);
    for (const ex of quest.exercises) {
      expect(ex.injury_flags).not.toContain('knee');
    }
  });

  it('uses height_cm converted from feet & inches in Mifflin-St Jeor Diet Calculator', () => {
    // 5 ft 9 in = 69 in * 2.54 = 175.26 cm
    const heightCm = ((5 * 12) + 9) * 2.54;
    const bmr = calculateBmr(70, heightCm, 25, 'male');
    expect(bmr).toBe(1675);

    const gainPlan = calculateDietPlan({
      current_weight_kg: 70,
      height_cm: heightCm,
      age: 25,
      gender: 'male',
      goals: ['weight_gain', 'build_muscle'],
      location: 'gym',
    });
    expect(gainPlan.target_kcal).toBe(gainPlan.tdee + 400);
  });
});
