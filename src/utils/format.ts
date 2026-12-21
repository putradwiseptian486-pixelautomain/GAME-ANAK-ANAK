import { BET_STEP, MAX_TOPUP, MIN_BET, MIN_TOPUP } from '../types/game';

/**
 * Formats an integer amount into Indonesian Rupiah virtual credit string.
 * Example: 100000 -> "Rp. 100.000"
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  return `Rp. ${safe.toLocaleString('id-ID')}`;
}

/**
 * Strips non-digit characters and parses into a safe non-negative integer.
 */
export function parseNumericInput(raw: string): number {
  const digits = raw.replace(/\D+/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateBetAmount(bet: number, balance: number): ValidationResult {
  if (!Number.isInteger(bet) || bet <= 0) {
    return {
      valid: false,
      error: 'Masukkan jumlah taruhan yang valid.',
    };
  }
  if (bet < MIN_BET) {
    return {
      valid: false,
      error: `Taruhan minimum adalah ${formatRupiah(MIN_BET)}.`,
    };
  }
  if (bet % BET_STEP !== 0) {
    return {
      valid: false,
      error: `Taruhan harus kelipatan ${formatRupiah(BET_STEP)}.`,
    };
  }
  if (bet > balance) {
    return {
      valid: false,
      error: `Saldo tidak mencukupi. Maksimum ${formatRupiah(balance)}.`,
    };
  }
  return { valid: true };
}

export function validateWithdrawAmount(amount: number, balance: number): ValidationResult {
  if (balance <= 0) {
    return {
      valid: false,
      error: 'Saldo kredit virtual Anda saat ini kosong.',
    };
  }
  if (!Number.isInteger(amount) || amount <= 0) {
    return {
      valid: false,
      error: 'Masukkan jumlah kredit virtual yang ingin diklaim.',
    };
  }
  if (amount > balance) {
    return {
      valid: false,
      error: `Jumlah klaim tidak boleh melebihi saldo (${formatRupiah(balance)}).`,
    };
  }
  return { valid: true };
}

export function validateTopUpAmount(amount: number): ValidationResult {
  if (!Number.isInteger(amount) || amount <= 0) {
    return {
      valid: false,
      error: 'Masukkan jumlah top up kredit virtual yang valid.',
    };
  }
  if (amount < MIN_TOPUP) {
    return {
      valid: false,
      error: `Minimum top up adalah ${formatRupiah(MIN_TOPUP)}.`,
    };
  }
  if (amount > MAX_TOPUP) {
    return {
      valid: false,
      error: `Maksimum top up sekali transaksi adalah ${formatRupiah(MAX_TOPUP)}.`,
    };
  }
  return { valid: true };
}

export function formatShortTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
