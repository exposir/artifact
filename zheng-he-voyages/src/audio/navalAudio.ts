/**
 * [INPUT]: 依赖 core/runtime 的 lerp 工具与浏览器 WebAudio API。
 * [OUTPUT]: 提供程序化远洋与五声古乐音频引擎 AU（海浪、季风、船木吱呀、启航铜锣、编钟、古筝五声牵星音、战鼓与碗口铳）及环境工厂 E、nrm。
 * [POS]: audio/ 唯一音频模块，实现零外部音频文件依赖的全程序化航海与明代雅乐音景合成。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { lerp } from "../core/runtime";

const AU = (() => {
  let ctx: AudioContext, out: GainNode, master: GainNode, verb: ConvolverNode, noise: AudioBuffer;
  const L: Record<string, any> = {};
  let muted = false, cut = false, nextDrum = 0, drumEvery = 0, nextCreak = 0, creakRate = 0, drumVol = .45;
  let nextPluck = 0, pluckRate = 0, pluckStep = 0;
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
  const now = () => ctx.currentTime;

  function nbuf(sec: number, col: boolean) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (col) { l = l * .985 + w * .12; d[i] = l * 3; } else d[i] = w;
    }
    return b;
  }

  function loop(buf: AudioBuffer, type: BiquadFilterType, f: number, q: number, to?: AudioNode) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    s.connect(fl); fl.connect(g); g.connect(to || master); s.start();
    return { g, fl, s };
  }

  function init() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; master = ctx.createGain(); master.gain.value = .88;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .3;
    master.connect(comp); comp.connect(out); out.connect(ctx.destination);

    const ir = ctx.createBuffer(2, ctx.sampleRate * 3.6, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let l = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / d.length; l = l * .74 + (Math.random() * 2 - 1) * .26;
        d[i] = l * Math.pow(1 - t, 3.1) * (t < .01 ? t * 100 : 1);
      }
    }
    verb = ctx.createConvolver(); verb.buffer = ir;
    const vg = ctx.createGain(); vg.gain.value = .58; verb.connect(vg); vg.connect(master);

    noise = nbuf(5, false); const brown = nbuf(6, true);
    L.wind = loop(noise, "bandpass", 500, .7);
    L.howl = loop(noise, "bandpass", 1420, 8.5);
    L.sea = loop(brown, "lowpass", 410, .3);
    L.roar = loop(brown, "lowpass", 185, .8);
    L.rain = loop(noise, "highpass", 3200, .4);

    const lf = (f: number, d: number, p: AudioParam) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; g.gain.value = d; o.connect(g); g.connect(p); o.start();
    };
    lf(.07, 175, L.wind.fl.frequency); lf(.11, 390, L.howl.fl.frequency);
    lf(.085, 115, L.sea.fl.frequency); lf(.29, 40, L.roar.fl.frequency);

    const voice = (freqs: number[], type: OscillatorType, cutF: number, det: number) => {
      const g = ctx.createGain(); g.gain.value = 0;
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cutF; f.Q.value = .65;
      f.connect(g); g.connect(master);
      const vs = ctx.createGain(); vs.gain.value = .55; g.connect(vs); vs.connect(verb);
      freqs.forEach((fr, i) => {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = (i % 2 ? det : -det) + i;
        const og = ctx.createGain(); og.gain.value = 1 / freqs.length; o.connect(og); og.connect(f); o.start();
      });
      return { g, f };
    };
    // D-Gong pentatonic drone (D2-A2-D3), dark tension fifth, warm bamboo xiao fifth (D4-A3), starlit harmonic (A4-E5)
    L.drone = voice([73.42, 73.42, 110.0, 146.83], "sawtooth", 390, 4);
    L.tense = voice([77.78, 155.56, 220.0], "sawtooth", 480, 7);
    L.hold = voice([293.66, 220.0, 146.83], "triangle", 1150, 3);
    L.high = voice([440.0, 659.25], "sine", 2600, 3);
    lf(.05, 140, L.drone.f.frequency); lf(4.2, 2.5, L.hold.f.detune);
  }

  const set = (l: string, v: number, tc?: number) => { if (ctx && L[l]) L[l].g.gain.setTargetAtTime(v, now(), tc || 1.1); };
  function env(g: GainNode, t: number, a: number, peak: number, d: number) {
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, .0002), t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
  }
  function burst(t: number, type: BiquadFilterType, f0: number, f1: number, q: number, dur: number, vol: number, wet?: number, pan?: number) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopStart = Math.random() * 3;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    const g = ctx.createGain(); env(g, t, .004, vol, dur); s.connect(fl); fl.connect(g);
    let dst: AudioNode = g;
    if (pan != null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); dst = p; }
    dst.connect(master);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; dst.connect(w); w.connect(verb); }
    s.start(t, Math.random() * 3); s.stop(t + dur + .1);
  }
  function tone(t: number, type: OscillatorType, f0: number, f1: number, dur: number, vol: number, wet?: number, a?: number) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * .7);
    const g = ctx.createGain(); env(g, t, a || .005, vol, dur); o.connect(g); g.connect(master);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
    o.start(t); o.stop(t + dur + .2);
  }
  const ok = () => ctx && !cut;

  const S = {
    init,
    get ready() { return !!ctx; },
    mix(m: Record<string, any>, tc?: number) {
      for (const k of ["wind", "howl", "sea", "roar", "rain", "drone", "tense", "hold", "high"]) set(k, m[k] || 0, tc);
      drumEvery = m.drum || 0; drumVol = m.drumVol || .45; creakRate = m.creak || 0; pluckRate = m.pluck || 0;
      if (ctx && drumEvery && nextDrum < now()) nextDrum = now() + .6;
      if (ctx && pluckRate && nextPluck < now()) nextPluck = now() + 1.2;
    },
    gong(vol?: number) {
      if (!ok()) return;
      const v = vol == null ? .7 : vol, t = now() + .02;
      for (const [m, a, d] of [[1, .34, 4.6], [1.41, .2, 3.8], [1.98, .15, 3.1], [2.87, .09, 2.3], [3.62, .05, 1.7]]) {
        tone(t, "sine", 110 * m, 108.5 * m, d, v * a, .85, .018);
      }
      burst(t, "bandpass", 620, 180, 1.4, 1.9, v * .22, .8);
    },
    cannon(vol: number, far?: number, delay?: number, pan?: number) {
      if (!ok()) return;
      const f = far || 0, t = now() + (delay || 0);
      burst(t, "lowpass", lerp(1400, 260, f), lerp(160, 60, f), .5, lerp(1.1, 2.2, f), vol, .5 + f * .4, pan == null ? Math.random() * 1.4 - .7 : pan);
      tone(t, "sine", lerp(95, 60, f), 30, lerp(.5, .9, f), vol * .9, .3);
    },
    thump(vol: number) { if (!ok()) return; const t = now(); burst(t, "lowpass", 150, 50, .7, 1.4, vol, .7); tone(t, "sine", 52, 30, .7, vol, .4); },
    drum() { if (!ok()) return; const t = now(); tone(t, "sine", 84, 40, 1.05, drumVol, .55); burst(t, "lowpass", 220, 75, .6, .24, drumVol * .48, .5); },
    crash(vol: number) {
      if (!ok()) return; const t = now();
      burst(t, "bandpass", 2300, 600, .8, .35, vol, .35);
      burst(t + .02, "lowpass", 500, 90, .6, .5, vol * .8, .3);
      for (let i = 0; i < 4; i++) burst(t + .05 + Math.random() * .35, "bandpass", 1400 + Math.random() * 2200, 850, 5, .05, vol * .32, .2, Math.random() * 2 - 1);
    },
    splash(vol: number) { if (!ok()) return; burst(now(), "bandpass", 900, 2500, .8, .5, vol, .2); },
    creak() {
      if (!ok()) return; let t = now();
      const f = 58 + Math.random() * 65, bf = 480 + Math.random() * 860, n = 5 + ((Math.random() * 8) | 0);
      for (let i = 0; i < n; i++) {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * (1 + i * .012);
        const fl = ctx.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = bf * (1 + i * .03); fl.Q.value = 14;
        const g = ctx.createGain(); env(g, t, .004, .15, .05); o.connect(fl); fl.connect(g); g.connect(master);
        const w = ctx.createGain(); w.gain.value = .5; g.connect(w); w.connect(verb);
        o.start(t); o.stop(t + .12); t += .035 + i * .012 + Math.random() * .02;
      }
    },
    bell(n: number) {
      if (!ok()) return; let t = now() + .05;
      for (let i = 0; i < n; i++) {
        for (const [m, v, d] of [[1, .21, 3.4], [1.99, .12, 2.5], [2.74, .09, 1.8], [4.05, .045, 1.1]]) tone(t, "sine", 587.33 * m, 0, d, v, .68, .004);
        t += i % 2 ? .95 : .44;
      }
    },
    blip(i: number, vol?: number) {
      if (!ok()) return;
      const v = vol == null ? .17 : vol;
      const f = 293.66 * Math.pow(2, PENTA[i % PENTA.length] / 12), t = now();
      tone(t, "triangle", f, f * .998, 1.85, v, .92, .006);
      tone(t, "sine", f * 2, 0, 1.05, v * .32, .92, .004);
      burst(t, "bandpass", f * 3.2, f * 1.4, 3.5, .035, v * .22, .4);
    },
    thunder(vol: number) {
      if (!ok()) return; const t = now();
      burst(t, "lowpass", 2000, 300, .3, .25, vol, .9);
      for (let i = 0; i < 5; i++) burst(t + .12 + i * .45 + Math.random() * .3, "lowpass", 260, 60, .5, 1.4, vol * (.8 - i * .12), .9, Math.random() * 1.6 - .8);
    },
    silence() { if (!ctx) return; cut = true; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(master.gain.value, now() + .09); master.gain.linearRampToValueAtTime(0, now() + .14); },
    restore(tc?: number) { if (!ctx) return; cut = false; master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(.88, now(), tc || 1.5); },
    get cut() { return cut; },
    mute(m: boolean) { muted = m; if (ctx) out.gain.setTargetAtTime(m ? 0 : 1, now(), .08); },
    get muted() { return muted; },
    suspend(s: boolean) { if (ctx) s ? ctx.suspend() : ctx.resume(); },
    tick() {
      if (!ctx) return; const t = now();
      if (drumEvery && t >= nextDrum) { S.drum(); nextDrum = t + drumEvery; }
      if (creakRate && t >= nextCreak) { S.creak(); nextCreak = t + (2 + Math.random() * 6) / creakRate; }
      if (pluckRate && t >= nextPluck) {
        const idx = [0, 3, 4, 2, 5, 4, 1, 3][pluckStep++ % 8];
        S.blip(idx, .075);
        nextPluck = t + (2.6 + Math.random() * 3.8) / pluckRate;
      }
    }
  };
  return S;
})();

const nrm = (x: number, y: number, z: number) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const ENV0 = {
  sun: nrm(.93, .055, .35), sunCol: [1.32, .70, .36], zen: [.055, .078, .125], hor: [.29, .265, .28], amb: [.11, .125, .16],
  fog: .00048, glow: 1.75, swell: 1.1, chop: .48, fill: .62, lamp: 1.35, cloud: .56, stars: 0, water: [.028, .052, .068],
  exp: 1.05, bloom: .14, thr: .92, vig: .6, sat: .95, con: 1.04, tint: [1, 1, 1], grain: .052, scat: 0, sunK: 1, foam: 0,
  rain: 0, chart: 0, fade: 0, lampR: 2600, wind: [2.2, 0, .7]
};
const E = (o: Record<string, any>) => Object.assign({}, ENV0, o);

export { AU, E, nrm };
