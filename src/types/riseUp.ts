export type FitnessGoal =
  | 'weight_gain'
  | 'build_muscle'
  | 'fat_loss'
  | 'calisthenics'
  | 'strength_endurance';

export type LocationType = 'home' | 'gym';
export type EquipmentType = 'none' | 'dumbbell' | 'gym';
export type GenderType = 'male' | 'female';
export type DietPattern = 'balanced' | 'high_protein' | 'vegetarian' | 'keto';
export type InjuryFlag = 'knee' | 'lower_back' | 'shoulder' | 'wrist';
export type ExperienceLevel = 'beginner' | 'lightly_active' | 'consistent' | 'experienced';

export type SpartanRankTitle =
  | 'Agoge Trainee'
  | 'Spearbearer'
  | 'Hoplite'
  | 'Captain'
  | 'Royal Guard'
  | 'Spartan General';

export type WarriorClass = 'shield_wall' | 'skirmisher' | 'phalanx';
export type ShieldStatus = 'intact' | 'forged_streak' | 'breached';
export type ExercisePhase = 'warmup' | 'primary' | 'cooldown';
export type DifficultyFeedback = 'easy' | 'right' | 'hard';
export type QuestStatus = 'pending' | 'completed' | 'penalized';
export type AnchorType = 'standing' | 'floor_plank' | 'floor_supine';

export interface UserProfile {
  uid: string;
  name: string;
  email?: string;
  phone?: string;
  auth_method: 'google' | 'phone';
  height_feet: number;
  height_inches: number;
  height_cm: number;
  start_weight_kg: number;
  current_weight_kg: number;
  target_weight_kg: number;
  age: number;
  gender: GenderType;
  experience_level: ExperienceLevel;
  tracks_nutrition_already: boolean;
  diet_pattern: DietPattern;
  estimated_daily_kcal: number;
  goals: [FitnessGoal, FitnessGoal];
  location: LocationType;
  equipment: EquipmentType;
  injuries: InjuryFlag[];
  alarm_time: string;
  timezone: string;
}

export interface EquippedGear {
  armor: string;
  shield: string;
  weapon: string;
  helmet: string;
  cape: string;
  emblem: string;
}

export interface XpLedgerEntry {
  event_id: string;
  source: 'exercise' | 'quest_bonus' | 'weekly_checkin' | 'referral' | 'penalty';
  xp_delta: number;
  multiplier: number;
  level_before: number;
  level_after: number;
  note: string;
  created_at: string;
}

export interface RpgStats {
  starting_level: number; // 1..10
  highest_level_reached: number; // 1..100
  level: number; // 1..100
  prestige_level: number;
  rank_title: SpartanRankTitle;
  rank_tier: 1 | 2 | 3 | 4 | 5 | 6;
  warrior_class: WarriorClass;
  current_xp: number;
  xp_to_next_level: number;
  total_xp: number;
  streak_days: number;
  best_streak_days: number;
  xp_multiplier: number;
  unspent_stat_points: number;
  stats: {
    str: number;
    end: number;
    sta: number;
    agi: number;
  };
  equipped_gear: EquippedGear;
  unlocked_gear: string[];
  shield_status: ShieldStatus;
  squad_captain: boolean;
  is_premium: boolean;
  last_quest_date: string | null;
  last_penalty_date: string | null;
  consecutive_easy_count: number;
  difficulty_offset: number;
  ascended: boolean;
}

export interface DietPlan {
  plan_type: 'gain' | 'loss' | 'recomp';
  bmr: number;
  tdee: number;
  target_kcal: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  meals: MealTemplate[];
}

export interface MealTemplate {
  id: string;
  slot: 'Breakfast' | 'Lunch' | 'Pre-Workout' | 'Dinner';
  title: string;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  items: string[];
}

export interface LoggedMeal {
  id: string;
  name: string;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  timestamp: string;
  source: 'manual' | 'vision_scanner';
}

export interface JointPose {
  torsoLean: number;      // deg
  headTilt: number;       // deg
  hipY: number;           // px offset (+ down)
  shoulderL: number;      // deg
  elbowL: number;         // deg
  shoulderR: number;      // deg
  elbowR: number;         // deg
  hipL: number;           // deg
  kneeL: number;          // deg
  hipR: number;           // deg
  kneeR: number;          // deg
}

export interface VectorRigJson {
  rig_id: string;
  anchor_type: AnchorType;
  duration_ms: number;
  easing: 'easeInOutCubic';
  rep_phase_labels: [string, string, string];
  keyframes: [JointPose, JointPose, JointPose]; // [start, peak, end]
}

export type AnimationMotion =
  | 'jumping_jack'
  | 'pushup'
  | 'squat'
  | 'plank'
  | 'curl'
  | 'lunge'
  | 'stretch'
  | 'cardio_run';

export interface Exercise {
  id: string;
  name: string;
  phase: ExercisePhase;
  muscle_group: string;
  goal_tags: FitnessGoal[];
  location: LocationType | 'both';
  equipment: EquipmentType;
  difficulty_tier: 1 | 2 | 3 | 4 | 5;
  base_reps: number;
  base_sets: number;
  base_xp: number;
  rest_seconds: number;
  injury_flags: InjuryFlag[];
  json_animation_url: string;
  default_anchor_type?: AnchorType;
  motion: AnimationMotion;
  cue: string;
}

export interface DailyQuest {
  date: string;
  exercise_ids: string[];
  completed_ids: string[];
  exercises: Exercise[];
  completed_count: number;
  status: QuestStatus;
  difficulty_feedback?: DifficultyFeedback;
  xp_earned: number;
}

export interface WeeklyCheckin {
  week: string;
  logged_weight_kg: number;
  weight_delta_kg: number;
  xp_bonus_awarded: boolean;
  diet_recalibrated: boolean;
  timestamp: string;
}

export interface PublicProfile {
  uid: string;
  display_name: string;
  warrior_class: WarriorClass;
  rank_title: SpartanRankTitle;
  rank_tier: 1 | 2 | 3 | 4 | 5 | 6;
  helmet_id: string;
  shield_status: ShieldStatus;
  level: number;
  prestige_level: number;
  total_xp: number;
  weekly_xp: number;
  streak_days: number;
  squad_captain: boolean;
  today_completed: boolean;
}

export interface EncryptedProgressPhoto {
  id: string;
  angle: 'front' | 'side';
  level: number;
  captured_at: string;
  iv_base64: string;
  ciphertext_base64: string;
}

export interface RiseUpState {
  profile: UserProfile | null;
  rpg: RpgStats;
  xpLedger: XpLedgerEntry[];
  diet: DietPlan | null;
  loggedMeals: LoggedMeal[];
  dailyQuest: DailyQuest | null;
  weeklyCheckins: WeeklyCheckin[];
  referralCode: string;
  friends: PublicProfile[];
  lastWeightCheckinAt: string | null;
  encryptedPhotos: EncryptedProgressPhoto[];
  alarmLog: string[];
}
