import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, PlusCircle } from 'lucide-react';
import {
  BET_STEP,
  BOMB_COUNT,
  GamePhase,
  MIN_BET,
  Multiplier,
  SAFE_COIN_COUNT,
} from '../types/game';
import { formatRupiah, parseNumericInput, validateBetAmount } from '../utils/format';
import { WalletGoldSvg } from './GameIcons';

interface ControlPanelsProps {
  phase: GamePhase;
  balance: number;
  balanceDelta: 'up' | 'down' | null;
  balancePulseSeq: number;
  bet: number;
  activeBet: number;
  activeMultiplier: Multiplier;
  coinsFound: number;
  currentWin: number;
  onChangeBet: (nextBet: number) => void;
  onInvalidInput: (message: string) => void;
  onResetBoard: () => void;
  onClaimRound: () => void;
  onOpenWithdraw: () => void;
  onOpenTopUp: () => void;
}

export const ControlPanels: React.FC<ControlPanelsProps> = ({
  phase,
  balance,
  balanceDelta,
  balancePulseSeq,
  bet,
  activeBet,
  activeMultiplier,
  coinsFound,
  currentWin,
  onChangeBet,
  onInvalidInput,
  onResetBoard,
  onClaimRound,
  onOpenWithdraw,
  onOpenTopUp,
}) => {
  const isPlaying = phase === 'PLAYING';
  const [inputValue, setInputValue] = useState<string>(String(bet));
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setInputValue(String(isPlaying ? activeBet : bet));
    }
  }, [bet, activeBet, isPlaying, isEditing]);

  const maxAllowedBet = Math.floor(balance / BET_STEP) * BET_STEP;
  const STEP_BUTTON = 1_000;

  const handleDecrease = () => {
    if (isPlaying) return;
    if (bet <= MIN_BET) {
      onInvalidInput(`Taruhan minimum adalah ${formatRupiah(MIN_BET)}.`);
      return;
    }
    onChangeBet(Math.max(MIN_BET, bet - STEP_BUTTON));
  };

  const handleIncrease = () => {
    if (isPlaying) return;
    const next = bet < MIN_BET ? MIN_BET : bet + STEP_BUTTON;
    if (next > balance) {
      onInvalidInput(`Taruhan tidak boleh melebihi saldo (${formatRupiah(balance)}).`);
      return;
    }
    onChangeBet(next);
  };

  const handleAddBet = (delta: number) => {
    if (isPlaying) return;
    if (maxAllowedBet < MIN_BET) {
      onInvalidInput(`Saldo tidak mencukupi untuk taruhan minimum ${formatRupiah(MIN_BET)}.`);
      return;
    }
    const current = bet >= MIN_BET ? Math.floor(bet / BET_STEP) * BET_STEP : 0;
    const next = current + delta;
    if (next > maxAllowedBet) {
      onChangeBet(maxAllowedBet);
      onInvalidInput(`Taruhan disesuaikan ke maksimum saldo (${formatRupiah(maxAllowedBet)}).`);
      return;
    }
    onChangeBet(Math.max(MIN_BET, next));
  };

  const handleSetMaxBet = () => {
    if (isPlaying) return;
    if (maxAllowedBet < MIN_BET) {
      onInvalidInput(`Saldo tidak mencukupi untuk taruhan minimum ${formatRupiah(MIN_BET)}.`);
      return;
    }
    onChangeBet(maxAllowedBet);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isPlaying) return;
    const raw = e.target.value;
    setInputValue(raw);
    const parsed = parseNumericInput(raw);
    onChangeBet(parsed);
  };

  const handleInputBlur = () => {
    setIsEditing(false);
    if (isPlaying) return;
    const parsed = parseNumericInput(inputValue);
    const check = validateBetAmount(parsed, balance);
    if (!check.valid && check.error) {
      onInvalidInput(check.error);
    }
    setInputValue(String(parsed));
  };

  const displayedBet = isPlaying ? activeBet : bet;
  const displayedMultiplier: Multiplier = isPlaying ? activeMultiplier : 1;
  const nextCoinReward = displayedBet * displayedMultiplier;
  const betValidation = validateBetAmount(bet, balance);
  const canClaim = isPlaying && coinsFound > 0;

  return (
    <div className="w-full space-y-2.5">
      {/* Compact status + claim strip */}
      <div className="flex items-center justify-between gap-2 px-0.5 text-[11px] sm:text-xs text-slate-300/90 tabular-nums">
        <div className="flex items-center gap-1.5 min-w-0">
          <span>{isPlaying ? `${coinsFound}/${SAFE_COIN_COUNT} Koin` : `${SAFE_COIN_COUNT} Koin`}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>{BOMB_COUNT} Bom</span>
        </div>

        {!isPlaying ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-semibold text-[#8ed8ff]">Klik kotak untuk main</span>
            {phase !== 'IDLE' && (
              <button
                type="button"
                onClick={onResetBoard}
                className="rounded border border-[#3aa6ff]/45 bg-[#081630] px-2 py-0.5 text-[10px] font-bold text-[#9cdbff] hover:border-[#3aa6ff] hover:text-white whitespace-nowrap"
              >
                Tutup
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={!canClaim}
            onClick={onClaimRound}
            className={[
              'chamfer-sm flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold tracking-wide transition-all duration-150 whitespace-nowrap active:scale-[0.97]',
              canClaim
                ? 'btn-cashout-active text-[#1b1002]'
                : 'bg-[#0a1428] border border-slate-700/80 text-slate-400 cursor-not-allowed',
            ].join(' ')}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
            <span>{canClaim ? `KLAIM ${formatRupiah(currentWin)}` : 'PILIH KOTAK'}</span>
          </button>
        )}
      </div>

      {/* Portrait Info Grid: SALDO + MENANG side-by-side, TARUHAN full-width right beneath */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* SALDO */}
        <div className="gold-panel-border chamfer-panel p-[1.5px]">
          <div className="chamfer-panel flex h-full flex-col items-center justify-center bg-[#040a17]/95 px-2.5 py-2.5 text-center backdrop-blur-md">
            <span className="font-display text-[11px] font-bold tracking-[0.14em] text-[#f2ca63]">
              SALDO
            </span>
            <p
              key={balancePulseSeq}
              className={[
                'mt-0.5 font-mono text-base sm:text-lg font-bold tracking-tight text-white tabular-nums leading-tight',
                balanceDelta === 'up' && balancePulseSeq > 0 ? 'anim-value-up' : '',
                balanceDelta === 'down' && balancePulseSeq > 0 ? 'anim-value-down' : '',
              ].join(' ')}
            >
              {formatRupiah(balance)}
            </p>
          </div>
        </div>

        {/* MENANG */}
        <div className="gold-panel-border chamfer-panel p-[1.5px]">
          <div className="chamfer-panel flex h-full flex-col items-center justify-center bg-[#040a17]/95 px-2.5 py-2.5 text-center backdrop-blur-md">
            <span className="font-display text-[11px] font-bold tracking-[0.14em] text-[#f2ca63]">
              MENANG
            </span>
            <p
              key={currentWin}
              className={[
                'mt-0.5 font-mono text-base sm:text-lg font-bold tracking-tight tabular-nums leading-tight',
                currentWin > 0 ? 'text-[#ffe48a] anim-value-up' : 'text-white',
              ].join(' ')}
            >
              {formatRupiah(currentWin)}
            </p>
            <span className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
              {isPlaying
                ? `Berikutnya x${activeMultiplier}`
                : `x1 · +${formatRupiah(nextCoinReward)}`}
            </span>
          </div>
        </div>

        {/* TARUHAN (full width for generous touch targets) */}
        <div className="col-span-2 gold-panel-border chamfer-panel p-[1.5px]">
          <div className="chamfer-panel flex flex-col items-center justify-center bg-[#040a17]/95 px-3 py-2.5 text-center backdrop-blur-md">
            <div className="flex w-full items-center justify-between gap-2 mb-1">
              <span className="font-display text-[11px] font-bold tracking-[0.14em] text-[#f2ca63]">
                TARUHAN
              </span>
              <span
                className={[
                  'text-[10px] tabular-nums',
                  !isPlaying && !betValidation.valid ? 'text-[#ff9c80] font-semibold' : 'text-slate-400',
                ].join(' ')}
              >
                {!isPlaying && !betValidation.valid
                  ? betValidation.error
                  : `Min ${formatRupiah(MIN_BET)} · Tanpa batas maks`}
              </span>
            </div>

            <div className="flex w-full items-center justify-between gap-2">
              <button
                type="button"
                disabled={isPlaying || bet <= MIN_BET}
                onClick={handleDecrease}
                aria-label="Kurangi taruhan"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e8bc4e]/90 bg-[#0b162c] text-[#ffe184] transition-all duration-150 hover:bg-[#162b52] hover:border-[#fff0b3] active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78d6ff]"
              >
                <Minus className="h-4 w-4 stroke-[2.6]" aria-hidden="true" />
              </button>

              <div className="relative flex min-w-0 flex-1 items-center justify-center rounded-md border border-[#3aa6ff]/30 bg-[#071124] px-2.5 py-1 focus-within:border-[#3aa6ff] focus-within:ring-1 focus-within:ring-[#3aa6ff]/50">
                <span className="mr-1 font-mono text-xs font-semibold text-slate-400 select-none">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  disabled={isPlaying}
                  value={isEditing ? inputValue : displayedBet.toLocaleString('id-ID')}
                  onFocus={() => {
                    if (isPlaying) return;
                    setIsEditing(true);
                    setInputValue(String(bet));
                  }}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                  aria-label="Jumlah taruhan dalam Rupiah virtual"
                  className="w-full min-w-0 bg-transparent text-center font-mono text-base sm:text-lg font-bold text-white outline-none tabular-nums disabled:opacity-70"
                />
              </div>

              <button
                type="button"
                disabled={isPlaying || bet >= maxAllowedBet}
                onClick={handleIncrease}
                aria-label="Tambah taruhan"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e8bc4e]/90 bg-[#0b162c] text-[#ffe184] transition-all duration-150 hover:bg-[#162b52] hover:border-[#fff0b3] active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78d6ff]"
              >
                <Plus className="h-4 w-4 stroke-[2.6]" aria-hidden="true" />
              </button>
            </div>

            {/* Quick-add bet buttons */}
            <div className="mt-2 grid w-full grid-cols-4 gap-1.5">
              {[
                { label: '+1K', delta: 1_000 },
                { label: '+5K', delta: 5_000 },
                { label: '+10K', delta: 10_000 },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={isPlaying || bet >= maxAllowedBet}
                  onClick={() => handleAddBet(item.delta)}
                  className="rounded border border-[#3aa6ff]/30 bg-[#07142b] py-1 text-[11px] font-bold tracking-wide text-[#9cdbff] transition-colors hover:border-[#3aa6ff]/70 hover:bg-[#0f2954] hover:text-white active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                disabled={isPlaying || maxAllowedBet < MIN_BET || bet === maxAllowedBet}
                onClick={handleSetMaxBet}
                className="rounded border border-[#e8bc4e]/45 bg-[#1b1404] py-1 text-[11px] font-bold tracking-wide text-[#ffe082] transition-colors hover:border-[#ffe082] hover:bg-[#2c2106] hover:text-white active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
              >
                MAX
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Row: TOP UP SALDO + TARIK SALDO */}
      <div className="grid grid-cols-2 gap-2 pt-0.5">
        <button
          type="button"
          onClick={onOpenTopUp}
          className="btn-start-round chamfer-box group flex h-[48px] w-full items-center justify-center gap-2 px-3 text-white transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ae0ff]"
        >
          <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" aria-hidden="true" />
          <span className="font-display text-xs sm:text-sm font-black tracking-[0.06em] whitespace-nowrap">
            TOP UP
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenWithdraw}
          className="withdraw-cta-outer chamfer-box group relative w-full p-[2px] transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ae0ff]"
        >
          <span className="withdraw-cta-inner chamfer-box flex h-[44px] w-full items-center justify-center gap-2 px-3 transition-colors duration-200">
            <WalletGoldSvg className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
            <span className="font-display text-xs sm:text-sm font-black tracking-[0.06em] text-[#ffe17d] drop-shadow-[0_2px_8px_rgba(246,198,72,0.45)] whitespace-nowrap">
              TARIK SALDO
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};
