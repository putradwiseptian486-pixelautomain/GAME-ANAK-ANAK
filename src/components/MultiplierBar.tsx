import React from 'react';
import { MULTIPLIERS, Multiplier } from '../types/game';
import { formatRupiah } from '../utils/format';

interface MultiplierBarProps {
  selected: Multiplier;
  bet: number;
  isPlaying: boolean;
}

/**
 * Non-interactive read-only progression strip.
 * Always starts strictly at x1 and advances automatically (x1 -> x2 -> x3 -> x4 -> x5)
 * every time the player reveals a safe gold coin.
 */
export const MultiplierBar: React.FC<MultiplierBarProps> = ({
  selected,
  bet,
  isPlaying,
}) => {
  const perCoin = Math.max(0, bet) * selected;

  return (
    <div className="mx-auto w-full space-y-1.5" aria-label="Progres Pengali Otomatis">
      <div className="gold-panel-border chamfer-box w-full p-[2px]">
        <div className="chamfer-box grid grid-cols-5 gap-1 bg-[#040b19]/95 p-1 backdrop-blur-md">
          {MULTIPLIERS.map((m) => {
            const isActive = m === selected;
            const isPassed = isPlaying && m < selected;
            return (
              <div
                key={isActive ? `${m}-active` : m}
                aria-current={isActive ? 'step' : undefined}
                className={[
                  'relative flex h-9 sm:h-10 items-center justify-center rounded-[5px] font-display text-sm sm:text-base font-extrabold tracking-wide select-none whitespace-nowrap transition-all duration-200',
                  isActive
                    ? 'multiplier-active text-white anim-multiplier-pop z-10'
                    : isPassed
                      ? 'bg-[#09234e]/85 text-[#88dcff]/95 border border-[#2ba4ff]/45'
                      : 'bg-[#081226]/75 text-slate-400/75 border border-transparent',
                ].join(' ')}
              >
                x{m}
              </div>
            );
          })}
        </div>
      </div>

      <p
        key={`${selected}-${perCoin}-${isPlaying ? 'on' : 'off'}`}
        className="anim-multiplier-pop text-center text-[11px] sm:text-xs text-slate-300/90 tabular-nums leading-snug"
      >
        <span className="font-bold text-[#7cd8ff]">
          Otomatis x{selected}
        </span>
        <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
        <span className="text-[#ffe082]">+{formatRupiah(perCoin)} / koin</span>
        <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
        <span className="text-slate-400">
          {selected < 5 ? 'Naik otomatis tiap koin aman' : 'Maksimal x5'}
        </span>
      </p>
    </div>
  );
};
