import React, { useEffect } from 'react';
import { Eye, Play, X } from 'lucide-react';
import { RoundOutcome } from '../types/game';
import { formatRupiah } from '../utils/format';
import { BlackBombSvg, GoldCoinSvg } from './GameIcons';

interface OutcomeModalProps {
  outcome: RoundOutcome | null;
  isOpen: boolean;
  onDismiss: () => void;
  onPlayAgain: () => void;
}

export const OutcomeModal: React.FC<OutcomeModalProps> = ({
  outcome,
  isOpen,
  onDismiss,
  onPlayAgain,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onDismiss]);

  if (!isOpen || !outcome) return null;

  const isWin = outcome.type === 'WIN';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#01040b]/72 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-modal-title"
      onClick={onDismiss}
    >
      <div
        className={[
          'chamfer-panel anim-modal-enter relative w-full max-w-[390px] p-[2px]',
          isWin
            ? 'gold-panel-border'
            : 'bg-gradient-to-b from-[#ff7a4f] via-[#9e261b] to-[#ff6333] shadow-[0_18px_48px_rgba(255,60,20,0.28)]',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="chamfer-panel relative bg-[#050d1e]/98 p-6 text-center">
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Lihat papan"
            className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/70 bg-[#0a152a] text-slate-400 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="mx-auto mb-3 h-20 w-20">
            {isWin ? <GoldCoinSvg /> : <BlackBombSvg animateSpark />}
          </div>

          <h2
            id="outcome-modal-title"
            className={[
              'font-display text-2xl sm:text-[28px] font-black tracking-wider',
              isWin
                ? 'text-[#ffe282] drop-shadow-[0_0_16px_rgba(246,198,72,0.5)]'
                : 'text-[#ff7854] drop-shadow-[0_0_16px_rgba(255,80,32,0.55)]',
            ].join(' ')}
          >
            {isWin
              ? outcome.autoClearedAll
                ? 'SAPU BERSIH!'
                : 'HADIAH DIKLAIM'
              : 'GAME OVER'}
          </h2>

          <p className="mt-1.5 text-sm text-slate-300">
            {isWin
              ? outcome.autoClearedAll
                ? 'Seluruh koin emas pada papan berhasil ditemukan!'
                : 'Ronde diakhiri dengan aman. Hadiah telah ditambahkan ke saldo.'
              : 'Bom ditemukan. Hadiah ronde yang belum diklaim dibatalkan.'}
          </p>

          {/* Amount highlight */}
          <div
            className={[
              'mt-4 rounded-lg border px-4 py-3',
              isWin
                ? 'border-[#e8bc4e]/40 bg-[#1d1706]/60'
                : 'border-[#ff6b42]/40 bg-[#220b0a]/70',
            ].join(' ')}
          >
            <span className="text-xs text-slate-400">
              {isWin ? 'Total Kredit Diterima' : 'Taruhan Ronde Ini'}
            </span>
            <p
              className={[
                'mt-0.5 font-mono text-2xl font-bold tabular-nums',
                isWin ? 'text-[#ffe48a]' : 'text-[#ff987a]',
              ].join(' ')}
            >
              {isWin ? `+${formatRupiah(outcome.amount)}` : formatRupiah(outcome.amount)}
            </p>
          </div>

          {/* Clean unboxed breakdown */}
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-400 tabular-nums">
            <span>{outcome.coinsFound} koin</span>
            <span aria-hidden="true">·</span>
            <span>Taruhan {formatRupiah(outcome.bet)}</span>
            <span aria-hidden="true">·</span>
            <span>Pengali akhir x{outcome.multiplier}</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onDismiss}
              className="chamfer-sm inline-flex items-center justify-center gap-1.5 border border-slate-700 bg-[#0a1426] py-2.5 text-xs sm:text-sm font-bold tracking-wide text-slate-200 transition-colors hover:bg-[#132342] hover:text-white"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>LIHAT PAPAN</span>
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="btn-start-round chamfer-sm inline-flex items-center justify-center gap-1.5 py-2.5 text-xs sm:text-sm font-extrabold tracking-wide text-white transition-all active:scale-[0.97]"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>LANJUT MAIN</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
