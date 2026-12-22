import React from 'react';
import type { RpgStats } from '../types/riseUp';

/**
 * 4-Layer Modular Spartan Avatar Widget:
 * 1. Base Body Silhouette (warrior_class x rank_tier)
 * 2. Equipped Gear/Armor slots (armor, shield, weapon, helmet, cape, emblem)
 * 3. Aura FX layer
 * 4. Status State (intact, forged_streak, breached)
 */
export const SpartanAvatar: React.FC<{ rpg: RpgStats; size?: 'sm' | 'lg' }> = ({ rpg, size = 'lg' }) => {
  const tier = rpg.rank_tier;
  const breached = rpg.shield_status === 'breached';
  const forged = rpg.shield_status === 'forged_streak';
  const heavy = rpg.warrior_class === 'shield_wall';
  const light = rpg.warrior_class === 'skirmisher';

  const torsoW = heavy ? 46 : light ? 32 : 38;
  const armorColor =
    tier >= 6
      ? '#FFC800'
      : tier >= 5
      ? '#1D232B'
      : tier >= 3
      ? '#8C5A2B'
      : tier >= 2
      ? '#475569'
      : '#2B3542';

  const hasCape = rpg.equipped_gear.cape !== 'none' || tier >= 4;
  const hasHelmet = rpg.equipped_gear.helmet !== 'none' || tier >= 4;
  const hasShield = rpg.equipped_gear.shield !== 'none' || tier >= 2;
  const hasEmblem = rpg.equipped_gear.emblem !== 'none' || rpg.unlocked_gear.includes('squad_lambda_emblem');

  return (
    <div
      className={`relative flex items-center justify-center bg-[#13171C] border ${
        breached ? 'border-[#FF5500]' : forged ? 'border-[#FFC800]' : 'border-[#00B4D8]/40'
      } ${size === 'lg' ? 'w-40 h-44' : 'w-20 h-24'}`}
    >
      <svg viewBox="0 0 180 200" className="w-full h-full">
        {/* Layer 3: Aura FX */}
        {tier >= 2 && !breached && (
          <circle
            cx="90"
            cy="102"
            r={tier >= 5 ? 74 : 62}
            fill="none"
            stroke={tier >= 5 ? '#FFC800' : tier >= 3 ? '#FF5500' : '#00B4D8'}
            strokeWidth={tier >= 5 ? 2.5 : 1.5}
            strokeDasharray={tier >= 5 ? '8 4' : '5 5'}
            strokeOpacity="0.65"
          />
        )}

        {/* Layer 2a: Battle Cape (behind body) */}
        {hasCape && (
          <path
            d="M 65 68 L 42 162 L 136 162 L 115 68 Z"
            fill="#FF5500"
            fillOpacity={breached ? 0.45 : 0.88}
          />
        )}

        {/* Layer 4 Pose Offset if Breached (slumped posture) */}
        <g transform={breached ? 'translate(0, 6) rotate(4 90 140)' : ''}>
          {/* Layer 1: Base Body Silhouette */}
          <rect x="74" y="122" width="12" height="54" rx="4" fill="#334155" />
          <rect x="94" y="122" width="12" height="54" rx="4" fill="#334155" />
          {tier >= 3 && (
            <>
              <rect x="73" y="148" width="14" height="24" rx="3" fill="#FFC800" fillOpacity="0.8" />
              <rect x="93" y="148" width="14" height="24" rx="3" fill="#FFC800" fillOpacity="0.8" />
            </>
          )}

          {/* Layer 2b: Armor / Tunic */}
          <rect
            x={90 - torsoW / 2}
            y="66"
            width={torsoW}
            height="58"
            rx="8"
            fill={armorColor}
            stroke={tier >= 5 ? '#FFC800' : '#00B4D8'}
            strokeWidth="2"
          />

          {/* Head & Optional Helmet */}
          <circle cx="90" cy="44" r="15" fill="#E2B89B" />
          {hasHelmet ? (
            <>
              <path d="M 74 44 Q 90 24 106 44 L 106 54 L 94 49 L 90 57 L 86 49 L 74 54 Z" fill="#FFC800" />
              <path d="M 80 28 Q 90 12 100 28" stroke="#FF5500" strokeWidth="6" fill="none" strokeLinecap="round" />
              {tier >= 6 && <line x1="82" y1="43" x2="98" y2="43" stroke="#00B4D8" strokeWidth="2.5" />}
            </>
          ) : (
            <path d="M 75 39 Q 90 26 105 39" fill="#1E293B" />
          )}

          {/* Layer 2c: Spear / Weapon */}
          <line x1="132" y1="24" x2="132" y2="178" stroke={tier >= 2 ? '#CBD5E1' : '#92400E'} strokeWidth="4" />
          <polygon
            points="132,10 125,28 139,28"
            fill={forged || tier >= 4 ? '#FFC800' : tier >= 2 ? '#00B4D8' : '#A16207'}
          />

          {/* Layer 2d: Aspis Shield + Status State */}
          {hasShield && (
            <g transform="translate(56, 98)">
              <circle
                cx="0"
                cy="0"
                r={heavy ? 28 : 23}
                fill="#1D232B"
                stroke={breached ? '#FF5500' : forged ? '#FFC800' : '#00B4D8'}
                strokeWidth="3.5"
              />
              {/* Lambda Emblem */}
              <path
                d="M -9 10 L 0 -10 L 9 10"
                stroke={hasEmblem ? '#00B4D8' : '#FFC800'}
                strokeWidth="3"
                fill="none"
              />
              {/* Breached Crack */}
              {breached && (
                <polyline
                  points="-10,-16 2,-2 -6,6 8,18"
                  fill="none"
                  stroke="#FF5500"
                  strokeWidth="2.5"
                />
              )}
            </g>
          )}
        </g>
      </svg>

      <span className="absolute bottom-1 left-1.5 text-[9px] font-mono text-[#00B4D8] uppercase">
        {rpg.warrior_class.replace('_', ' ')}
      </span>
    </div>
  );
};
