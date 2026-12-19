const MUTE_KEY = 'thomas_rtg_muted_v1';

// Upbeat heroic Olympic Theme (124 BPM, bright C/F Major — Mario & Sonic London 2012 menu vibes)
const BGM_STEP_SEC = 60 / 124 / 2; // eighth-note step (~0.242s)
const BGM_CHORDS: number[][] = [
  [349.23, 440.0, 523.25], // Fmaj
  [392.0, 493.88, 587.33], // G
  [329.63, 392.0, 493.88], // Em
  [220.0, 329.63, 440.0],  // Am
  [293.66, 349.23, 440.0], // Dm
  [392.0, 493.88, 587.33], // G
  [261.63, 329.63, 392.0], // C
  [261.63, 329.63, 466.16], // C7 lift
];
const BGM_BASS: number[] = [
  174.61, 196.0, 164.81, 110.0, 146.83, 196.0, 130.81, 130.81,
];
// 64 eighth-note steps (8 bars x 8 eighths), 0 = rest
const BGM_MELODY: number[] = [
  // Bar 1 (F): bright fanfare pickup
  523.25, 0, 659.25, 698.46, 880.0, 0, 783.99, 698.46,
  // Bar 2 (G): soaring lift
  783.99, 0, 659.25, 587.33, 659.25, 0, 783.99, 0,
  // Bar 3 (Em): heroic stride
  783.99, 0, 987.77, 880.0, 783.99, 0, 659.25, 587.33,
  // Bar 4 (Am): warm answer
  659.25, 0, 523.25, 0, 440.0, 523.25, 659.25, 0,
  // Bar 5 (Dm): bouncy momentum
  587.33, 0, 698.46, 880.0, 783.99, 0, 698.46, 659.25,
  // Bar 6 (G): climbing brass
  587.33, 0, 659.25, 783.99, 987.77, 0, 880.0, 783.99,
  // Bar 7 (C): triumphant stadium arrival
  1046.5, 0, 987.77, 880.0, 783.99, 0, 659.25, 783.99,
  // Bar 8 (C7): upbeat turnaround
  880.0, 0, 783.99, 0, 659.25, 587.33, 523.25, 0,
];

class SwimAudioEngine {
  private ctx: AudioContext | null = null;
  private masterOut: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep: number = 0;
  private bgmMode: 'menu' | 'race' = 'menu';
  private bgmEra: 'club' | 'ncaa' | 'olympic' = 'club';
  private takeYourMarkSilent: boolean = false;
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
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopBgmLoop();
      } else if (this.userUnlocked && !this.muted) {
        this.startBgmLoop();
      }
    });
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      if (this.ctx && this.masterOut) {
        const now = this.ctx.currentTime;
        this.masterOut.gain.cancelScheduledValues(now);
        this.masterOut.gain.setValueAtTime(Math.max(0.0001, this.masterOut.gain.value), now);
        this.masterOut.gain.linearRampToValueAtTime(0.0001, now + 0.05);
      }
      this.stopCrowdRoar();
      this.stopBgmLoop();
    } else {
      if (this.ctx && this.masterOut) {
        const now = this.ctx.currentTime;
        this.masterOut.gain.cancelScheduledValues(now);
        this.masterOut.gain.setValueAtTime(Math.max(0.0001, this.masterOut.gain.value), now);
        this.masterOut.gain.linearRampToValueAtTime(1.9, now + 0.05);
      }
      if (this.userUnlocked) {
        this.unlock();
        this.startBgmLoop();
      }
    }
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  /** Smoothly duck background music during live races so start horns & splashes pop cleanly */
  public setMusicMode(mode: 'menu' | 'race'): void {
    this.bgmMode = mode;
    if (this.takeYourMarkSilent) return;
    if (this.ctx && this.bgmGain && this.ctx.state === 'running') {
      const now = this.ctx.currentTime;
      const target = mode === 'race' ? 0.14 : 0.42;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(target, now, 0.25);
    }
  }

  /** V9: Three-tier Championship Soundtrack (Club -> NCAA -> Olympic) */
  public setMusicEra(era: 'club' | 'ncaa' | 'olympic'): void {
    this.bgmEra = era;
  }

  /** V9: Dramatic stadium hush on TAKE YOUR MARK, restored cleanly on the start horn */
  public setTakeYourMarkSilence(silent: boolean): void {
    this.takeYourMarkSilent = silent;
    if (this.ctx && this.bgmGain && this.ctx.state === 'running') {
      const now = this.ctx.currentTime;
      const target = silent ? 0.0001 : this.bgmMode === 'race' ? 0.14 : 0.42;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(target, now, silent ? 0.04 : 0.16);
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

        const bgm = this.ctx.createGain();
        bgm.gain.value = this.bgmMode === 'race' ? 0.14 : 0.42;
        bgm.connect(gain);
        this.bgmGain = bgm;
      }

      // iOS can enter 'suspended' OR 'interrupted' after backgrounding/locking
      if (this.ctx.state !== 'running') {
        void this.ctx.resume().catch(() => {});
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

      this.startBgmLoop();
    } catch {
      // Gracefully fail if Web Audio unavailable
    }
  }

  private startBgmLoop(): void {
    if (this.bgmTimer !== null || this.muted || !this.userUnlocked || typeof window === 'undefined') return;
    this.bgmTimer = window.setInterval(() => {
      this.playBgmStep();
    }, Math.round(BGM_STEP_SEC * 1000));
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private playBgmStep(): void {
    const ctx = this.ready();
    if (!ctx || !this.bgmGain || document.hidden) return;
    const step = this.bgmStep % 64;
    this.bgmStep = (this.bgmStep + 1) % 64;
    const now = ctx.currentTime + 0.02;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;

    // 1. Warm Olympic string/brass pad chord at the start of each bar
    if (beatInBar === 0) {
      const chord = BGM_CHORDS[bar];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.bgmEra === 'olympic' ? 1280 : 920, now);
      filter.connect(this.bgmGain);
      const dur = BGM_STEP_SEC * 7.6;
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(this.bgmEra === 'olympic' ? 0.034 : 0.028, now + 0.14);
        g.gain.setValueAtTime(0.024, now + dur - 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + dur + 0.04);
      });
    }

    // 2. Bouncy upbeat Wii-sports bass groove (steps 0, 3, 4, 6)
    if (beatInBar === 0 || beatInBar === 3 || beatInBar === 4 || beatInBar === 6) {
      const root = BGM_BASS[bar];
      const freq = beatInBar === 4 ? root * 1.5 : root;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + BGM_STEP_SEC * 0.9);
      osc.connect(g);
      g.connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + BGM_STEP_SEC);
    }

    // 3. Heroic Olympic brass/marimba lead melody (+ brass harmony in Olympic era)
    const leadFreq = BGM_MELODY[step];
    if (leadFreq > 0) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.bgmEra === 'olympic' ? 2600 : 2200, now);
      filter.frequency.exponentialRampToValueAtTime(1150, now + BGM_STEP_SEC * 1.5);
      filter.connect(this.bgmGain);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(leadFreq, now);
      osc2.frequency.setValueAtTime(leadFreq * 1.003, now);
      const dur = BGM_MELODY[(step + 1) % 64] === 0 ? BGM_STEP_SEC * 1.75 : BGM_STEP_SEC * 0.88;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.042, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc1.connect(g);
      osc2.connect(g);
      g.connect(filter);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.03);
      osc2.stop(now + dur + 0.03);

      if (this.bgmEra === 'olympic') {
        const harm = ctx.createOscillator();
        const hg = ctx.createGain();
        harm.type = 'sawtooth';
        harm.frequency.setValueAtTime(leadFreq * 0.75, now);
        hg.gain.setValueAtTime(0.001, now);
        hg.gain.linearRampToValueAtTime(0.022, now + 0.02);
        hg.gain.exponentialRampToValueAtTime(0.001, now + dur);
        harm.connect(hg);
        hg.connect(filter);
        harm.start(now);
        harm.stop(now + dur + 0.03);
      }
    }

    // 4. Stadium percussion pulse (kick on 1 & 3, NCAA/Olympic driving snare on 2 & 4, off-beat shaker)
    if (beatInBar === 0 || beatInBar === 4) {
      const kick = ctx.createOscillator();
      const kg = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(125, now);
      kick.frequency.exponentialRampToValueAtTime(48, now + 0.09);
      kg.gain.setValueAtTime(0.055, now);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      kick.connect(kg);
      kg.connect(this.bgmGain);
      kick.start(now);
      kick.stop(now + 0.11);
    } else if ((this.bgmEra === 'ncaa' || this.bgmEra === 'olympic') && (beatInBar === 2 || beatInBar === 6)) {
      const tom = ctx.createOscillator();
      const tg = ctx.createGain();
      tom.type = 'triangle';
      tom.frequency.setValueAtTime(195, now);
      tom.frequency.exponentialRampToValueAtTime(92, now + 0.08);
      tg.gain.setValueAtTime(0.042, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      tom.connect(tg);
      tg.connect(this.bgmGain);
      tom.start(now);
      tom.stop(now + 0.1);
      if (this.noiseBuffer) {
        const sn = ctx.createBufferSource();
        sn.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1850, now);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.022, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        sn.connect(bp);
        bp.connect(sg);
        sg.connect(this.bgmGain);
        sn.start(now);
        sn.stop(now + 0.08);
      }
    } else if (beatInBar % 2 === 1 && this.noiseBuffer) {
      const hat = ctx.createBufferSource();
      hat.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6500, now);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.014, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
      hat.connect(hp);
      hp.connect(hg);
      hg.connect(this.bgmGain);
      hat.start(now);
      hat.stop(now + 0.045);
    }
  }

  private get out(): AudioNode {
    return this.masterOut ?? this.ctx!.destination;
  }

  private ready(): AudioContext | null {
    if (this.muted || !this.userUnlocked || !this.ctx) return null;
    if (this.ctx.state !== 'running') {
      void this.ctx.resume().catch(() => {});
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

  /** V9: Swell crowd roar on the final 25 during the Halligan Kick */
  public boostCrowdRoar(): void {
    const ctx = this.ready();
    if (!ctx) return;
    if (!this.roarSrc) this.startCrowdRoar();
    if (!this.roarGain) return;
    try {
      const now = ctx.currentTime;
      this.roarGain.gain.cancelScheduledValues(now);
      this.roarGain.gain.setValueAtTime(Math.max(0.01, this.roarGain.gain.value), now);
      this.roarGain.gain.linearRampToValueAtTime(0.125, now + 0.55);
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

  /** V9: Crisp descending bubble sweep + bright breakout chime after a Gold-turn 15m underwater */
  public playPerfectBreakout(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sweep = ctx.createOscillator();
    const sg = ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(960, now);
    sweep.frequency.exponentialRampToValueAtTime(340, now + 0.16);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.09, now + 0.018);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    sweep.connect(sg);
    sg.connect(this.out);
    sweep.start(now);
    sweep.stop(now + 0.2);

    [1046.5, 1318.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + 0.05 + idx * 0.045;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  /** V9: Dramatic brass redemption sting for the 0.28s Dynamo Relay revenge moment */
  public playRedemptionSting(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, now);
    lp.connect(this.out);
    [130.81, 196.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(g);
      g.connect(lp);
      osc.start(now);
      osc.stop(now + 0.95);
    });
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + 0.22 + i * 0.11;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(g);
      g.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.7);
    });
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
      gain.connect(this.out);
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
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

export const swimAudio = new SwimAudioEngine();
