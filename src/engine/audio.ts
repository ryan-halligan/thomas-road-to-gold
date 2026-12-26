const MUTE_KEY = 'thomas_rtg_muted_v1';
const TRACK_KEY = 'thomas_rtg_music_track_v1';
// Tiny 0.1s silent 8kHz mono PCM WAV used to force iOS AirPlay / TV audio routing for WebAudio
const SILENT_AIRPLAY_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export type MusicTrackId = 'olympic' | 'arcade' | 'lofi' | 'hype' | 'off';

export interface MusicTrackMeta {
  id: MusicTrackId;
  icon: string;
  name: string;
  vibe: string;
}

export const MUSIC_TRACKS: MusicTrackMeta[] = [
  { id: 'olympic', icon: '🏅', name: 'Olympic Fanfare', vibe: 'Bright brass & stadium drums' },
  { id: 'arcade', icon: '🕹️', name: '8-Bit Sprint', vibe: 'Fast retro arcade chiptune' },
  { id: 'lofi', icon: '🌊', name: 'Pool Deck Lo-Fi', vibe: 'Chill warm synth groove' },
  { id: 'hype', icon: '⚡', name: 'Brisbane Night Hype', vibe: 'Driving stadium electronic' },
  { id: 'off', icon: '🔕', name: 'Music Off (SFX Only)', vibe: 'Horns, splashes & cheers only' },
];

interface TrackPattern {
  stepSec: number;
  chords: number[][];
  bass: number[];
  melody: number[];
  leadWave: OscillatorType;
  leadWave2: OscillatorType;
  padWave: OscillatorType;
  filterCutoff: number;
  bassPattern: number[];
}

const TRACK_PATTERNS: Record<Exclude<MusicTrackId, 'off'>, TrackPattern> = {
  olympic: {
    stepSec: 60 / 124 / 2,
    chords: [
      [349.23, 440.0, 523.25],
      [392.0, 493.88, 587.33],
      [329.63, 392.0, 493.88],
      [220.0, 329.63, 440.0],
      [293.66, 349.23, 440.0],
      [392.0, 493.88, 587.33],
      [261.63, 329.63, 392.0],
      [261.63, 329.63, 466.16],
    ],
    bass: [174.61, 196.0, 164.81, 110.0, 146.83, 196.0, 130.81, 130.81],
    melody: [
      523.25, 0, 659.25, 698.46, 880.0, 0, 783.99, 698.46,
      783.99, 0, 659.25, 587.33, 659.25, 0, 783.99, 0,
      783.99, 0, 987.77, 880.0, 783.99, 0, 659.25, 587.33,
      659.25, 0, 523.25, 0, 440.0, 523.25, 659.25, 0,
      587.33, 0, 698.46, 880.0, 783.99, 0, 698.46, 659.25,
      587.33, 0, 659.25, 783.99, 987.77, 0, 880.0, 783.99,
      1046.5, 0, 987.77, 880.0, 783.99, 0, 659.25, 783.99,
      880.0, 0, 783.99, 0, 659.25, 587.33, 523.25, 0,
    ],
    leadWave: 'triangle',
    leadWave2: 'sawtooth',
    padWave: 'triangle',
    filterCutoff: 2200,
    bassPattern: [0, 3, 4, 6],
  },
  arcade: {
    stepSec: 60 / 142 / 2,
    chords: [
      [392.0, 493.88, 587.33],
      [293.66, 369.99, 440.0],
      [329.63, 392.0, 493.88],
      [261.63, 329.63, 392.0],
      [392.0, 493.88, 587.33],
      [293.66, 369.99, 440.0],
      [261.63, 329.63, 392.0],
      [293.66, 369.99, 523.25],
    ],
    bass: [196.0, 146.83, 164.81, 130.81, 196.0, 146.83, 130.81, 146.83],
    melody: [
      783.99, 987.77, 1174.66, 0, 987.77, 783.99, 880.0, 0,
      739.99, 880.0, 1174.66, 0, 880.0, 739.99, 659.25, 0,
      659.25, 783.99, 987.77, 0, 880.0, 783.99, 659.25, 587.33,
      523.25, 659.25, 783.99, 0, 1046.5, 0, 987.77, 0,
      783.99, 987.77, 1174.66, 1318.5, 1174.66, 987.77, 880.0, 0,
      739.99, 880.0, 987.77, 1174.66, 987.77, 880.0, 739.99, 0,
      1046.5, 987.77, 880.0, 783.99, 659.25, 783.99, 880.0, 987.77,
      1174.66, 0, 1174.66, 987.77, 880.0, 739.99, 783.99, 0,
    ],
    leadWave: 'square',
    leadWave2: 'triangle',
    padWave: 'triangle',
    filterCutoff: 1950,
    bassPattern: [0, 2, 4, 6],
  },
  lofi: {
    stepSec: 60 / 92 / 2,
    chords: [
      [349.23, 440.0, 523.25, 659.25],
      [329.63, 392.0, 493.88, 587.33],
      [293.66, 349.23, 440.0, 523.25],
      [261.63, 329.63, 392.0, 493.88],
      [349.23, 440.0, 523.25, 659.25],
      [329.63, 392.0, 493.88, 587.33],
      [293.66, 349.23, 440.0, 523.25],
      [246.94, 293.66, 392.0, 493.88],
    ],
    bass: [174.61, 164.81, 146.83, 130.81, 174.61, 164.81, 146.83, 196.0],
    melody: [
      659.25, 0, 0, 523.25, 0, 587.33, 659.25, 0,
      587.33, 0, 0, 493.88, 0, 523.25, 0, 0,
      523.25, 0, 440.0, 0, 523.25, 0, 587.33, 0,
      493.88, 0, 0, 392.0, 0, 440.0, 523.25, 0,
      659.25, 0, 783.99, 0, 659.25, 0, 523.25, 0,
      587.33, 0, 659.25, 0, 587.33, 0, 493.88, 0,
      523.25, 0, 587.33, 0, 440.0, 0, 523.25, 0,
      392.0, 0, 0, 440.0, 493.88, 0, 0, 0,
    ],
    leadWave: 'sine',
    leadWave2: 'triangle',
    padWave: 'sine',
    filterCutoff: 1150,
    bassPattern: [0, 5],
  },
  hype: {
    stepSec: 60 / 134 / 2,
    chords: [
      [220.0, 261.63, 329.63],
      [349.23, 440.0, 523.25],
      [261.63, 329.63, 392.0],
      [392.0, 493.88, 587.33],
      [220.0, 261.63, 329.63],
      [349.23, 440.0, 523.25],
      [293.66, 349.23, 440.0],
      [329.63, 415.3, 493.88],
    ],
    bass: [110.0, 174.61, 130.81, 196.0, 110.0, 174.61, 146.83, 164.81],
    melody: [
      880.0, 0, 659.25, 880.0, 1046.5, 0, 880.0, 659.25,
      698.46, 0, 523.25, 698.46, 880.0, 0, 783.99, 698.46,
      783.99, 0, 523.25, 783.99, 1046.5, 0, 987.77, 783.99,
      783.99, 0, 587.33, 783.99, 987.77, 0, 880.0, 783.99,
      880.0, 1046.5, 1318.5, 0, 1046.5, 880.0, 783.99, 659.25,
      698.46, 880.0, 1046.5, 0, 880.0, 698.46, 659.25, 523.25,
      587.33, 698.46, 880.0, 0, 1046.5, 0, 880.0, 698.46,
      830.61, 0, 987.77, 0, 1318.5, 0, 987.77, 0,
    ],
    leadWave: 'sawtooth',
    leadWave2: 'sawtooth',
    padWave: 'triangle',
    filterCutoff: 2500,
    bassPattern: [0, 1, 2, 3, 4, 5, 6, 7],
  },
};

class SwimAudioEngine {
  private ctx: AudioContext | null = null;
  private masterOut: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private trackBus: GainNode | null = null;
  private nextBeat = 0;
  private bgmTimer: number | null = null;
  private bgmStep: number = 0;
  private bgmMode: 'menu' | 'race' = 'menu';
  private bgmEra: 'club' | 'ncaa' | 'olympic' = 'club';
  private bgmTrack: MusicTrackId = 'olympic';
  private takeYourMarkSilent: boolean = false;
  private noiseBuffer: AudioBuffer | null = null;
  private roarGain: GainNode | null = null;
  private roarSrc: AudioBufferSourceNode | null = null;
  private muted: boolean = false;
  /** B30: Never construct or start AudioContext before an explicit user gesture! */
  private userUnlocked: boolean = false;
  private gestureHooked: boolean = false;
  private airplayAudio: HTMLAudioElement | null = null;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
      const savedTrack = localStorage.getItem(TRACK_KEY) as MusicTrackId | null;
      if (savedTrack && MUSIC_TRACKS.some((t) => t.id === savedTrack)) {
        this.bgmTrack = savedTrack;
      }
    } catch {
      this.muted = false;
    }
    this.attachGestureUnlock();
  }

  /** Keep a silent HTML5 <audio> track active so iOS routes WebAudio to AirPlay / TV speakers */
  private startAirplayShim(): void {
    if (this.muted || !this.userUnlocked || typeof document === 'undefined' || document.hidden) return;
    try {
      if (!this.airplayAudio) {
        const el = new Audio(SILENT_AIRPLAY_WAV);
        el.loop = true;
        el.volume = 0.01;
        el.setAttribute('playsinline', '');
        el.setAttribute('webkit-playsinline', '');
        this.airplayAudio = el;
      }
      if (this.airplayAudio.paused) {
        void this.airplayAudio.play().catch(() => {});
      }
    } catch {
      // Ignore if HTML5 audio is blocked
    }
  }

  private pauseAirplayShim(): void {
    if (!this.airplayAudio) return;
    try {
      this.airplayAudio.pause();
    } catch {
      // Ignore
    }
  }

  public getMusicTrack(): MusicTrackId {
    return this.bgmTrack;
  }

  public setMusicTrack(track: MusicTrackId): void {
    if (track === this.bgmTrack) return;
    this.bgmTrack = track;
    this.bgmStep = 0;
    try {
      localStorage.setItem(TRACK_KEY, track);
    } catch {
      // Ignore storage errors
    }
    this.stopBgmLoop();
    if (track !== 'off' && !this.muted && this.userUnlocked) {
      this.startBgmLoop();
    }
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
        this.pauseAirplayShim();
      } else if (this.userUnlocked && !this.muted) {
        this.startAirplayShim();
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
        this.masterOut.gain.linearRampToValueAtTime(0, now + 0.05);
      }
      this.stopCrowdRoar();
      this.stopBgmLoop();
      this.pauseAirplayShim();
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
      this.startAirplayShim();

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
    if (!this.ctx || !this.bgmGain || this.bgmTimer !== null || this.muted || this.bgmTrack === 'off' || !this.userUnlocked || typeof window === 'undefined') return;
    if (document.hidden) return;
    const ctx = this.ctx;
    const pattern = TRACK_PATTERNS[this.bgmTrack];
    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.04);
    bus.connect(this.bgmGain);
    this.trackBus = bus;

    // Schedule on the audio clock so canvas frame time never sets the tempo.
    this.nextBeat = ctx.currentTime + 0.025;
    const schedule = () => {
      if (ctx.state !== 'running' || document.hidden || this.trackBus !== bus) return;
      if (this.nextBeat < ctx.currentTime) this.nextBeat = ctx.currentTime + 0.015;
      while (this.nextBeat < ctx.currentTime + 0.14) {
        this.playBgmStep(this.nextBeat, bus);
        this.nextBeat += pattern.stepSec;
      }
    };
    schedule();
    this.bgmTimer = window.setInterval(schedule, 65);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    // Release already scheduled chords too. Keep the horn and splash bus live.
    const bus = this.trackBus;
    if (bus) {
      const now = bus.context.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + 0.04);
      window.setTimeout(() => bus.disconnect(), 100);
      this.trackBus = null;
    }
  }

  private playBgmStep(now: number, bus: GainNode): void {
    if (this.bgmTrack === 'off') return;
    const ctx = this.ready();
    if (!ctx) return;
    const pattern = TRACK_PATTERNS[this.bgmTrack];
    const stepSec = pattern.stepSec;
    const step = this.bgmStep % 64;
    this.bgmStep = (this.bgmStep + 1) % 64;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;

    if (beatInBar === 0) {
      const chord = pattern.chords[bar];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.bgmTrack === 'lofi' ? 760 : this.bgmEra === 'olympic' ? 1280 : 920, now);
      filter.connect(bus);
      const dur = stepSec * 7.6;
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = pattern.padWave;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(this.bgmTrack === 'lofi' ? 0.032 : this.bgmEra === 'olympic' ? 0.034 : 0.026, now + 0.14);
        g.gain.setValueAtTime(0.022, now + dur - 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + dur + 0.04);
      });
    }

    if (pattern.bassPattern.includes(beatInBar)) {
      const root = pattern.bass[bar];
      const freq = this.bgmTrack === 'hype' && beatInBar % 2 === 1 ? root * 2 : beatInBar === 4 ? root * 1.5 : root;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = this.bgmTrack === 'hype' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(this.bgmTrack === 'hype' ? 0.044 : 0.055, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + stepSec * 0.9);
      osc.connect(g);
      if (this.bgmTrack === 'hype') {
        // Keep the bass audible on phone speakers without the saw's bright edge.
        const low = ctx.createBiquadFilter();
        low.type = 'lowpass';
        low.frequency.value = 720;
        g.connect(low);
        low.connect(bus);
      } else {
        g.connect(bus);
      }
      osc.start(now);
      osc.stop(now + stepSec);
    }

    const leadFreq = pattern.melody[step];
    if (leadFreq > 0) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      const topCutoff = this.bgmEra === 'olympic' ? pattern.filterCutoff + 350 : pattern.filterCutoff;
      filter.frequency.setValueAtTime(topCutoff, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(650, topCutoff * 0.52), now + stepSec * 1.5);
      filter.connect(bus);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc1.type = pattern.leadWave;
      osc2.type = pattern.leadWave2;
      osc1.frequency.setValueAtTime(leadFreq, now);
      osc2.frequency.setValueAtTime(leadFreq * 1.003, now);
      const dur = pattern.melody[(step + 1) % 64] === 0 ? stepSec * 1.75 : stepSec * 0.88;
      const leadPeak = this.bgmTrack === 'arcade' ? 0.027 : this.bgmTrack === 'hype' ? 0.034 : 0.042;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(leadPeak, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc1.connect(g);
      osc2.connect(g);
      g.connect(filter);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.03);
      osc2.stop(now + dur + 0.03);

      if (this.bgmTrack === 'olympic' && this.bgmEra === 'olympic') {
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

    if (beatInBar === 0 || (this.bgmTrack !== 'lofi' && beatInBar === 4)) {
      const kick = ctx.createOscillator();
      const kg = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(this.bgmTrack === 'hype' ? 140 : 125, now);
      kick.frequency.exponentialRampToValueAtTime(46, now + 0.09);
      kg.gain.setValueAtTime(0, now);
      kg.gain.linearRampToValueAtTime(this.bgmTrack === 'lofi' ? 0.04 : 0.055, now + 0.004);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      kick.connect(kg);
      kg.connect(bus);
      kick.start(now);
      kick.stop(now + 0.11);
    } else if ((this.bgmTrack === 'hype' || this.bgmTrack === 'arcade' || this.bgmEra === 'ncaa' || this.bgmEra === 'olympic') && (beatInBar === 2 || beatInBar === 6)) {
      const tom = ctx.createOscillator();
      const tg = ctx.createGain();
      tom.type = 'triangle';
      tom.frequency.setValueAtTime(195, now);
      tom.frequency.exponentialRampToValueAtTime(92, now + 0.08);
      tg.gain.setValueAtTime(this.bgmTrack === 'lofi' ? 0.022 : 0.04, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      tom.connect(tg);
      tg.connect(bus);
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
        sg.connect(bus);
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
      hg.gain.setValueAtTime(this.bgmTrack === 'lofi' ? 0.009 : 0.014, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
      hat.connect(hp);
      hp.connect(hg);
      hg.connect(bus);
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
