import React, { useEffect, useState } from 'react';

/**
 * Full-body 2D vector athlete in normal modern athletic workout clothing:
 * - Fitted dark charcoal short-sleeve compression t-shirt with #FF5500 seam piping
 * - Dark charcoal athletic training shorts
 * - Black wrist wraps
 * - Dark athletic sneakers
 * - Natural short dark hair, zero armor/helmets/capes/spears/shields
 */
export const AthleteHeroStage: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [breath, setBreath] = useState(0);

  useEffect(() => {
    let raf = 0;
    const loop = (now: number) => {
      setBreath(Math.sin(now * 0.0022) * 1.8);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={`relative flex items-center justify-center rounded-2xl overflow-hidden ${className}`}
      style={{
        background: 'radial-gradient(circle at 50% 45%, #1D232B 0%, #13171C 72%)',
      }}
    >
      <svg viewBox="0 0 220 260" className="w-52 h-60 select-none">
        {/* Floor baseline */}
        <line x1="45" y1="242" x2="175" y2="242" stroke="#2D3642" strokeWidth="2" />

        {/* Sneakers (anchored to y=242) */}
        <g>
          <path d="M 76 242 L 99 242 L 97 232 L 78 232 Z" fill="#181E26" stroke="#2D3642" strokeWidth="1.2" />
          <line x1="76" y1="241" x2="99" y2="241" stroke="#F4F6F8" strokeWidth="2" />
          <path d="M 121 242 L 144 242 L 142 232 L 123 232 Z" fill="#181E26" stroke="#2D3642" strokeWidth="1.2" />
          <line x1="121" y1="241" x2="144" y2="241" stroke="#F4F6F8" strokeWidth="2" />
        </g>

        {/* Calves */}
        <rect x="81" y="188" width="14" height="45" rx="6" fill="#D9AB8E" />
        <rect x="125" y="188" width="14" height="45" rx="6" fill="#D9AB8E" />

        {/* Dark Charcoal Athletic Training Shorts */}
        <path
          d="M 80 142 L 140 142 L 145 190 L 121 190 L 112 162 L 108 162 L 99 190 L 75 190 Z"
          fill="#1A2028"
          stroke="#2D3642"
          strokeWidth="1.5"
        />

        {/* Arms + Black Wrist Wraps + Hands */}
        {/* Left Arm */}
        <g transform={`translate(0, ${breath * 0.4})`}>
          <line x1="74" y1="84" x2="62" y2="122" stroke="#D9AB8E" strokeWidth="13" strokeLinecap="round" />
          <line x1="62" y1="122" x2="60" y2="152" stroke="#D9AB8E" strokeWidth="11" strokeLinecap="round" />
          {/* Black wrist wrap */}
          <rect x="54" y="142" width="12" height="8" rx="2" fill="#0F1317" />
          <circle cx="60" cy="157" r="6" fill="#D9AB8E" />
        </g>

        {/* Right Arm */}
        <g transform={`translate(0, ${breath * 0.4})`}>
          <line x1="146" y1="84" x2="158" y2="122" stroke="#D9AB8E" strokeWidth="13" strokeLinecap="round" />
          <line x1="158" y1="122" x2="160" y2="152" stroke="#D9AB8E" strokeWidth="11" strokeLinecap="round" />
          {/* Black wrist wrap */}
          <rect x="154" y="142" width="12" height="8" rx="2" fill="#0F1317" />
          <circle cx="160" cy="157" r="6" fill="#D9AB8E" />
        </g>

        {/* Fitted Dark Charcoal Compression T-Shirt with #FF5500 Shoulder/Chest Seam Piping */}
        <g transform={`translate(0, ${-breath * 0.5})`}>
          <path
            d="M 74 74 L 146 74 L 154 96 L 140 100 L 138 144 L 82 144 L 80 100 L 66 96 Z"
            fill="#222933"
            stroke="#2D3642"
            strokeWidth="1.5"
          />
          {/* #FF5500 shoulder & chest seam piping */}
          <path d="M 78 76 L 94 94 L 126 94 L 142 76" fill="none" stroke="#FF5500" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="74" y1="82" x2="80" y2="100" stroke="#FF5500" strokeWidth="1.8" />
          <line x1="146" y1="82" x2="140" y2="100" stroke="#FF5500" strokeWidth="1.8" />
        </g>

        {/* Neck & Head with Natural Short Dark Hair */}
        <g transform={`translate(0, ${-breath * 0.3})`}>
          <rect x="103" y="61" width="14" height="14" rx="4" fill="#D9AB8E" />
          <circle cx="110" cy="44" r="18" fill="#D9AB8E" />
          {/* Clean facial features */}
          <circle cx="104" cy="43" r="1.8" fill="#13171C" />
          <circle cx="116" cy="43" r="1.8" fill="#13171C" />
          <path d="M 105 51 Q 110 54 115 51" fill="none" stroke="#8C5E47" strokeWidth="1.6" strokeLinecap="round" />
          {/* Natural short dark hair */}
          <path
            d="M 92 40 Q 94 21 110 21 Q 126 21 128 40 Q 121 31 110 32 Q 99 31 92 40 Z"
            fill="#181B20"
          />
        </g>
      </svg>
    </div>
  );
};

export const AthletePortrait: React.FC<{
  ringColor?: string;
  size?: 'sm' | 'md';
  skinTone?: string;
  hairColor?: string;
}> = ({ ringColor = '#FF5500', size = 'md', skinTone = '#D9AB8E', hairColor = '#181B20' }) => {
  const dim = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  return (
    <div
      className={`${dim} rounded-full overflow-hidden shrink-0 bg-[#1D232B] flex items-center justify-center`}
      style={{ border: `2px solid ${ringColor}` }}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Compression shirt shoulders with #FF5500 piping */}
        <path d="M 10 64 Q 14 44 32 44 Q 50 44 54 64 Z" fill="#222933" />
        <path d="M 20 47 L 32 54 L 44 47" fill="none" stroke="#FF5500" strokeWidth="2" />
        {/* Head & Hair */}
        <rect x="27" y="36" width="10" height="9" rx="3" fill={skinTone} />
        <circle cx="32" cy="26" r="12" fill={skinTone} />
        <path d="M 20 24 Q 22 11 32 11 Q 42 11 44 24 Q 38 18 32 19 Q 26 18 20 24 Z" fill={hairColor} />
        <circle cx="28" cy="26" r="1.3" fill="#13171C" />
        <circle cx="36" cy="26" r="1.3" fill="#13171C" />
      </svg>
    </div>
  );
};
