export type Multiplier = 1 | 2 | 3 | 4 | 5;

export const MULTIPLIERS: readonly Multiplier[] = [1, 2, 3, 4, 5] as const;

export const GRID_COLS = 6;
export const GRID_ROWS = 6;
export const TOTAL_CELLS = GRID_COLS * GRID_ROWS; // 36
export const BOMB_COUNT = 8;
export const SAFE_COIN_COUNT = TOTAL_CELLS - BOMB_COUNT; // 28

export const INITIAL_BALANCE = 100_000;
export const MIN_BET = 600;
export const BET_STEP = 100;

export const MIN_TOPUP = 1_000;
export const MAX_TOPUP = 10_000_000;
export const TOPUP_PRESETS: readonly number[] = [50_000, 100_000, 250_000, 500_000] as const;

export const STORAGE_KEY = 'koin_kehidupan_state_v2';

export type TileContent = 'coin' | 'bomb';

export interface Tile {
  id: number;
  content: TileContent;
  isOpen: boolean;
  /** True when the player clicked this tile directly during the round */
  pickedByPlayer: boolean;
  /** Reward amount awarded at the moment this coin was opened */
  rewardAwarded?: number;
  /** Multiplier applied specifically to this coin */
  multiplierUsed?: Multiplier;
  /** Unique flip sequence number to trigger reveal animations */
  openedAtSeq?: number;
}

export type GamePhase = 'IDLE' | 'PLAYING' | 'CASHED_OUT' | 'GAME_OVER';

export interface ClaimRecord {
  id: string;
  amount: number;
  remainingBalance: number;
  createdAt: string;
}

export interface TopUpRecord {
  id: string;
  amount: number;
  newBalance: number;
  createdAt: string;
}

export interface RoundOutcome {
  type: 'WIN' | 'LOSS';
  amount: number;
  coinsFound: number;
  bet: number;
  multiplier: Multiplier;
  autoClearedAll?: boolean;
}

export interface GameState {
  phase: GamePhase;
  balance: number;
  /** Pending selected bet before starting a round */
  bet: number;
  /** Selected starting multiplier before a round */
  multiplier: Multiplier;
  /** Locked bet for the currently active/finished round */
  activeBet: number;
  /** Current auto-advancing multiplier inside the active round */
  activeMultiplier: Multiplier;
  tiles: Tile[];
  coinsFound: number;
  currentWin: number;
  roundSettled: boolean;
  lastOutcome: RoundOutcome | null;
  claimHistory: ClaimRecord[];
  topUpHistory: TopUpRecord[];
  revealSeq: number;
  roundNumber: number;
  bombHitSeq: number;
  balanceDelta: 'up' | 'down' | null;
  balancePulseSeq: number;
}

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}
