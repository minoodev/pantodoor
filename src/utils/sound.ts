// Synthesized Web Audio API sound effects + Escalating Tension Game-Show Music (100% offline)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicActive = false;

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (!val) {
      this.stopTensionMusic();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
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
    gain.gain.linearRampToValueAtTime(volume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.025);
  }

  private noiseHit(durationSec = 0.035, volume = 0.05): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  /**
   * Starts dynamic escalating game-show background music that grows faster & tenser
   * as remaining seconds approach zero (especially the final 30s and final 15s!).
   */
  public startTensionMusic(getState: () => {remaining: number; total: number}): void {
    this.stopTensionMusic();
    if (!this.enabled || typeof window === 'undefined') return;
    this.musicActive = true;
    this.musicStep = 0;

    const scheduleNext = () => {
      if (!this.musicActive || !this.enabled) return;

      const {remaining, total} = getState();
      const safeTotal = Math.max(1, total);
      const ratio = Math.max(0, Math.min(1, remaining / safeTotal));
      const step = this.musicStep++;

      // Determine urgency tier based on remaining seconds / ratio
      let stepMs = 460;
      let bassLine: number[];
      let leadLine: number[];
      let volScale = 0.055;

      if (remaining <= 10) {
        // RED ALERT! Heart-pounding final 10 seconds
        stepMs = 175;
        bassLine = [110, 110, 116.54, 110, 123.47, 116.54, 110, 103.83];
        leadLine = [587.33, 622.25, 659.25, 622.25, 698.46, 659.25, 622.25, 587.33];
        volScale = 0.095;
      } else if (remaining <= 25) {
        // HIGH DANGER! Urgent minor suspense
        stepMs = 240;
        bassLine = [110, 110, 130.81, 116.54, 110, 110, 146.83, 130.81];
        leadLine = [440, 0, 523.25, 493.88, 440, 0, 554.37, 523.25];
        volScale = 0.08;
      } else if (ratio <= 0.5) {
        // MID-GAME: Driving energetic game-show pulse
        stepMs = 340;
        bassLine = [130.81, 130.81, 164.81, 146.83, 130.81, 130.81, 196.0, 174.61];
        leadLine = [523.25, 0, 659.25, 587.33, 523.25, 0, 698.46, 659.25];
        volScale = 0.068;
      } else {
        // START: Playful groovy upbeat quiz-show loop
        stepMs = 440;
        bassLine = [146.83, 174.61, 196.0, 174.61, 146.83, 164.81, 196.0, 220.0];
        leadLine = [587.33, 0, 440, 523.25, 0, 587.33, 659.25, 0];
        volScale = 0.055;
      }

      const bass = bassLine[step % bassLine.length];
      const lead = leadLine[step % leadLine.length];

      // Warm bass thump
      this.tone(bass, (stepMs / 1000) * 0.72, remaining <= 25 ? 'sawtooth' : 'triangle', volScale);

      // Clockwork / shaker percussion
      if (step % 2 === 0 || remaining <= 15) {
        this.noiseHit(remaining <= 10 ? 0.032 : 0.025, remaining <= 10 ? 0.075 : 0.032);
      }

      // Melody / suspense stinger
      if (lead > 0 && (remaining <= 25 || step % 2 === 0)) {
        this.tone(
          lead,
          (stepMs / 1000) * 0.55,
          remaining <= 10 ? 'square' : 'sine',
          volScale * (remaining <= 10 ? 0.45 : 0.55)
        );
      }

      // Extra heartbeat ping in last 10 seconds
      if (remaining <= 10 && step % 2 === 0) {
        this.tone(1046.5, 0.055, 'sine', 0.09);
      }

      this.musicTimer = window.setTimeout(scheduleNext, stepMs);
    };

    scheduleNext();
  }

  public stopTensionMusic(): void {
    this.musicActive = false;
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playCorrect(): void {
    this.tone(523.25, 0.1, 'triangle', 0.18, 0);
    this.tone(659.25, 0.12, 'triangle', 0.18, 0.07);
    this.tone(783.99, 0.14, 'triangle', 0.19, 0.14);
    this.tone(1046.5, 0.25, 'triangle', 0.2, 0.2);
  }

  public playSkip(): void {
    this.tone(390, 0.11, 'sine', 0.12, 0, 250);
  }

  public playFoul(): void {
    this.tone(195, 0.16, 'sawtooth', 0.14, 0, 125);
    this.tone(145, 0.24, 'sawtooth', 0.13, 0.12, 85);
  }

  public playBombPenalty(): void {
    // Dramatic explosion + alarm buzzer at 00:00!
    this.noiseHit(0.45, 0.22);
    this.tone(240, 0.28, 'sawtooth', 0.18, 0, 75);
    this.tone(180, 0.35, 'square', 0.15, 0.14, 58);
    this.tone(110, 0.45, 'sawtooth', 0.16, 0.28, 45);
  }

  public playTick(urgent = false): void {
    this.tone(urgent ? 980 : 620, 0.055, 'sine', urgent ? 0.14 : 0.07, 0);
  }

  public playStart(): void {
    this.tone(440, 0.1, 'triangle', 0.15, 0);
    this.tone(587.33, 0.12, 'triangle', 0.16, 0.08);
    this.tone(783.99, 0.2, 'triangle', 0.18, 0.16);
  }

  public playTimeUp(): void {
    this.playBombPenalty();
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.tone(n, i === 4 ? 0.55 : 0.16, 'triangle', 0.18, i * 0.1);
    });
  }

  public playClick(): void {
    this.tone(540, 0.04, 'sine', 0.07, 0);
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
