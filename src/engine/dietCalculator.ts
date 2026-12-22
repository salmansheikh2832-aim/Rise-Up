import type { DietPlan, FitnessGoal, GenderType, MealTemplate, UserProfile } from '../types/riseUp';

export function calculateBmr(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: GenderType
): number {
  const s = gender === 'male' ? 5 : -161;
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + s);
}

export function determinePlanType(goals: [FitnessGoal, FitnessGoal]): 'gain' | 'loss' | 'recomp' {
  const hasGain = goals.includes('weight_gain');
  const hasLoss = goals.includes('fat_loss');
  if (hasGain && !hasLoss) return 'gain';
  if (hasLoss && !hasGain) return 'loss';
  return 'recomp';
}

export function calculateDietPlan(
  profile: Pick<UserProfile, 'current_weight_kg' | 'height_cm' | 'age' | 'gender' | 'goals' | 'location'>,
  activityFactor = 1.45
): DietPlan {
  const bmr = calculateBmr(profile.current_weight_kg, profile.height_cm, profile.age, profile.gender);
  const tdee = Math.round(bmr * activityFactor);
  const planType = determinePlanType(profile.goals);

  const delta = planType === 'gain' ? 400 : planType === 'loss' ? -400 : 0;
  const targetKcal = Math.max(1200, tdee + delta);

  // Macro splits:
  // Gain: 30% Protein, 45% Carbs, 25% Fats
  // Loss: 40% Protein, 30% Carbs, 30% Fats
  // Recomp: 35% Protein, 40% Carbs, 25% Fats
  const ratios =
    planType === 'gain'
      ? { p: 0.3, c: 0.45, f: 0.25 }
      : planType === 'loss'
      ? { p: 0.4, c: 0.3, f: 0.3 }
      : { p: 0.35, c: 0.4, f: 0.25 };

  const proteinG = Math.round((targetKcal * ratios.p) / 4);
  const carbsG = Math.round((targetKcal * ratios.c) / 4);
  const fatsG = Math.round((targetKcal * ratios.f) / 9);

  const meals = buildMealTemplates(planType, targetKcal, proteinG, carbsG, fatsG);

  return {
    plan_type: planType,
    bmr,
    tdee,
    target_kcal: targetKcal,
    protein_g: proteinG,
    carbs_g: carbsG,
    fats_g: fatsG,
    meals,
  };
}

function buildMealTemplates(
  planType: 'gain' | 'loss' | 'recomp',
  totalKcal: number,
  p: number,
  c: number,
  f: number
): MealTemplate[] {
  const split = [0.25, 0.35, 0.15, 0.25];
  if (planType === 'gain') {
    return [
      {
        id: 'meal-1',
        slot: 'Breakfast',
        title: 'Hunter Mass Oats & Eggs',
        kcal: Math.round(totalKcal * split[0]),
        protein_g: Math.round(p * split[0]),
        carbs_g: Math.round(c * split[0]),
        fats_g: Math.round(f * split[0]),
        items: ['80g Rolled Oats', '3 Whole Eggs + 2 Whites', '1 Banana + 15g Peanut Butter'],
      },
      {
        id: 'meal-2',
        slot: 'Lunch',
        title: 'Double Rice & Grilled Chicken Bowl',
        kcal: Math.round(totalKcal * split[1]),
        protein_g: Math.round(p * split[1]),
        carbs_g: Math.round(c * split[1]),
        fats_g: Math.round(f * split[1]),
        items: ['200g Chicken Breast', '220g Jasmine Rice', 'Steamed Broccoli & Olive Oil'],
      },
      {
        id: 'meal-3',
        slot: 'Pre-Workout',
        title: 'Hyper-Carb Whey Shake',
        kcal: Math.round(totalKcal * split[2]),
        protein_g: Math.round(p * split[2]),
        carbs_g: Math.round(c * split[2]),
        fats_g: Math.round(f * split[2]),
        items: ['1 Scoop Whey Isolate', '40g Rice Cakes / Honey', 'Black Coffee'],
      },
      {
        id: 'meal-4',
        slot: 'Dinner',
        title: 'Recovery Salmon & Sweet Potato',
        kcal: Math.round(totalKcal * split[3]),
        protein_g: Math.round(p * split[3]),
        carbs_g: Math.round(c * split[3]),
        fats_g: Math.round(f * split[3]),
        items: ['180g Salmon Fillet', '200g Roasted Sweet Potato', 'Mixed Greens'],
      },
    ];
  }

  return [
    {
      id: 'meal-1',
      slot: 'Breakfast',
      title: 'Lean Egg-White & Berry Scramble',
      kcal: Math.round(totalKcal * split[0]),
      protein_g: Math.round(p * split[0]),
      carbs_g: Math.round(c * split[0]),
      fats_g: Math.round(f * split[0]),
      items: ['5 Egg Whites + 1 Whole Egg', '1 Slice Ezekiel Toast', '100g Blueberries'],
    },
    {
      id: 'meal-2',
      slot: 'Lunch',
      title: 'Tactical Shred Chicken Salad',
      kcal: Math.round(totalKcal * split[1]),
      protein_g: Math.round(p * split[1]),
      carbs_g: Math.round(c * split[1]),
      fats_g: Math.round(f * split[1]),
      items: ['200g Grilled Chicken', '120g Quinoa', 'Spinach, Cucumber & Lemon Vinaigrette'],
    },
    {
      id: 'meal-3',
      slot: 'Pre-Workout',
      title: 'Clean Protein & Apple Fuel',
      kcal: Math.round(totalKcal * split[2]),
      protein_g: Math.round(p * split[2]),
      carbs_g: Math.round(c * split[2]),
      fats_g: Math.round(f * split[2]),
      items: ['1 Scoop Whey Isolate', '1 Medium Green Apple'],
    },
    {
      id: 'meal-4',
      slot: 'Dinner',
      title: 'White Fish & Charred Asparagus',
      kcal: Math.round(totalKcal * split[3]),
      protein_g: Math.round(p * split[3]),
      carbs_g: Math.round(c * split[3]),
      fats_g: Math.round(f * split[3]),
      items: ['220g Cod / Tilapia', '150g Cauliflower Rice', 'Asparagus Spears'],
    },
  ];
}
