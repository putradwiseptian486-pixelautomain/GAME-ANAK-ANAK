import {
  BOMB_COUNT,
  ClaimRecord,
  GameState,
  INITIAL_BALANCE,
  MIN_BET,
  Multiplier,
  SAFE_COIN_COUNT,
  STORAGE_KEY,
  Tile,
  TopUpRecord,
  TOTAL_CELLS,
} from '../types/game';
import {
  validateBetAmount,
  validateTopUpAmount,
  validateWithdrawAmount,
} from '../utils/format';

/**
 * Generates an empty closed 6x6 board prior to the first round.
 */
export function createBlankBoard(): Tile[] {
  return Array.from({ length: TOTAL_CELLS }, (_, idx) => ({
    id: idx,
    content: 'coin',
    isOpen: false,
    pickedByPlayer: false,
  }));
}

/**
 * Uses Fisher-Yates shuffle to generate a random layout
 * of exactly SAFE_COIN_COUNT (28) coins and BOMB_COUNT (8) bombs across 36 tiles.
 */
export function createShuffledBoard(bombCount: number = BOMB_COUNT): Tile[] {
  const safeBombCount = Math.min(Math.max(1, bombCount), TOTAL_CELLS - 1);
  const contents: Array<'coin' | 'bomb'> = Array.from({ length: TOTAL_CELLS }, (_, idx) =>
    idx < safeBombCount ? 'bomb' : 'coin'
  );

  for (let i = contents.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = contents[i];
    contents[i] = contents[j];
    contents[j] = tmp;
  }

  return contents.map((content, id) => ({
    id,
    content,
    isOpen: false,
    pickedByPlayer: false,
  }));
}

/**
 * Reward for a single safe coin using the multiplier active for that pick.
 */
export function calculateCoinReward(bet: number, multiplier: Multiplier): number {
  return bet * multiplier;
}

/**
 * Advances the multiplier one step up (x1 -> x2 -> x3 -> x4 -> x5), capping at x5.
 */
export function getNextMultiplier(current: Multiplier): Multiplier {
  if (current >= 5) return 5;
  return (current + 1) as Multiplier;
}

interface PersistedSnapshot {
  balance: number;
  claimHistory: ClaimRecord[];
  topUpHistory: TopUpRecord[];
}

export function loadPersistedData(): PersistedSnapshot {
  if (typeof window === 'undefined') {
    return { balance: INITIAL_BALANCE, claimHistory: [], topUpHistory: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { balance: INITIAL_BALANCE, claimHistory: [], topUpHistory: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedSnapshot>;
    const balance =
      typeof parsed.balance === 'number' && Number.isFinite(parsed.balance) && parsed.balance >= 0
        ? Math.floor(parsed.balance)
        : INITIAL_BALANCE;
    const claimHistory = Array.isArray(parsed.claimHistory)
      ? parsed.claimHistory.filter(
          (item): item is ClaimRecord =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.amount === 'number' &&
            typeof item.remainingBalance === 'number' &&
            typeof item.createdAt === 'string'
        )
      : [];
    const topUpHistory = Array.isArray(parsed.topUpHistory)
      ? parsed.topUpHistory.filter(
          (item): item is TopUpRecord =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.amount === 'number' &&
            typeof item.newBalance === 'number' &&
            typeof item.createdAt === 'string'
        )
      : [];
    return { balance, claimHistory, topUpHistory };
  } catch {
    return { balance: INITIAL_BALANCE, claimHistory: [], topUpHistory: [] };
  }
}

export function savePersistedData(
  balance: number,
  claimHistory: ClaimRecord[],
  topUpHistory: TopUpRecord[]
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedSnapshot = {
      balance: Math.max(0, Math.floor(balance)),
      claimHistory: claimHistory.slice(0, 40),
      topUpHistory: topUpHistory.slice(0, 40),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function createInitialGameState(): GameState {
  const persisted = loadPersistedData();
  return {
    phase: 'IDLE',
    balance: persisted.balance,
    bet: MIN_BET,
    multiplier: 1,
    activeBet: MIN_BET,
    activeMultiplier: 1,
    tiles: createBlankBoard(),
    coinsFound: 0,
    currentWin: 0,
    roundSettled: false,
    lastOutcome: null,
    claimHistory: persisted.claimHistory,
    topUpHistory: persisted.topUpHistory,
    revealSeq: 0,
    roundNumber: 0,
    bombHitSeq: 0,
    balanceDelta: null,
    balancePulseSeq: 0,
  };
}

export type GameAction =
  | { type: 'SET_BET'; bet: number }
  | { type: 'START_AND_PICK_TILE'; tileId: number }
  | { type: 'RESET_BOARD_READY' }
  | { type: 'SELECT_TILE'; tileId: number }
  | { type: 'CLAIM_ROUND' }
  | { type: 'WITHDRAW_VIRTUAL'; amount: number; id: string; createdAt: string }
  | { type: 'TOPUP_VIRTUAL'; amount: number; id: string; createdAt: string }
  | { type: 'RESET_DEMO_BALANCE' }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'CLEAR_TOPUP_HISTORY' };

function revealAllTiles(tiles: Tile[]): Tile[] {
  return tiles.map((tile) => (tile.isOpen ? tile : { ...tile, isOpen: true }));
}

/**
 * Pure, atomic reducer enforcing every invariant:
 * - Exactly 8 bombs and 28 gold coins per shuffled board
 * - No tile can be opened twice within an active round
 * - No reward can be calculated or claimed twice
 * - Bet is deducted exactly once when starting a round
 * - Each safe coin automatically advances the active multiplier: x1 -> x2 -> x3 -> x4 -> x5
 * - Balance never drops below zero
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_BET': {
      if (state.phase === 'PLAYING') return state;
      const sanitized = Number.isFinite(action.bet) ? Math.max(0, Math.floor(action.bet)) : 0;
      return {
        ...state,
        bet: sanitized,
      };
    }

    case 'RESET_BOARD_READY': {
      if (state.phase === 'PLAYING') return state;
      return {
        ...state,
        phase: 'IDLE',
        tiles: createBlankBoard(),
        coinsFound: 0,
        currentWin: 0,
        activeMultiplier: state.multiplier,
        roundSettled: false,
        revealSeq: 0,
      };
    }

    case 'START_AND_PICK_TILE': {
      if (state.phase === 'PLAYING') return state;
      const validation = validateBetAmount(state.bet, state.balance);
      if (!validation.valid) return state;

      const freshBoard = createShuffledBoard(BOMB_COUNT);
      const picked = freshBoard.find((t) => t.id === action.tileId);
      if (!picked) return state;

      const nextBalance = Math.max(0, state.balance - state.bet);
      const activeBet = state.bet;
      const appliedMultiplier: Multiplier = 1;
      const nextRoundNumber = state.roundNumber + 1;

      if (picked.content === 'bomb') {
        const revealed = revealAllTiles(
          freshBoard.map((t) =>
            t.id === action.tileId
              ? { ...t, isOpen: true, pickedByPlayer: true, openedAtSeq: 1 }
              : t
          )
        );
        return {
          ...state,
          phase: 'GAME_OVER',
          balance: nextBalance,
          activeBet,
          activeMultiplier: state.multiplier,
          tiles: revealed,
          coinsFound: 0,
          currentWin: 0,
          roundSettled: true,
          revealSeq: 1,
          roundNumber: nextRoundNumber,
          bombHitSeq: state.bombHitSeq + 1,
          balanceDelta: 'down',
          balancePulseSeq: state.balancePulseSeq + 1,
          lastOutcome: {
            type: 'LOSS',
            amount: activeBet,
            coinsFound: 0,
            bet: activeBet,
            multiplier: appliedMultiplier,
          },
        };
      }

      // First coin found: award with starting multiplier, then auto-advance to next x!
      const firstReward = calculateCoinReward(activeBet, appliedMultiplier);
      const nextActiveMultiplier = getNextMultiplier(appliedMultiplier);
      const opened = freshBoard.map((t) =>
        t.id === action.tileId
          ? {
              ...t,
              isOpen: true,
              pickedByPlayer: true,
              rewardAwarded: firstReward,
              multiplierUsed: appliedMultiplier,
              openedAtSeq: 1,
            }
          : t
      );

      return {
        ...state,
        phase: 'PLAYING',
        balance: nextBalance,
        activeBet,
        activeMultiplier: nextActiveMultiplier,
        tiles: opened,
        coinsFound: 1,
        currentWin: firstReward,
        roundSettled: false,
        lastOutcome: null,
        revealSeq: 1,
        roundNumber: nextRoundNumber,
        balanceDelta: 'down',
        balancePulseSeq: state.balancePulseSeq + 1,
      };
    }

    case 'SELECT_TILE': {
      if (state.phase !== 'PLAYING' || state.roundSettled) return state;
      const target = state.tiles.find((t) => t.id === action.tileId);
      if (!target || target.isOpen) return state;

      const nextSeq = state.revealSeq + 1;

      if (target.content === 'bomb') {
        const updatedTiles = revealAllTiles(
          state.tiles.map((t) =>
            t.id === action.tileId
              ? { ...t, isOpen: true, pickedByPlayer: true, openedAtSeq: nextSeq }
              : t
          )
        );
        return {
          ...state,
          phase: 'GAME_OVER',
          tiles: updatedTiles,
          currentWin: 0,
          roundSettled: true,
          revealSeq: nextSeq,
          bombHitSeq: state.bombHitSeq + 1,
          lastOutcome: {
            type: 'LOSS',
            amount: state.activeBet,
            coinsFound: state.coinsFound,
            bet: state.activeBet,
            multiplier: state.activeMultiplier,
          },
        };
      }

      // Coin discovered: use current activeMultiplier, then automatically step up to next x!
      const appliedMultiplier = state.activeMultiplier;
      const rewardForTile = calculateCoinReward(state.activeBet, appliedMultiplier);
      const nextActiveMultiplier = getNextMultiplier(appliedMultiplier);
      const nextCoinsFound = state.coinsFound + 1;
      const nextTotalWin = state.currentWin + rewardForTile;

      const openedTiles = state.tiles.map((t) =>
        t.id === action.tileId
          ? {
              ...t,
              isOpen: true,
              pickedByPlayer: true,
              rewardAwarded: rewardForTile,
              multiplierUsed: appliedMultiplier,
              openedAtSeq: nextSeq,
            }
          : t
      );

      // Auto-claim if all 28 safe coins on the board have been discovered
      if (nextCoinsFound >= SAFE_COIN_COUNT) {
        return {
          ...state,
          phase: 'CASHED_OUT',
          balance: state.balance + nextTotalWin,
          activeMultiplier: appliedMultiplier,
          tiles: revealAllTiles(openedTiles),
          coinsFound: nextCoinsFound,
          currentWin: 0,
          roundSettled: true,
          revealSeq: nextSeq,
          lastOutcome: {
            type: 'WIN',
            amount: nextTotalWin,
            coinsFound: nextCoinsFound,
            bet: state.activeBet,
            multiplier: appliedMultiplier,
            autoClearedAll: true,
          },
          balanceDelta: 'up',
          balancePulseSeq: state.balancePulseSeq + 1,
        };
      }

      return {
        ...state,
        activeMultiplier: nextActiveMultiplier,
        tiles: openedTiles,
        coinsFound: nextCoinsFound,
        currentWin: nextTotalWin,
        revealSeq: nextSeq,
      };
    }

    case 'CLAIM_ROUND': {
      if (
        state.phase !== 'PLAYING' ||
        state.roundSettled ||
        state.coinsFound <= 0 ||
        state.currentWin <= 0
      ) {
        return state;
      }

      const rewardToClaim = state.currentWin;
      return {
        ...state,
        phase: 'CASHED_OUT',
        balance: state.balance + rewardToClaim,
        tiles: revealAllTiles(state.tiles),
        currentWin: 0,
        roundSettled: true,
        lastOutcome: {
          type: 'WIN',
          amount: rewardToClaim,
          coinsFound: state.coinsFound,
          bet: state.activeBet,
          multiplier: state.activeMultiplier,
        },
        balanceDelta: 'up',
        balancePulseSeq: state.balancePulseSeq + 1,
      };
    }

    case 'WITHDRAW_VIRTUAL': {
      const validation = validateWithdrawAmount(action.amount, state.balance);
      if (!validation.valid) return state;

      const remainingBalance = Math.max(0, state.balance - action.amount);
      const record: ClaimRecord = {
        id: action.id,
        amount: action.amount,
        remainingBalance,
        createdAt: action.createdAt,
      };

      return {
        ...state,
        balance: remainingBalance,
        claimHistory: [record, ...state.claimHistory],
        balanceDelta: 'down',
        balancePulseSeq: state.balancePulseSeq + 1,
      };
    }

    case 'TOPUP_VIRTUAL': {
      const validation = validateTopUpAmount(action.amount);
      if (!validation.valid) return state;

      const newBalance = state.balance + action.amount;
      const record: TopUpRecord = {
        id: action.id,
        amount: action.amount,
        newBalance,
        createdAt: action.createdAt,
      };

      return {
        ...state,
        balance: newBalance,
        topUpHistory: [record, ...state.topUpHistory],
        balanceDelta: 'up',
        balancePulseSeq: state.balancePulseSeq + 1,
      };
    }

    case 'RESET_DEMO_BALANCE': {
      if (state.phase === 'PLAYING') return state;
      return {
        ...state,
        balance: INITIAL_BALANCE,
        bet: MIN_BET,
        lastOutcome: null,
        balanceDelta: 'up',
        balancePulseSeq: state.balancePulseSeq + 1,
      };
    }

    case 'CLEAR_HISTORY': {
      return {
        ...state,
        claimHistory: [],
      };
    }

    case 'CLEAR_TOPUP_HISTORY': {
      return {
        ...state,
        topUpHistory: [],
      };
    }

    default:
      return state;
  }
}
