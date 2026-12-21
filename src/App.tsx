import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CasinoBackdrop } from './components/CasinoBackdrop';
import { ControlPanels } from './components/ControlPanels';
import { GameBoard } from './components/GameBoard';
import { CrownCrestSvg } from './components/GameIcons';
import { MultiplierBar } from './components/MultiplierBar';
import { OutcomeModal } from './components/OutcomeModal';
import { ToastContainer } from './components/Toast';
import { TopUpModal } from './components/TopUpModal';
import { WithdrawModal } from './components/WithdrawModal';
import {
  calculateCoinReward,
  createInitialGameState,
  gameReducer,
  getNextMultiplier,
  savePersistedData,
} from './game/engine';
import {
  INITIAL_BALANCE,
  SAFE_COIN_COUNT,
  ToastMessage,
  ToastTone,
} from './types/game';
import { formatRupiah, validateBetAmount } from './utils/format';
import {
  playBombBlast,
  playCashoutFanfare,
  playCoinChime,
  playWithdrawConfirm,
  setSoundMuted,
} from './utils/sound';

export function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialGameState);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isOutcomeOpen, setIsOutcomeOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(0);
  const toastTimersRef = useRef<Map<number, number>>(new Map());
  const prevRoundRef = useRef(state.roundNumber);

  // Trigger audio and outcome modal when an instant first-click round begins via START_AND_PICK_TILE
  useEffect(() => {
    if (state.roundNumber > prevRoundRef.current) {
      prevRoundRef.current = state.roundNumber;
      if (state.phase === 'GAME_OVER') {
        playBombBlast();
        setIsOutcomeOpen(true);
      } else if (state.phase === 'PLAYING' && state.coinsFound === 1) {
        playCoinChime(1);
      }
    }
  }, [state.roundNumber, state.phase, state.coinsFound]);

  // Persist virtual balance, claim history, and top-up history locally
  useEffect(() => {
    savePersistedData(state.balance, state.claimHistory, state.topUpHistory);
  }, [state.balance, state.claimHistory, state.topUpHistory]);

  // Clean up toast timers on unmount
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: number) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, tone: ToastTone = 'info') => {
      toastIdRef.current += 1;
      const id = toastIdRef.current;
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      const timerId = window.setTimeout(() => {
        dismissToast(id);
      }, 3200);
      toastTimersRef.current.set(id, timerId);
    },
    [dismissToast]
  );

  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    setSoundMuted(next);
  };

  const handleChangeBet = (nextBet: number) => {
    if (state.phase === 'PLAYING') return;
    dispatch({ type: 'SET_BET', bet: nextBet });
  };

  const handleResetBoard = () => {
    if (state.phase === 'PLAYING') return;
    setIsOutcomeOpen(false);
    dispatch({ type: 'RESET_BOARD_READY' });
  };

  const handleSelectTile = (tileId: number) => {
    if (state.phase !== 'PLAYING') {
      const validation = validateBetAmount(state.bet, state.balance);
      if (!validation.valid) {
        pushToast(validation.error || 'Jumlah taruhan tidak valid.', 'error');
        return;
      }
      setIsOutcomeOpen(false);
      dispatch({ type: 'START_AND_PICK_TILE', tileId });
      return;
    }

    const target = state.tiles.find((t) => t.id === tileId);
    if (!target || target.isOpen) return;

    if (target.content === 'bomb') {
      playBombBlast();
      dispatch({ type: 'SELECT_TILE', tileId });
      setIsOutcomeOpen(true);
    } else {
      const nextCoins = state.coinsFound + 1;
      const coinReward = calculateCoinReward(state.activeBet, state.activeMultiplier);
      const nextWinTotal = state.currentWin + coinReward;
      const upcomingMultiplier = getNextMultiplier(state.activeMultiplier);

      playCoinChime(nextCoins);
      dispatch({ type: 'SELECT_TILE', tileId });

      if (nextCoins >= SAFE_COIN_COUNT) {
        playCashoutFanfare();
        setIsOutcomeOpen(true);
        pushToast(
          `Sapu bersih! Hadiah ${formatRupiah(nextWinTotal)} ditambahkan ke saldo.`,
          'success'
        );
      } else if (upcomingMultiplier > state.activeMultiplier) {
        pushToast(
          `Aman! Naik otomatis ke x${upcomingMultiplier} (+${formatRupiah(
            calculateCoinReward(state.activeBet, upcomingMultiplier)
          )}/koin).`,
          'success'
        );
      }
    }
  };

  const handleClaimRound = () => {
    if (
      state.phase !== 'PLAYING' ||
      state.coinsFound <= 0 ||
      state.currentWin <= 0 ||
      state.roundSettled
    ) {
      return;
    }
    const amount = state.currentWin;
    playCashoutFanfare();
    dispatch({ type: 'CLAIM_ROUND' });
    setIsOutcomeOpen(true);
    pushToast(`Berhasil mengklaim ${formatRupiah(amount)} ke saldo kredit virtual.`, 'success');
  };

  const handleConfirmWithdraw = (amount: number) => {
    const id = `klaim-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();
    playWithdrawConfirm();
    dispatch({ type: 'WITHDRAW_VIRTUAL', amount, id, createdAt });
    pushToast(
      `Klaim kredit virtual sebesar ${formatRupiah(amount)} berhasil dicatat secara lokal.`,
      'success'
    );
  };

  const handleConfirmTopUp = (amount: number) => {
    const id = `topup-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();
    playCashoutFanfare();
    dispatch({ type: 'TOPUP_VIRTUAL', amount, id, createdAt });
    pushToast(
      `Top up saldo virtual ${formatRupiah(amount)} berhasil ditambahkan.`,
      'success'
    );
  };

  const handleResetDemoBalance = () => {
    if (state.phase === 'PLAYING') {
      pushToast('Selesaikan ronde aktif sebelum mengisi ulang saldo demo.', 'warning');
      return;
    }
    dispatch({ type: 'RESET_DEMO_BALANCE' });
    pushToast(`Saldo demo telah diisi ulang ke ${formatRupiah(INITIAL_BALANCE)}.`, 'info');
  };

  const handleClearClaimHistory = () => {
    dispatch({ type: 'CLEAR_HISTORY' });
    pushToast('Riwayat klaim lokal telah dihapus.', 'info');
  };

  const handleClearTopUpHistory = () => {
    dispatch({ type: 'CLEAR_TOPUP_HISTORY' });
    pushToast('Riwayat top up lokal telah dihapus.', 'info');
  };

  const isPlaying = state.phase === 'PLAYING';

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden px-3 py-3 sm:px-4 sm:py-4">
      <CasinoBackdrop />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Centered luxury portrait cabinet frame for HP, Tablet, and Desktop */}
      <main className="relative mx-auto flex w-full max-w-[460px] flex-col items-center gap-3 rounded-[20px] border border-[#e8bc4e]/25 bg-[#020816]/60 px-3 py-3.5 shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(0,128,255,0.16)] backdrop-blur-sm sm:px-4 sm:py-4">
        {/* Corner sound toggle inside portrait frame */}
        <button
          type="button"
          onClick={toggleSound}
          aria-label={isMuted ? 'Aktifkan suara' : 'Matikan suara'}
          className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#e8bc4e]/40 bg-[#040b19]/90 text-[#ffe184] transition-colors hover:border-[#3aa6ff] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7cd8ff]"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {/* TOP — Crown crest, neon-blue metallic title, non-customizable auto x1-x5 bar */}
        <header className="flex w-full flex-col items-center text-center">
          <CrownCrestSvg className="h-7 w-12 drop-shadow-[0_0_12px_rgba(246,198,72,0.55)]" />

          <h1 className="title-neon-metal mt-0.5 text-[clamp(1.55rem,6.6vw,2.15rem)] font-black leading-[1.08] tracking-[0.05em] whitespace-nowrap">
            TAIEN MEMBERI
          </h1>

          <div className="mt-2 w-full">
            <MultiplierBar
              selected={isPlaying ? state.activeMultiplier : 1}
              bet={isPlaying ? state.activeBet : state.bet}
              isPlaying={isPlaying}
            />
          </div>
        </header>

        {/* CENTER — 6x6 Metallic Gold Board */}
        <section className="w-full" aria-label="Area papan permainan">
          <GameBoard
            tiles={state.tiles}
            phase={state.phase}
            bombHitSeq={state.bombHitSeq}
            onSelectTile={handleSelectTile}
          />
        </section>

        {/* BOTTOM — Compact Portrait Controls */}
        <section className="w-full" aria-label="Panel informasi dan kontrol permainan">
          <ControlPanels
            phase={state.phase}
            balance={state.balance}
            balanceDelta={state.balanceDelta}
            balancePulseSeq={state.balancePulseSeq}
            bet={state.bet}
            activeBet={state.activeBet}
            activeMultiplier={state.activeMultiplier}
            coinsFound={state.coinsFound}
            currentWin={state.currentWin}
            onChangeBet={handleChangeBet}
            onInvalidInput={(msg) => pushToast(msg, 'error')}
            onResetBoard={handleResetBoard}
            onClaimRound={handleClaimRound}
            onOpenWithdraw={() => setIsWithdrawOpen(true)}
            onOpenTopUp={() => setIsTopUpOpen(true)}
          />
        </section>
      </main>

      {/* Modals */}
      <TopUpModal
        isOpen={isTopUpOpen}
        balance={state.balance}
        topUpHistory={state.topUpHistory}
        onClose={() => setIsTopUpOpen(false)}
        onConfirmTopUp={handleConfirmTopUp}
        onClearHistory={handleClearTopUpHistory}
      />

      <WithdrawModal
        isOpen={isWithdrawOpen}
        balance={state.balance}
        isPlaying={isPlaying}
        claimHistory={state.claimHistory}
        onClose={() => setIsWithdrawOpen(false)}
        onConfirmWithdraw={handleConfirmWithdraw}
        onResetDemoBalance={handleResetDemoBalance}
        onClearHistory={handleClearClaimHistory}
      />

      <OutcomeModal
        outcome={state.lastOutcome}
        isOpen={isOutcomeOpen}
        onDismiss={() => setIsOutcomeOpen(false)}
        onPlayAgain={handleResetBoard}
      />
    </div>
  );
}

export default App;
