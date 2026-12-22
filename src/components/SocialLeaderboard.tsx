import React, { useState } from 'react';
import { CheckCircle2, Clock, Copy, Crown, Flame, Trophy, UserPlus } from 'lucide-react';
import type { PublicProfile, RpgStats, UserProfile } from '../types/riseUp';
import { ShieldStatusChip, SpartanRankBadge, SystemWindow } from './SystemUi';

interface SocialLeaderboardProps {
  profile: UserProfile;
  rpg: RpgStats;
  todayCompleted: boolean;
  referralCode: string;
  friends: PublicProfile[];
  onInviteFriendSimulated: (friendName: string) => void;
}

export const SocialLeaderboard: React.FC<SocialLeaderboardProps> = ({
  profile,
  rpg,
  todayCompleted,
  referralCode,
  friends,
  onInviteFriendSimulated,
}) => {
  const [copied, setCopied] = useState(false);
  const [simName, setSimName] = useState('');

  const inviteUrl = `https://riseup.app/invite/${referralCode}`;

  const selfPublic: PublicProfile = {
    uid: profile.uid,
    display_name: `${profile.name} (YOU)`,
    warrior_class: rpg.warrior_class,
    rank_title: rpg.rank_title,
    rank_tier: rpg.rank_tier,
    helmet_id: rpg.equipped_gear.helmet,
    shield_status: rpg.shield_status,
    level: rpg.level,
    prestige_level: rpg.prestige_level,
    total_xp: rpg.total_xp,
    weekly_xp: rpg.total_xp,
    streak_days: rpg.streak_days,
    squad_captain: false,
    today_completed: todayCompleted,
  };

  const all = [selfPublic, ...friends];
  const captainUid = [...all].sort((a, b) => b.weekly_xp - a.weekly_xp)[0]?.uid;
  const ranked = all.sort((a, b) => b.level - a.level || b.total_xp - a.total_xp);
  const captain = ranked.find((m) => m.uid === captainUid);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Squad Captain Banner */}
      {captain && (
        <SystemWindow variant="warning" className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Crown className="w-7 h-7 text-[#FFC800] shrink-0" />
            <div>
              <p className="text-[10px] font-mono text-[#FFC800] uppercase">
                WEEKLY SQUAD CAPTAIN BANNER
              </p>
              <h3 className="text-base font-black text-[#F4F6F8]">
                {captain.display_name} — {captain.rank_title} (Lv.{captain.level})
              </h3>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-[#FFC800]">
            {captain.weekly_xp.toLocaleString()} WK XP
          </span>
        </SystemWindow>
      )}

      {/* Referral Card */}
      <SystemWindow variant="cyan" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-[#00B4D8] uppercase">FR-SOC-01 // PHALANX RECRUITMENT</p>
            <h3 className="text-lg font-black">Invite Friends &amp; Earn +250 Bonus XP</h3>
          </div>
          <span className="px-2.5 py-1 bg-[#FFC800]/15 border border-[#FFC800] text-[#FFC800] font-mono text-xs font-bold">
            {referralCode}
          </span>
        </div>

        <div className="flex gap-2">
          <input
            readOnly
            value={inviteUrl}
            className="flex-1 bg-[#13171C] border border-[#00B4D8]/30 px-3 py-2 text-xs font-mono text-[#F4F6F8]/80"
          />
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#00B4D8] text-[#13171C] text-xs font-mono font-bold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? 'COPIED' : 'COPY'}
          </button>
        </div>

        <div className="flex gap-2 pt-2 border-t border-[#00B4D8]/20">
          <input
            placeholder="Simulate friend signup via link (name)..."
            value={simName}
            onChange={(e) => setSimName(e.target.value)}
            className="flex-1 bg-[#13171C] border border-[#00B4D8]/30 px-3 py-2 text-xs"
          />
          <button
            onClick={() => {
              if (!simName.trim()) return;
              onInviteFriendSimulated(simName.trim());
              setSimName('');
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#FF5500] text-white text-xs font-mono font-bold cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            RECRUIT (+250 XP)
          </button>
        </div>
      </SystemWindow>

      {/* Phalanx Squad Leaderboard */}
      <SystemWindow variant="cyan" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-mono text-[#00B4D8] uppercase flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#FFC800]" />
            Phalanx Squad View (Public Profiles Only)
          </h3>
          <span className="text-[11px] font-mono text-[#F4F6F8]/50">
            Solo Training • Shared Accountability
          </span>
        </div>

        <div className="space-y-2">
          {ranked.map((f, idx) => {
            const isSelf = f.uid === profile.uid;
            const isCaptain = f.uid === captainUid;
            return (
              <div
                key={f.uid}
                className={`p-3 border flex flex-wrap items-center justify-between gap-3 ${
                  isSelf ? 'bg-[#FF5500]/10 border-[#FF5500]' : 'bg-[#13171C] border-[#00B4D8]/25'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-mono font-black text-sm text-[#FFC800]">
                    #{idx + 1}
                  </span>
                  <SpartanRankBadge tier={f.rank_tier} title={f.rank_title} size="sm" />
                  <div>
                    <div className="font-bold text-sm text-[#F4F6F8] flex items-center gap-1.5">
                      {f.display_name}
                      {isCaptain && <Crown className="w-3.5 h-3.5 text-[#FFC800]" />}
                    </div>
                    <div className="text-xs font-mono text-[#F4F6F8]/60">
                      {f.rank_title} • LVL {f.level} • {f.total_xp.toLocaleString()} XP
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-xs font-mono">
                  <ShieldStatusChip status={f.shield_status} />
                  <span className="flex items-center gap-1 text-[#FF5500]">
                    <Flame className="w-3.5 h-3.5" />
                    {f.streak_days}d
                  </span>
                  {f.today_completed ? (
                    <span className="flex items-center gap-1 text-[#22C55E]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> DONE
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[#FFC800]">
                      <Clock className="w-3.5 h-3.5" /> PENDING
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SystemWindow>
    </div>
  );
};
