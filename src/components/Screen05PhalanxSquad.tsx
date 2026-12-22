import React, { useState } from 'react';
import { Crown, Shield, ShieldAlert, UserPlus } from 'lucide-react';
import { AthletePortrait } from './AthleteAvatarView';

export interface SquadMember {
  id: string;
  name: string;
  level: number;
  rankTitle: string;
  shieldStatus: 'intact' | 'breached';
  xp: number;
  skinTone?: string;
}

interface Screen05Props {
  referralCode: string;
  members?: SquadMember[];
  onInviteBonus: () => void;
}

const DEFAULT_SQUAD: SquadMember[] = [
  { id: '1', name: 'You', level: 37, rankTitle: 'Hoplite', shieldStatus: 'intact', xp: 4200, skinTone: '#D9AB8E' },
  { id: '2', name: 'Hector', level: 34, rankTitle: 'Spearbearer', shieldStatus: 'intact', xp: 3850, skinTone: '#C69276' },
  { id: '3', name: 'Leonidas', level: 31, rankTitle: 'Spearbearer', shieldStatus: 'breached', xp: 3100, skinTone: '#D4A183' },
  { id: '4', name: 'Callias', level: 29, rankTitle: 'Spearbearer', shieldStatus: 'intact', xp: 2750, skinTone: '#DFB699' },
];

export const Screen05PhalanxSquad: React.FC<Screen05Props> = ({
  referralCode,
  members = DEFAULT_SQUAD,
  onInviteBonus,
}) => {
  const [copied, setCopied] = useState(false);

  const sorted = [...members].sort((a, b) => b.xp - a.xp);
  const captain = sorted[0];

  const handleInvite = async () => {
    const link = `https://riseup.app/invite/${referralCode}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Ignore clipboard restrictions
    }
    setCopied(true);
    onInviteBonus();
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-5 pb-24 space-y-4">
      {/* 1. Top Header */}
      <h1 className="font-display text-3xl font-extrabold uppercase text-center tracking-wider">
        THE PHALANX SQUAD
      </h1>

      {/* 2. Weekly Squad Captain Highlight Card (Gold #FFC800 border) */}
      {captain && (
        <div className="spartan-card-gold p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FFC800]/15 border border-[#FFC800]/50 flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6 text-[#FFC800]" />
          </div>
          <div>
            <div className="font-display text-xl font-extrabold uppercase text-[#FFC800] leading-tight">
              WEEKLY SQUAD CAPTAIN: {captain.name.toUpperCase()}
            </div>
            <div className="text-xs font-semibold text-[#F4F6F8]/80 tabular-nums">
              (+{captain.xp.toLocaleString()} XP)
            </div>
          </div>
        </div>
      )}

      {/* 3. Friend Leaderboard List */}
      <div className="space-y-2.5">
        {sorted.map((m, idx) => {
          const isFirst = idx === 0;
          const ringColor = isFirst
            ? '#FFC800'
            : m.shieldStatus === 'breached'
            ? '#EF4444'
            : '#00B4D8';

          return (
            <div
              key={m.id}
              className={`p-3.5 flex items-center justify-between gap-3 ${
                isFirst ? 'spartan-card-gold' : 'spartan-card'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`font-display text-xl font-extrabold w-6 text-center tabular-nums ${
                    isFirst ? 'text-[#FFC800]' : 'text-[#F4F6F8]'
                  }`}
                >
                  #{idx + 1}
                </span>

                <AthletePortrait ringColor={ringColor} size="md" skinTone={m.skinTone} />

                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#F4F6F8] truncate">{m.name}</div>
                  <div className="text-xs text-[#9AA5B4] tabular-nums">
                    Lvl {m.level} • {m.rankTitle}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5 text-[10px] font-semibold tracking-wider uppercase">
                    {m.shieldStatus === 'breached' ? (
                      <span className="flex items-center gap-1 text-[#EF4444]">
                        <ShieldAlert className="w-3 h-3" /> SHIELD: BREACHED
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[#00B4D8]">
                        <Shield className="w-3 h-3" /> SHIELD: INTACT
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="font-display text-lg font-extrabold text-[#F4F6F8] tabular-nums shrink-0">
                {m.xp.toLocaleString()} XP
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Bottom CTA */}
      <button
        onClick={handleInvite}
        className="w-full h-[54px] rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-[#F4F6F8] font-display text-xl font-extrabold tracking-wider uppercase flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <UserPlus className="w-5 h-5" />
        {copied ? `LINK COPIED (${referralCode}) • +250 XP!` : 'INVITE TO PHALANX (+250 XP)'}
      </button>
    </div>
  );
};
