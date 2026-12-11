/**
 * [INPUT]: 依赖 core/runtime 的 lerp 工具与浏览器 WebAudio API。
 * [OUTPUT]: 提供程序化海战音频引擎 AU（海浪、船体木声、齐射炮火、火枪、风声与钟声）及辅助函数 E、nrm。
 * [POS]: audio/ 唯一音频模块，实现零音频素材依赖的全程序化海战音景合成。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { lerp } from "../core/runtime";

const AU = (() => {
  let ctx, out, master, verb, noise, L: Record<string, any> = {}, muted = false, cut = false, nextDrum = 0, drumEvery = 0, nextCreak = 0, creakRate = 0, drumVol = .5;
  const now = () => ctx.currentTime;
  function nbuf(sec, col) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (col) { l = l * .985 + w * .12; d[i] = l * 3; } else d[i] = w; }
    return b;
  }
  function loop(buf: any, type: any, f: number, q: number, to?: any) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(to || master); s.start(); return { g, fl, s }; }
  function init() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = 1; master = ctx.createGain(); master.gain.value = .9;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .3;
    master.connect(comp); comp.connect(out); out.connect(ctx.destination);
    // a long dark room for everything to ring in
    const ir = ctx.createBuffer(2, ctx.sampleRate * 3.4, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; l = l * .72 + (Math.random() * 2 - 1) * .28; d[i] = l * Math.pow(1 - t, 3.2) * (t < .01 ? t * 100 : 1); } }
    verb = ctx.createConvolver(); verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = .55; verb.connect(vg); vg.connect(master);
    noise = nbuf(5, false); const brown = nbuf(6, true);
    L.wind = loop(noise, 'bandpass', 520, .7); L.howl = loop(noise, 'bandpass', 1500, 9); L.sea = loop(brown, 'lowpass', 420, .3); L.roar = loop(brown, 'lowpass', 190, .8); L.rain = loop(noise, 'highpass', 3200, .4);
    // slow breathing on wind and sea
    const lf = (f, d, p) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = d; o.connect(g); g.connect(p); o.start(); };
    lf(.07, 180, L.wind.fl.frequency); lf(.11, 420, L.howl.fl.frequency); lf(.09, 120, L.sea.fl.frequency); lf(.31, 40, L.roar.fl.frequency);
    // drone: an open fifth on D, with a tension partial and one held note for below decks
    const voice = (freqs, type, cut, det) => { const g = ctx.createGain(); g.gain.value = 0; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = .6; f.connect(g); g.connect(master); const vs = ctx.createGain(); vs.gain.value = .5; g.connect(vs); vs.connect(verb);
      freqs.forEach((fr, i) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = (i % 2 ? det : -det) + i; const og = ctx.createGain(); og.gain.value = 1 / freqs.length; o.connect(og); og.connect(f); o.start(); });
      return { g, f }; };
    L.drone = voice([73.42, 73.42, 110, 146.83], 'sawtooth', 420, 5); L.tense = voice([77.78, 155.56, 207.65], 'sawtooth', 520, 7); L.hold = voice([293.66, 293.66, 146.83], 'triangle', 1300, 3); L.high = voice([587.33, 880.0], 'sine', 3000, 4);
    lf(.05, 160, L.drone.f.frequency); lf(4.6, 2.2, L.hold.f.detune);
  }
  const set = (l, v, tc) => { if (ctx && L[l]) L[l].g.gain.setTargetAtTime(v, now(), tc || 1.1); };
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, .0002), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function burst(t: number, type: any, f0: number, f1: number, q: number, dur: number, vol: number, wet?: number, pan?: number) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopStart = Math.random() * 3; const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    const g = ctx.createGain(); env(g, t, .004, vol, dur); s.connect(fl); fl.connect(g);
    let dst = g; if (pan != null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); dst = p; }
    dst.connect(master); if (wet) { const w = ctx.createGain(); w.gain.value = wet; dst.connect(w); w.connect(verb); }
    s.start(t, Math.random() * 3); s.stop(t + dur + .1);
  }
  function tone(t: number, type: any, f0: number, f1: number, dur: number, vol: number, wet?: number, a?: number) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * .7); const g = ctx.createGain(); env(g, t, a || .005, vol, dur); o.connect(g); g.connect(master); if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); } o.start(t); o.stop(t + dur + .2); }
  const ok = () => ctx && !cut;
  const S = {
    init, get ready() { return !!ctx; },
    mix(m, tc) { for (const k of ['wind', 'howl', 'sea', 'roar', 'rain', 'drone', 'tense', 'hold', 'high']) set(k, m[k] || 0, tc); drumEvery = m.drum || 0; drumVol = m.drumVol || .5; creakRate = m.creak || 0; if (ctx && drumEvery && nextDrum < now()) nextDrum = now() + .6; },
    cannon(vol, far?: any, delay?: any, pan?: any) { if (!ok()) return; const t = now() + (delay || 0); burst(t, 'lowpass', lerp(1400, 260, far), lerp(160, 60, far), .5, lerp(1.1, 2.2, far), vol, .5 + far * .4, pan == null ? Math.random() * 1.4 - .7 : pan); tone(t, 'sine', lerp(95, 60, far), 30, lerp(.5, .9, far), vol * .9, .3); },
    thump(vol) { if (!ok()) return; const t = now(); burst(t, 'lowpass', 150, 50, .7, 1.4, vol, .7); tone(t, 'sine', 52, 30, .7, vol, .4); },
    drum() { if (!ok()) return; const t = now(); tone(t, 'sine', 88, 41, 1, drumVol, .5); burst(t, 'lowpass', 240, 80, .6, .22, drumVol * .5, .5); },
    crack() { if (!ctx) return; const t = now(); burst(t, 'highpass', 1800, 700, .4, .09, 1.6, .9); burst(t, 'lowpass', 900, 120, .5, .3, 1.2, .9); },
    crash(vol) { if (!ok()) return; const t = now(); burst(t, 'bandpass', 2400, 600, .8, .35, vol, .35); burst(t + .02, 'lowpass', 500, 90, .6, .5, vol * .8, .3); for (let i = 0; i < 5; i++) burst(t + .05 + Math.random() * .4, 'bandpass', 1500 + Math.random() * 2500, 900, 5, .05, vol * .35, .2, Math.random() * 2 - 1); },
    whizz() { if (!ok()) return; const t = now(); burst(t, 'bandpass', 2600, 500, 6, .45, .22, .2, Math.random() * 2 - 1); },
    splash(vol) { if (!ok()) return; burst(now(), 'bandpass', 900, 2600, .8, .5, vol, .2); },
    creak() { if (!ok()) return; let t = now(); const f = 60 + Math.random() * 70, bf = 500 + Math.random() * 900, n = 5 + (Math.random() * 9 | 0);
      for (let i = 0; i < n; i++) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * (1 + i * .012); const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = bf * (1 + i * .03); fl.Q.value = 14; const g = ctx.createGain(); env(g, t, .004, .16, .05); o.connect(fl); fl.connect(g); g.connect(master); const w = ctx.createGain(); w.gain.value = .5; g.connect(w); w.connect(verb); o.start(t); o.stop(t + .12); t += .035 + i * .012 + Math.random() * .02; } },
    bell(n) { if (!ok()) return; let t = now() + .05; for (let i = 0; i < n; i++) { for (const [m, v, d] of [[1, .22, 3.2], [2.0, .13, 2.4], [2.76, .1, 1.7], [4.07, .05, 1.1], [5.4, .03, .7]]) tone(t, 'sine', 640 * m, 0, d, v, .6, .003); t += i % 2 ? .95 : .42; } },
    blip(i) { if (!ok()) return; const sc = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24, 26], f = 293.66 * Math.pow(2, sc[i % 12] / 12), t = now(); tone(t, 'triangle', f, 0, 1.6, .16, .9, .01); tone(t, 'sine', f * 2, 0, .9, .05, .9, .01); },
    thunder(vol) { if (!ok()) return; const t = now(); burst(t, 'lowpass', 2000, 300, .3, .25, vol, .9); for (let i = 0; i < 5; i++) burst(t + .12 + i * .45 + Math.random() * .3, 'lowpass', 260, 60, .5, 1.4, vol * (.8 - i * .12), .9, Math.random() * 1.6 - .8); },
    silence() { if (!ctx) return; cut = true; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(master.gain.value, now() + .09); master.gain.linearRampToValueAtTime(0, now() + .14); },
    restore(tc) { if (!ctx) return; cut = false; master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(.9, now(), tc || 1.5); },
    get cut() { return cut; },
    mute(m) { muted = m; if (ctx) out.gain.setTargetAtTime(m ? 0 : 1, now(), .08); },
    get muted() { return muted; },
    suspend(s) { if (ctx) s ? ctx.suspend() : ctx.resume(); },
    tick() {
      if (!ctx) return; const t = now();
      if (drumEvery && t >= nextDrum) { S.drum(); nextDrum = t + drumEvery; }
      if (creakRate && t >= nextCreak) { S.creak(); nextCreak = t + (2 + Math.random() * 6) / creakRate; }
    }
  };
  return S;
})();
const nrm = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const ENV0 = { sun: nrm(.94, .045, .33), sunCol: [1.25, .66, .36], zen: [.055, .075, .12], hor: [.27, .265, .30], amb: [.10, .12, .16], fog: .00052, glow: 1.7, swell: 1.15, chop: .5, fill: .5, lamp: 1.2, cloud: .6, stars: 0, water: [.03, .05, .065], exp: 1.05, bloom: .12, thr: .95, vig: .6, sat: .9, con: 1.04, tint: [1, 1, 1], grain: .055, scat: 0, sunK: 1, foam: 0, rain: 0, chart: 0, fade: 0, lampR: 2600, wind: [2.2, 0, .7] };
const E = o => Object.assign({}, ENV0, o);

export { AU, E, nrm };
