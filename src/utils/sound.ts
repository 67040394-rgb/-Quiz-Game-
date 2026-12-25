let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  delay = 0,
  type: OscillatorType = 'sine',
  peakGain = 0.06,
) {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playHintSound() {
  playTone(587.33, 0.12, 0, 'triangle', 0.05);
}

export function playCorrectSound() {
  playTone(523.25, 0.16, 0, 'sine', 0.06);
  playTone(659.25, 0.18, 0.07, 'sine', 0.06);
  playTone(783.99, 0.28, 0.14, 'sine', 0.065);
}

export function playWrongSound() {
  playTone(220, 0.12, 0, 'triangle', 0.05);
  playTone(185, 0.18, 0.09, 'triangle', 0.045);
}

export function playVictorySound() {
  playTone(523.25, 0.18, 0, 'sine', 0.06);
  playTone(659.25, 0.18, 0.09, 'sine', 0.06);
  playTone(783.99, 0.2, 0.18, 'sine', 0.065);
  playTone(1046.5, 0.42, 0.28, 'sine', 0.07);
}
