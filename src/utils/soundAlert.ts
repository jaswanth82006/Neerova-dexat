import type { SafetyState } from './waterQuality';

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) {
    audioContext = new AudioCtx();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

export function playStateAlertSound(state: SafetyState, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, duration: number, type: OscillatorType) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.08, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (state === 'safe') {
      playTone(587.33, 0, 0.14, 'sine'); // D5
      playTone(880.0, 0.1, 0.2, 'sine'); // A5
    } else if (state === 'filtering') {
      playTone(440.0, 0, 0.16, 'triangle'); // A4
      playTone(523.25, 0.16, 0.18, 'triangle'); // C5
    } else {
      // Distinct urgent two-tone alert for unsafe water
      playTone(698.46, 0, 0.15, 'sawtooth');
      playTone(523.25, 0.18, 0.15, 'sawtooth');
      playTone(698.46, 0.36, 0.2, 'sawtooth');
    }
  } catch {
    // Ignore audio context blocks in restricted environments
  }
}
