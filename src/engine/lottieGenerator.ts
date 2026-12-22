import type { AnimationMotion, Exercise } from '../types/riseUp';

const CACHE_PREFIX = 'rise_up_lottie_cache_v1_';

/**
 * Builds a valid, lightweight 60 FPS Lottie JSON animation object
 * tailored to the exercise's movement pattern, then caches it locally
 * in localStorage for instant offline playback.
 */
export function buildLottieAnimationJson(motion: AnimationMotion, accentHex = '#00B4D8'): Record<string, unknown> {
  const rgb = hexToLottieRgb(accentHex);
  const orange = hexToLottieRgb('#FF5500');
  const yellow = hexToLottieRgb('#FFC800');

  const yOffset =
    motion === 'squat' || motion === 'lunge'
      ? [
          { t: 0, s: [120, 100, 0], e: [120, 138, 0] },
          { t: 30, s: [120, 138, 0], e: [120, 100, 0] },
          { t: 60, s: [120, 100, 0] },
        ]
      : motion === 'pushup'
      ? [
          { t: 0, s: [120, 125, 0], e: [120, 150, 0] },
          { t: 30, s: [120, 150, 0], e: [120, 125, 0] },
          { t: 60, s: [120, 125, 0] },
        ]
      : motion === 'jumping_jack' || motion === 'cardio_run'
      ? [
          { t: 0, s: [120, 120, 0], e: [120, 86, 0] },
          { t: 15, s: [120, 86, 0], e: [120, 120, 0] },
          { t: 30, s: [120, 120, 0], e: [120, 86, 0] },
          { t: 45, s: [120, 86, 0], e: [120, 120, 0] },
          { t: 60, s: [120, 120, 0] },
        ]
      : [
          { t: 0, s: [120, 118, 0], e: [120, 110, 0] },
          { t: 30, s: [120, 110, 0], e: [120, 118, 0] },
          { t: 60, s: [120, 118, 0] },
        ];

  const armRotation =
    motion === 'curl'
      ? [
          { t: 0, s: [0], e: [-75] },
          { t: 30, s: [-75], e: [0] },
          { t: 60, s: [0] },
        ]
      : motion === 'jumping_jack'
      ? [
          { t: 0, s: [0], e: [-135] },
          { t: 30, s: [-135], e: [0] },
          { t: 60, s: [0] },
        ]
      : motion === 'stretch'
      ? [
          { t: 0, s: [-15], e: [15] },
          { t: 30, s: [15], e: [-15] },
          { t: 60, s: [-15] },
        ]
      : [
          { t: 0, s: [0], e: [20] },
          { t: 30, s: [20], e: [0] },
          { t: 60, s: [0] },
        ];

  return {
    v: '5.7.4',
    fr: 60,
    ip: 0,
    op: 60,
    w: 240,
    h: 240,
    nm: `rise_up_${motion}`,
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: 'HunterCore',
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 0, k: 0 },
          p: { a: 1, k: yOffset },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        shapes: [
          {
            ty: 'gr',
            it: [
              { ty: 'el', d: 1, s: { a: 0, k: [34, 34] }, p: { a: 0, k: [0, -48] }, nm: 'Head' },
              { ty: 'fl', c: { a: 0, k: rgb }, o: { a: 0, k: 100 }, nm: 'HeadFill' },
              { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
            ],
            nm: 'HeadGroup',
          },
          {
            ty: 'gr',
            it: [
              { ty: 'rc', d: 1, s: { a: 0, k: [28, 56] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 8 }, nm: 'Torso' },
              { ty: 'fl', c: { a: 0, k: orange }, o: { a: 0, k: 95 }, nm: 'TorsoFill' },
              { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
            ],
            nm: 'TorsoGroup',
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
      {
        ddd: 0,
        ind: 2,
        ty: 4,
        nm: 'ActiveLimb',
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 1, k: armRotation },
          p: { a: 1, k: yOffset },
          a: { a: 0, k: [0, -18, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        shapes: [
          {
            ty: 'gr',
            it: [
              { ty: 'rc', d: 1, s: { a: 0, k: [68, 12] }, p: { a: 0, k: [0, -18] }, r: { a: 0, k: 6 }, nm: 'Limb' },
              { ty: 'fl', c: { a: 0, k: yellow }, o: { a: 0, k: 100 }, nm: 'LimbFill' },
              { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
            ],
            nm: 'LimbGroup',
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
      {
        ddd: 0,
        ind: 3,
        ty: 4,
        nm: 'HoloRing',
        sr: 1,
        ks: {
          o: { a: 0, k: 50 },
          r: {
            a: 1,
            k: [
              { t: 0, s: [0], e: [360] },
              { t: 60, s: [360] },
            ],
          },
          p: { a: 0, k: [120, 120, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        shapes: [
          {
            ty: 'gr',
            it: [
              { ty: 'el', d: 1, s: { a: 0, k: [188, 188] }, p: { a: 0, k: [0, 0] }, nm: 'Ring' },
              { ty: 'st', c: { a: 0, k: rgb }, o: { a: 0, k: 80 }, w: { a: 0, k: 3 }, nm: 'RingStroke' },
              { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
            ],
            nm: 'RingGroup',
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
    ],
  };
}

function hexToLottieRgb(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [Number(r.toFixed(3)), Number(g.toFixed(3)), Number(b.toFixed(3)), 1];
}

export function cacheDailyAnimationsLocally(exercises: Exercise[]): number {
  let cachedCount = 0;
  for (const ex of exercises) {
    const key = `${CACHE_PREFIX}${ex.id}`;
    try {
      if (!localStorage.getItem(key)) {
        const json = buildLottieAnimationJson(ex.motion);
        localStorage.setItem(key, JSON.stringify(json));
      }
      cachedCount += 1;
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  return cachedCount;
}

export function getCachedAnimationJson(exercise: Exercise): Record<string, unknown> {
  const key = `${CACHE_PREFIX}${exercise.id}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as Record<string, unknown>;
    }
  } catch {
    // Fallback to fresh generation
  }
  return buildLottieAnimationJson(exercise.motion);
}
