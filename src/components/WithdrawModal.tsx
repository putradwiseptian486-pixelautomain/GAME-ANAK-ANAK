import React, { useEffect, useState } from 'react';
import { History, RotateCcw, Trash2, X } from 'lucide-react';
import { ClaimRecord, INITIAL_BALANCE } from '../types/game';
import {
  formatRupiah,
  formatShortTimestamp,
  parseNumericInput,
  validateWithdrawAmount,
} from '../utils/format';
import { WalletGoldSvg } from './GameIcons';

interface WithdrawModalProps {
  isOpen: boolean;
  balance: number;
  isPlaying: boolean;
  claimHistory: ClaimRecord[];
  onClose: () => void;
  onConfirmWithdraw: (amount: number) => void;
  onResetDemoBalance: () => void;
  onClearHistory: () => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  balance,
  isPlaying,
  claimHistory,
  onClose,
  onConfirmWithdraw,
  onResetDemoBalance,
  onClearHistory,
}) => {
  const [activeTab, setActiveTab] = useState<'klaim' | 'riwayat'>('klaim');
  const [rawAmount, setRawAmount] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab('klaim');
      setRawAmount(balance > 0 ? String(balance) : '');
      setError('');
    }
  }, [isOpen, balance]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedAmount = parseNumericInput(rawAmount);

  const handleSetPercent = (fraction: number) => {
    const val = Math.floor(balance * fraction);
    setRawAmount(val > 0 ? String(val) : '');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateWithdrawAmount(parsedAmount, balance);
    if (!check.valid) {
      setError(check.error || 'Jumlah klaim tidak valid.');
      return;
    }
    onConfirmWithdraw(parsedAmount);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#01040b]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="withdraw-modal-title"
      onClick={onClose}
    >
      <div
        className="gold-panel-border chamfer-panel anim-modal-enter w-full max-w-[460px] p-[2px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="chamfer-panel relative bg-[#050d1e]/98 p-5 sm:p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#e8bc4e]/20 pb-4">
            <div className="flex items-center gap-3">
              <WalletGoldSvg className="h-8 w-8 shrink-0" />
              <div>
                <h2
                  id="withdraw-modal-title"
                  className="font-display text-xl font-extrabold tracking-wider text-[#ffe184]"
                >
                  TARIK SALDO
                </h2>
                <p className="text-xs text-slate-400">
                  Simulasi klaim kredit virtual lokal
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-700/70 bg-[#0b1830] text-slate-300 transition-colors hover:border-[#3aa6ff]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7cd8ff]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented tabs */}
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-[#030814] p-1 border border-slate-800/80">
            <button
              type="button"
              onClick={() => setActiveTab('klaim')}
              className={[
                'flex items-center justify-center gap-2 rounded-md py-2 text-xs font-bold tracking-wide transition-colors whitespace-nowrap',
                activeTab === 'klaim'
                  ? 'bg-[#0b3e96] text-white shadow-[0_0_12px_rgba(0,148,255,0.4)]'
                  : 'text-slate-400 hover:text-white',
              ].join(' ')}
            >
              Klaim Virtual
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('riwayat')}
              className={[
                'flex items-center justify-center gap-2 rounded-md py-2 text-xs font-bold tracking-wide transition-colors whitespace-nowrap',
                activeTab === 'riwayat'
                  ? 'bg-[#0b3e96] text-white shadow-[0_0_12px_rgba(0,148,255,0.4)]'
                  : 'text-slate-400 hover:text-white',
              ].join(' ')}
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Riwayat ({claimHistory.length})</span>
            </button>
          </div>

          {activeTab === 'klaim' ? (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Current balance summary */}
              <div className="rounded-lg border border-[#3aa6ff]/25 bg-[#07142b]/80 px-4 py-3 text-center">
                <span className="text-xs text-slate-400">Saldo Kredit Virtual Saat Ini</span>
                <p className="mt-0.5 font-mono text-2xl font-bold text-white tabular-nums">
                  {formatRupiah(balance)}
                </p>
              </div>

              {/* Claim input */}
              <div>
                <label
                  htmlFor="withdraw-amount-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Jumlah Kredit Virtual yang Ingin Diklaim
                </label>
                <div className="flex items-center rounded-lg border border-[#e8bc4e]/45 bg-[#030916] px-3 py-2.5 focus-within:border-[#3aa6ff] focus-within:ring-1 focus-within:ring-[#3aa6ff]/50">
                  <span className="mr-2 font-mono text-sm font-semibold text-[#f2ca63] select-none">
                    Rp
                  </span>
                  <input
                    id="withdraw-amount-input"
                    type="text"
                    inputMode="numeric"
                    value={rawAmount ? parsedAmount.toLocaleString('id-ID') : ''}
                    onChange={(e) => {
                      const next = parseNumericInput(e.target.value);
                      setRawAmount(next > 0 ? String(next) : '');
                      setError('');
                    }}
                    placeholder="0"
                    className="w-full bg-transparent font-mono text-lg font-bold text-white outline-none tabular-nums placeholder:text-slate-600"
                  />
                </div>

                {/* Quick presets */}
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { label: '25%', frac: 0.25 },
                    { label: '50%', frac: 0.5 },
                    { label: 'Semua', frac: 1 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={balance <= 0}
                      onClick={() => handleSetPercent(preset.frac)}
                      className="rounded-md border border-[#3aa6ff]/30 bg-[#081630] py-1.5 text-xs font-semibold text-[#98dbff] transition-colors hover:bg-[#102b59] hover:text-white disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {error && (
                  <p className="mt-2 text-xs font-semibold text-[#ff9c80]" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-slate-400">
                Fitur ini hanya simulasi klaim kredit virtual untuk versi demo dan tersimpan secara lokal di perangkat Anda. Tidak terhubung dengan pembayaran, rekening bank, atau uang sungguhan.
              </p>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="chamfer-sm border border-slate-700 bg-[#0a1426] py-2.5 text-sm font-bold tracking-wider text-slate-200 transition-colors hover:bg-[#132342] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  BATAL
                </button>
                <button
                  type="submit"
                  disabled={balance <= 0}
                  className="btn-cashout-active chamfer-sm py-2.5 text-sm font-extrabold tracking-wider text-[#1a0f02] transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe394]"
                >
                  KONFIRMASI
                </button>
              </div>

              {/* Demo refill shortcut when balance is depleted and no round is running */}
              {!isPlaying && balance < INITIAL_BALANCE && (
                <div className="border-t border-slate-800/80 pt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoBalance();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7cd8ff] hover:text-[#bfeaff] transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Isi Ulang Saldo Demo ({formatRupiah(INITIAL_BALANCE)})</span>
                  </button>
                </div>
              )}
            </form>
          ) : (
            <div className="mt-4 space-y-3">
              {claimHistory.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-700/80 bg-[#040a18] px-4 py-8 text-center">
                  <p className="text-sm font-medium text-slate-300">Belum ada riwayat klaim</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Klaim kredit virtual yang Anda konfirmasi akan tercatat di sini.
                  </p>
                </div>
              ) : (
                <>
                  <ul className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                    {claimHistory.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#e8bc4e]/20 bg-[#071329]/85 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-bold text-[#ffe285] tabular-nums">
                            {formatRupiah(item.amount)}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {formatShortTimestamp(item.createdAt)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[11px] text-slate-400">Sisa Saldo</p>
                          <p className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                            {formatRupiah(item.remainingBalance)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onClearHistory}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-[#ff9c80] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hapus Riwayat</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
