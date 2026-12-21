import React from 'react';
import { GoldCoinSvg } from './GameIcons';

/**
 * Futuristic luxury obsidian-navy casino hall backdrop with neon blue vertical light beams,
 * architectural pillar hints, and subtle floating metallic coins along wide desktop margins.
 */
export const CasinoBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#02050d]" aria-hidden="true">
    {/* Deep navy radial atmosphere */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 72% 55% at 50% 34%, rgba(6, 56, 138, 0.42) 0%, rgba(4, 18, 48, 0.5) 45%, rgba(2, 5, 13, 0.98) 100%)',
      }}
    />

    {/* Neon blue vertical hall shafts */}
    <div
      className="absolute left-[10%] top-0 h-full w-24 opacity-25 blur-2xl"
      style={{
        background: 'linear-gradient(180deg, rgba(0,174,255,0.6) 0%, rgba(0,90,255,0.18) 65%, transparent 100%)',
      }}
    />
    <div
      className="absolute right-[10%] top-0 h-full w-24 opacity-25 blur-2xl"
      style={{
        background: 'linear-gradient(180deg, rgba(0,174,255,0.6) 0%, rgba(0,90,255,0.18) 65%, transparent 100%)',
      }}
    />

    {/* Bottom horizon blue arcs echoing luxury arena floor */}
    <div
      className="absolute -bottom-32 left-1/2 h-[340px] w-[1400px] -translate-x-1/2 rounded-[100%] border-t border-[#1fa8ff]/35"
      style={{
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(0, 148, 255, 0.22) 0%, rgba(0, 42, 110, 0.08) 55%, transparent 78%)',
        boxShadow: '0 -14px 60px rgba(0, 148, 255, 0.16)',
      }}
    />

    {/* Subtle architectural pillars on desktop flanks */}
    <div className="hidden lg:block">
      <div
        className="absolute left-0 top-0 h-full w-20 border-r border-[#d4a235]/20 opacity-45"
        style={{
          background:
            'linear-gradient(90deg, #02040a 0%, #0a1630 55%, #020612 100%)',
        }}
      />
      <div
        className="absolute left-[74px] top-0 h-full w-[2px] opacity-40"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, #1ea3ff 35%, #f2c85b 75%, transparent 100%)',
        }}
      />
      <div
        className="absolute right-0 top-0 h-full w-20 border-l border-[#d4a235]/20 opacity-45"
        style={{
          background:
            'linear-gradient(270deg, #02040a 0%, #0a1630 55%, #020612 100%)',
        }}
      />
      <div
        className="absolute right-[74px] top-0 h-full w-[2px] opacity-40"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, #1ea3ff 35%, #f2c85b 75%, transparent 100%)',
        }}
      />

      {/* Ambient floating coins in wide desktop margins */}
      <div
        className="anim-float-coin absolute left-[7%] top-[36%] w-20 opacity-75 drop-shadow-[0_14px_26px_rgba(0,0,0,0.8)]"
        style={{ '--r': '-16deg' } as React.CSSProperties}
      >
        <GoldCoinSvg />
      </div>
      <div
        className="anim-float-coin absolute right-[7%] top-[40%] w-24 opacity-75 drop-shadow-[0_14px_26px_rgba(0,0,0,0.8)]"
        style={{ '--r': '14deg', animationDelay: '1.8s' } as React.CSSProperties}
      >
        <GoldCoinSvg />
      </div>
      <div
        className="anim-float-coin absolute right-[13%] top-[24%] w-11 opacity-50 drop-shadow-[0_10px_20px_rgba(0,0,0,0.75)]"
        style={{ '--r': '-10deg', animationDelay: '0.9s' } as React.CSSProperties}
      >
        <GoldCoinSvg />
      </div>
      <div
        className="anim-float-coin absolute left-[12%] bottom-[16%] w-16 opacity-60 drop-shadow-[0_12px_22px_rgba(0,0,0,0.8)]"
        style={{ '--r': '18deg', animationDelay: '2.7s' } as React.CSSProperties}
      >
        <GoldCoinSvg />
      </div>
    </div>
  </div>
);
