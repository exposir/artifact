/**
 * [INPUT]: 依赖 ./dsp 的滤波与音高工具，依赖 ./sfx-bank、./instrument-bank 和 ./instruments 的声音元数据。
 * [OUTPUT]: U3：混音总线、SFX 播放器与 pad 声部控制器。
 * [POS]: audio 的实时播放层；engine 以 U3 构建主图，bed 模块通过 E.pad 创建持续声部。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Gt, Vn } from "./dsp";
import { cc } from "./instrument-bank";
import { n0 } from "./instruments";
import { Sr } from "./sfx-bank";

interface PlayOptions {
  g?: number;
  rate?: number;
  pan?: number;
  to?: any;
  dur?: number;
  loop?: boolean;
  offset?: number;
  lp?: number;
  hp?: number;
  atk?: number;
  rel?: number;
}

interface RawPlayOptions {
  g?: number;
  rate?: number;
  pan?: number;
  to?: any;
  v?: number;
  dur?: number;
  offset?: number;
  lp?: number;
}

interface PadOptions {
  g?: number;
  atk?: number;
  lp?: number;
  hp?: number;
  pan?: number;
  to?: any;
  drift?: number;
  loopAt?: number;
  q?: number;
}

export function U3(i, t) {
  let e = (m = 1) => {
      let g = i.createGain();
      return ((g.gain.value = m), g);
    },
    n: any = {
      ctx: i,
      bank: t,
      get now() {
        return i.currentTime;
      },
      H: Gt,
    },
    o = e(1),
    s = i.createDynamicsCompressor(),
    a = e(1),
    r = i.createWaveShaper(),
    l = e(1);
  ((s.threshold.value = -15),
    (s.knee.value = 10),
    (s.ratio.value = 5),
    (s.attack.value = 0.004),
    (s.release.value = 0.22),
    (a.gain.value = n.makeDown = 0.557));
  {
    let g = new Float32Array(4097),
      b = 0.26,
      y = 0.4;
    for (let S = 0; S < 4097; S++) {
      let M = (S / 4096) * 2 - 1,
        w = Math.abs(M),
        E = w < b ? w : b + (y - b) * Math.tanh((w - b) / (y - b));
      g[S] = Math.sign(M) * E;
    }
    r.curve = g;
  }
  (o.connect(s),
    s.connect(a),
    a.connect(r),
    r.connect(l),
    l.connect(i.destination),
    (n.master = l),
    (n.sum = o),
    (n.bedBus = e(1)),
    (n.hitBus = e(1)),
    (n.trBus = e(1)));
  for (let m of [n.bedBus, n.hitBus, n.trBus]) m.connect(o);
  let c = e(1),
    u = e(1);
  ((n.hall = c), (n.room = u));
  let f = !1,
    h = !1,
    d = (m) => {
      if (!m || m.sampleRate === i.sampleRate) return m;
      let g = i.createBuffer(m.numberOfChannels, m.length, i.sampleRate);
      for (let b = 0; b < m.numberOfChannels; b++) g.copyToChannel(m.getChannelData(b), b);
      return g;
    };
  ((n.ready = (m) => {
    if (!f && m !== 1) {
      let g = d(t.get("ir.hall"));
      if (g) {
        let b = i.createConvolver();
        b.buffer = g;
        let y = e(1);
        (c.connect(b), b.connect(y), y.connect(o), (f = !0));
      }
    }
    if (!h) {
      let g = d(t.get("ir.room"));
      if (g) {
        let b = i.createConvolver();
        b.buffer = g;
        let y = e(0.8);
        (u.connect(b), b.connect(y), y.connect(o), (h = !0));
      }
    }
  }),
    (n.group = (m, { gain: g = 1, mid: b = 0.25, wet: y = 0.6, room: S = 0 } = {}) => {
      let M = e(g),
        w = e(g),
        E = e(),
        T = e(),
        _ = e(),
        R = e(b),
        L = e(y);
      if (
        (M.connect(m),
        w.connect(c),
        E.connect(M),
        T.connect(M),
        _.connect(M),
        T.connect(R),
        _.connect(L),
        R.connect(w),
        L.connect(w),
        S)
      ) {
        let k = e(S);
        (M.connect(k), k.connect(u));
      }
      return {
        dry: E,
        mid: T,
        wet: _,
        out: M,
        send: w,
        fade(k, P, C) {
          for (let A of [M.gain, w.gain])
            try {
              let N = i.currentTime,
                G = A.value;
              (A.cancelScheduledValues(N),
                P > N + 0.01 && A.setValueAtTime(G, N),
                A.setValueAtTime(G, Math.max(N, P)),
                A.linearRampToValueAtTime(k, Math.max(N, P) + Math.max(0.01, C)));
            } catch {}
        },
        free() {
          try {
            for (let k of [M, w, E, T, _, R, L]) k.disconnect();
          } catch {}
        },
      };
    }));
  let p = (n.hold = (m, g) => {
    try {
      if (m.cancelAndHoldAtTime) m.cancelAndHoldAtTime(g);
      else {
        let b = m.value;
        (m.cancelScheduledValues(g), m.setValueAtTime(b, g));
      }
    } catch {}
  });
  ((n.curve = (m, g, b, y, S) => {
    m.setValueAtTime(y[0][1], g + y[0][0] * b);
    for (let M = 1; M < y.length; M++)
      S
        ? m.exponentialRampToValueAtTime(Math.max(1e-4, y[M][1]), g + y[M][0] * b)
        : m.linearRampToValueAtTime(y[M][1], g + y[M][0] * b);
  }),
    (n.play = (
      m,
      g,
      {
        g: b = 1,
        rate: y = 1,
        pan: S = 0,
        to: M,
        dur: w = 0,
        loop: E = !1,
        offset: T = 0,
        lp: _ = 0,
        hp: R = 0,
        atk: L = 0,
        rel: k = 0,
      }: PlayOptions = {},
    ) => {
      if (!m) return null;
      let P = i.createBufferSource();
      ((P.buffer = m), (P.playbackRate.value = y), (P.loop = E));
      let C = P,
        A = null,
        N = null;
      (_ &&
        ((A = i.createBiquadFilter()),
        (A.type = "lowpass"),
        (A.frequency.value = _),
        (A.Q.value = 0.5),
        C.connect(A),
        (C = A)),
        R &&
          ((N = i.createBiquadFilter()),
          (N.type = "highpass"),
          (N.frequency.value = R),
          (N.Q.value = 0.5),
          C.connect(N),
          (C = N)));
      let G = e(b);
      (C.connect(G), (C = G));
      let B = null;
      return (
        S && ((B = i.createStereoPanner()), (B.pan.value = Vn(S, -1, 1)), C.connect(B), (C = B)),
        C.connect(M || n.hitBus),
        (g = Math.max(g, i.currentTime)),
        L && (G.gain.setValueAtTime(0, g), G.gain.linearRampToValueAtTime(b, g + L)),
        P.start(g, T),
        w &&
          (k && (G.gain.setValueAtTime(b, g + w - k), G.gain.linearRampToValueAtTime(0, g + w)),
          P.stop(g + w + 0.02)),
        (P.onended = () => {
          try {
            (P.disconnect(),
              G.disconnect(),
              A && A.disconnect(),
              N && N.disconnect(),
              B && B.disconnect(),
              C.disconnect());
          } catch {}
        }),
        { src: P, g: G.gain, lp: A && A.frequency, hp: N && N.frequency, pan: B && B.pan, t: g }
      );
    }),
    (n.note = (m, g, b, y = {}) => {
      let S = n0[m];
      if (!S) return;
      let M = S[0],
        w = 9;
      for (let _ of S) {
        let R = Math.abs(Math.log2(g / Gt(_)));
        R < w && ((w = R), (M = _));
      }
      let E = "ins." + m + "." + M,
        T = t.get(E);
      return T ? n.play(T, b, { ...y, rate: g / Gt(M) }) : (t.need(E), null);
    }),
    (n.voice = (m, g, b, y) => {
      let S = "ins.voice" + m + ".8",
        M = t.get(S);
      if (!M) {
        t.need(S);
        return;
      }
      return n.play(M, b, { ...y, rate: g / Gt(8) });
    }));
  let x: any = {};
  n.raw = (
    m,
    g,
    { g: b = 1, rate: y = 1, pan: S = 0, to: M, v: w, dur: E, offset: T, lp: _ }: RawPlayOptions = {},
  ) => {
    let R = Sr[m];
    if (!R) return null;
    let L = w ?? Math.floor(Math.random() * R[0]);
    (w == null && R[0] > 1 && L === x[m] && (L = (L + 1) % R[0]), (x[m] = L));
    let k = "hit." + m + "." + L,
      P = t.get(k);
    if (!P) {
      for (let C = 0; C < R[0] && !P; C++) P = t.get("hit." + m + "." + C);
      t.need(k);
    }
    return n.play(P, g, { g: b, rate: y, pan: S, to: M, dur: E, offset: T, lp: _ });
  };
  class v {
    declare name: any;
    declare f: any;
    declare nodes: any[];
    declare lp0: any;
    declare F: any;
    declare q: any;
    declare hp0: any;
    declare HP: any;
    declare A: any;
    declare D: any;
    declare pan: any;
    declare to: any;
    declare at: any;
    declare src: any;
    declare t0: any;
    declare g: any;
    declare atk: any;
    declare dead: any;
    declare drift: any;
    declare sp: any;
    declare ph: any;
    constructor(
      g,
      b,
      {
        g: y = 0.2,
        atk: S = 2,
        lp: M = 0,
        hp: w = 0,
        pan: E = 0,
        to: T,
        drift: _ = 0.22,
        loopAt: R = -1,
        q: L = 0.6,
      }: PadOptions = {},
    ) {
      (Object.assign(this, {
        name: g,
        f: b,
        g: y,
        atk: S,
        pan: E,
        to: T,
        drift: _,
        lp0: M,
        hp0: w,
        q: L,
        ph: Math.random() * 6.28,
        sp: 0.12 + Math.random() * 0.22,
        dead: !1,
        src: null,
        t0: 0,
        at: R,
      }),
        this.begin());
    }
    begin() {
      let g = "pad." + this.name,
        b = t.get(g);
      if (!b) {
        t.need(g);
        return;
      }
      let y = i.currentTime,
        S = i.createBufferSource();
      ((S.buffer = b), (S.loop = !0), (S.playbackRate.value = this.f / cc[this.name].f));
      let M = S;
      if (((this.nodes = [S]), this.lp0)) {
        let T = (this.F = i.createBiquadFilter());
        ((T.type = "lowpass"),
          (T.frequency.value = this.lp0),
          (T.Q.value = this.q),
          M.connect(T),
          (M = T),
          this.nodes.push(T));
      }
      if (this.hp0) {
        let T = (this.HP = i.createBiquadFilter());
        ((T.type = "highpass"),
          (T.frequency.value = this.hp0),
          (T.Q.value = 0.5),
          M.connect(T),
          (M = T),
          this.nodes.push(T));
      }
      let w = (this.A = i.createGain());
      ((w.gain.value = 0), M.connect(w), (M = w), this.nodes.push(w));
      let E = (this.D = i.createGain());
      if ((M.connect(E), (M = E), this.nodes.push(E), this.pan)) {
        let T = i.createStereoPanner();
        ((T.pan.value = this.pan), M.connect(T), (M = T), this.nodes.push(T));
      }
      (M.connect(this.to),
        S.start(y, (this.at >= 0 ? this.at : Math.random()) * b.duration),
        (this.src = S),
        (this.t0 = y),
        w.gain.setValueAtTime(0, y),
        this.g > 0 && w.gain.setTargetAtTime(this.g, y, Math.max(0.01, this.atk / 3)));
    }
    set(g, b = 1) {
      if (this.dead) return this;
      if (this.g === g) return this;
      if (((this.g = g), !this.src)) return ((this.atk = b * 3), this);
      let y = this.A.gain,
        S = i.currentTime;
      return (p(y, S), y.setTargetAtTime(g, S, Math.max(0.005, b)), this);
    }
    ramp(g, b) {
      if (this.dead) return this;
      if (((this.g = g), !this.src)) return this;
      let y = this.A.gain,
        S = i.currentTime;
      return (p(y, S), y.linearRampToValueAtTime(g, S + b), this);
    }
    freq(g, b = 0.05) {
      return (
        (this.f = g),
        this.src && this.src.playbackRate.setTargetAtTime(g / cc[this.name].f, i.currentTime, b),
        this
      );
    }
    jump(g) {
      if (((this.f = g), this.src)) {
        let b = this.src.playbackRate;
        (b.cancelScheduledValues(i.currentTime), b.setValueAtTime(g / cc[this.name].f, i.currentTime));
      }
      return this;
    }
    cut(g, b = 0.6) {
      return ((this.lp0 = g), this.F && this.F.frequency.setTargetAtTime(g, i.currentTime, b), this);
    }
    low(g, b = 0.6) {
      return ((this.hp0 = g), this.HP && this.HP.frequency.setTargetAtTime(g, i.currentTime, b), this);
    }
    breathe(g) {
      if (!this.src) {
        this.begin();
        return;
      }
      this.drift &&
        this.D.gain.setTargetAtTime(
          1 +
            this.drift *
              (0.65 * Math.sin(g * this.sp * 6.28 + this.ph) +
                0.35 * Math.sin(g * this.sp * 2.71 * 6.28 + this.ph * 2)),
          g,
          0.25,
        );
    }
    kill(g = i.currentTime, b = 0.3) {
      if (!this.dead && ((this.dead = !0), !!this.src))
        try {
          (p(this.A.gain, g), this.A.gain.setTargetAtTime(0, g, b / 4), this.src.stop(g + b * 1.6 + 0.05));
          let y = this.nodes;
          this.src.onended = () => {
            for (let S of y)
              try {
                S.disconnect();
              } catch {}
          };
        } catch {}
    }
  }
  return ((n.pad = (m, g, b) => new v(m, g, { to: n.bedBus, ...b })), n);
}
