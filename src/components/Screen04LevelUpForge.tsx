import React, { useState } from 'react';
import { Dumbbell, Feather, Plus, RotateCcw, Shield, Zap } from 'lucide-react';

interface Screen04Props {
  fromLevel?: number;
  toLevel?: number;
  availablePoints: number;
  stats: { str: number; end: number; sta: number; agi: number };
  onConfirmAllocation: (deltas: { str: number; end: number; sta: number; agi: number }) => void;
  onViewRankUnlocks: () => void;
}

export const Screen04LevelUpForge: React.FC<Screen04Props> = ({
  fromLevel = 36,
  toLevel = 37,
  availablePoints,
  stats,
  onConfirmAllocation,
  onViewRankUnlocks,
}) => {
  const [draft, setDraft] = useState({ str: 0, end: 0, sta: 0, agi: 0 });
  const spent = draft.str + draft.end + draft.sta + draft.agi;
  const remaining = Math.max(0, availablePoints - spent);

  const rows = [
    { key: 'str' as const, label: 'STR (Might)', icon: Dumbbell, color: '#FF5500' },
    { key: 'end' as const, label: 'END (Iron Will)', icon: Shield, color: '#FFC800' },
    { key: 'sta' as const, label: 'STA (March)', icon: Zap, color: '#00B4D8' },
    { key: 'agi' as const, label: 'AGI (Reflex)', icon: Feather, color: '#00B4D8' },
  ];

  return (
    <div className="min-h-screen bg-[#13171C] text-[#F4F6F8] max-w-md mx-auto px-4 pt-6 pb-24 flex flex-col justify-between">
      <div className="space-y-5">
        {/* 1. Ascension Emblem Header: Gold Greek Laurel Wreath + LVL Crest */}
        <div className="relative flex flex-col items-center pt-2">
          <div
            className="w-36 h-36 rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle, rgba(255,200,0,0.28) 0%, rgba(19,23,28,0) 70%)',
            }}
          >
            <svg viewBox="0 0 160 160" className="w-36 h-36">
              {/* Left & Right Gold Laurel Wreath */}
              <path
                d="M 48 122 C 26 102 24 62 46 36 M 112 122 C 134 102 136 62 114 36"
                fill="none"
                stroke="#FFC800"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Laurel leaves */}
              {[42, 58, 76, 94, 110].map((y, i) => (
                <g key={y}>
                  <ellipse cx={30 + (i % 2) * 4} cy={y} rx="6" ry="3" transform={`rotate(-30 ${30 + (i % 2) * 4} ${y})`} fill="#FFC800" />
                  <ellipse cx={130 - (i % 2) * 4} cy={y} rx="6" ry="3" transform={`rotate(30 ${130 - (i % 2) * 4} ${y})`} fill="#FFC800" />
                </g>
              ))}
              {/* Center Gold Spartan Crest Shield */}
              <path
                d="M 54 44 L 106 44 L 106 86 C 106 106 80 120 80 120 C 80 120 54 106 54 86 Z"
                fill="#1D232B"
                stroke="#FFC800"
                strokeWidth="3"
              />
              <text x="80" y="75" textAnchor="middle" fill="#FFC800" fontSize="13" fontWeight="800" fontFamily="Barlow Condensed, sans-serif">
                LVL
              </text>
              <text x="80" y="99" textAnchor="middle" fill="#F4F6F8" fontSize="26" fontWeight="800" fontFamily="Barlow Condensed, sans-serif">
                {toLevel}
              </text>
            </svg>
          </div>

          {/* 2. Title Stack */}
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#FFC800] tracking-wider leading-none">
            LEVEL UP!
          </h1>
          <div className="font-display text-xl font-bold text-[#F4F6F8] mt-1 tabular-nums">
            LVL {fromLevel} → LVL {toLevel}
          </div>
          <div className="text-xs font-semibold tracking-wider text-[#00B4D8] uppercase mt-1 tabular-nums">
            +{remaining} ATTRIBUTE POINTS AVAILABLE
          </div>
        </div>

        {/* 3. Forge / Stat Allocation Panel Card */}
        <div className="spartan-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#2D3642] flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-[#9AA5B4] uppercase">
              FORGE / STAT ALLOCATION PANEL
            </span>
            {spent > 0 && (
              <button
                onClick={() => setDraft({ str: 0, end: 0, sta: 0, agi: 0 })}
                className="text-[11px] text-[#9AA5B4] hover:text-[#FFC800] flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Undo
              </button>
            )}
          </div>

          <div className="divide-y divide-[#2D3642]">
            {rows.map((row) => {
              const Icon = row.icon;
              const baseVal = stats[row.key];
              const addVal = draft[row.key];
              const totalVal = baseVal + addVal;

              return (
                <div key={row.key} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg bg-[#13171C] border border-[#2D3642] flex items-center justify-center"
                      style={{ color: row.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-sm text-[#F4F6F8]">{row.label}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-12 py-1.5 rounded-lg bg-[#13171C] border text-center font-display text-lg font-extrabold tabular-nums ${
                        addVal > 0 ? 'border-[#FFC800] text-[#FFC800]' : 'border-[#2D3642] text-[#F4F6F8]'
                      }`}
                    >
                      {totalVal}
                    </div>
                    <button
                      disabled={remaining <= 0}
                      onClick={() => setDraft((d) => ({ ...d, [row.key]: d[row.key] + 1 }))}
                      className="w-9 h-9 rounded-lg border border-[#FFC800] bg-[#13171C] text-[#FFC800] flex items-center justify-center disabled:opacity-25 hover:bg-[#FFC800]/15 cursor-pointer"
                      aria-label={`Add point to ${row.label}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Action Buttons */}
      <div className="space-y-2.5 pt-5">
        <button
          disabled={spent === 0 && availablePoints > 0}
          onClick={() => {
            onConfirmAllocation(draft);
            setDraft({ str: 0, end: 0, sta: 0, agi: 0 });
          }}
          className="w-full h-[52px] rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] disabled:opacity-45 text-[#F4F6F8] font-display text-xl font-extrabold tracking-wider uppercase transition cursor-pointer"
        >
          CONFIRM ALLOCATION
        </button>
        <button
          onClick={onViewRankUnlocks}
          className="w-full h-12 rounded-xl bg-[#1D232B] border border-[#2D3642] hover:border-[#00B4D8] text-[#F4F6F8] font-display text-lg font-bold tracking-wider uppercase transition cursor-pointer"
        >
          VIEW RANK UNLOCKS
        </button>
      </div>
    </div>
  );
};
