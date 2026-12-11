/**
 * [INPUT]: 依赖 core/math 的 clamp、damp、mulberry32、sat，依赖 core/types 的 AudioMix 与 AudioSystem 契约。
 * [OUTPUT]: 提供 createAudioSystem，以程序化 WebAudio 生成海天环境、混响、五声音乐与离散音效。
 * [POS]: audio/ 的唯一音频系统实现，向 film/ 与 main.ts 提供可混音、可挂起的声音总线。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { clamp, damp, mulberry32, sat } from "../core/math";
import type { AudioMix, AudioSystem } from "../core/types";

const D4 = 293.6648;
const D3 = D4 / 2;
const D2 = D4 / 4;
const PENTATONIC = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3] as const;
const MIX_KEYS: ReadonlyArray<keyof AudioMix> = ["wind", "sea", "guzheng", "bells", "xiao", "drum", "thunder", "creak", "harbor"];
const BED_NAMES = ["wind", "sea", "xiao", "harbor", "thunder"] as const;
type BedName = (typeof BED_NAMES)[number];
const BED_SCALE: Record<BedName, number> = { wind: 0.32, sea: 0.4, xiao: 0.24, harbor: 0.25, thunder: 0.42 };
const unit = (value: number): number => (Number.isFinite(value) ? sat(value) : 0);

const emptyMix = (): AudioMix => ({
  wind: 0, sea: 0, guzheng: 0, bells: 0, xiao: 0, drum: 0, thunder: 0, creak: 0, harbor: 0,
});

function noteFrequency(degree: number, root: number): number {
  const rounded = Math.round(degree);
  const octave = Math.floor(rounded / 5);
  const step = ((rounded % 5) + 5) % 5;
  return root * PENTATONIC[step] * 2 ** octave;
}

class PentatonicAudio implements AudioSystem {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetSend: GainNode | null = null;
  private whiteNoise: AudioBuffer | null = null;
  private pinkNoise: AudioBuffer | null = null;
  private bedGains: Partial<Record<BedName, GainNode>> = {};
  private target: AudioMix = emptyMix();
  private level: AudioMix = emptyMix();
  private rng = mulberry32(0x5a17c0de);
  private currentMuted = false;
  private currentReady = false;
  private nextGuzheng = 0;
  private nextBells = 0;
  private nextDrum = 0;
  private nextCreak = 0;
  private nextThunderRoll = 0;

  get muted(): boolean {
    return this.currentMuted;
  }

  get ready(): boolean {
    return this.currentReady;
  }

  init(): void {
    if (this.currentReady && this.ctx) {
      void this.ctx.resume().catch(() => undefined);
      return;
    }
    const webkitWindow = window as typeof window & {
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtor = window.AudioContext ?? webkitWindow.webkitAudioContext;
    if (!AudioCtor) return;

    let ctx: AudioContext;
    try {
      ctx = new AudioCtor();
    } catch {
      this.currentReady = false;
      return;
    }

    const master = ctx.createGain();
    master.gain.value = this.currentMuted ? 0 : 0.78;
    master.connect(ctx.destination);

    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.9;
    dryBus.connect(master);

    const wetSend = ctx.createGain();
    wetSend.gain.value = 0.42;
    const convolver = ctx.createConvolver();
    convolver.buffer = this.makeImpulse(ctx);
    const wetReturn = ctx.createGain();
    wetReturn.gain.value = 0.36;
    wetSend.connect(convolver);
    convolver.connect(wetReturn);
    wetReturn.connect(master);

    this.ctx = ctx;
    this.master = master;
    this.dryBus = dryBus;
    this.wetSend = wetSend;
    this.whiteNoise = this.makeNoise(ctx, false);
    this.pinkNoise = this.makeNoise(ctx, true);
    this.buildBeds(ctx);
    this.currentReady = true;
    this.resetScheduler();
    for (const name of BED_NAMES) this.rampBed(name, 0.05);
    void ctx.resume().catch(() => undefined);
  }

  setMuted(m: boolean): void {
    this.currentMuted = m;
    if (!this.ctx || !this.master) return;
    this.ramp(this.master.gain, m ? 0 : 0.78, 0.12);
  }

  suspend(hidden: boolean): void {
    if (!this.ctx) return;
    if (hidden) {
      void this.ctx.suspend().catch(() => undefined);
    } else {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  mix(target: AudioMix, dur = 0.9): void {
    this.target = {
      wind: unit(target.wind),
      sea: unit(target.sea),
      guzheng: unit(target.guzheng),
      bells: unit(target.bells),
      xiao: unit(target.xiao),
      drum: unit(target.drum),
      thunder: unit(target.thunder),
      creak: unit(target.creak),
      harbor: unit(target.harbor),
    };
    if (!this.currentReady) return;
    for (const name of BED_NAMES) this.rampBed(name, dur);
  }

  tick(dt: number): void {
    if (!this.currentReady || !this.ctx) return;
    const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);
    const k = damp(2.35, step);
    for (const key of MIX_KEYS) {
      this.level[key] += (this.target[key] - this.level[key]) * k;
    }
    if (this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;

    if (this.level.guzheng > 0.02 && now >= this.nextGuzheng) {
      const count = 3 + Math.floor(this.rng() * 4);
      let degree = 5 + Math.floor(this.rng() * 5);
      for (let i = 0; i < count; i++) {
        const move = [-2, -1, 1, 2][Math.floor(this.rng() * 4)];
        degree = clamp(degree + move, 3, 13);
        const at = now + 0.12 + i * (0.16 + this.rng() * 0.24);
        this.pluckAt(at, degree, (0.09 + this.rng() * 0.07) * this.level.guzheng);
      }
      this.nextGuzheng = now + 3.1 + this.rng() * 3.4;
    }

    if (this.level.bells > 0.02 && now >= this.nextBells) {
      const steps = [0, 2, 4, 5, 7, 9];
      const stepIndex = steps[Math.floor(this.rng() * steps.length)];
      this.bellAt(now + 0.18, stepIndex, 0.32 * this.level.bells);
      this.nextBells = now + 10 + this.rng() * 8;
    }

    if (this.level.drum > 0.02 && now >= this.nextDrum) {
      const vol = 0.28 + 0.4 * this.level.drum;
      this.drumHit(now + 0.08, vol, -0.05);
      this.drumHit(now + 0.36, vol * 0.66, 0.04);
      if (this.rng() > 0.55) this.drumHit(now + 0.64, vol * 0.42, -0.02);
      this.nextDrum = now + 1.75 + this.rng() * 1.5;
    }

    if (this.level.creak > 0.02 && now >= this.nextCreak) {
      this.creakAt(now + 0.25, this.level.creak, -0.3 + this.rng() * 0.6);
      this.nextCreak = now + 5.5 + this.rng() * 7;
    }

    if (this.level.thunder > 0.12 && now >= this.nextThunderRoll) {
      this.thunderAt(now + 0.5, 0.35 + this.level.thunder * 0.5);
      this.nextThunderRoll = now + 10 + this.rng() * 14;
    }
  }

  gong(intensity = 0.8): void {
    if (!this.ctx || !this.currentReady) return;
    const strength = unit(intensity);
    if (strength < 0.001) return;
    const at = this.future(this.ctx.currentTime + 0.015);
    const out = this.voiceOut(at, strength * 0.46, 0.018, 7.2, 0);
    const ratios = [1, 1.47, 2.08, 2.73, 3.61, 4.92, 6.23];
    const amps = [0.54, 0.31, 0.2, 0.14, 0.09, 0.06, 0.04];
    const decays = [7.6, 6.2, 5.1, 4.2, 3.4, 2.7, 2.1];
    for (let i = 0; i < ratios.length; i++) {
      const osc = this.ctx.createOscillator();
      const partial = this.ctx.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.value = D2 * ratios[i];
      osc.detune.value = (i % 2 === 0 ? -1 : 1) * (2 + i * 0.7);
      partial.gain.setValueAtTime(amps[i], at);
      partial.gain.exponentialRampToValueAtTime(0.0001, at + decays[i]);
      osc.connect(partial);
      partial.connect(out);
      osc.start(at);
      osc.stop(at + decays[i] + 0.08);
    }
    this.noiseBurst(at, 1.8, strength * 0.16, "lowpass", 420, 0.55, 0);
  }

  bell(pitchStep = 0, vol = 0.5): void {
    if (!this.ctx || !this.currentReady) return;
    this.bellAt(this.ctx.currentTime + 0.012, pitchStep, vol);
  }

  pluckedNote(degree: number, vol = 0.4): void {
    if (!this.ctx || !this.currentReady) return;
    this.pluckAt(this.ctx.currentTime + 0.008, degree, vol);
  }

  thunder(intensity = 0.7): void {
    if (!this.ctx || !this.currentReady) return;
    this.thunderAt(this.ctx.currentTime + 0.012, intensity);
  }

  splash(intensity = 0.6): void {
    if (!this.ctx || !this.currentReady) return;
    this.splashAt(this.ctx.currentTime + 0.008, intensity);
  }

  private makeNoise(ctx: AudioContext, pink: boolean): AudioBuffer {
    const seconds = 4;
    const frames = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, frames, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < frames; i++) {
        const white = this.rng() * 2 - 1;
        if (!pink) {
          data[i] = white * 0.7;
          continue;
        }
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private makeImpulse(ctx: AudioContext): AudioBuffer {
    const seconds = 2.8;
    const frames = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, frames, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < frames; i++) {
        const t = i / ctx.sampleRate;
        const white = this.rng() * 2 - 1;
        low += (white - low) * 0.135;
        const envelope = Math.exp(-t * 2.24) * (1 - Math.exp(-t * 110));
        const motion = 0.88 + 0.12 * Math.sin(t * (7.1 + ch * 0.7));
        data[i] = low * envelope * motion * 2.3;
      }
      const taps = [0.017, 0.029, 0.043, 0.061, 0.083];
      const tapGain = [0.22, -0.16, 0.13, -0.09, 0.07];
      for (let i = 0; i < taps.length; i++) {
        const index = Math.floor((taps[i] + ch * 0.0023) * ctx.sampleRate);
        data[index] += tapGain[i] * (ch === 0 ? 1 : -0.78);
      }
    }
    return buffer;
  }

  private buildBeds(ctx: AudioContext): void {
    const dry = this.dryBus;
    const wet = this.wetSend;
    if (!dry || !wet || !this.whiteNoise || !this.pinkNoise) return;

    const makeBed = (name: BedName): GainNode => {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(dry);
      gain.connect(wet);
      this.bedGains[name] = gain;
      return gain;
    };
    const panned = (node: AudioNode, pan: number): StereoPannerNode => {
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      node.connect(panner);
      return panner;
    };
    const loopSource = (buffer: AudioBuffer): AudioBufferSourceNode => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.start();
      return source;
    };

    const wind = makeBed("wind");
    const windSource = loopSource(this.whiteNoise);
    const windHigh = ctx.createBiquadFilter();
    windHigh.type = "highpass";
    windHigh.frequency.value = 65;
    windHigh.Q.value = 0.4;
    const windBand = ctx.createBiquadFilter();
    windBand.type = "bandpass";
    windBand.frequency.value = 720;
    windBand.Q.value = 0.68;
    const windTrem = ctx.createGain();
    windTrem.gain.value = 0.82;
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.071;
    const windDepth = ctx.createGain();
    windDepth.gain.value = 0.17;
    windLfo.connect(windDepth);
    windDepth.connect(windTrem.gain);
    const windFreqLfo = ctx.createOscillator();
    windFreqLfo.frequency.value = 0.043;
    const windFreqDepth = ctx.createGain();
    windFreqDepth.gain.value = 230;
    windFreqLfo.connect(windFreqDepth);
    windFreqDepth.connect(windBand.frequency);
    windSource.connect(windHigh);
    windHigh.connect(windBand);
    windBand.connect(windTrem);
    panned(windTrem, -0.23).connect(wind);
    windLfo.start();
    windFreqLfo.start();

    const sea = makeBed("sea");
    const seaSource = loopSource(this.pinkNoise);
    const seaLow = ctx.createBiquadFilter();
    seaLow.type = "lowpass";
    seaLow.frequency.value = 365;
    seaLow.Q.value = 0.7;
    const seaHigh = ctx.createBiquadFilter();
    seaHigh.type = "highpass";
    seaHigh.frequency.value = 24;
    const surge = ctx.createGain();
    surge.gain.value = 0.62;
    const surgeLfo = ctx.createOscillator();
    surgeLfo.frequency.value = 0.067;
    const surgeDepth = ctx.createGain();
    surgeDepth.gain.value = 0.24;
    surgeLfo.connect(surgeDepth);
    surgeDepth.connect(surge.gain);
    const swellLfo = ctx.createOscillator();
    swellLfo.frequency.value = 0.117;
    const swellDepth = ctx.createGain();
    swellDepth.gain.value = 0.11;
    swellLfo.connect(swellDepth);
    swellDepth.connect(surge.gain);
    seaSource.connect(seaHigh);
    seaHigh.connect(seaLow);
    seaLow.connect(surge);
    panned(surge, 0).connect(sea);
    surgeLfo.start();
    swellLfo.start();

    const xiao = makeBed("xiao");
    const breathSource = loopSource(this.whiteNoise);
    const breathBand = ctx.createBiquadFilter();
    breathBand.type = "bandpass";
    breathBand.frequency.value = 1480;
    breathBand.Q.value = 1.15;
    const breath = ctx.createGain();
    breath.gain.value = 0.075;
    breathSource.connect(breathBand);
    breathBand.connect(breath);
    panned(breath, 0.08).connect(xiao);
    const xiaoVibrato = ctx.createOscillator();
    xiaoVibrato.frequency.value = 0.17;
    const xiaoDetune = ctx.createGain();
    xiaoDetune.gain.value = 3.4;
    xiaoVibrato.connect(xiaoDetune);
    for (const [frequency, amp] of [
      [D4, 0.042],
      [D4 * (3 / 2), 0.021],
    ] as const) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      gain.gain.value = amp;
      xiaoDetune.connect(osc.detune);
      osc.connect(gain);
      gain.connect(xiao);
      osc.start();
    }
    xiaoVibrato.start();

    const harbor = makeBed("harbor");
    const harborSource = loopSource(this.pinkNoise);
    const harborBand = ctx.createBiquadFilter();
    harborBand.type = "bandpass";
    harborBand.frequency.value = 430;
    harborBand.Q.value = 0.58;
    const chatter = ctx.createGain();
    chatter.gain.value = 0.22;
    const chatterLfo = ctx.createOscillator();
    chatterLfo.frequency.value = 0.21;
    const chatterDepth = ctx.createGain();
    chatterDepth.gain.value = 0.055;
    chatterLfo.connect(chatterDepth);
    chatterDepth.connect(chatter.gain);
    harborSource.connect(harborBand);
    harborBand.connect(chatter);
    panned(chatter, 0.32).connect(harbor);
    chatterLfo.start();
    for (const [frequency, amp] of [
      [55, 0.018],
      [D2, 0.015],
    ] as const) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      gain.gain.value = amp;
      osc.connect(gain);
      gain.connect(harbor);
      osc.start();
    }

    const thunder = makeBed("thunder");
    const rollSource = loopSource(this.pinkNoise);
    const rollLow = ctx.createBiquadFilter();
    rollLow.type = "lowpass";
    rollLow.frequency.value = 88;
    rollLow.Q.value = 0.78;
    const roll = ctx.createGain();
    roll.gain.value = 0.72;
    const rollLfo = ctx.createOscillator();
    rollLfo.frequency.value = 0.037;
    const rollDepth = ctx.createGain();
    rollDepth.gain.value = 0.2;
    rollLfo.connect(rollDepth);
    rollDepth.connect(roll.gain);
    rollSource.connect(rollLow);
    rollLow.connect(roll);
    panned(roll, 0).connect(thunder);
    rollLfo.start();
    for (const [frequency, amp] of [
      [29.14, 0.026],
      [43.65, 0.014],
    ] as const) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      gain.gain.value = amp;
      osc.connect(gain);
      gain.connect(thunder);
      osc.start();
    }
  }

  private resetScheduler(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    this.nextGuzheng = now + 0.8;
    this.nextBells = now + 6;
    this.nextDrum = now + 1.4;
    this.nextCreak = now + 2.2;
    this.nextThunderRoll = now + 11;
  }

  private rampBed(name: BedName, dur: number): void {
    const gain = this.bedGains[name];
    if (!gain) return;
    this.ramp(gain.gain, this.target[name] * BED_SCALE[name], dur);
  }

  private ramp(param: AudioParam, value: number, dur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const end = now + (Number.isFinite(dur) ? Math.max(0.03, dur) : 0.9);
    const current = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(current, now);
    param.linearRampToValueAtTime(value, end);
  }

  private future(at: number): number {
    const ctx = this.ctx;
    return ctx ? Math.max(at, ctx.currentTime + 0.006) : at;
  }

  private voiceOut(
    at: number,
    peak: number,
    attack: number,
    decay: number,
    pan: number,
  ): GainNode {
    const ctx = this.ctx;
    const dry = this.dryBus;
    const wet = this.wetSend;
    if (!ctx || !dry || !wet) throw new Error("audio graph unavailable");
    const out = ctx.createGain();
    const safePeak = Math.max(0.0002, peak);
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(safePeak, at + Math.max(0.002, attack));
    out.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.002, attack) + decay);
    const panner = ctx.createStereoPanner();
    panner.pan.value = clamp(pan, -1, 1);
    out.connect(panner);
    panner.connect(dry);
    panner.connect(wet);
    return out;
  }

  private noiseBurst(
    at: number,
    dur: number,
    peak: number,
    type: BiquadFilterType,
    frequency: number,
    q: number,
    pan: number,
  ): void {
    const ctx = this.ctx;
    const buffer = this.whiteNoise;
    if (!ctx || !buffer || peak <= 0.0005) return;
    const start = this.future(at);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const out = this.voiceOut(start, peak, Math.min(0.009, dur * 0.25), dur, pan);
    source.connect(filter);
    filter.connect(out);
    const offset = this.rng() * Math.max(0, buffer.duration - dur - 0.05);
    source.start(start, offset, dur);
    source.stop(start + dur + 0.025);
  }

  private pluckAt(rawAt: number, degree: number, vol: number): void {
    const ctx = this.ctx;
    if (!ctx || !Number.isFinite(degree) || vol <= 0.0005) return;
    const at = this.future(rawAt);
    const strength = unit(vol);
    const frequency = noteFrequency(degree, D4);
    const out = this.voiceOut(at, strength * 0.44, 0.004, 1.9, 0.08);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 6800;
    filter.Q.value = 0.35;
    filter.connect(out);
    const harmonics = [
      [1, 0.5, "triangle"],
      [2.01, 0.18, "sine"],
      [3.02, 0.095, "sine"],
      [4.06, 0.045, "sine"],
    ] as const;
    for (const [ratio, amp, type] of harmonics) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency * ratio * 1.012, at);
      osc.frequency.exponentialRampToValueAtTime(frequency * ratio, at + 0.045);
      osc.detune.value = (this.rng() - 0.5) * 3.5;
      gain.gain.value = amp;
      osc.connect(gain);
      gain.connect(filter);
      osc.start(at);
      osc.stop(at + 2.05);
    }
    this.noiseBurst(at, 0.055, strength * 0.09, "bandpass", 2600, 1.4, 0.08);
  }

  private bellAt(rawAt: number, pitchStep: number, vol: number): void {
    const ctx = this.ctx;
    if (!ctx || !Number.isFinite(pitchStep) || vol <= 0.0005) return;
    const at = this.future(rawAt);
    const strength = unit(vol);
    const base = noteFrequency(pitchStep, D3);
    const out = this.voiceOut(at, strength * 0.36, 0.007, 5.4, 0.12);
    const ratios = [1, 2.04, 2.83, 3.91, 5.36, 6.78];
    const amps = [0.55, 0.33, 0.22, 0.14, 0.09, 0.055];
    const decays = [5.8, 4.7, 3.9, 3.1, 2.45, 1.9];
    for (let i = 0; i < ratios.length; i++) {
      const osc = ctx.createOscillator();
      const partial = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = base * ratios[i];
      osc.detune.value = (i % 2 === 0 ? -1 : 1) * (1.5 + i);
      partial.gain.setValueAtTime(amps[i], at);
      partial.gain.exponentialRampToValueAtTime(0.0001, at + decays[i]);
      osc.connect(partial);
      partial.connect(out);
      osc.start(at);
      osc.stop(at + decays[i] + 0.06);
    }
    this.noiseBurst(at, 0.09, strength * 0.1, "bandpass", 1900, 1.1, 0.12);
  }

  private drumHit(rawAt: number, vol: number, pan: number): void {
    const ctx = this.ctx;
    if (!ctx || vol <= 0.0005) return;
    const at = this.future(rawAt);
    const strength = unit(vol);
    const out = this.voiceOut(at, strength * 0.5, 0.003, 1.15, pan);
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = "sine";
    body.frequency.setValueAtTime(92, at);
    body.frequency.exponentialRampToValueAtTime(42, at + 0.18);
    bodyGain.gain.value = 0.78;
    body.connect(bodyGain);
    bodyGain.connect(out);
    body.start(at);
    body.stop(at + 1.25);
    this.noiseBurst(at, 0.28, strength * 0.42, "lowpass", 310, 0.72, pan);
    this.noiseBurst(at, 0.06, strength * 0.12, "bandpass", 1450, 0.9, pan);
  }

  private creakAt(rawAt: number, vol: number, pan: number): void {
    const ctx = this.ctx;
    const buffer = this.whiteNoise;
    if (!ctx || !buffer || vol <= 0.0005) return;
    const at = this.future(rawAt);
    const strength = unit(vol);
    const out = this.voiceOut(at, strength * 0.11, 0.12, 0.9, pan);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(190 + this.rng() * 90, at);
    band.frequency.linearRampToValueAtTime(135 + this.rng() * 70, at + 0.8);
    band.Q.value = 9;
    source.connect(band);
    band.connect(out);
    const offset = this.rng() * (buffer.duration - 1.1);
    source.start(at, offset, 0.95);
    source.stop(at + 1.02);
    const groan = ctx.createOscillator();
    const groanGain = ctx.createGain();
    const groanFilter = ctx.createBiquadFilter();
    groan.type = "triangle";
    groan.frequency.setValueAtTime(64 + this.rng() * 12, at);
    groan.frequency.linearRampToValueAtTime(49 + this.rng() * 8, at + 0.8);
    groanGain.gain.value = 0.16;
    groanFilter.type = "lowpass";
    groanFilter.frequency.value = 260;
    groan.connect(groanGain);
    groanGain.connect(groanFilter);
    groanFilter.connect(out);
    groan.start(at);
    groan.stop(at + 1.04);
  }

  private thunderAt(rawAt: number, intensity: number): void {
    const ctx = this.ctx;
    const buffer = this.whiteNoise;
    if (!ctx || !buffer) return;
    const strength = unit(intensity);
    if (strength <= 0.001) return;
    const at = this.future(rawAt);
    const dur = 2.5 + strength * 2.3;
    const out = this.voiceOut(at, strength * 0.5, 0.045, dur, -0.12);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.setValueAtTime(115 + strength * 145, at);
    low.frequency.exponentialRampToValueAtTime(72, at + dur);
    low.Q.value = 0.82;
    source.connect(low);
    low.connect(out);
    const offset = this.rng() * (buffer.duration - dur - 0.1);
    source.start(at, Math.max(0, offset), dur + 0.08);
    source.stop(at + dur + 0.1);
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(43 + strength * 12, at);
    sub.frequency.exponentialRampToValueAtTime(29, at + dur);
    subGain.gain.value = 0.2;
    sub.connect(subGain);
    subGain.connect(out);
    sub.start(at);
    sub.stop(at + dur + 0.1);
    if (strength > 0.45) {
      this.noiseBurst(at, 0.22, strength * 0.13, "highpass", 850, 0.6, -0.12);
    }
  }

  private splashAt(rawAt: number, intensity: number): void {
    const ctx = this.ctx;
    const buffer = this.whiteNoise;
    if (!ctx || !buffer) return;
    const strength = unit(intensity);
    if (strength <= 0.001) return;
    const at = this.future(rawAt);
    const dur = 0.9 + strength * 1.2;
    const out = this.voiceOut(at, strength * 0.42, 0.006, dur, 0.18);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 170;
    const foam = ctx.createBiquadFilter();
    foam.type = "bandpass";
    foam.frequency.setValueAtTime(1300, at);
    foam.frequency.exponentialRampToValueAtTime(620, at + dur);
    foam.Q.value = 0.55;
    source.connect(high);
    high.connect(foam);
    foam.connect(out);
    const offset = this.rng() * (buffer.duration - dur - 0.1);
    source.start(at, Math.max(0, offset), dur);
    source.stop(at + dur + 0.03);
    const body = ctx.createBufferSource();
    const bodyLow = ctx.createBiquadFilter();
    body.buffer = buffer;
    bodyLow.type = "lowpass";
    bodyLow.frequency.value = 420;
    body.connect(bodyLow);
    bodyLow.connect(out);
    body.start(at, Math.max(0, this.rng() * (buffer.duration - dur - 0.1)), dur * 0.7);
    body.stop(at + dur * 0.7 + 0.03);
    this.noiseBurst(at, 0.34, strength * 0.12, "highpass", 2300, 0.8, 0.18);
  }
}

export function createAudioSystem(): AudioSystem {
  return new PentatonicAudio();
}
