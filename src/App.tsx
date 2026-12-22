import { useState } from 'react';
import { Home, LogOut, Shield, ShoppingBag, Swords, User } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { DietAndCheckin } from './components/DietAndCheckin';
import { Screen01AgogeInduction } from './components/Screen01AgogeInduction';
import { Screen02HeroHud } from './components/Screen02HeroHud';
import { Screen03VectorArena } from './components/Screen03VectorArena';
import { Screen04LevelUpForge } from './components/Screen04LevelUpForge';
import { Screen05PhalanxSquad, type SquadMember } from './components/Screen05PhalanxSquad';
import { calculateDietPlan } from './engine/dietCalculator';
import { WORKOUT_CATALOG } from './engine/workoutCatalog';
import { selectDailyQuest } from './engine/workoutSelector';
import type { LoggedMeal, ShieldStatus, UserProfile } from './types/riseUp';

type ScreenId = 'auth' | '01_onboarding' | '02_hero' | '03_arena' | '04_forge' | '05_squad' | 'diet';

export function App() {
  // Start on Screen 02 (Hero HUD) or allow instant 1-click preview of all 5 screens
  const [screen, setScreen] = useState<ScreenId>('02_hero');

  // Mock sample state matching the UI mockup numbers
  const [heightFeet, setHeightFeet] = useState(5);
  const [heightInches, setHeightInches] = useState(9);
  const [heightCm, setHeightCm] = useState(175.3);
  const [weightKg, setWeightKg] = useState(72);

  const [level, setLevel] = useState(36);
  const [rankTitle] = useState('Hoplite');
  const [currentXp, setCurrentXp] = useState(1240);
  const [unspentPoints, setUnspentPoints] = useState(3);
  const [stats, setStats] = useState({ str: 20, end: 18, sta: 15, agi: 22 });
  const [streakDays] = useState(7);
  const [shieldStatus, setShieldStatus] = useState<ShieldStatus>('intact');

  const [loggedMeals, setLoggedMeals] = useState<LoggedMeal[]>([]);
  const [squad, setSquad] = useState<SquadMember[]>([
    { id: '1', name: 'You', level: 37, rankTitle: 'Hoplite', shieldStatus: 'intact', xp: 4200, skinTone: '#D9AB8E' },
    { id: '2', name: 'Hector', level: 34, rankTitle: 'Spearbearer', shieldStatus: 'intact', xp: 3850, skinTone: '#C69276' },
    { id: '3', name: 'Leonidas', level: 31, rankTitle: 'Spearbearer', shieldStatus: 'breached', xp: 3100, skinTone: '#D4A183' },
    { id: '4', name: 'Callias', level: 29, rankTitle: 'Spearbearer', shieldStatus: 'intact', xp: 2750, skinTone: '#DFB699' },
  ]);

  const sampleProfile: UserProfile = {
    uid: 'spartan-you',
    name: 'You',
    auth_method: 'google',
    height_feet: heightFeet,
    height_inches: heightInches,
    height_cm: heightCm,
    start_weight_kg: weightKg,
    current_weight_kg: weightKg,
    target_weight_kg: 76,
    age: 25,
    gender: 'male',
    experience_level: 'consistent',
    tracks_nutrition_already: true,
    diet_pattern: 'high_protein',
    estimated_daily_kcal: 2400,
    goals: ['build_muscle', 'calisthenics'],
    location: 'home',
    equipment: 'none',
    injuries: [],
    alarm_time: '07:00',
    timezone: 'Asia/Kolkata',
  };

  const dailyQuest = selectDailyQuest(WORKOUT_CATALOG, sampleProfile, level, '2026-12-22', 0);
  // Ensure Bodyweight Squats is at index 7 (08 / 20) for exact Screen 03 preview
  const arenaExercises = [...dailyQuest.exercises];
  const squatIdx = arenaExercises.findIndex((e) => e.id === 'pr-02');
  if (squatIdx >= 0 && arenaExercises[7]) {
    const tmp = arenaExercises[7];
    arenaExercises[7] = { ...arenaExercises[squatIdx], name: 'BODYWEIGHT SQUATS', base_reps: 20, cue: 'Keep heels flat, chest high' };
    arenaExercises[squatIdx] = tmp;
  }

  const dietPlan = calculateDietPlan(sampleProfile);

  const handleConfirmAllocation = (deltas: { str: number; end: number; sta: number; agi: number }) => {
    const spent = deltas.str + deltas.end + deltas.sta + deltas.agi;
    setStats((s) => ({
      str: s.str + deltas.str,
      end: s.end + deltas.end,
      sta: s.sta + deltas.sta,
      agi: s.agi + deltas.agi,
    }));
    setUnspentPoints((p) => Math.max(0, p - spent));
    setLevel((l) => Math.max(l, 37));
    setScreen('02_hero');
  };

  return (
    <div className="min-h-screen bg-[#13171C] text-[#F4F6F8]">
      {/* Compact Screen Preview Switcher (for instant 5-screen inspection) */}
      {screen !== 'auth' && (
        <div className="sticky top-0 z-40 bg-[#13171C]/95 backdrop-blur border-b border-[#2D3642] px-2 py-1.5 flex items-center justify-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: '01_onboarding', label: '01 Induction' },
              { id: '02_hero', label: '02 Hero HUD' },
              { id: '03_arena', label: '03 Arena' },
              { id: '04_forge', label: '04 Level-Up' },
              { id: '05_squad', label: '05 Phalanx' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-display font-bold tracking-wider uppercase whitespace-nowrap cursor-pointer ${
                screen === item.id
                  ? 'bg-[#FF5500] text-[#F4F6F8]'
                  : 'bg-[#1D232B] border border-[#2D3642] text-[#9AA5B4] hover:text-[#F4F6F8]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => setScreen('auth')}
            className="px-2.5 py-1 rounded-lg text-[11px] font-display font-bold tracking-wider uppercase whitespace-nowrap bg-[#1D232B] border border-[#2D3642] text-[#EF4444] hover:border-[#EF4444] flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3 h-3" /> Log Out
          </button>
        </div>
      )}

      {screen === 'auth' && (
        <AuthScreen
          onAuthenticated={() => {
            setScreen('01_onboarding');
          }}
        />
      )}

      {screen === '01_onboarding' && (
        <Screen01AgogeInduction
          initialFeet={heightFeet}
          initialInches={heightInches}
          initialWeightKg={weightKg}
          onBack={() => setScreen('02_hero')}
          onComplete={({ heightFeet: f, heightInches: i, heightCm: cm, weightKg: w }) => {
            setHeightFeet(f);
            setHeightInches(i);
            setHeightCm(cm);
            setWeightKg(w);
            setScreen('02_hero');
          }}
        />
      )}

      {screen === '02_hero' && (
        <Screen02HeroHud
          level={level}
          rankTitle={rankTitle}
          currentXp={currentXp}
          unspentStatPoints={unspentPoints}
          stats={stats}
          streakDays={streakDays}
          shieldStatus={shieldStatus}
          onOpenMenu={() => setScreen('01_onboarding')}
          onOpenEditProfile={() => setScreen('01_onboarding')}
          onOpenForge={() => setScreen('04_forge')}
          onStartQuest={() => setScreen('03_arena')}
          onLogout={() => setScreen('auth')}
        />
      )}

      {screen === '03_arena' && (
        <Screen03VectorArena
          exercises={arenaExercises}
          initialIndex={7}
          onExerciseAwardXp={(_idx, xp) => setCurrentXp((c) => c + xp)}
          onCompleteAll={() => setScreen('04_forge')}
          onBack={() => setScreen('02_hero')}
        />
      )}

      {screen === '04_forge' && (
        <Screen04LevelUpForge
          fromLevel={level}
          toLevel={level + 1}
          availablePoints={unspentPoints}
          stats={stats}
          onConfirmAllocation={handleConfirmAllocation}
          onViewRankUnlocks={() => setScreen('05_squad')}
        />
      )}

      {screen === '05_squad' && (
        <Screen05PhalanxSquad
          referralCode="RISE-8X92A"
          members={squad}
          onInviteBonus={() => {
            setSquad((prev) =>
              prev.map((m) => (m.id === '1' ? { ...m, xp: m.xp + 250 } : m))
            );
          }}
        />
      )}

      {screen === 'diet' && (
        <div className="max-w-md mx-auto px-4 pt-4 pb-24">
          <DietAndCheckin
            profile={sampleProfile}
            diet={dietPlan}
            loggedMeals={loggedMeals}
            weeklyCheckins={[]}
            onLogMeal={(m) =>
              setLoggedMeals((prev) => [
                { ...m, id: `m-${Date.now()}`, timestamp: new Date().toISOString() },
                ...prev,
              ])
            }
            onWeeklyWeightSubmit={(w) => {
              setWeightKg(w);
              setShieldStatus('intact');
            }}
          />
        </div>
      )}

      {/* Persistent 5-Tab Bottom Navigation Bar (shown on main HUD tabs) */}
      {screen !== 'auth' && screen !== '01_onboarding' && screen !== '03_arena' && (
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#13171C]/95 backdrop-blur border-t border-[#2D3642]">
          <div className="max-w-md mx-auto grid grid-cols-5">
            {[
              { id: '02_hero' as ScreenId, label: 'Home', icon: Home },
              { id: '03_arena' as ScreenId, label: 'Drills', icon: Swords },
              { id: '04_forge' as ScreenId, label: 'Forge', icon: Shield },
              { id: 'diet' as ScreenId, label: 'Diet', icon: ShoppingBag },
              { id: '05_squad' as ScreenId, label: 'Phalanx', icon: User },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setScreen(tab.id)}
                  className={`py-2.5 flex flex-col items-center gap-1 text-[10px] font-semibold transition cursor-pointer ${
                    active ? 'text-[#FF5500]' : 'text-[#9AA5B4] hover:text-[#F4F6F8]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

export default App;
