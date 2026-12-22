import React, { useState } from 'react';
import { History, Plus, RotateCcw, Shield, Sparkles } from 'lucide-react';
import type { EquippedGear, RpgStats, XpLedgerEntry } from '../types/riseUp';
import { SpartanAvatar } from './SpartanAvatar';
import { ShieldStatusChip, SpartanRankBadge, SystemWindow } from './SystemUi';

interface HeroStatsScreenProps {
  rpg: RpgStats;
  xpLedger: XpLedgerEntry[];
  onAllocateStats: (deltas: { str: number; end: number; sta: number; agi: number }) => void;
  onEquipGear: (gear: EquippedGear) => void;
}

const GEAR_SLOTS: { slot: keyof EquippedGear; label: string; options: string[] }[] = [
  { slot: 'armor', label: 'Armor', options: ['tunic_agoge', 'leather_straps', 'bronze_cuirass', 'obsidian_gold_armor', 'polemarch_armor'] },
  { slot: 'shield', label: 'Shield', options: ['none', 'light_shield', 'aspis_shield', 'lambda_shield'] },
  { slot: 'weapon', label: 'Weapon', options: ['wooden_spear', 'steel_spear', 'mythic_spear'] },
  { slot: 'helmet', label: 'Helmet', options: ['none', 'corinthian_helmet', 'prestige_visor'] },
  { slot: 'cape', label: 'Cape', options: ['none', 'hazard_cape', 'ember_cape_trim'] },
];

export const HeroStatsScreen: React.FC<HeroStatsScreenProps> = ({
  rpg,
  xpLedger,
  onAllocateStats,
  onEquipGear,
}) => {
  const [draft, setDraft] = useState({ str: 0, end: 0, sta: 0, agi: 0 });
  const spentDraft = draft.str + draft.end + draft.sta + draft.agi;
  const remaining = rpg.unspent_stat_points - spentDraft;

  const previewStats = {
    str: rpg.stats.str + draft.str,
    end: rpg.stats.end + draft.end,
    sta: rpg.stats.sta + draft.sta,
    agi: rpg.stats.agi + draft.agi,
  };

  // 4-axis tactical radar chart coordinates
  const maxStat = Math.max(30, previewStats.str, previewStats.end, previewStats.sta, previewStats.agi);
  const cx = 100;
  const cy = 100;
  const radius = 72;
  const pTop = `${cx},${cy - (previewStats.str / maxStat) * radius}`;
  const pRight = `${cx + (previewStats.end / maxStat) * radius},${cy}`;
  const pBottom = `${cx},${cy + (previewStats.sta / maxStat) * radius}`;
  const pLeft = `${cx - (previewStats.agi / maxStat) * radius},${cy}`;

  return (
    <div className="space-y-4">
      <SystemWindow variant="cyan" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SpartanRankBadge tier={rpg.rank_tier} title={rpg.rank_title} size="md" />
            <div>
              <p className="text-xs font-mono text-[#00B4D8]">
                {rpg.rank_title.toUpperCase()} • TIER {rpg.rank_tier}
              </p>
              <h3 className="text-xl font-black text-[#F4F6F8]">
                Hero Stats &amp; Armory
                {rpg.prestige_level > 0 && (
                  <span className="ml-2 text-xs font-mono text-[#FFC800]">
                    ★ PRESTIGE {rpg.prestige_level}
                  </span>
                )}
              </h3>
            </div>
          </div>
          <ShieldStatusChip status={rpg.shield_status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          {/* Avatar + Radar Chart */}
          <div className="flex items-center justify-around gap-3 bg-[#13171C] border border-[#00B4D8]/30 p-3">
            <SpartanAvatar rpg={rpg} size="lg" />
            <svg viewBox="0 0 200 200" className="w-40 h-40">
              <polygon points={`${cx},${cy - radius} ${cx + radius},${cy} ${cx},${cy + radius} ${cx - radius},${cy}`} fill="none" stroke="#00B4D8" strokeOpacity="0.25" />
              <polygon points={`${cx},${cy - radius * 0.5} ${cx + radius * 0.5},${cy} ${cx},${cy + radius * 0.5} ${cx - radius * 0.5},${cy}`} fill="none" stroke="#00B4D8" strokeOpacity="0.15" />
              <line x1={cx} y1={cy - radius} x2={cx} y2={cy + radius} stroke="#00B4D8" strokeOpacity="0.2" />
              <line x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} stroke="#00B4D8" strokeOpacity="0.2" />
              <polygon points={`${pTop} ${pRight} ${pBottom} ${pLeft}`} fill="#FF5500" fillOpacity="0.35" stroke="#FFC800" strokeWidth="2" />
              <text x={cx} y="16" textAnchor="middle" fill="#00B4D8" fontSize="11" fontWeight="bold">STR {previewStats.str}</text>
              <text x="194" y={cy + 4} textAnchor="end" fill="#00B4D8" fontSize="11" fontWeight="bold">END {previewStats.end}</text>
              <text x={cx} y="194" textAnchor="middle" fill="#00B4D8" fontSize="11" fontWeight="bold">STA {previewStats.sta}</text>
              <text x="6" y={cy + 4} textAnchor="start" fill="#00B4D8" fontSize="11" fontWeight="bold">AGI {previewStats.agi}</text>
            </svg>
          </div>

          {/* Manual Stat Point Allocation */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#FFC800] font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                UNSPENT STAT POINTS: {remaining}
              </span>
              {spentDraft > 0 && (
                <button
                  onClick={() => setDraft({ str: 0, end: 0, sta: 0, agi: 0 })}
                  className="text-[11px] font-mono text-[#F4F6F8]/70 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> RESET
                </button>
              )}
            </div>

            {(
              [
                { key: 'str', label: 'STR (Might)', desc: 'Heavy strength & upper power' },
                { key: 'end', label: 'END (Iron Will)', desc: 'Muscle endurance & armor' },
                { key: 'sta', label: 'STA (March)', desc: 'Cardio output & recovery' },
                { key: 'agi', label: 'AGI (Reflex)', desc: 'Calisthenics speed & core' },
              ] as const
            ).map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between bg-[#13171C] border border-[#00B4D8]/25 px-3 py-2"
              >
                <div>
                  <div className="text-xs font-mono font-bold text-[#F4F6F8]">
                    {row.label}: <span className="text-[#00B4D8]">{previewStats[row.key]}</span>
                  </div>
                  <div className="text-[10px] text-[#F4F6F8]/55">{row.desc}</div>
                </div>
                <button
                  disabled={remaining <= 0}
                  onClick={() => setDraft((d) => ({ ...d, [row.key]: d[row.key] + 1 }))}
                  className="p-1.5 bg-[#FFC800] text-[#13171C] disabled:opacity-25 font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {spentDraft > 0 && (
              <button
                onClick={() => {
                  onAllocateStats(draft);
                  setDraft({ str: 0, end: 0, sta: 0, agi: 0 });
                }}
                className="w-full py-2.5 bg-[#FF5500] text-white font-mono font-bold text-xs cursor-pointer"
              >
                CONFIRM STAT ALLOCATION (+{spentDraft})
              </button>
            )}
          </div>
        </div>
      </SystemWindow>

      {/* Equipped Gear Selector */}
      <SystemWindow variant="cyan" className="space-y-3">
        <h4 className="text-xs font-mono text-[#00B4D8] uppercase flex items-center gap-1.5">
          <Shield className="w-4 h-4" /> Spartan Armory (Unlocked Gear: {rpg.unlocked_gear.length})
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {GEAR_SLOTS.map(({ slot, label, options }) => (
            <div key={slot} className="bg-[#13171C] border border-[#00B4D8]/25 p-2.5 space-y-1.5">
              <div className="text-[10px] font-mono text-[#FFC800] uppercase">{label}</div>
              <select
                value={rpg.equipped_gear[slot]}
                onChange={(e) => onEquipGear({ ...rpg.equipped_gear, [slot]: e.target.value })}
                className="w-full bg-[#1D232B] border border-[#00B4D8]/30 px-2 py-1.5 text-xs font-mono"
              >
                {options.map((opt) => {
                  const unlocked = opt === 'none' || rpg.unlocked_gear.includes(opt);
                  return (
                    <option key={opt} value={opt} disabled={!unlocked}>
                      {opt.replace(/_/g, ' ')} {unlocked ? '' : '🔒'}
                    </option>
                  );
                })}
              </select>
            </div>
          ))}
        </div>
      </SystemWindow>

      {/* Recent XP History Feed */}
      <SystemWindow variant="cyan" className="space-y-2.5">
        <h4 className="text-xs font-mono text-[#00B4D8] uppercase flex items-center gap-1.5">
          <History className="w-4 h-4" /> Recent XP Ledger (Idempotent Audit Log)
        </h4>
        {xpLedger.length === 0 ? (
          <p className="text-xs text-[#F4F6F8]/55 font-mono">No XP events recorded yet. Complete your first drill!</p>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {xpLedger.slice(0, 12).map((entry) => (
              <div
                key={entry.event_id}
                className="flex items-center justify-between bg-[#13171C] border border-[#00B4D8]/20 px-3 py-1.5 text-xs font-mono"
              >
                <span className="text-[#F4F6F8]/80">{entry.note}</span>
                <span className={entry.xp_delta >= 0 ? 'text-[#FFC800] font-bold' : 'text-[#FF5500] font-bold'}>
                  {entry.xp_delta >= 0 ? `+${entry.xp_delta}` : entry.xp_delta} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </SystemWindow>
    </div>
  );
};
