import React, { useState } from 'react';
import { Bell, CheckCircle2, Dumbbell, Flame, Home, ShieldAlert, Target } from 'lucide-react';
import { assignWarriorClass, computeStartingLevel } from '../engine/levelingEngine';
import type {
  DietPattern,
  EquipmentType,
  ExperienceLevel,
  FitnessGoal,
  GenderType,
  InjuryFlag,
  LocationType,
  UserProfile,
} from '../types/riseUp';
import { SystemWindow } from './SystemUi';

interface OnboardingProps {
  authInfo: { method: 'google' | 'phone'; email?: string; phone?: string; name: string };
  onComplete: (profile: UserProfile) => void;
}

const GOAL_OPTIONS: { id: FitnessGoal; title: string; desc: string }[] = [
  { id: 'weight_gain', title: 'Weight Gain', desc: '+400 kcal surplus & hypertrophy' },
  { id: 'build_muscle', title: 'Build Muscle', desc: 'Progressive resistance & volume' },
  { id: 'fat_loss', title: 'Fat Loss / Cutting', desc: '-400 kcal deficit & metabolic burn' },
  { id: 'calisthenics', title: 'Calisthenics Mastery', desc: 'Bodyweight control & relative strength' },
  { id: 'strength_endurance', title: 'Strength & Endurance', desc: 'Stamina, core & work capacity' },
];

const INJURY_OPTIONS: { id: InjuryFlag; label: string }[] = [
  { id: 'knee', label: 'Knee Pain' },
  { id: 'lower_back', label: 'Lower Back' },
  { id: 'shoulder', label: 'Shoulder' },
  { id: 'wrist', label: 'Wrist' },
];

const EXPERIENCE_OPTIONS: { id: ExperienceLevel; label: string; score: string }[] = [
  { id: 'beginner', label: 'Beginner / Sedentary', score: '+0 Lv' },
  { id: 'lightly_active', label: 'Lightly Active', score: '+2 Lv' },
  { id: 'consistent', label: 'Consistent (6+ Months)', score: '+5 Lv' },
  { id: 'experienced', label: 'Experienced Athlete', score: '+8 Lv' },
];

export const OnboardingAwakening: React.FC<OnboardingProps> = ({ authInfo, onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(authInfo.name);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [weightKg, setWeightKg] = useState(68);
  const [targetWeightKg, setTargetWeightKg] = useState(74);

  // Height strictly defaulted to Feet & Inches (3' 0" to 7' 6")
  const [heightFeet, setHeightFeet] = useState(5);
  const [heightInches, setHeightInches] = useState(9);

  const [age, setAge] = useState(24);
  const [gender, setGender] = useState<GenderType>('male');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('lightly_active');
  const [tracksNutrition, setTracksNutrition] = useState(false);
  const [dietPattern, setDietPattern] = useState<DietPattern>('balanced');
  const [estimatedKcal, setEstimatedKcal] = useState(2200);

  const [location, setLocation] = useState<LocationType>('home');
  const [equipment, setEquipment] = useState<EquipmentType>('dumbbell');
  const [injuries, setInjuries] = useState<InjuryFlag[]>([]);

  const [goals, setGoals] = useState<FitnessGoal[]>(['build_muscle', 'calisthenics']);
  const [alarmTime, setAlarmTime] = useState('07:00');
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';

  const heightCm = Number((((heightFeet * 12) + heightInches) * 2.54).toFixed(1));
  const previewStartLevel = computeStartingLevel(experienceLevel, tracksNutrition);
  const previewClass = goals.length === 2 ? assignWarriorClass([goals[0], goals[1]]) : 'phalanx';

  const toggleInjury = (flag: InjuryFlag) => {
    setInjuries((prev) => (prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]));
  };

  const toggleGoal = (goal: FitnessGoal) => {
    setGoals((prev) => {
      if (prev.includes(goal)) return prev.filter((g) => g !== goal);
      if (prev.length >= 2) return [prev[1], goal];
      return [...prev, goal];
    });
  };

  const handleFinish = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Ignore
      }
    }
    const profile: UserProfile = {
      uid: `spartan-${Date.now()}`,
      name: name.trim() || 'Spartan',
      email: authInfo.email,
      phone: authInfo.phone,
      auth_method: authInfo.method,
      height_feet: heightFeet,
      height_inches: heightInches,
      height_cm: heightCm,
      start_weight_kg: weightKg,
      current_weight_kg: weightKg,
      target_weight_kg: targetWeightKg,
      age,
      gender,
      experience_level: experienceLevel,
      tracks_nutrition_already: tracksNutrition,
      diet_pattern: dietPattern,
      estimated_daily_kcal: estimatedKcal,
      goals: [goals[0], goals[1]],
      location,
      equipment: location === 'gym' ? 'gym' : equipment === 'gym' ? 'dumbbell' : equipment,
      injuries,
      alarm_time: alarmTime,
      timezone,
    };
    onComplete(profile);
  };

  const displayWeight =
    weightUnit === 'kg' ? `${weightKg} kg` : `${Math.round(weightKg * 2.20462)} lbs`;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-[#00B4D8] tracking-widest">
              AGOGE INDUCTION // STEP {step} OF 4
            </p>
            <h2 className="text-2xl font-black text-[#F4F6F8]">Spartan Calibration</h2>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 w-8 transition-all ${
                  s <= step ? 'bg-[#FF5500]' : 'bg-[#1D232B] border border-[#00B4D8]/30'
                }`}
              />
            ))}
          </div>
        </div>

        <SystemWindow variant="cyan" className="space-y-4">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono text-[#00B4D8] uppercase">Soldier Codename</label>
                <div className="flex text-xs font-mono border border-[#00B4D8]/40">
                  <button
                    onClick={() => setWeightUnit('kg')}
                    className={`px-2 py-1 cursor-pointer ${weightUnit === 'kg' ? 'bg-[#00B4D8] text-[#13171C] font-bold' : ''}`}
                  >
                    KG
                  </button>
                  <button
                    onClick={() => setWeightUnit('lbs')}
                    className={`px-2 py-1 cursor-pointer ${weightUnit === 'lbs' ? 'bg-[#00B4D8] text-[#13171C] font-bold' : ''}`}
                  >
                    LBS
                  </button>
                </div>
              </div>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#13171C] border border-[#00B4D8]/40 px-3 py-2 text-sm"
              />

              {/* Primary Height in Feet & Inches (3'0" to 7'6") */}
              <div className="bg-[#13171C] border border-[#00B4D8]/45 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#00B4D8] uppercase">
                    Height (Feet &amp; Inches)
                  </span>
                  <div className="text-right">
                    <span className="text-base font-black text-[#FFC800]">
                      {heightFeet} ft {heightInches} in ({heightFeet}&apos; {heightInches}&quot;)
                    </span>
                    <div className="text-[10px] font-mono text-[#F4F6F8]/50">
                      BMR Reference: {heightCm} cm
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-[#F4F6F8]/60">FEET (3–7)</label>
                    <select
                      value={heightFeet}
                      onChange={(e) => {
                        const f = Number(e.target.value);
                        setHeightFeet(f);
                        if (f === 7 && heightInches > 6) setHeightInches(6);
                      }}
                      className="w-full bg-[#1D232B] border border-[#00B4D8]/40 px-2.5 py-2 text-sm font-mono mt-1"
                    >
                      {[3, 4, 5, 6, 7].map((f) => (
                        <option key={f} value={f}>{f} ft</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-[#F4F6F8]/60">INCHES (0–11)</label>
                    <select
                      value={heightInches}
                      onChange={(e) => setHeightInches(Number(e.target.value))}
                      className="w-full bg-[#1D232B] border border-[#00B4D8]/40 px-2.5 py-2 text-sm font-mono mt-1"
                    >
                      {Array.from({ length: heightFeet === 7 ? 7 : 12 }, (_, i) => i).map((inch) => (
                        <option key={inch} value={inch}>{inch} in</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Weight & Target Weight */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#13171C] border border-[#00B4D8]/30 p-3 space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#00B4D8]">WEIGHT</span>
                    <span className="text-[#FFC800] font-bold">{displayWeight}</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={150}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full accent-[#00B4D8]"
                  />
                </div>
                <div className="bg-[#13171C] border border-[#00B4D8]/30 p-3 space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#00B4D8]">TARGET WEIGHT</span>
                    <span className="text-[#FF5500] font-bold">{targetWeightKg} kg</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={150}
                    value={targetWeightKg}
                    onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                    className="w-full accent-[#FF5500]"
                  />
                </div>
              </div>

              {/* Age, Gender, Experience -> Starting Level 1-10 */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-[#00B4D8]">AGE</label>
                  <input
                    type="number"
                    min={14}
                    max={80}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full bg-[#13171C] border border-[#00B4D8]/40 px-2.5 py-2 text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#00B4D8]">GENDER</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as GenderType)}
                    className="w-full bg-[#13171C] border border-[#00B4D8]/40 px-2.5 py-2 text-sm mt-1"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-[11px] font-mono text-[#00B4D8]">DIET PATTERN</label>
                  <select
                    value={dietPattern}
                    onChange={(e) => setDietPattern(e.target.value as DietPattern)}
                    className="w-full bg-[#13171C] border border-[#00B4D8]/40 px-2.5 py-2 text-sm mt-1"
                  >
                    <option value="balanced">Balanced</option>
                    <option value="high_protein">High Protein</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="keto">Low Carb / Keto</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#13171C] border border-[#FFC800]/35 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#FFC800]">TRAINING EXPERIENCE (LEVEL 1–10 PLACEMENT)</span>
                  <span className="font-bold text-[#00B4D8]">START LVL {previewStartLevel}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {EXPERIENCE_OPTIONS.map((exp) => (
                    <button
                      key={exp.id}
                      onClick={() => setExperienceLevel(exp.id)}
                      className={`px-2.5 py-1.5 border text-left text-[11px] font-mono cursor-pointer ${
                        experienceLevel === exp.id
                          ? 'border-[#FFC800] bg-[#FFC800]/15 text-[#FFC800]'
                          : 'border-[#00B4D8]/25 text-[#F4F6F8]/70'
                      }`}
                    >
                      {exp.label} ({exp.score})
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs text-[#F4F6F8]/80 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tracksNutrition}
                    onChange={(e) => setTracksNutrition(e.target.checked)}
                    className="accent-[#FFC800]"
                  />
                  Already tracking diet / calories (+1 Starting Level bonus)
                </label>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono text-[#00B4D8] uppercase mb-2">Training Location</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setLocation('home')}
                    className={`p-3 border text-left transition cursor-pointer ${
                      location === 'home' ? 'border-[#FF5500] bg-[#FF5500]/15' : 'border-[#00B4D8]/30 bg-[#13171C]'
                    }`}
                  >
                    <Home className="w-5 h-5 text-[#FF5500] mb-1" />
                    <div className="font-bold text-sm">Home</div>
                    <div className="text-xs text-[#F4F6F8]/60">Zero commute drills</div>
                  </button>
                  <button
                    onClick={() => {
                      setLocation('gym');
                      setEquipment('gym');
                    }}
                    className={`p-3 border text-left transition cursor-pointer ${
                      location === 'gym' ? 'border-[#FF5500] bg-[#FF5500]/15' : 'border-[#00B4D8]/30 bg-[#13171C]'
                    }`}
                  >
                    <Dumbbell className="w-5 h-5 text-[#00B4D8] mb-1" />
                    <div className="font-bold text-sm">Gym</div>
                    <div className="text-xs text-[#F4F6F8]/60">Full barbell &amp; cable pool</div>
                  </button>
                </div>
              </div>

              {location === 'home' && (
                <div>
                  <p className="text-xs font-mono text-[#00B4D8] uppercase mb-2">Home Equipment</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setEquipment('dumbbell')}
                      className={`p-3 border text-left cursor-pointer ${
                        equipment === 'dumbbell' ? 'border-[#00B4D8] bg-[#00B4D8]/15' : 'border-[#00B4D8]/30 bg-[#13171C]'
                      }`}
                    >
                      <div className="font-bold text-sm">Dumbbells Available</div>
                      <div className="text-xs text-[#F4F6F8]/60">Weighted resistance</div>
                    </button>
                    <button
                      onClick={() => setEquipment('none')}
                      className={`p-3 border text-left cursor-pointer ${
                        equipment === 'none' ? 'border-[#00B4D8] bg-[#00B4D8]/15' : 'border-[#00B4D8]/30 bg-[#13171C]'
                      }`}
                    >
                      <div className="font-bold text-sm">No Equipment / Bodyweight</div>
                      <div className="text-xs text-[#F4F6F8]/60">Pure calisthenics</div>
                    </button>
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-mono text-[#FFC800] uppercase mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" /> Optional Injury / Pain Safety Filter
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {INJURY_OPTIONS.map((inj) => {
                    const active = injuries.includes(inj.id);
                    return (
                      <button
                        key={inj.id}
                        onClick={() => toggleInjury(inj.id)}
                        className={`px-3 py-2 border text-xs font-mono text-left cursor-pointer ${
                          active
                            ? 'border-[#FFC800] bg-[#FFC800]/15 text-[#FFC800]'
                            : 'border-[#00B4D8]/25 bg-[#13171C] text-[#F4F6F8]/70'
                        }`}
                      >
                        {active ? '✕ EXCLUDE: ' : '+ '} {inj.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#00B4D8]">
                  ESTIMATED CURRENT DAILY INTAKE: <span className="text-[#FFC800]">{estimatedKcal} kcal</span>
                </label>
                <input
                  type="range"
                  min={1200}
                  max={4000}
                  step={50}
                  value={estimatedKcal}
                  onChange={(e) => setEstimatedKcal(Number(e.target.value))}
                  className="w-full accent-[#FFC800]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-mono text-[#00B4D8] uppercase flex items-center gap-1.5">
                  <Target className="w-4 h-4" /> Dual-Goal Selection (Select Exactly 2)
                </p>
                <span className="text-xs font-mono text-[#FFC800] font-bold">
                  CLASS: {previewClass.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div className="space-y-2">
                {GOAL_OPTIONS.map((g) => {
                  const selected = goals.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      onClick={() => toggleGoal(g.id)}
                      className={`w-full p-3 border text-left flex items-center justify-between transition cursor-pointer ${
                        selected
                          ? 'border-[#FF5500] bg-[#FF5500]/15'
                          : 'border-[#00B4D8]/25 bg-[#13171C] hover:border-[#00B4D8]/60'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm text-[#F4F6F8]">{g.title}</div>
                        <div className="text-xs text-[#F4F6F8]/60">{g.desc}</div>
                      </div>
                      {selected && <CheckCircle2 className="w-5 h-5 text-[#FF5500]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#FFC800]">
                <Bell className="w-5 h-5" />
                <p className="text-sm font-bold">War-Horn Daily Orders Binding</p>
              </div>
              <p className="text-xs text-[#F4F6F8]/75">
                At your chosen time, the Agoge System will sound:{' '}
                <span className="text-[#00B4D8] font-mono">
                  "[AGOGE ORDER] Stand Ready, Soldier. Your 20 Drills Begin Now."
                </span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-[#00B4D8]">DAILY DRILL ALARM</label>
                  <input
                    type="time"
                    value={alarmTime}
                    onChange={(e) => setAlarmTime(e.target.value)}
                    className="w-full bg-[#13171C] border border-[#00B4D8]/40 px-3 py-2.5 text-base font-mono mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-[#00B4D8]">DETECTED TIMEZONE</label>
                  <div className="w-full bg-[#13171C] border border-[#00B4D8]/25 px-3 py-2.5 text-sm font-mono text-[#F4F6F8]/80 mt-1">
                    {timezone}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-[#00B4D8]/20">
            <button
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-4 py-2 text-xs font-mono border border-[#00B4D8]/30 disabled:opacity-30 cursor-pointer"
            >
              BACK
            </button>
            {step < 4 ? (
              <button
                disabled={step === 3 && goals.length !== 2}
                onClick={() => setStep((s) => s + 1)}
                className="px-5 py-2.5 bg-[#00B4D8] hover:bg-[#19c4e6] text-[#13171C] font-bold text-xs font-mono tracking-wider disabled:opacity-40 cursor-pointer"
              >
                NEXT PHASE →
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#FF5500] hover:bg-[#ff6a1a] text-white font-bold text-xs font-mono tracking-wider cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                ENTER THE AGOGE (LVL {previewStartLevel})
              </button>
            )}
          </div>
        </SystemWindow>
      </div>
    </div>
  );
};
