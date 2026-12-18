import type { VoiceId } from './voiceManifest';

type SpeakListener = (speaking: boolean) => void;

class LocalSoundEngine {
  private ctx: AudioContext | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private activeFallbackEl: HTMLAudioElement | null = null;
  private voiceToken = 0;
  private speakListeners = new Set<SpeakListener>();
  private voiceBufferCache = new Map<string, AudioBuffer>();
  private pendingDecodes = new Map<string, Promise<AudioBuffer | null>>();

  // Pouring water state
  private pourSource: AudioBufferSourceNode | null = null;
  private pourFilter: BiquadFilterNode | null = null;
  private pourGain: GainNode | null = null;

  // Music loop state
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicTempo: 'slow' | 'normal' | 'fast' = 'normal';
  private musicVolume: 'soft' | 'normal' | 'loud' = 'normal';
  private musicPlaying = false;
  private onBeatCallback: ((step: number) => void) | null = null;

  public unlock() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private getCtx(): AudioContext | null {
    this.unlock();
    return this.ctx;
  }

  public onSpeakChange(cb: SpeakListener): () => void {
    this.speakListeners.add(cb);
    return () => this.speakListeners.delete(cb);
  }

  private notifySpeak(speaking: boolean) {
    this.speakListeners.forEach((cb) => cb(speaking));
  }

  private async loadVoiceBuffer(id: string): Promise<AudioBuffer | null> {
    const cached = this.voiceBufferCache.get(id);
    if (cached) return cached;

    const existing = this.pendingDecodes.get(id);
    if (existing) return existing;

    const ctx = this.getCtx();
    if (!ctx) return null;

    const job = (async () => {
      try {
        const res = await fetch(`/audio/voices/${id}.mp3`);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.voiceBufferCache.set(id, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.pendingDecodes.delete(id);
      }
    })();

    this.pendingDecodes.set(id, job);
    return job;
  }

  public preloadVoices(ids: VoiceId[]) {
    ids.forEach((id) => {
      void this.loadVoiceBuffer(id);
    });
  }

  public stopSpeech() {
    this.voiceToken++;
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.onended = null;
        this.activeVoiceSource.stop();
        this.activeVoiceSource.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.activeVoiceSource = null;
    }
    if (this.activeFallbackEl) {
      this.activeFallbackEl.onended = null;
      this.activeFallbackEl.onerror = null;
      this.activeFallbackEl.pause();
      this.activeFallbackEl.currentTime = 0;
      this.activeFallbackEl = null;
    }
    this.notifySpeak(false);
  }

  public speak(id: VoiceId): Promise<void> {
    this.stopSpeech();
    const myToken = this.voiceToken;
    return this.playSingleClip(id, myToken);
  }

  public async speakSequence(ids: VoiceId[], gapMs = 110): Promise<void> {
    this.stopSpeech();
    const myToken = this.voiceToken;
    // Pre-fetch remaining clips in sequence immediately so transitions have 0ms gap
    ids.forEach((id) => void this.loadVoiceBuffer(id));

    for (let i = 0; i < ids.length; i++) {
      if (this.voiceToken !== myToken) return;
      await this.playSingleClip(ids[i], myToken);
      if (this.voiceToken !== myToken) return;
      if (i < ids.length - 1 && gapMs > 0) {
        await new Promise((r) => setTimeout(r, gapMs));
      }
    }
  }

  private async playSingleClip(id: VoiceId, token: number): Promise<void> {
    if (this.voiceToken !== token) return;

    const ctx = this.getCtx();
    const buffer = ctx ? await this.loadVoiceBuffer(id) : null;

    // Crucial guard: if another speak() or stopSpeech() ran while decoding, abort!
    if (this.voiceToken !== token) return;

    if (ctx && buffer) {
      if (ctx.state === 'suspended') {
        await ctx.resume();
        if (this.voiceToken !== token) return;
      }

      // Stop any stray source synchronously right before starting
      if (this.activeVoiceSource) {
        try {
          this.activeVoiceSource.onended = null;
          this.activeVoiceSource.stop();
          this.activeVoiceSource.disconnect();
        } catch {
          // ignore
        }
        this.activeVoiceSource = null;
      }

      return new Promise((resolve) => {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        this.activeVoiceSource = src;
        this.notifySpeak(true);

        src.onended = () => {
          src.onended = null;
          if (this.activeVoiceSource === src) {
            this.activeVoiceSource = null;
          }
          if (this.voiceToken === token) {
            this.notifySpeak(false);
          }
          resolve();
        };

        src.start(0);
      });
    }

    // Fallback HTMLAudioElement path
    return new Promise((resolve) => {
      if (this.voiceToken !== token) {
        resolve();
        return;
      }
      const el = new Audio(`/audio/voices/${id}.mp3`);
      this.activeFallbackEl = el;
      this.notifySpeak(true);

      const finish = () => {
        el.onended = null;
        el.onerror = null;
        if (this.activeFallbackEl === el) {
          this.activeFallbackEl = null;
        }
        if (this.voiceToken === token) {
          this.notifySpeak(false);
        }
        resolve();
      };

      el.onended = finish;
      el.onerror = finish;
      const p = el.play();
      if (p) {
        p.catch(() => finish());
      }
    });
  }

  // --- Synthesized Sound Effects (Web Audio API) ---

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.22,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap() {
    this.playTone(540, 0.08, 'sine', 0.14, 0, 680);
  }

  public playWoodSnap() {
    this.playTone(340, 0.08, 'triangle', 0.25, 0, 520);
    this.playTone(680, 0.12, 'sine', 0.18, 0.04);
  }

  public playSplash() {
    this.playTone(420, 0.12, 'sine', 0.18, 0, 760);
    this.playTone(640, 0.15, 'triangle', 0.15, 0.05, 920);
  }

  public playGentleBounce() {
    this.playTone(250, 0.18, 'sine', 0.16, 0, 185);
    this.playTone(210, 0.15, 'triangle', 0.1, 0.08, 175);
  }

  public playBubblePop(index = 0) {
    const base = 360 + index * 70;
    this.playTone(base, 0.1, 'sine', 0.24, 0, base * 2.1);
  }

  public playCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.2, i * 0.09);
      this.playTone(n * 2, 0.22, 'sine', 0.08, i * 0.09 + 0.02);
    });
  }

  public playSpongeScrub() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const dur = 0.09;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400 + Math.random() * 500;
    filter.Q.value = 2.0;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  public playShowerRinse() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const dur = 1.6;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2200;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.25);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  public startPouring() {
    const ctx = this.getCtx();
    if (!ctx || this.pourSource) return;

    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.5 + white * 0.25;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 500;
    filter.Q.value = 2.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.12);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.pourSource = src;
    this.pourFilter = filter;
    this.pourGain = gain;
  }

  public updatePourPitch(fillRatio: number) {
    if (this.pourFilter && this.ctx) {
      const targetFreq = 450 + Math.min(1, Math.max(0, fillRatio)) * 1150;
      this.pourFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.05);
    }
  }

  public stopPouring() {
    if (this.pourSource && this.pourGain && this.ctx) {
      const g = this.pourGain;
      const s = this.pourSource;
      g.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
      setTimeout(() => {
        try {
          s.stop();
          s.disconnect();
        } catch {
          // ignore
        }
      }, 120);
    }
    this.pourSource = null;
    this.pourFilter = null;
    this.pourGain = null;
  }

  public playXylophoneBar(index: number, volume = 0.26) {
    const freqs = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
    const freq = freqs[index % freqs.length];
    this.playTone(freq, 0.55, 'sine', volume);
    this.playTone(freq * 2, 0.2, 'triangle', volume * 0.25);
  }

  public playInstrument(kind: 'drum' | 'bell' | 'guitar' | 'flute') {
    if (kind === 'drum') {
      this.playTone(135, 0.24, 'sine', 0.35, 0, 58);
      this.playTone(95, 0.16, 'triangle', 0.2, 0, 48);
    } else if (kind === 'bell') {
      this.playTone(880, 0.65, 'sine', 0.22);
      this.playTone(1320, 0.45, 'sine', 0.1);
    } else if (kind === 'guitar') {
      const chord = [196.0, 246.94, 293.66, 392.0];
      chord.forEach((f, idx) => this.playTone(f, 0.5, 'triangle', 0.13, idx * 0.04));
    } else if (kind === 'flute') {
      this.playTone(587.33, 0.38, 'sine', 0.18, 0, 659.25);
      this.playTone(659.25, 0.32, 'sine', 0.16, 0.16);
    }
  }

  public playSceneryChime(kind: 'sun' | 'cloud' | 'flower' | 'tree' | 'bird' | 'pond') {
    if (kind === 'bird') {
      this.playTone(1100, 0.09, 'sine', 0.14, 0, 1480);
      this.playTone(1250, 0.11, 'sine', 0.14, 0.12, 1650);
    } else if (kind === 'pond') {
      this.playTone(320, 0.15, 'sine', 0.18, 0, 620);
      this.playTone(520, 0.15, 'sine', 0.12, 0.09, 860);
    } else if (kind === 'sun') {
      [523.25, 659.25, 783.99].forEach((f, i) => this.playTone(f, 0.2, 'sine', 0.13, i * 0.07));
    } else if (kind === 'flower') {
      this.playTone(660, 0.14, 'triangle', 0.15, 0, 880);
    } else if (kind === 'tree') {
      this.playTone(280, 0.18, 'triangle', 0.15, 0, 340);
    } else {
      this.playTone(440, 0.22, 'sine', 0.13, 0, 520);
    }
  }

  public startMusicLoop(
    tempo: 'slow' | 'normal' | 'fast',
    volume: 'soft' | 'normal' | 'loud',
    onBeat?: (step: number) => void
  ) {
    this.musicTempo = tempo;
    this.musicVolume = volume;
    this.onBeatCallback = onBeat || null;
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.musicStep = 0;
    this.scheduleNextBeat();
  }

  public updateMusicSettings(tempo: 'slow' | 'normal' | 'fast', volume: 'soft' | 'normal' | 'loud') {
    this.musicTempo = tempo;
    this.musicVolume = volume;
  }

  public stopMusicLoop() {
    this.musicPlaying = false;
    this.onBeatCallback = null;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleNextBeat() {
    if (!this.musicPlaying) return;
    const melody = [
      523.25, 523.25, 783.99, 783.99, 880.0, 880.0, 783.99,
      698.46, 698.46, 659.25, 659.25, 587.33, 587.33, 523.25,
    ];
    const freq = melody[this.musicStep % melody.length];
    const volMap = { soft: 0.05, normal: 0.17, loud: 0.34 };
    const intervalMap = { slow: 660, normal: 360, fast: 190 };

    const g = volMap[this.musicVolume];
    this.playTone(freq, 0.24, 'triangle', g);
    if (this.musicStep % 2 === 0) {
      this.playTone(freq / 2, 0.22, 'sine', g * 0.65);
    }

    if (this.onBeatCallback) {
      this.onBeatCallback(this.musicStep);
    }

    this.musicStep++;
    this.musicTimer = window.setTimeout(() => this.scheduleNextBeat(), intervalMap[this.musicTempo]);
  }
}

export const soundEngine = new LocalSoundEngine();
