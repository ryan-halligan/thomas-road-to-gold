const MUTE_KEY = 'thomas_rtg_muted_v1';

class SwimAudioEngine {
  private ctx: AudioContext | null = null;
  private masterOut: AudioNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private roarGain: GainNode | null = null;
  private roarSrc: AudioBufferSourceNode | null = null;
  private muted: boolean = false;
  /** B30: Never construct or start AudioContext before an explicit user gesture! */
  private userUnlocked: boolean = false;
  private gestureHooked: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
    this.attachGestureUnlock();
  }

  /** Capture any first touch/tap/key on iOS Safari & PWAs to unlock audio cleanly (B30-safe) */
  private attachGestureUnlock(): void {
    if (this.gestureHooked || typeof window === 'undefined') return;
    this.gestureHooked = true;
    const onGesture = () => {
      this.unlock();
    };
    window.addEventListener('touchstart', onGesture, { passive: true, capture: true });
    window.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
    window.addEventListener('keydown', onGesture, { passive: true, capture: true });
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.stopCrowdRoar();
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /** Must be called on a user gesture (touchstart/pointerdown/keydown) to unlock iOS Safari audio */
  public unlock(): void {
    this.userUnlocked = true;
    if (this.muted || typeof window === 'undefined') return;
    try {
      // iOS 17+ Safari / Home Screen PWA: switch from 'ambient' (muted by Silent Switch) to 'playback'
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        try {
          nav.audioSession.type = 'playback';
        } catch {
          // Ignore unsupported session changes
        }
      }

      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        // Master output bus with gentle boost + limiter so iPhone speakers sound crisp without clipping
        const gain = this.ctx.createGain();
        gain.gain.value = 1.9;
        const limiter = this.ctx.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.knee.value = 12;
        limiter.ratio.value = 8;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.12;
        gain.connect(limiter);
        limiter.connect(this.ctx.destination);
        this.masterOut = gain;
      }

      // iOS can enter 'suspended' OR 'interrupted' after backgrounding/locking
      if (this.ctx.state !== 'running') {
        void this.ctx.resume();
        // Play a 1-sample silent buffer inside the gesture to force iOS WebAudio hardware wake-up
        const silent = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
      }

      if (!this.noiseBuffer && this.ctx) {
        const sampleRate = this.ctx.sampleRate;
        const length = Math.floor(sampleRate * 0.25);
        const buf = this.ctx.createBuffer(1, length, sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
    } catch {
      // Gracefully fail if Web Audio unavailable
    }
  }

  private get out(): AudioNode {
    return this.masterOut ?? this.ctx!.destination;
  }

  private ready(): AudioContext | null {
    if (this.muted || !this.userUnlocked || !this.ctx) return null;
    if (this.ctx.state !== 'running') {
      void this.ctx.resume();
      return null;
    }
    return this.ctx;
  }

  /** Soft tension tone on "Take your mark..." */
  public playSetTone(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /** Stage-aware starting horn: crisp electronic club/HS beep vs. deeper Olympic arena horn with hall reverb tail */
  public playStartBeep(isOlympic = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (isOlympic) {
      // Deeper multi-harmonic arena horn + subtle simulated hall reverb taps
      const echoes = [
        { delay: 0, gainScale: 1.0, dur: 0.42 },
        { delay: 0.085, gainScale: 0.34, dur: 0.46 },
        { delay: 0.19, gainScale: 0.16, dur: 0.52 },
      ];
      echoes.forEach(({ delay, gainScale, dur }) => {
        const t = now + delay;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1650, t);
        filter.frequency.exponentialRampToValueAtTime(680, t + dur);
        filter.connect(this.out);

        [220, 330, 440, 660].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          const peak = (i === 0 ? 0.085 : i === 1 ? 0.06 : 0.045) * gainScale;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(peak, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
          osc.connect(gain);
          gain.connect(filter);
          osc.start(t);
          osc.stop(t + dur + 0.03);
        });
      });
      return;
    }

    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.11 : 0.07, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  /** Subtle pitch-rising crystalline chime when holding optimal final-50 cadence */
  public playCadenceChime(step = 0): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = [659.25, 739.99, 880, 987.77, 1174.66];
    const freq = scale[step % scale.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.038, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Filtered white-noise splash for alternating clean strokes */
  public playSplash(intensity: 'light' | 'power' | 'underwater' = 'light'): void {
    const ctx = this.ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(
      intensity === 'underwater' ? 420 : intensity === 'power' ? 1150 : 950,
      now
    );
    filter.frequency.exponentialRampToValueAtTime(
      intensity === 'underwater' ? 180 : 380,
      now + (intensity === 'power' ? 0.14 : 0.09)
    );
    filter.Q.value = intensity === 'underwater' ? 1.8 : 1.0;

    const gain = ctx.createGain();
    const peak = intensity === 'power' ? 0.13 : intensity === 'underwater' ? 0.065 : 0.085;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (intensity === 'power' ? 0.16 : 0.11));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.out);
    src.start(now);
    src.stop(now + 0.18);
  }

  /** Lower dull thud + splash wobble on same-side stumble */
  public playStumble(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Bright harmonic chime on a Gold Flip Turn */
  public playGoldTurn(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66]; // D5 -> A5 -> D6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /** Crisp pop on a Good Flip Turn */
  public playGoodTurn(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** Celebratory arpeggio + warm harmonic chord fanfares */
  public playFanfare(kind: 'pr' | 'cut' | 'family' | 'gold'): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chords: Record<typeof kind, number[]> = {
      pr: [523.25, 659.25, 783.99, 1046.5],
      cut: [440, 554.37, 659.25, 880],
      family: [523.25, 659.25, 783.99, 1046.5],
      gold: [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98],
    };
    const notes = chords[kind];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'gold' ? 'triangle' : 'sine';
      const step = kind === 'gold' ? 0.085 : 0.072;
      const t = now + i * step;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(kind === 'gold' ? 0.115 : 0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        t + (i === notes.length - 1 ? 0.85 : 0.34)
      );
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.9);
    });

    // Subtle sustained warm chord swell underneath PR / Cut / Gold fanfares
    if (kind === 'gold' || kind === 'pr' || kind === 'cut') {
      const bed = kind === 'cut' ? [220, 329.63, 440] : [261.63, 329.63, 392.0];
      bed.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + 0.04);
        gain.gain.setValueAtTime(0.001, now + 0.04);
        gain.gain.linearRampToValueAtTime(kind === 'gold' ? 0.048 : 0.032, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
        osc.connect(gain);
        gain.connect(this.out);
        osc.start(now + 0.04);
        osc.stop(now + 1.1);
      });
    }
  }

  public playClick(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** Soft filtered stadium crowd roar swell during final lap of tight races */
  public startCrowdRoar(): void {
    const ctx = this.ready();
    if (!ctx || !this.noiseBuffer || this.roarSrc) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.Q.value = 0.85;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.065, ctx.currentTime + 1.4);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.out);
      src.start();
      this.roarSrc = src;
      this.roarGain = gain;
    } catch {
      // Ignore
    }
  }

  public stopCrowdRoar(): void {
    if (!this.roarSrc || !this.ctx || !this.roarGain) return;
    try {
      const now = this.ctx.currentTime;
      this.roarGain.gain.cancelScheduledValues(now);
      this.roarGain.gain.setValueAtTime(this.roarGain.gain.value, now);
      this.roarGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      this.roarSrc.stop(now + 0.38);
    } catch {
      // Ignore
    }
    this.roarSrc = null;
    this.roarGain = null;
  }

  /** Crisp camera flash / shutter tick for Photo-Finish */
  public playPhotoFinish(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1200, 1800].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.08);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  /** Short hype pop when cheering relay teammates */
  public playCheer(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

export const swimAudio = new SwimAudioEngine();
