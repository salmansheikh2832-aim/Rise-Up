import React from 'react';
import type { ShieldStatus, SpartanRankTitle } from '../types/riseUp';
import { xpRequiredForLevel } from '../engine/levelingEngine';

export const SystemWindow: React.FC<{
  children: React.ReactNode;
  variant?: 'cyan' | 'hazard' | 'warning';
  className?: string;
}> = ({ children, variant = 'cyan', className = '' }) => {
  const base =
    variant === 'hazard'
      ? 'system-window-hazard'
      : variant === 'warning'
      ? 'system-window-warning'
      : 'system-window';
  return <div className={`${base} p-4 sm:p-5 ${className}`}>{children}</div>;
};

export const SpartanRankBadge: React.FC<{
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  title?: SpartanRankTitle;
  size?: 'sm' | 'md' | 'lg';
}> = ({ tier, title, size = 'md' }) => {
  const colorMap: Record<number, string> = {
    1: 'border-[#94A3B8] text-[#F4F6F8] bg-[#1D232B]',
    2: 'border-[#00B4D8] text-[#00B4D8] bg-[#00B4D8]/10',
    3: 'border-[#CD7F32] text-[#FFC800] bg-[#FF5500]/10',
    4: 'border-[#FF5500] text-[#FF5500] bg-[#FF5500]/15',
    5: 'border-[#FFC800] text-[#FFC800] bg-[#FFC800]/15',
    6: 'border-[#FFC800] text-[#13171C] bg-gradient-to-br from-[#FFC800] to-[#FF5500] shadow-[0_0_18px_rgba(255,200,0,0.65)]',
  };

  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-lg',
  };

  const numeral = ['I', 'II', 'III', 'IV', 'V', 'VI'][tier - 1] ?? 'I';

  return (
    <div
      className={`inline-flex flex-col items-center justify-center font-black tracking-wider border-2 rounded-sm ${colorMap[tier]} ${sizeMap[size]}`}
      title={title ?? `Tier ${tier}`}
    >
      <span className="leading-none">Λ{numeral}</span>
    </div>
  );
};

export const ShieldStatusChip: React.FC<{ status: ShieldStatus }> = ({ status }) => {
  if (status === 'forged_streak') {
    return (
      <span className="px-2 py-0.5 text-[10px] font-mono font-bold border border-[#FFC800] bg-[#FFC800]/15 text-[#FFC800]">
        SHIELD: FORGED
      </span>
    );
  }
  if (status === 'breached') {
    return (
      <span className="px-2 py-0.5 text-[10px] font-mono font-bold border border-[#FF5500] bg-[#FF5500]/20 text-[#FF5500]">
        SHIELD: BREACHED
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 text-[10px] font-mono font-bold border border-[#00B4D8]/60 bg-[#00B4D8]/10 text-[#00B4D8]">
      SHIELD: INTACT
    </span>
  );
};

export const XpProgressBar: React.FC<{ level: number; currentXp: number }> = ({ level, currentXp }) => {
  const req = xpRequiredForLevel(level);
  const pct = Math.min(100, Math.max(0, Math.round((currentXp / req) * 100)));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-mono tracking-wider">
        <span className="text-[#FFC800] font-bold">LEVEL {level} / 100</span>
        <span className="text-[#F4F6F8]/80">
          {currentXp} / {req} XP ({pct}%)
        </span>
      </div>
      <div className="h-3 w-full bg-[#13171C] border border-[#00B4D8]/30 overflow-hidden relative">
        <div
          className="h-full bg-gradient-to-r from-[#FF5500] to-[#FFC800] transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const StatChip: React.FC<{ label: 'STR' | 'END' | 'STA' | 'AGI'; value: number }> = ({ label, value }) => (
  <div className="bg-[#13171C]/90 border border-[#00B4D8]/30 px-3 py-2 flex items-center justify-between">
    <span className="text-[11px] font-mono tracking-widest text-[#00B4D8] font-bold">{label}</span>
    <span className="text-sm font-black text-[#F4F6F8]">{value}</span>
  </div>
);
