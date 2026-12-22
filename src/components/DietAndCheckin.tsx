import React, { useState } from 'react';
import { Flame, Plus, Scale, Utensils } from 'lucide-react';
import type { DietPlan, LoggedMeal, UserProfile, WeeklyCheckin } from '../types/riseUp';
import { SystemWindow } from './SystemUi';

interface DietAndCheckinProps {
  profile: UserProfile;
  diet: DietPlan;
  loggedMeals: LoggedMeal[];
  weeklyCheckins: WeeklyCheckin[];
  onLogMeal: (meal: Omit<LoggedMeal, 'id' | 'timestamp'>) => void;
  onWeeklyWeightSubmit: (newWeightKg: number) => void;
}

export const DietAndCheckin: React.FC<DietAndCheckinProps> = ({
  profile,
  diet,
  loggedMeals,
  weeklyCheckins,
  onLogMeal,
  onWeeklyWeightSubmit,
}) => {
  const [mealName, setMealName] = useState('');
  const [mealKcal, setMealKcal] = useState(450);
  const [mealP, setMealP] = useState(35);
  const [mealC, setMealC] = useState(45);
  const [mealF] = useState(14);

  const [showCheckin, setShowCheckin] = useState(false);
  const [newWeight, setNewWeight] = useState(profile.current_weight_kg);

  const totals = loggedMeals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.kcal,
      p: acc.p + m.protein_g,
      c: acc.c + m.carbs_g,
      f: acc.f + m.fats_g,
    }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );

  const kcalPct = Math.min(100, Math.round((totals.kcal / diet.target_kcal) * 100));

  const handleAddManualMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim()) return;
    onLogMeal({
      name: mealName.trim(),
      kcal: mealKcal,
      protein_g: mealP,
      carbs_g: mealC,
      fats_g: mealF,
      source: 'manual',
    });
    setMealName('');
  };

  const weightPoints = [
    profile.start_weight_kg,
    ...weeklyCheckins.map((w) => w.logged_weight_kg),
  ];

  return (
    <div className="space-y-4">
      <SystemWindow variant="cyan" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-[#00B4D8] uppercase">
              MIFFLIN-ST JEOR NUTRITION ENGINE // {diet.plan_type.toUpperCase()}
            </p>
            <h3 className="text-xl font-black text-[#F4F6F8]">
              Target: {diet.target_kcal} kcal / day
            </h3>
            <p className="text-xs text-[#F4F6F8]/60 font-mono">
              BMR: {diet.bmr} kcal • TDEE: {diet.tdee} kcal •{' '}
              {diet.plan_type === 'gain' ? '+400 Surplus' : diet.plan_type === 'loss' ? '-400 Deficit' : 'Recomp ±0'}
            </p>
          </div>
          <button
            onClick={() => {
              setNewWeight(profile.current_weight_kg);
              setShowCheckin(true);
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#FFC800]/15 border border-[#FFC800] text-[#FFC800] text-xs font-mono font-bold cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            WEEKLY WEIGHT CHECK-IN
          </button>
        </div>

        {/* Daily Calorie Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#FF5500] font-bold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> LOGGED INTAKE
            </span>
            <span>
              {totals.kcal} / {diet.target_kcal} kcal ({kcalPct}%)
            </span>
          </div>
          <div className="h-3 bg-[#13171C] border border-[#00B4D8]/30 overflow-hidden">
            <div className="h-full bg-[#FF5500] transition-all" style={{ width: `${kcalPct}%` }} />
          </div>
        </div>

        {/* Macro Targets */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#13171C] border border-[#00B4D8]/30 p-3">
            <div className="text-[10px] font-mono text-[#00B4D8]">PROTEIN</div>
            <div className="text-base font-black">
              {totals.p} / {diet.protein_g}g
            </div>
          </div>
          <div className="bg-[#13171C] border border-[#00B4D8]/30 p-3">
            <div className="text-[10px] font-mono text-[#FFC800]">CARBS</div>
            <div className="text-base font-black">
              {totals.c} / {diet.carbs_g}g
            </div>
          </div>
          <div className="bg-[#13171C] border border-[#00B4D8]/30 p-3">
            <div className="text-[10px] font-mono text-[#FF5500]">FATS</div>
            <div className="text-base font-black">
              {totals.f} / {diet.fats_g}g
            </div>
          </div>
        </div>
      </SystemWindow>

      {/* Meal Templates */}
      <SystemWindow variant="cyan" className="space-y-3">
        <h4 className="text-sm font-mono text-[#00B4D8] uppercase flex items-center gap-2">
          <Utensils className="w-4 h-4" /> Goal-Aligned Meal Templates
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {diet.meals.map((meal) => (
            <div key={meal.id} className="bg-[#13171C] border border-[#00B4D8]/25 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-[#FFC800] uppercase">{meal.slot}</span>
                <button
                  onClick={() =>
                    onLogMeal({
                      name: meal.title,
                      kcal: meal.kcal,
                      protein_g: meal.protein_g,
                      carbs_g: meal.carbs_g,
                      fats_g: meal.fats_g,
                      source: 'manual',
                    })
                  }
                  className="text-[10px] font-mono px-2 py-0.5 bg-[#00B4D8]/20 text-[#00B4D8] hover:bg-[#00B4D8] hover:text-[#13171C] cursor-pointer"
                >
                  + LOG MEAL
                </button>
              </div>
              <div className="font-bold text-sm">{meal.title}</div>
              <div className="text-xs font-mono text-[#F4F6F8]/60">
                {meal.kcal} kcal • P:{meal.protein_g}g • C:{meal.carbs_g}g • F:{meal.fats_g}g
              </div>
              <ul className="text-xs text-[#F4F6F8]/70 list-disc pl-4 space-y-0.5">
                {meal.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Quick Custom Meal Logger */}
        <form onSubmit={handleAddManualMeal} className="pt-3 border-t border-[#00B4D8]/20 grid grid-cols-2 sm:grid-cols-6 gap-2">
          <input
            placeholder="Custom meal name..."
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            className="col-span-2 bg-[#13171C] border border-[#00B4D8]/30 px-2.5 py-2 text-xs"
          />
          <input
            type="number"
            value={mealKcal}
            onChange={(e) => setMealKcal(Number(e.target.value))}
            title="Calories"
            className="bg-[#13171C] border border-[#00B4D8]/30 px-2 py-2 text-xs"
          />
          <input
            type="number"
            value={mealP}
            onChange={(e) => setMealP(Number(e.target.value))}
            title="Protein (g)"
            className="bg-[#13171C] border border-[#00B4D8]/30 px-2 py-2 text-xs"
          />
          <input
            type="number"
            value={mealC}
            onChange={(e) => setMealC(Number(e.target.value))}
            title="Carbs (g)"
            className="bg-[#13171C] border border-[#00B4D8]/30 px-2 py-2 text-xs"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1 bg-[#FF5500] text-white text-xs font-mono font-bold py-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> LOG
          </button>
        </form>
      </SystemWindow>

      {/* Weight Progress Chart */}
      <SystemWindow variant="cyan" className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-[#00B4D8]">WEIGHT TRAJECTORY</span>
          <span className="text-[#F4F6F8]/70">
            Start: {profile.start_weight_kg}kg → Current: {profile.current_weight_kg}kg (Target: {profile.target_weight_kg}kg)
          </span>
        </div>
        <div className="flex items-end gap-2 h-20 pt-2">
          {weightPoints.map((w, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
              <span className="text-[10px] font-mono text-[#FFC800] mb-1">{w}kg</span>
              <div
                className="w-full bg-[#00B4D8]/70 border-t-2 border-[#00B4D8]"
                style={{ height: `${Math.min(100, Math.max(20, (w / 140) * 100))}%` }}
              />
            </div>
          ))}
        </div>
      </SystemWindow>

      {/* Weekly Weight Check-In Modal */}
      {showCheckin && (
        <div className="fixed inset-0 z-50 bg-[#13171C]/90 flex items-center justify-center p-4">
          <SystemWindow variant="warning" className="w-full max-w-md space-y-4">
            <h4 className="text-lg font-black text-[#FFC800]">Weekly Weight Check-In</h4>
            <p className="text-xs text-[#F4F6F8]/80">
              How much weight did you gain or lose this week? Logging updates your progress graph and recalibrates your Custom Diet calorie target.
            </p>
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>NEW WEIGHT</span>
                <span className="text-[#FFC800] font-bold">{newWeight} kg</span>
              </div>
              <input
                type="range"
                min={40}
                max={150}
                step={0.5}
                value={newWeight}
                onChange={(e) => setNewWeight(Number(e.target.value))}
                className="w-full accent-[#FFC800]"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowCheckin(false)}
                className="px-4 py-2 text-xs font-mono border border-[#00B4D8]/30 cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={() => {
                  onWeeklyWeightSubmit(newWeight);
                  setShowCheckin(false);
                }}
                className="px-4 py-2 text-xs font-mono font-bold bg-[#FFC800] text-[#13171C] cursor-pointer"
              >
                SAVE &amp; RECALIBRATE
              </button>
            </div>
          </SystemWindow>
        </div>
      )}
    </div>
  );
};
