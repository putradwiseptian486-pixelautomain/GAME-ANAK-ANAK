import React from 'react';
import { GamePhase, Tile } from '../types/game';
import { formatRupiah } from '../utils/format';
import { BlackBombSvg, GoldCoinSvg, TileCoverEmblemSvg } from './GameIcons';

interface TileCellProps {
  tile: Tile;
  phase: GamePhase;
  onSelect: (tileId: number) => void;
}

const BURST_PARTICLES: Array<{ dx: string; dy: string; color: string; size: string }> = [
  { dx: '-34px', dy: '-26px', color: '#ffae42', size: '6px' },
  { dx: '32px', dy: '-28px', color: '#ff5e28', size: '6px' },
  { dx: '-38px', dy: '14px', color: '#ff6f28', size: '5px' },
  { dx: '38px', dy: '18px', color: '#ffd166', size: '6px' },
  { dx: '0px', dy: '-40px', color: '#ffe082', size: '5px' },
  { dx: '-18px', dy: '34px', color: '#ff4f24', size: '5px' },
  { dx: '20px', dy: '36px', color: '#ff9233', size: '6px' },
  { dx: '42px', dy: '-4px', color: '#ffbe4d', size: '4px' },
  { dx: '-42px', dy: '-4px', color: '#ff6b2b', size: '4px' },
];

export const TileCell: React.FC<TileCellProps> = ({ tile, phase, onSelect }) => {
  const isLockedOpenInActiveRound = phase === 'PLAYING' && tile.isOpen;
  const isPlayable = !isLockedOpenInActiveRound;
  const isPlayerCoin = tile.isOpen && tile.content === 'coin' && tile.pickedByPlayer;
  const isRevealedCoin = tile.isOpen && tile.content === 'coin' && !tile.pickedByPlayer;
  const isHitBomb = tile.isOpen && tile.content === 'bomb' && tile.pickedByPlayer;
  const isRevealedBomb = tile.isOpen && tile.content === 'bomb' && !tile.pickedByPlayer;

  const ariaLabel = !tile.isOpen
    ? `Kotak ${tile.id + 1}, klik untuk membuka`
    : tile.content === 'coin'
      ? `Kotak ${tile.id + 1}, berisi koin emas`
      : `Kotak ${tile.id + 1}, berisi bom`;

  return (
    <button
      type="button"
      disabled={!isPlayable}
      onClick={() => onSelect(tile.id)}
      aria-label={ariaLabel}
      className={[
        'group relative aspect-square w-full overflow-visible rounded-[6px] sm:rounded-[8px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78d6ff] focus-visible:z-20 select-none',
        !tile.isOpen ? 'tile-closed' : '',
        !tile.isOpen && isPlayable ? 'tile-closed-playable' : '',
        tile.isOpen && isPlayable ? 'cursor-pointer hover:brightness-115 active:scale-[0.97]' : '',
        isPlayerCoin ? 'tile-coin anim-tile-flip' : '',
        isRevealedCoin ? 'tile-coin-revealed' : '',
        isHitBomb ? 'tile-bomb-hit anim-tile-flip z-20' : '',
        isRevealedBomb ? 'tile-bomb-revealed' : '',
      ].join(' ')}
    >
      {/* Closed metallic face */}
      {!tile.isOpen && (
        <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px] sm:rounded-[8px]">
          {/* Subtle top-left bevel sheen */}
          <span
            className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-200 group-hover:opacity-100"
            style={{
              background:
                'linear-gradient(135deg, rgba(100,196,255,0.16) 0%, transparent 45%, rgba(0,0,0,0.28) 100%)',
            }}
          />
          <TileCoverEmblemSvg className="h-[50%] w-[50%] text-[#3ea8ff] transition-transform duration-200 group-hover:scale-110" />
        </span>
      )}

      {/* Open Gold Coin */}
      {tile.isOpen && tile.content === 'coin' && (
          <span
            className={[
              'relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px] sm:rounded-[8px] p-[8%]',
              isRevealedCoin ? 'opacity-45 saturate-75' : '',
            ].join(' ')}
          >
          <span className={isPlayerCoin ? 'anim-coin-pop block h-full w-full' : 'block h-full w-full'}>
            <GoldCoinSvg />
          </span>

          {/* Metallic sweep shimmer on player-discovered coins */}
          {isPlayerCoin && (
            <span
              className="anim-coin-shimmer pointer-events-none absolute inset-y-0 w-[45%]"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,250,210,0.68) 50%, transparent 100%)',
              }}
            />
          )}
        </span>
      )}

      {/* Open Black Bomb */}
      {tile.isOpen && tile.content === 'bomb' && (
        <span
          className={[
            'relative flex h-full w-full items-center justify-center rounded-[6px] sm:rounded-[8px] p-[8%]',
            isRevealedBomb ? 'opacity-50' : '',
          ].join(' ')}
        >
          {/* Non-graphic burst ring & orange particles on the bomb that ended the round */}
          {isHitBomb && (
            <>
              <span
                className="anim-burst-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#ff8b3d]"
                aria-hidden="true"
              />
              {BURST_PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className="anim-particle pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                  style={
                    {
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                      boxShadow: `0 0 8px ${p.color}`,
                      '--dx': p.dx,
                      '--dy': p.dy,
                    } as React.CSSProperties
                  }
                  aria-hidden="true"
                />
              ))}
            </>
          )}
          <BlackBombSvg animateSpark={isHitBomb} />
        </span>
      )}

      {/* Floating +Rp & multiplier popup when coin is discovered */}
      {isPlayerCoin && tile.rewardAwarded && (
        <span
          key={tile.openedAtSeq}
          className="anim-float-reward pointer-events-none absolute left-1/2 top-0 z-30 whitespace-nowrap font-mono text-[10px] sm:text-[11px] font-bold text-[#ffe68a] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
          aria-hidden="true"
        >
          {tile.multiplierUsed ? `x${tile.multiplierUsed} ` : ''}+{formatRupiah(tile.rewardAwarded)}
        </span>
      )}
    </button>
  );
};
