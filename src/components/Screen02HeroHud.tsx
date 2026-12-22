import React from 'react';
import { ChevronRight, Flame, LogOut, Menu, Pencil, Shield, ShieldAlert } from 'lucide-react';
import type { ShieldStatus } from '../types/riseUp';
import { xpRequiredForLevel } from '../engine/levelingEngine';
import { AthleteHeroStage, AthletePortrait } from './AthleteAvatarView';

interface Screen02Props {
  level: number;
  rankTitle: string;
  currentXp: number;
  unspentStatPoints: number;
  stats: { str: number; end: number; sta: number; agi: number };
  streakDays: number;
  shieldStatus: ShieldStatus;
  onOpenMenu: () => void;
  onOpenEditProfile: () => void;
  onOpenForge: () => void;
  onStartQuest: () => void;
  onLogout: () => void;
}

export const Screen02HeroHud: React.FC<Screen02Props> = ({
  level,
  rankTitle,
  currentXp,
  unspentStatPoints,
  stats,
  streakDays,
  shieldStatus,
  onOpenMenu,
  onOpenEditProfile,
  onOpenForge,
  onStartQuest,
  onLogout,
}) => {
  const xpReq = xpRequiredForLevel(level);
  const pct = Math.min(100, Math.max(0, Math.round((currentXp / xpReq) * 100)));

  return (
    <div className="max-w-md mx-auto px-4 pt-3 pb-24 space-y-3.5">
      {/* 1. Top App Bar */}
      <header className="flex items-center justify-between py-1">
        <button
          onClick={onOpenMenu}
          className="p-1.5 text-[#F4F6F8] hover:text-[#FF5500] cursor-pointer"
          aria-label="Menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="font-display text-2xl font-extrabold tracking-widest uppercase">
          RISE UP
        </div>
        <div className="flex items-center gap-2">
          <AthletePortrait ringColor="#FF5500" size="sm" />
          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg bg-[#1D232B] border border-[#2D3642] text-[#9AA5B4] hover:text-[#EF4444] hover:border-[#EF4444] transition cursor-pointer"
            title="Log Out"
            aria-label="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Rank Header Row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase leading-none">
            LVL {level} • {rankTitle.toUpperCase()}
          </h1>
          <p className="text-xs font-semibold tracking-wider text-[#9AA5B4] mt-1">
            (SHIELDBEARER)
          </p>
        </div>
        <button
          onClick={onOpenEditProfile}
          className="p-2 rounded-xl bg-[#1D232B] border border-[#2D3642] text-[#9AA5B4] hover:text-[#F4F6F8] cursor-pointer"
          aria-label="Edit profile"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </div>

      {/* 3. Hero Character Stage (Normal athletic workout outfit) */}
      <AthleteHeroStage className="w-full py-2" />

      {/* 4. XP Progress Row */}
      <div className="flex items-center gap-3">
        <div className="flex-1 space-y-1.5">
          <div className="text-[11px] font-semibold tracking-wider text-[#9AA5B4] uppercase tabular-nums">
            {currentXp.toLocaleString()} / {xpReq.toLocaleString()} XP TO LEVEL {level + 1}
          </div>
          <div className="h-2.5 w-full bg-[#1D232B] border border-[#2D3642] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                background: 'linear-gradient(90deg, #00B4D8 0%, #FFC800 100%)',
              }}
            />
          </div>
        </div>

        <button
          onClick={onOpenForge}
          className={`px-3 py-2 rounded-xl bg-[#1D232B] border border-[#FFC800] text-[#FFC800] font-display text-xs font-bold tracking-wider uppercase shrink-0 cursor-pointer ${
            unspentStatPoints > 0 ? 'shadow-[0_0_14px_rgba(255,200,0,0.3)] animate-pulse' : ''
          }`}
        >
          +{unspentStatPoints} UNSPENT STAT POINTS
        </button>
      </div>

      {/* 5. 4-Attribute Chip Row */}
      <div className="grid grid-cols-4 gap-2">
        {(
          [
            { k: 'STR', v: stats.str },
            { k: 'END', v: stats.end },
            { k: 'STA', v: stats.sta },
            { k: 'AGI', v: stats.agi },
          ] as const
        ).map((item) => (
          <div
            key={item.k}
            className="bg-[#1D232B] border border-[#2D3642] rounded-xl py-2 px-2 text-center tabular-nums"
          >
            <span className="font-display text-sm font-bold text-[#9AA5B4]">{item.k}: </span>
            <span className="font-display text-base font-extrabold text-[#F4F6F8]">{item.v}</span>
          </div>
        ))}
      </div>

      {/* 6. Today's Quest Card */}
      <button
        onClick={onStartQuest}
        className="w-full text-left spartan-card p-4 space-y-2 hover:border-[#FF5500] transition cursor-pointer"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-[#9AA5B4] uppercase">
            TODAY&apos;S QUEST:
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FFC800] text-[#13171C] font-display text-xs font-extrabold tabular-nums">
            +500 XP
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="font-display text-2xl font-extrabold uppercase text-[#F4F6F8]">
            20 DRILLS (PHALANX ROUTINE)
          </div>
          <ChevronRight className="w-5 h-5 text-[#FF5500]" />
        </div>
        <div className="flex items-center justify-between text-xs text-[#9AA5B4]">
          <span>Difficulty: Tier 3</span>
          <div className="w-24 h-1.5 bg-[#13171C] rounded-full overflow-hidden">
            <div className="w-3/5 h-full bg-[#FF5500] rounded-full" />
          </div>
        </div>
      </button>

      {/* 7. Streak & Shield Status Bar */}
      <div className="spartan-card px-4 py-3 flex items-center justify-between text-xs font-semibold tracking-wider uppercase">
        <div className="flex items-center gap-1.5 text-[#F4F6F8] tabular-nums">
          <Flame className="w-4 h-4 text-[#FF5500]" />
          {streakDays}-DAY STREAK
        </div>
        <span className="text-[#2D3642]">•</span>
        {shieldStatus === 'breached' ? (
          <div className="flex items-center gap-1.5 text-[#EF4444]">
            <ShieldAlert className="w-4 h-4" />
            SHIELD: BREACHED
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[#00B4D8]">
            <Shield className="w-4 h-4" />
            SHIELD: INTACT
          </div>
        )}
      </div>
    </div>
  );
};
