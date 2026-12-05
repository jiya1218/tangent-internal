'use client';

/**
 * Zero-dependency Web Audio API sound synthesizer tailored for TangentCore.
 * Produces warm studio chimes, subtle mechanical typewriter taps, paper-glide
 * transitions, and weighted stamp impacts—without external audio files.
 */

const STORAGE_KEY = 'tc-sound-enabled';

class TangentSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private initializedPref = false;

  private readPreference(): boolean {
    if (this.initializedPref) return this.enabled;
    this.initializedPref = true;
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === '0') this.enabled = false;
      } catch {
        // Ignore storage restrictions
      }
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.readPreference();
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    this.initializedPref = true;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  public isUnlocked(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public async tryUnlock(): Promise<boolean> {
    const ctx = this.getContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    return ctx.state === 'running';
  }

  public onStateChange(callback: (running: boolean) => void): () => void {
    const ctx = this.getContext();
    if (!ctx) return () => {};
    const handler = () => callback(ctx.state === 'running');
    ctx.addEventListener('statechange', handler);
    return () => ctx.removeEventListener('statechange', handler);
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Warm Burnished Gold opening chord (Dmaj9 harmonic bloom) played on website open / unlock.
   */
  public playStartupChime(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(3600, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 1.35);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 0.045);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    filter.connect(master);
    master.connect(ctx.destination);

    // D4, A4, E5, F#5 gentle staggered harmonic bloom
    const notes = [
      { freq: 293.66, delay: 0.0, type: 'triangle' as OscillatorType, peak: 0.34 },
      { freq: 440.0, delay: 0.055, type: 'sine' as OscillatorType, peak: 0.28 },
      { freq: 659.25, delay: 0.11, type: 'sine' as OscillatorType, peak: 0.22 },
      { freq: 739.99, delay: 0.165, type: 'sine' as OscillatorType, peak: 0.16 },
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + n.delay;

      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(n.peak, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

      osc.connect(gain);
      gain.connect(filter);

      osc.start(start);
      osc.stop(start + 1.2);
    }
  }

  /**
   * Whisper-soft mechanical typewriter tap synced to hero intro typing.
   */
  public playTypeClick(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    // Tactile transient noise burst
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200 * jitter, now);
    bp.Q.setValueAtTime(2.6, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.045, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.025);

    // Subtle keybody thock
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.024);

    oGain.gain.setValueAtTime(0.032, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  /**
   * Soft filtered paper-glide swoosh when the hero greeting docks into the header rule.
   */
  public playDockWhoosh(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(1150, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.34);
    filter.Q.setValueAtTime(1.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 0.38);
  }

  /**
   * Crisp rubber-stamp impact when the TangentCore verification seal presses down.
   */
  public playStampThump(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Low weighted paper thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.095);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);

    // Dry stamp pad contact transient
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.055, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.035);
  }

  /**
   * Subtle crisp UI micro-tick.
   */
  public playUiTick(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.018);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.024);
  }

  /**
   * Soft crystalline bubble chime when an AI visibility signal surfaces over a person.
   */
  public playSignalPop(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(810, now + 0.07);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /**
   * Warm golden pluck + air shimmer when TangentCore fires a schema/GEO pulse along an arc.
   */
  public playBeamSend(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /**
   * Clean 2-note harmonic chime when an AI citation win ("Indexed", "Cited #1", "+22% SOV") arrives.
   */
  public playIndexedWin(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 587.33, delay: 0, peak: 0.048 }, // D5
      { freq: 880.0, delay: 0.075, peak: 0.056 }, // A5
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + n.delay;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(n.peak, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    }
  }

  /**
   * Warm tactile pluck when clicking a walking buyer silhouette to inspect their AI signal.
   */
  public playPersonInspect(): void {
    if (!this.isEnabled()) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.06); // G5

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }
}

export const soundEngine = new TangentSoundEngine();
