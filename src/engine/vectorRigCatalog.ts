import type { AnchorType, AnimationMotion, Exercise, VectorRigJson } from '../types/riseUp';

const RIG_CACHE_PREFIX = 'rise_up_vector_rig_v1_';

export function resolveAnchorType(exercise: Exercise): AnchorType {
  if (exercise.default_anchor_type) return exercise.default_anchor_type;
  if (exercise.motion === 'pushup' || exercise.motion === 'plank') return 'floor_plank';
  if (exercise.id === 'pr-05' || exercise.id === 'pr-11' || exercise.id === 'cd-06') return 'floor_supine';
  return 'standing';
}

export function buildVectorRigJson(exercise: Exercise): VectorRigJson {
  const anchor = resolveAnchorType(exercise);
  const motion: AnimationMotion = exercise.motion;

  switch (motion) {
    case 'squat':
      return {
        rig_id: exercise.id,
        anchor_type: 'standing',
        duration_ms: 1900,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['READY', 'DESCEND', 'DRIVE UP'],
        keyframes: [
          { torsoLean: 4, headTilt: 0, hipY: 0, shoulderL: 16, elbowL: 22, shoulderR: -16, elbowR: -22, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
          { torsoLean: 24, headTilt: -10, hipY: 42, shoulderL: -65, elbowL: -20, shoulderR: -65, elbowR: -20, hipL: -58, kneeL: 92, hipR: -58, kneeR: 92 },
          { torsoLean: 4, headTilt: 0, hipY: 0, shoulderL: 16, elbowL: 22, shoulderR: -16, elbowR: -22, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
        ],
      };

    case 'lunge':
      return {
        rig_id: exercise.id,
        anchor_type: 'standing',
        duration_ms: 2100,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['STAND', 'SPLIT DROP', 'LOCKOUT'],
        keyframes: [
          { torsoLean: 2, headTilt: 0, hipY: 0, shoulderL: 12, elbowL: 18, shoulderR: -12, elbowR: -18, hipL: -10, kneeL: 12, hipR: 12, kneeR: 8 },
          { torsoLean: 8, headTilt: -4, hipY: 36, shoulderL: 25, elbowL: 45, shoulderR: -25, elbowR: -45, hipL: -48, kneeL: 85, hipR: 38, kneeR: 82 },
          { torsoLean: 2, headTilt: 0, hipY: 0, shoulderL: 12, elbowL: 18, shoulderR: -12, elbowR: -18, hipL: -10, kneeL: 12, hipR: 12, kneeR: 8 },
        ],
      };

    case 'pushup':
      return {
        rig_id: exercise.id,
        anchor_type: 'floor_plank',
        duration_ms: 1800,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['HIGH PLANK', 'CHEST LOWER', 'PRESS'],
        keyframes: [
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 0, elbowL: 0, shoulderR: 0, elbowR: 0, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
          { torsoLean: 4, headTilt: 4, hipY: 22, shoulderL: -42, elbowL: 78, shoulderR: -42, elbowR: 78, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 0, elbowL: 0, shoulderR: 0, elbowR: 0, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
        ],
      };

    case 'plank':
      return {
        rig_id: exercise.id,
        anchor_type: anchor === 'floor_supine' ? 'floor_supine' : 'floor_plank',
        duration_ms: 2600,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['BRACE', 'ISOMETRIC HOLD', 'BREATHE'],
        keyframes: [
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 0, elbowL: 88, shoulderR: 0, elbowR: 88, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
          { torsoLean: 1, headTilt: 0, hipY: 2, shoulderL: 0, elbowL: 88, shoulderR: 0, elbowR: 88, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 0, elbowL: 88, shoulderR: 0, elbowR: 88, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
        ],
      };

    case 'curl':
      return {
        rig_id: exercise.id,
        anchor_type: 'standing',
        duration_ms: 1700,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['EXTEND', 'PEAK FLEX', 'CONTROL'],
        keyframes: [
          { torsoLean: 2, headTilt: 0, hipY: 0, shoulderL: 8, elbowL: 12, shoulderR: -8, elbowR: -12, hipL: 0, kneeL: 4, hipR: 0, kneeR: 4 },
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 10, elbowL: -108, shoulderR: -10, elbowR: -108, hipL: 0, kneeL: 4, hipR: 0, kneeR: 4 },
          { torsoLean: 2, headTilt: 0, hipY: 0, shoulderL: 8, elbowL: 12, shoulderR: -8, elbowR: -12, hipL: 0, kneeL: 4, hipR: 0, kneeR: 4 },
        ],
      };

    case 'jumping_jack':
      return {
        rig_id: exercise.id,
        anchor_type: 'standing',
        duration_ms: 1200,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['TUCK', 'APEX', 'LAND'],
        keyframes: [
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 10, elbowL: 10, shoulderR: -10, elbowR: -10, hipL: 4, kneeL: 6, hipR: -4, kneeR: 6 },
          { torsoLean: 0, headTilt: -3, hipY: -12, shoulderL: 145, elbowL: 15, shoulderR: -145, elbowR: -15, hipL: 22, kneeL: 8, hipR: -22, kneeR: 8 },
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 10, elbowL: 10, shoulderR: -10, elbowR: -10, hipL: 4, kneeL: 6, hipR: -4, kneeR: 6 },
        ],
      };

    case 'cardio_run':
      return {
        rig_id: exercise.id,
        anchor_type: 'standing',
        duration_ms: 1000,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['DRIVE LEFT', 'DRIVE RIGHT', 'CYCLE'],
        keyframes: [
          { torsoLean: 10, headTilt: 0, hipY: -4, shoulderL: -42, elbowL: -70, shoulderR: 38, elbowR: -65, hipL: -52, kneeL: 78, hipR: 22, kneeR: 15 },
          { torsoLean: 10, headTilt: 0, hipY: -4, shoulderL: 38, elbowR: -70, shoulderR: -42, elbowL: -65, hipL: 22, kneeL: 15, hipR: -52, kneeR: 78 },
          { torsoLean: 10, headTilt: 0, hipY: -4, shoulderL: -42, elbowL: -70, shoulderR: 38, elbowR: -65, hipL: -52, kneeL: 78, hipR: 22, kneeR: 15 },
        ],
      };

    case 'stretch':
    default:
      return {
        rig_id: exercise.id,
        anchor_type: anchor,
        duration_ms: 2800,
        easing: 'easeInOutCubic',
        rep_phase_labels: ['INHALE', 'DEEP STRETCH', 'EXHALE'],
        keyframes: [
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 20, elbowL: 15, shoulderR: -20, elbowR: -15, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
          { torsoLean: 18, headTilt: 10, hipY: 8, shoulderL: 115, elbowL: 10, shoulderR: -115, elbowR: -10, hipL: -12, kneeL: 10, hipR: 12, kneeR: 10 },
          { torsoLean: 0, headTilt: 0, hipY: 0, shoulderL: 20, elbowL: 15, shoulderR: -20, elbowR: -15, hipL: 0, kneeL: 0, hipR: 0, kneeR: 0 },
        ],
      };
  }
}

export function cacheDailyVectorRigs(exercises: Exercise[]): number {
  let count = 0;
  for (const ex of exercises) {
    const key = `${RIG_CACHE_PREFIX}${ex.id}`;
    try {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify(buildVectorRigJson(ex)));
      }
      count += 1;
    } catch {
      // Ignore storage quota errors
    }
  }
  return count;
}

export function getCachedVectorRig(exercise: Exercise): VectorRigJson {
  const key = `${RIG_CACHE_PREFIX}${exercise.id}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as VectorRigJson;
  } catch {
    // Fallback
  }
  return buildVectorRigJson(exercise);
}
