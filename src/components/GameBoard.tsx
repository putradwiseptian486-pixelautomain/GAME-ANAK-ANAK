import React from 'react';
import { GamePhase, Tile } from '../types/game';
import { TileCell } from './TileCell';

interface GameBoardProps {
  tiles: Tile[];
  phase: GamePhase;
  bombHitSeq: number;
  onSelectTile: (tileId: number) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  tiles,
  phase,
  bombHitSeq,
  onSelectTile,
}) => {
  return (
    <div
      key={bombHitSeq > 0 ? `board-${bombHitSeq}` : 'board-initial'}
      className={[
        'gold-frame-outer relative mx-auto w-full rounded-[14px] p-[4px]',
        bombHitSeq > 0 && phase === 'GAME_OVER' ? 'anim-board-shake' : '',
      ].join(' ')}
    >
      {/* Subtle ornate gold corner rivets */}
      <span className="pointer-events-none absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-tl-[4px] border-l-2 border-t-2 border-[#fff7d4]/80" />
      <span className="pointer-events-none absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-tr-[4px] border-r-2 border-t-2 border-[#fff7d4]/80" />
      <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 rounded-bl-[4px] border-b-2 border-l-2 border-[#fff7d4]/80" />
      <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-br-[4px] border-b-2 border-r-2 border-[#fff7d4]/80" />

      <div
        className="grid grid-cols-6 gap-[5px] sm:gap-[7px] rounded-[10px] bg-[#020815]/95 p-[7px] sm:p-[10px] shadow-[inset_0_0_24px_rgba(0,115,255,0.22)]"
        role="grid"
        aria-label="Papan Permainan 6 kali 6"
      >
        {tiles.map((tile) => (
          <TileCell key={tile.id} tile={tile} phase={phase} onSelect={onSelectTile} />
        ))}
      </div>
    </div>
  );
};
