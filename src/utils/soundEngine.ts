/**
 * Procedural Web Audio API sound synthesizer for tactile scroll, hover, and click feedback.
 * Zero external audio assets; unlocks automatically on first user gesture.
 */

class PortfolioSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastHoverAt = 0;
  private lastScrollAt = 0;
  private lastClickAt = 0;

  constructor() {
    try {
      const saved = window.localStorage.getItem('adarsh-sound');
      if (saved === 'off') {
        this.enabled = false;
      }
    } catch {
      // ignore storage errors
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem('adarsh-sound', next ? 'on' : 'off');
    } catch {
      // ignore
    }
    if (next) {
      this.unlock();
      this.playClick();
    }
  }

  public unlock(): void {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private getReadyContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      this.unlock();
    }
    if (!this.ctx || this.ctx.state !== 'running') {
      return null;
    }
    return this.ctx;
  }

  /** Soft glassy marimba-like micro-tick when hovering or touching a word */
  public playWordHover(seedIndex = 0): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 55) return;
    const ctx = this.getReadyContext();
    if (!ctx) return;
    this.lastHoverAt = nowMs;

    const now = ctx.currentTime;
    // Pentatonic scale offsets for pleasant musical feedback across words
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
    const baseFreq = pentatonic[Math.abs(seedIndex) % pentatonic.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.04, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  /** Crisp tactile mechanical click when clicking words, links, or buttons */
  public playClick(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastClickAt < 40) return;
    const ctx = this.getReadyContext();
    if (!ctx) return;
    this.lastClickAt = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.048);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Subtle machined scroll detent pulse while scrolling */
  public playScrollTick(speedFactor = 0): void {
    const nowMs = performance.now();
    if (nowMs - this.lastScrollAt < 95) return;
    const ctx = this.getReadyContext();
    if (!ctx) return;
    this.lastScrollAt = nowMs;

    const now = ctx.currentTime;
    const clamped = Math.min(1, Math.max(0, speedFactor));
    const freq = 210 + clamped * 140;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.032);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Clean harmonic chime for case study transitions */
  public playTransition(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [440, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.035, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }
}

export const soundEngine = new PortfolioSoundEngine();
