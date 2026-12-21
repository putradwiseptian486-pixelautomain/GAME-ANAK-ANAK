/**
 * Lightweight Web Audio API synthesizer for subtle luxury casino feedback.
 */

let audioCtx: AudioContext | null = null;
let muted = false;

export function setSoundMuted(value: boolean): void {
  muted = value;
}

function getContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignored until next user gesture
    });
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  endFrequency?: number
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMultiplierTick(level: number): void {
  const base = 420 + level * 70;
  playTone(base, 0.075, 'triangle', 0.055, 0, base * 1.12);
}

export function playRoundStart(): void {
  playTone(330, 0.12, 'triangle', 0.055, 0);
  playTone(495, 0.14, 'triangle', 0.055, 0.055);
  playTone(660, 0.2, 'sine', 0.065, 0.11);
}

export function playCoinChime(streak: number): void {
  const clamped = Math.min(streak, 12);
  const root = 580 + clamped * 38;
  playTone(root, 0.18, 'sine', 0.08, 0);
  playTone(root * 1.5, 0.26, 'triangle', 0.05, 0.045);
}

export function playBombBlast(): void {
  playTone(130, 0.42, 'sawtooth', 0.085, 0, 34);
  playTone(72, 0.5, 'triangle', 0.11, 0.01, 24);
  playTone(210, 0.18, 'square', 0.035, 0, 58);
}

export function playCashoutFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.34, 'triangle', 0.065, idx * 0.065);
  });
}

export function playWithdrawConfirm(): void {
  playTone(587.33, 0.16, 'sine', 0.065, 0);
  playTone(880, 0.28, 'sine', 0.065, 0.07);
}
