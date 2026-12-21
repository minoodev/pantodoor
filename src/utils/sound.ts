// Synthesized Web Audio API sound effects (works 100% offline with zero external audio files)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean): void {
    this.enabled = val;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delaySec = 0,
    freqEnd?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playCorrect(): void {
    this.tone(523.25, 0.11, 'triangle', 0.16, 0);
    this.tone(659.25, 0.12, 'triangle', 0.16, 0.08);
    this.tone(783.99, 0.22, 'triangle', 0.18, 0.16);
  }

  public playSkip(): void {
    this.tone(360, 0.12, 'sine', 0.11, 0, 260);
  }

  public playFoul(): void {
    this.tone(190, 0.16, 'sawtooth', 0.12, 0, 120);
    this.tone(150, 0.22, 'sawtooth', 0.1, 0.14, 95);
  }

  public playTick(urgent = false): void {
    this.tone(urgent ? 980 : 620, 0.055, 'sine', urgent ? 0.14 : 0.07, 0);
  }

  public playStart(): void {
    this.tone(440, 0.1, 'triangle', 0.13, 0);
    this.tone(587.33, 0.18, 'triangle', 0.15, 0.09);
  }

  public playTimeUp(): void {
    this.tone(480, 0.18, 'square', 0.1, 0, 320);
    this.tone(320, 0.28, 'square', 0.1, 0.18, 180);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, i === 3 ? 0.45 : 0.16, 'triangle', 0.16, i * 0.11);
    });
  }

  public playClick(): void {
    this.tone(520, 0.04, 'sine', 0.06, 0);
  }
}

export const soundEngine = new SoundEngine();

export function triggerHaptic(pattern: number | number[], enabled = true): void {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore on unsupported devices
  }
}
