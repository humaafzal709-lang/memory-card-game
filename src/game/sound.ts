let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
  endFrequency?: number
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function playFlipSound(muted: boolean) {
  if (muted) return;
  playTone(520, 0.075, 'triangle', 0.08, 0, 680);
}

export function playMatchSound(muted: boolean, streak: number) {
  if (muted) return;
  const semitoneBoost = Math.min(streak - 1, 5) * 35;
  playTone(523.25 + semitoneBoost, 0.16, 'sine', 0.1, 0);
  playTone(659.25 + semitoneBoost, 0.18, 'sine', 0.1, 0.08);
  playTone(783.99 + semitoneBoost, 0.24, 'triangle', 0.085, 0.16);
}

export function playMismatchSound(muted: boolean) {
  if (muted) return;
  playTone(250, 0.11, 'sine', 0.065, 0, 210);
  playTone(195, 0.14, 'sine', 0.06, 0.09, 165);
}

export function playVictorySound(muted: boolean) {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, idx === notes.length - 1 ? 0.52 : 0.18, 'triangle', 0.1, idx * 0.11);
  });
}

export function playRestartSound(muted: boolean) {
  if (muted) return;
  playTone(440, 0.07, 'sine', 0.06, 0, 560);
  playTone(560, 0.09, 'sine', 0.055, 0.06, 660);
}
