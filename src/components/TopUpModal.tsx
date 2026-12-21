import React, { useEffect, useState } from 'react';
import { History, PlusCircle, Trash2, X } from 'lucide-react';
import { MAX_TOPUP, MIN_TOPUP, TOPUP_PRESETS, TopUpRecord } from '../types/game';
import {
  formatRupiah,
  formatShortTimestamp,
  parseNumericInput,
  validateTopUpAmount,
} from '../utils/format';

interface TopUpModalProps {
  isOpen: boolean;
  balance: number;
  topUpHistory: TopUpRecord[];
  onClose: () => void;
  onConfirmTopUp: (amount: number) => void;
  onClearHistory: () => void;
}

export const TopUpModal: React.FC<TopUpModalProps> = ({
  isOpen,
  balance,
  topUpHistory,
  onClose,
  onConfirmTopUp,
  onClearHistory,
}) => {
  const [activeTab, setActiveTab] = useState<'topup' | 'riwayat'>('topup');
  const [rawAmount, setRawAmount] = useState<string>('100000');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab('topup');
      setRawAmount('100000');
      setError('');
    }
  }, [isOpen]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateTopUpAmount(parsedAmount);
    if (!check.valid) {
      setError(check.error || 'Jumlah top up tidak valid.');
      return;
    }
    onConfirmTopUp(parsedAmount);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#01040b]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="topup-modal-title"
      onClick={onClose}
    >
      <div
        className="gold-panel-border chamfer-panel anim-modal-enter w-full max-w-[460px] p-[2px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="chamfer-panel relative bg-[#050d1e]/98 p-5 sm:p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#3aa6ff]/25 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#3aa6ff]/50 bg-[#082452] text-[#7cd8ff] shadow-[0_0_14px_rgba(0,150,255,0.3)]">
                <PlusCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="topup-modal-title"
                  className="font-display text-xl font-extrabold tracking-wider text-[#88dcff]"
                >
                  TOP UP SALDO
                </h2>
                <p className="text-xs text-slate-400">
                  Isi ulang kredit virtual demo secara lokal
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal top up"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-700/70 bg-[#0b1830] text-slate-300 transition-colors hover:border-[#3aa6ff]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7cd8ff]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented tabs */}
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-slate-800/80 bg-[#030814] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('topup')}
              className={[
                'flex items-center justify-center gap-2 rounded-md py-2 text-xs font-bold tracking-wide transition-colors whitespace-nowrap',
                activeTab === 'topup'
                  ? 'bg-[#0b3e96] text-white shadow-[0_0_12px_rgba(0,148,255,0.4)]'
                  : 'text-slate-400 hover:text-white',
              ].join(' ')}
            >
              Tambah Saldo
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
              <span>Riwayat ({topUpHistory.length})</span>
            </button>
          </div>

          {activeTab === 'topup' ? (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="rounded-lg border border-[#3aa6ff]/25 bg-[#07142b]/80 px-4 py-3 text-center">
                <span className="text-xs text-slate-400">Saldo Kredit Virtual Saat Ini</span>
                <p className="mt-0.5 font-mono text-2xl font-bold text-white tabular-nums">
                  {formatRupiah(balance)}
                </p>
              </div>

              <div>
                <label
                  htmlFor="topup-amount-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Pilih atau Ketik Nominal Top Up Virtual
                </label>
                <div className="flex items-center rounded-lg border border-[#3aa6ff]/45 bg-[#030916] px-3 py-2.5 focus-within:border-[#7cd8ff] focus-within:ring-1 focus-within:ring-[#3aa6ff]/50">
                  <span className="mr-2 font-mono text-sm font-semibold text-[#7cd8ff] select-none">
                    Rp
                  </span>
                  <input
                    id="topup-amount-input"
                    type="text"
                    inputMode="numeric"
                    value={rawAmount ? parsedAmount.toLocaleString('id-ID') : ''}
                    onChange={(e) => {
                      const next = parseNumericInput(e.target.value);
                      setRawAmount(next > 0 ? String(next) : '');
                      setError('');
                    }}
                    placeholder="100.000"
                    className="w-full bg-transparent font-mono text-lg font-bold text-white outline-none tabular-nums placeholder:text-slate-600"
                  />
                </div>

                {/* Preset amounts */}
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TOPUP_PRESETS.map((preset) => {
                    const isSelected = parsedAmount === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setRawAmount(String(preset));
                          setError('');
                        }}
                        className={[
                          'rounded-md border py-2 text-[11px] font-bold transition-all tabular-nums whitespace-nowrap',
                          isSelected
                            ? 'border-[#7cd8ff] bg-[#0d3f96] text-white shadow-[0_0_12px_rgba(0,150,255,0.4)]'
                            : 'border-[#3aa6ff]/30 bg-[#081630] text-[#98dbff] hover:bg-[#102b59] hover:text-white',
                        ].join(' ')}
                      >
                        {formatRupiah(preset)}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-1.5 text-[11px] text-slate-400 tabular-nums">
                  Min {formatRupiah(MIN_TOPUP)} · Maks {formatRupiah(MAX_TOPUP)} per isi ulang
                </p>

                {error && (
                  <p className="mt-2 text-xs font-semibold text-[#ff9c80]" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#e8bc4e]/25 bg-[#120e04]/70 px-3.5 py-2 text-xs">
                <span className="text-slate-300">Perkiraan Saldo Akhir</span>
                <span className="font-mono font-bold text-[#ffe285] tabular-nums">
                  {formatRupiah(balance + (parsedAmount > 0 ? parsedAmount : 0))}
                </span>
              </div>

              <p className="text-[11px] leading-relaxed text-slate-400">
                Top up ini hanya menambah kredit virtual simulasi untuk bermain demo secara lokal. Tidak ada transaksi uang sungguhan, transfer bank, maupun dompet digital.
              </p>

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
                  className="btn-start-round chamfer-sm py-2.5 text-sm font-extrabold tracking-wider text-white transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ae0ff]"
                >
                  KONFIRMASI
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-4 space-y-3">
              {topUpHistory.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-700/80 bg-[#040a18] px-4 py-8 text-center">
                  <p className="text-sm font-medium text-slate-300">Belum ada riwayat top up</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Top up kredit virtual yang Anda konfirmasi akan tercatat di sini.
                  </p>
                </div>
              ) : (
                <>
                  <ul className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                    {topUpHistory.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#3aa6ff]/25 bg-[#071329]/85 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-bold text-[#7cd8ff] tabular-nums">
                            +{formatRupiah(item.amount)}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {formatShortTimestamp(item.createdAt)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[11px] text-slate-400">Saldo Akhir</p>
                          <p className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                            {formatRupiah(item.newBalance)}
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
