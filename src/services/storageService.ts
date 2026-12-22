import { computeStartingStats } from '../engine/levelingEngine';
import type { PublicProfile, RiseUpState } from '../types/riseUp';

const STORAGE_KEY = 'rise_up_spartan_state_v2';
const VAULT_KEY_STORAGE = 'rise_up_vault_aes_key_v1';

export function todayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function currentWeekString(): string {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const week = Math.ceil((days + start.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RISE-${suffix}`;
}

export const INITIAL_FRIENDS: PublicProfile[] = [
  {
    uid: 'spartan-leonidas',
    display_name: 'Leonidas_300',
    warrior_class: 'shield_wall',
    rank_title: 'Captain',
    rank_tier: 4,
    helmet_id: 'corinthian_helmet',
    shield_status: 'forged_streak',
    level: 58,
    prestige_level: 0,
    total_xp: 74200,
    weekly_xp: 3150,
    streak_days: 24,
    squad_captain: true,
    today_completed: true,
  },
  {
    uid: 'spartan-kassandra',
    display_name: 'Kassandra_Swift',
    warrior_class: 'skirmisher',
    rank_title: 'Hoplite',
    rank_tier: 3,
    helmet_id: 'none',
    shield_status: 'intact',
    level: 39,
    prestige_level: 0,
    total_xp: 34800,
    weekly_xp: 2200,
    streak_days: 9,
    squad_captain: false,
    today_completed: true,
  },
  {
    uid: 'spartan-dienekes',
    display_name: 'Dienekes_Phalanx',
    warrior_class: 'phalanx',
    rank_title: 'Spearbearer',
    rank_tier: 2,
    helmet_id: 'none',
    shield_status: 'breached',
    level: 19,
    prestige_level: 0,
    total_xp: 7850,
    weekly_xp: 500,
    streak_days: 0,
    squad_captain: false,
    today_completed: false,
  },
];

export function createDefaultState(): RiseUpState {
  const defaultRpg = computeStartingStats({
    goals: ['build_muscle', 'calisthenics'],
    experience_level: 'beginner',
    tracks_nutrition_already: false,
  });

  return {
    profile: null,
    rpg: defaultRpg,
    xpLedger: [],
    diet: null,
    loggedMeals: [],
    dailyQuest: null,
    weeklyCheckins: [],
    referralCode: generateReferralCode(),
    friends: INITIAL_FRIENDS,
    lastWeightCheckinAt: null,
    encryptedPhotos: [],
    alarmLog: [],
  };
}

export function loadRiseUpState(): RiseUpState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<RiseUpState>;
    return { ...createDefaultState(), ...parsed };
  } catch {
    return createDefaultState();
  }
}

export function saveRiseUpState(state: RiseUpState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearRiseUpState(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function triggerSystemAlertSoundAndNotification(title: string, body: string): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    }
  } catch {
    // Ignore
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}

async function getOrCreateVaultKey(): Promise<CryptoKey> {
  const existing = localStorage.getItem(VAULT_KEY_STORAGE);
  if (existing) {
    const rawBytes = Uint8Array.from(atob(existing), (c) => c.charCodeAt(0));
    return crypto.subtle.importKey('raw', rawBytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  }
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const exported = await crypto.subtle.exportKey('raw', key);
  const b64 = btoa(String.fromCharCode(...new Uint8Array(exported)));
  localStorage.setItem(VAULT_KEY_STORAGE, b64);
  return key;
}

export async function encryptVaultDataUrl(dataUrl: string): Promise<{ ivBase64: string; ciphertextBase64: string }> {
  const key = await getOrCreateVaultKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(dataUrl);
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    ivBase64: btoa(String.fromCharCode(...iv)),
    ciphertextBase64: btoa(String.fromCharCode(...new Uint8Array(cipherBuffer))),
  };
}

export async function decryptVaultDataUrl(ivBase64: string, ciphertextBase64: string): Promise<string> {
  const key = await getOrCreateVaultKey();
  const iv = Uint8Array.from(atob(ivBase64), (c) => c.charCodeAt(0));
  const cipher = Uint8Array.from(atob(ciphertextBase64), (c) => c.charCodeAt(0));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
  return new TextDecoder().decode(plain);
}
