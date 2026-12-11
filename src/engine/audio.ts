import { mulberry32 } from "./math";

export interface AudioEngine {
  muted: boolean;
  unlock(): void;
  toggleMute(): boolean;
  setScene(sceneId: string): void;
  hit(kind: "click" | "chime" | "pulse" | "slam" | "spark"): void;
  transition(name: string, dur: number): void;
}

const SCENE_CHORDS: Record<string, number[]> = {
  office: [220, 277.18],
  tower: [146.83, 220, 293.66, 369.99],
  boat: [130.81, 196.0, 261.63, 329.63],
  loop: [164.81, 246.94, 329.63, 415.3],
  swarm: [110.0, 164.81, 220.0, 329.63],
  dominoes: [138.59, 207.65, 277.18],
  calendar: [174.61, 261.63, 349.23],
  lamp: [123.47, 185.0, 246.94, 369.99],
  selectall: [110.0, 146.83, 220.0, 293.66],
  aim: [196.0, 293.66, 392.0],
  futures: [146.83, 220.0, 329.63],
  pile: [164.81, 220.0, 329.63],
  questions: [220.0, 329.63]
};

/**
 * 100% procedural WebAudio synthesizer: zero audio asset downloads.
 * Generates stereo convolution reverb IR, warm harmonic scene beds,
 * transition sweeps, and tactile beat cues on the fly.
 */
export function createAudioEngine(): AudioEngine {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let wetBus: ConvolverNode | null = null;
  let bedOscs: OscillatorNode[] = [];
  let bedGain: GainNode | null = null;
  let currentScene = "";
  let muted = false;

  function ensureContext(): AudioContext | null {
    if (ctx) {
      if (ctx.state === "suspended") void ctx.resume();
      return ctx;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.22;
    master.connect(ctx.destination);

    // Build procedural stereo reverb impulse response (2.4s warm tail)
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 2.4);
    const ir = ctx.createBuffer(2, len, sr);
    const rand = mulberry32(4219);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 3.2) * (1 - Math.exp(-i / (sr * 0.015)));
        const n = (rand() * 2 - 1) * env;
        lp = lp * 0.72 + n * 0.28;
        data[i] = lp;
      }
    }
    wetBus = ctx.createConvolver();
    wetBus.buffer = ir;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.45;
    wetBus.connect(wetGain);
    wetGain.connect(master);
    return ctx;
  }

  function startBed(sceneId: string): void {
    const c = ensureContext();
    if (!c || !master || !wetBus) return;
    const now = c.currentTime;

    if (bedGain) {
      const oldGain = bedGain;
      const oldOscs = bedOscs;
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(oldGain.gain.value, now);
      oldGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      setTimeout(() => {
        oldOscs.forEach((o) => {
          try { o.stop(); } catch {}
        });
        oldGain.disconnect();
      }, 1050);
    }

    const freqs = SCENE_CHORDS[sceneId] ?? [146.83, 220];
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(sceneId === "office" || sceneId === "questions" ? 0.04 : 0.14, now + 1.4);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = sceneId === "office" ? 420 : 880;
    filter.connect(g);
    g.connect(master);
    g.connect(wetBus);

    const oscs: OscillatorNode[] = [];
    freqs.forEach((f, idx) => {
      const o = c.createOscillator();
      o.type = idx % 2 === 0 ? "sine" : "triangle";
      o.frequency.value = f * (1 + (idx - 1) * 0.0018);
      const og = c.createGain();
      og.gain.value = 0.35 / freqs.length;
      o.connect(og);
      og.connect(filter);
      o.start(now);
      oscs.push(o);
    });

    bedGain = g;
    bedOscs = oscs;
  }

  return {
    get muted() {
      return muted;
    },
    unlock() {
      ensureContext();
      if (currentScene && bedOscs.length === 0) startBed(currentScene);
    },
    toggleMute() {
      muted = !muted;
      if (master && ctx) {
        master.gain.setTargetAtTime(muted ? 0 : 0.22, ctx.currentTime, 0.06);
      }
      return muted;
    },
    setScene(sceneId: string) {
      if (sceneId === currentScene) return;
      currentScene = sceneId;
      if (ctx) startBed(sceneId);
    },
    hit(kind) {
      if (!ctx || !master || !wetBus || muted) return;
      const now = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      if (kind === "click") {
        o.type = "triangle";
        o.frequency.setValueAtTime(920, now);
        o.frequency.exponentialRampToValueAtTime(240, now + 0.04);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      } else if (kind === "slam") {
        o.type = "sine";
        o.frequency.setValueAtTime(140, now);
        o.frequency.exponentialRampToValueAtTime(36, now + 0.35);
        g.gain.setValueAtTime(0.45, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      } else if (kind === "spark") {
        o.type = "sine";
        o.frequency.setValueAtTime(1318, now);
        o.frequency.exponentialRampToValueAtTime(880, now + 0.22);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      } else {
        o.type = "sine";
        o.frequency.setValueAtTime(kind === "pulse" ? 330 : 587.33, now);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      }
      o.connect(g);
      g.connect(master);
      g.connect(wetBus);
      o.start(now);
      o.stop(now + 0.75);
    },
    transition(name, dur) {
      if (!ctx || !master || !wetBus || muted) return;
      const now = ctx.currentTime;
      const len = Math.max(0.4, Math.min(dur, 3.0));
      // Filtered noise swell
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
      const data = buf.getChannelData(0);
      const rand = mulberry32(name.length * 131 + Math.floor(now * 100));
      for (let i = 0; i < data.length; i++) data[i] = rand() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = name === "tear" || name === "fold" ? 3.0 : 1.4;
      bp.frequency.setValueAtTime(name === "slam" ? 900 : 220, now);
      bp.frequency.exponentialRampToValueAtTime(name === "portal-in" ? 1800 : 520, now + len * 0.6);
      bp.frequency.exponentialRampToValueAtTime(180, now + len);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.24, now + len * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, now + len);

      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      g.connect(wetBus);
      src.start(now);
    }
  };
}
