import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';

interface Screen01Props {
  initialFeet?: number;
  initialInches?: number;
  initialWeightKg?: number;
  onBack?: () => void;
  onComplete: (data: { heightFeet: number; heightInches: number; heightCm: number; weightKg: number }) => void;
}

export const Screen01AgogeInduction: React.FC<Screen01Props> = ({
  initialFeet = 5,
  initialInches = 9,
  initialWeightKg = 72,
  onBack,
  onComplete,
}) => {
  // Total inches range: 3'0" (36 in) to 7'6" (90 in)
  const [totalInches, setTotalInches] = useState(initialFeet * 12 + initialInches);
  const [weightKg, setWeightKg] = useState(initialWeightKg);
  const [weightUnit, setWeightUnit] = useState<'KG' | 'LBS'>('KG');

  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  const heightCm = Number((totalInches * 2.54).toFixed(1));
  const displayWeight =
    weightUnit === 'KG' ? `${weightKg} KG` : `${Math.round(weightKg * 2.20462)} LBS`;

  return (
    <div className="min-h-screen bg-[#13171C] text-[#F4F6F8] flex flex-col justify-between max-w-md mx-auto px-4 pt-4 pb-6">
      <div className="space-y-4">
        {/* Top Bar & Step Progress */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="p-1.5 text-[#9AA5B4] hover:text-[#F4F6F8] cursor-pointer"
              aria-label="Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-center">
              <div className="font-display text-lg font-extrabold tracking-wider uppercase">
                AGOGE INDUCTION
              </div>
              <div className="text-[11px] text-[#9AA5B4]">Step 1 of 4</div>
            </div>
            <div className="w-8" />
          </div>
          <div className="h-1 w-full bg-[#2D3642] rounded-full overflow-hidden">
            <div className="h-full w-1/4 bg-[#FF5500] rounded-full" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide pt-1">
          MEASURE YOUR STATS
        </h1>

        {/* Height Card (#1D232B) with Interactive Vertical Ruler (3'0" to 7'6") */}
        <div className="spartan-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#9AA5B4] uppercase">HEIGHT</span>
            <span className="text-[11px] text-[#9AA5B4] tabular-nums">{heightCm} cm</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="text-base text-[#F4F6F8]/90 tabular-nums">
              {feet} ft {inches} in
            </div>

            {/* Interactive Vertical Ruler Widget */}
            <div className="relative w-20 h-36 bg-[#13171C] border border-[#2D3642] rounded-xl flex items-center justify-center overflow-hidden">
              {/* Glowing lock line */}
              <div
                className="absolute inset-x-1 h-0.5 z-10 pointer-events-none"
                style={{
                  background: 'linear-gradient(90deg, #00B4D8, #FFC800)',
                  boxShadow: '0 0 8px rgba(0, 180, 216, 0.8)',
                }}
              />
              {/* Tick marks */}
              <div className="flex flex-col items-end justify-between h-28 w-full px-3 pointer-events-none opacity-65">
                {Array.from({ length: 11 }, (_, idx) => (
                  <div
                    key={idx}
                    className={`h-[1.5px] bg-[#9AA5B4] ${idx % 5 === 0 ? 'w-7 bg-[#00B4D8]' : 'w-3.5'}`}
                  />
                ))}
              </div>
              <input
                type="range"
                min={36}
                max={90}
                value={totalInches}
                onChange={(e) => setTotalInches(Number(e.target.value))}
                aria-label="Height in feet and inches"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ns-resize"
                style={{ writingMode: 'vertical-lr' as React.CSSProperties['writingMode'], direction: 'rtl' }}
              />
            </div>

            <div className="font-display text-4xl font-extrabold text-[#F4F6F8] tabular-nums">
              {feet}&apos; {inches}&quot;
            </div>
          </div>

          {/* Quick fine-adjust stepper for desktop/mouse convenience */}
          <div className="flex items-center justify-between text-[11px] text-[#9AA5B4]">
            <button
              onClick={() => setTotalInches((v) => Math.max(36, v - 1))}
              className="px-2.5 py-1 rounded bg-[#13171C] border border-[#2D3642] hover:border-[#00B4D8] cursor-pointer"
            >
              - 1 in
            </button>
            <span>Drag ruler or tap to adjust (3&apos;0&quot; – 7&apos;6&quot;)</span>
            <button
              onClick={() => setTotalInches((v) => Math.min(90, v + 1))}
              className="px-2.5 py-1 rounded bg-[#13171C] border border-[#2D3642] hover:border-[#00B4D8] cursor-pointer"
            >
              + 1 in
            </button>
          </div>
        </div>

        {/* Weight Card (#1D232B) */}
        <div className="spartan-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setWeightUnit((u) => (u === 'KG' ? 'LBS' : 'KG'))}
              className="font-display text-lg font-bold tracking-wider uppercase text-[#F4F6F8] tabular-nums cursor-pointer"
              title="Tap to toggle KG / LBS"
            >
              WEIGHT: <span className="text-[#FF5500]">{displayWeight}</span>
            </button>
            <button
              onClick={() => setWeightUnit((u) => (u === 'KG' ? 'LBS' : 'KG'))}
              className="text-[11px] px-2 py-0.5 rounded bg-[#13171C] border border-[#2D3642] text-[#9AA5B4] cursor-pointer"
            >
              {weightUnit}
            </button>
          </div>
          <input
            type="range"
            min={40}
            max={150}
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="w-full accent-[#FF5500] cursor-pointer"
          />
        </div>

        {/* Class Unlocked Banner Card (Gold #FFC800 border) */}
        <div className="spartan-card-gold p-3.5 flex items-center gap-3.5">
          <div
            className="w-16 h-16 rounded-xl shrink-0 flex items-center justify-center border border-[#FFC800]/40"
            style={{
              background: 'radial-gradient(circle, rgba(255,200,0,0.28) 0%, #13171C 78%)',
            }}
          >
            {/* Dark athletic silhouette */}
            <svg viewBox="0 0 48 48" className="w-11 h-11">
              <circle cx="24" cy="11" r="5" fill="#13171C" stroke="#FFC800" strokeWidth="1.2" />
              <path d="M 15 20 L 33 20 L 30 34 L 18 34 Z" fill="#13171C" stroke="#FF5500" strokeWidth="1.2" />
              <line x1="20" y1="34" x2="18" y2="44" stroke="#13171C" strokeWidth="4" strokeLinecap="round" />
              <line x1="28" y1="34" x2="30" y2="44" stroke="#13171C" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-[#F4F6F8] uppercase">
              CLASS UNLOCKED:
            </div>
            <div className="font-display text-2xl font-extrabold text-[#FFC800] leading-tight">
              SKIRMISHER
            </div>
            <div className="text-xs text-[#9AA5B4]">
              Dual goals: Build Muscle + Calisthenics
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <button
        onClick={() => onComplete({ heightFeet: feet, heightInches: inches, heightCm, weightKg })}
        className="mt-5 w-full h-[54px] rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-[#F4F6F8] font-display text-xl font-extrabold tracking-wider uppercase transition cursor-pointer"
      >
        ENTER TRAINING →
      </button>
    </div>
  );
};
