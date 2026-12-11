/**
 * [INPUT]: 依赖 ./beds 的 qi 与基础 bed 数据，依赖 ./dsp 的音高、插值与曲线工具。
 * [OUTPUT]: Q1、tv、ev、nv、iv、ov、sv、av、fA、O3：后半段场景控制器与 bed 工厂。
 * [POS]: audio 的 bed 扩展层；engine 用 O3 创建场景 bed。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Gt, Vn, jn, qn } from "./dsp";
import { $1, H3, J1, K1, Y1, Z1, bs, i0, j1, qi } from "./beds";

export var Q1 = class extends qi {
    declare dil: any;
    declare n: any;
    declare next: any;
    declare nextP: any;
    declare nextG: any;
    declare _t: any;
    declare sub: any;
    declare dilT: any;
    declare gi: any;
    init() {
      (this.pad("g1", "glass", Gt(13.5), { g: 0.05, atk: 5, drift: 0.6 }),
        this.pad("g2", "glass", Gt(20), { g: 0.03, atk: 6, drift: 0.6, pan: 0.4 }),
        this.pad("g3", "glass", Gt(22), { g: 0, atk: 6, drift: 0.6, pan: -0.4 }),
        this.pad("g4", "glass", Gt(27), { g: 0, atk: 5, drift: 0.6 }),
        this.pad("lo", "low", Gt(27 / 16), { g: 0.06, atk: 4, lp: 260 }),
        this.pad("w", "warm", Gt(6.75), { g: 0.02, atk: 5, lp: 700 }),
        (this.dil = 0),
        (this.n = 0),
        (this.next = this.E.now + 0.6),
        (this.nextP = this.E.now + 2),
        (this.nextG = this.E.now + 3),
        (this._t = this.E.now),
        (this.sub = this.E.now + 0.6));
    }
    onBeat(t, e, n) {
      let o = Math.min(3, t),
        s = this.pads;
      ((this.dilT = [0, 1, 2, 3][o]),
        n && (this.dil = this.dilT),
        s.g1.set([0.075, 0.085, 0.09, 0.09][o], 2),
        s.g2.set([0.03, 0.05, 0.06, 0.07][o], 2),
        s.g3.set([0, 0.03, 0.05, 0.06][o], 2.5),
        s.g4.set([0, 0, 0.03, 0.045][o], 3),
        s.lo.set([0.07, 0.1, 0.13, 0.17][o], 2),
        s.w.set([0.02, 0.04, 0.06, 0.08][o], 2));
    }
    step(t, e) {
      let n = Math.min(0.3, t - this._t);
      ((this._t = t), (this.dil += (this.dilT - this.dil) * (1 - Math.exp(-n / 2.5))));
      let o = this.dil + 0.25 * Math.sin(t * 0.21) * Math.min(1, this.dil),
        s = Math.pow(1.62, Math.max(0, o)),
        a = Math.pow(0.8, o);
      for (; this.next < e;) {
        let c = this.n++ % 2;
        (this.E.raw("tick", this.next, {
          g: (c ? 0.75 : 1) * 1.25,
          rate: a * (c ? 0.84 : 1),
          pan: c ? 0.12 : -0.12,
          to: o > 1 ? this.g.wet : this.g.mid,
        }),
          o > 0.7 &&
            this.E.raw("thud", this.next, { g: 0.05 * Math.min(2, o), rate: 0.7 * a + 0.2, to: this.g.mid }),
          (this.next += s),
          (this.sub = Math.max(this.sub, this.next - s)));
      }
      let r = Math.pow(2, 1 + o * 1.15),
        l = s / r;
      if (o > 0.25)
        for (this.sub < t && (this.sub = t); this.sub < e;) {
          let c = this.R();
          (this.E.raw(c < 0.75 ? "tick" : "_page", this.sub, {
            g: Math.min(0.55, 0.2 * o) * (0.4 + 0.6 * this.R()),
            rate: 1.2 + 0.7 * this.R(),
            pan: Math.sin(this.sub * 2.1) * 0.7,
            to: this.g.mid,
          }),
            (this.sub += l * (0.92 + 0.16 * this.R())));
        }
      for (; this.nextP < e;)
        (this.E.raw(this.R() < 0.5 ? "paper" : "_page", this.nextP, {
          g: this.r(0.3, 0.6),
          rate: this.r(0.75, 1.1),
          pan: this.r(-0.7, 0.7),
          to: this.g.mid,
        }),
          (this.nextP += this.r(2.2, 4.5) / (1 + o * 0.5)));
      for (; this.nextG < e;) {
        let c = H3[(this.gi = (this.gi || 0) + 1) % 4];
        (this.E.note("glass", Gt(c * 2), this.nextG, { g: 0.085, pan: this.r(-0.5, 0.5), to: this.g.wet }),
          (this.nextG += s * 3));
      }
    }
  },
  tv = class extends qi {
    declare next: any;
    declare k: any;
    declare sun: any;
    declare sT: any;
    declare gl: any;
    declare _s: any;
    init() {
      (this.pad("t", "glass", Gt(12), { g: 0.16, atk: 4, drift: 0.3 }),
        this.pad("t2", "oo", Gt(12), { g: 0.02, atk: 6, drift: 0.5 }),
        this.pad("r", "room", 1, { g: 0.014, atk: 2, bus: "dry" }),
        this.pad("d", "warm", Gt(8), { g: 0, atk: 4, lp: 800 }),
        this.pad("all", "murmurA", 1, { g: 0, atk: 5, drift: 0.5 }),
        this.pad("all2", "choir", Gt(8), { g: 0, atk: 6, drift: 0.4 }),
        (this.next = this.E.now + 3.2),
        (this.k = 0),
        (this.sun = null));
    }
    onBeat(t, e, n) {
      let o = this.pads,
        s = t >= 2;
      if (
        (o.d.set(t >= 1 ? 0.06 : 0, 2.5),
        o.t.set(s ? 0.08 : t ? 0.15 : 0.16, 2),
        o.t2.set(s ? 0.05 : t ? 0.04 : 0.02, 3),
        s)
      )
        (this.sun ||
          (this.sun = [
            ["low", 2, 0.62, 0],
            ["low", 1, 0.4, 0.3],
            ["warm", 3, 0.42, 0.9],
            ["warm", 4, 0.44, 1.6],
            ["strings", 5, 0.26, 2.6],
            ["strings", 6, 0.3, 3.2],
            ["organ", 4, 0.2, 3.6],
            ["strings", 8, 0.26, 4.2],
            ["choir", 9, 0.2, 5],
            ["choir", 10, 0.2, 5.6],
            ["choir", 12, 0.2, 6.2],
            ["oo", 11, 0.16, 6.8],
            ["strings", 16, 0.12, 7.4],
            ["strings", 18, 0.08, 7.9],
            ["choir", 20, 0.07, 8.4],
            ["air", 24, 0.08, 8.6],
          ].map(([a, r, l, c], u) => ({
            v: this.pad(null, a, Gt(r), { g: 0, atk: 1, pan: (((u * 7) % 9) - 4) / 9, lp: 500, drift: 0.2 }),
            g: l,
            at: c,
          }))),
          (this.sT = n ? this.E.now - 26 : this.E.now),
          (this.gl = n ? 99 : this.E.now + 8.6));
      else if (this.sun) for (let a of this.sun) a.v.set(0, 0.5);
    }
    step(t, e, n) {
      let o = this.beat === 1 ? qn((n - 3) / 4) : this.beat > 1 ? 0.5 : 0;
      if (
        (this.beat < 2 || n < 12
          ? (this.pads.all.set(0.07 * o, 1), this.pads.all2.set(0.05 * o, 1.5))
          : this.pads.all.set(0, 3),
        this.sun && this.beat >= 2 && t - (this._s || 0) > 0.15)
      ) {
        this._s = t;
        let s = t - this.sT,
          a = qn(s / 10),
          r = jn(1, 0.27, qn((s - 13.5) / 10));
        for (let l of this.sun) {
          let c = qn((s - l.at) / 3);
          (l.v.set(l.g * (0.35 * c + 0.65 * c * a) * r, 0.3),
            l.v.cut(420 + 9e3 * Math.pow(Vn((s - 1) / 10), 2.2) * jn(1, 0.35, qn((s - 13) / 10)), 0.3));
        }
        this.gl &&
          t > this.gl &&
          ((this.gl = 0),
          this.E.raw("shimmer", t, { g: 0.9, to: this.g.wet }),
          this.E.raw("boom", t, { g: 0.42, rate: 0.9, to: this.g.mid }),
          this.E.raw("bell", t + 0.1, { g: 0.5, rate: 0.5, to: this.g.wet }));
      }
      if (this.beat < 2 || t - this.bt > 22)
        for (; this.next < e;) {
          let s = H3[this.k++ % 4],
            a = this.k % 4 === 0;
          (this.E.note("glass", Gt(s * (this.beat >= 2 ? 2 : 1)), this.next, {
            g: 0.2 * (this.beat >= 2 ? 0.5 : 1),
            pan: this.r(-0.3, 0.3),
            to: this.g.wet,
          }),
            (this.next += a ? 5.2 : this.r(1.7, 2.3)));
        }
      else this.next < t && (this.next = t + 1);
    }
  },
  ev = class extends qi {
    declare C: any;
    declare rate: any;
    declare phase: any;
    declare _t: any;
    declare lfoN: any;
    declare depth: any;
    declare bright: any;
    declare lvl: any;
    declare k: any;
    init() {
      let t = [
        ["organ", 2, 0.5, 0],
        ["organ", 4, 0.4, 0],
        ["organ", 6, 0.3, -0.3],
        ["organ", 8, 0.22, 0.3],
        ["organ", 9, 0.16, -0.5],
        ["strings", 12, 0.16, 0.5],
        ["choir", 10, 0.1, 0],
        ["organ", 11, 0.07, 0.2],
      ];
      ((this.C = t.map(([e, n, o, s]) => ({
        v: this.pad(null, e, Gt(n), { g: 0, atk: 0.6, pan: s, lp: 900, drift: 0.06 }),
        g: o,
      }))),
        this.pad("sub", "low", Gt(1), { g: 0, atk: 1, bus: "mid", lp: 200 }),
        (this.rate = 0.25),
        (this.phase = 0),
        (this._t = this.E.now),
        (this.lfoN = []),
        (this.depth = 1),
        (this.bright = 900),
        (this.lvl = 1));
    }
    onBeat(t, e, n) {
      ((this.k = Math.min(2, t)),
        n && ((this.rate = [0.25, 1, 8][this.k]), (this.depth = [1, 0.9, 0.12][this.k])));
    }
    step(t, e, n) {
      if (t - this._t < 0.03) return;
      let o = Math.min(0.2, t - this._t);
      this._t = t;
      let s = this.k,
        a =
          s === 0
            ? Math.min(0.5, 0.25 * Math.pow(2, n / 9))
            : s === 1
              ? Math.min(8, 0.5 * Math.pow(2, 1 + Math.floor(n / 1.5)))
              : 8;
      this.rate += (a - this.rate) * (1 - Math.exp(-o / 0.25));
      let r = s === 0 ? 1 : s === 1 ? jn(0.92, 0.3, qn((n - 6) / 5)) : jn(0.3, 0.07, qn(n / 3));
      this.depth += (r - this.depth) * (1 - Math.exp(-o / 0.6));
      let l =
        s === 0 ? 800 : s === 1 ? 800 + 2400 * Vn(n / 8) : n < 4 ? 4600 : jn(4600, 420, qn((n - 4) / 9));
      this.bright += (l - this.bright) * (1 - Math.exp(-o / 0.7));
      let c = s === 0 ? 0.95 : s === 1 ? 0.9 : jn(1.05, 0.5, qn((n - 4) / 9));
      ((this.lvl += (c - this.lvl) * (1 - Math.exp(-o / 0.8))), (this.phase += o * this.rate));
      let u = this.phase % 1,
        f = Math.min(0.22, 0.12 * this.rate + 0.06),
        h = u < f ? qn(u / f) : Math.exp(-(u - f) * jn(2.6, 1.6, Vn(this.rate / 2))),
        d = 1 - this.depth * (1 - h),
        p = Vn(0.12 / this.rate, 0.025, 0.16);
      for (let x of this.C)
        (x.v.set(x.g * d * this.lvl * 0.62, p), x.v.cut(this.bright * (0.45 + 0.55 * d), p));
      this.pads.sub.set(0.5 * d * this.lvl * (s < 2 ? 1 : 0.5), p);
    }
  },
  nv = class extends qi {
    declare det: any;
    declare _t: any;
    declare dT: any;
    declare k: any;
    init() {
      (this.pad("a", "solo", Gt(6), { g: 0.3, atk: 2.5, drift: 0.12, bus: "mid", lp: 3e3 }),
        this.pad("b", "solo", Gt(6), {
          g: 0,
          atk: 3,
          drift: 0.12,
          pan: 0.3,
          bus: "mid",
          lp: 2600,
          loopAt: 0.37,
        }),
        this.pad("c", "solo", Gt(12), { g: 0, atk: 5, drift: 0.3, lp: 2600, pan: -0.3 }),
        this.pad("r", "room", 1, { g: 0.012, atk: 2, bus: "dry" }),
        (this.det = 0),
        (this._t = this.E.now));
    }
    onBeat(t, e, n) {
      let o = Math.min(3, t),
        s = this.pads;
      ((this.dT = [0, 1, 1, 2.4][o]),
        (this.k = o),
        n && (this.det = this.dT),
        s.a.set([0.34, 0.34, 0.32, 0.03][o], o === 3 ? 0.5 : 1.5),
        s.b.set([0.1, 0.26, 0.3, 0.006][o], o === 3 ? 0.4 : 2),
        s.c.set([0.03, 0.05, 0.09, 0.012][o], o === 3 ? 0.8 : 2),
        s.a.cut([1500, 2200, 3200, 1200][o], 2),
        s.b.cut([1500, 2200, 3200, 900][o], 2));
    }
    step(t, e, n) {
      if (t - this._t < 0.1) return;
      let o = t - this._t;
      this._t = t;
      let s =
        this.k === 0 ? 0 : this.k === 1 ? 14 * Vn(n / 12) + 3 : this.k === 2 ? 17 + 46 * Vn(n / 16) : 100;
      this.det += (s - this.det) * (1 - Math.exp(-o / 1.5));
      let a = 2.2 * Math.sin(t * 5.1) * (0.4 + 0.6 * Math.sin(t * 0.23) ** 2),
        r = (l) => Math.pow(2, l / 1200);
      (this.pads.a.freq(Gt(6) * r(a * 0.5), 0.06),
        this.pads.b.freq(Gt(6) * r(this.det + a), 0.08),
        this.pads.c.freq(Gt(12) * r(-this.det * 0.6), 0.1));
    }
  },
  iv = class extends qi {
    declare mix: any;
    declare got: any;
    declare L: any;
    declare Rr: any;
    declare lv: any;
    declare next: any;
    declare nb: any;
    declare np: any;
    declare bi: any;
    init() {
      let t = this.E;
      ((this.mix = 0.5),
        (this.got = null),
        (this.L = t.group(this.g.out, { wet: 0.12, mid: 0.05 })),
        (this.Rr = t.group(this.g.out, {})),
        (this.lv = []),
        [
          [8, 0.24, -0.5],
          [12, 0.17, -0.3],
          [16, 0.12, -0.6],
          [20, 0.07, -0.4],
          [24, 0.045, -0.2],
        ].forEach(([e, n, o]) =>
          this.lv.push(this.pad(null, "sine", Gt(e), { g: n, atk: 2, pan: o, drift: 0, to: this.L.wet })),
        ),
        [
          ["warm", 16 / 3, 0.24, 0.1],
          ["warm", 8, 0.16, 0.4],
          ["strings", 10, 0.07, 0.5],
          ["oo", 12, 0.05, 0.2],
          ["strings", 13.5, 0.05, 0.3],
          ["low", 8 / 3, 0.13, 0],
        ].forEach(([e, n, o, s]) =>
          this.pad(null, e, Gt(n), { g: o, atk: 4, pan: s, drift: 0.5, to: this.Rr.wet, lp: 2400 }),
        ),
        this.pad("wind", "pink", 1, {
          g: 0.07,
          atk: 3,
          lp: 900,
          hp: 220,
          pan: 0.4,
          drift: 0.5,
          to: this.Rr.dry,
        }),
        this.pad("leaf", "hiss", 1, { g: 0.012, atk: 3, pan: 0.5, drift: 0.7, to: this.Rr.dry, lp: 5e3 }),
        (this.next = t.now + 1),
        (this.nb = t.now + 1.5),
        (this.np = t.now + 2),
        (this.bi = 0),
        this.setMix(0.5, 0.05));
    }
    setMix(t, e = 0.3) {
      this.mix = t;
      let n = this.E.now;
      for (let [o, s] of [
        [this.L, Math.cos((t * Math.PI) / 2)],
        [this.Rr, Math.sin((t * Math.PI) / 2)],
      ])
        for (let a of [o.out.gain, o.send.gain]) a.setTargetAtTime(s * 1.1, n, e);
    }
    param(t, e) {
      t === "mix" && ((this.got = e), this.setMix(Vn(e), 0.15));
    }
    onBeat(t) {
      this.got == null && this.setMix(t >= 2 ? 1 : 0.5, 1.4);
    }
    step(t, e) {
      for (; this.next < e;) {
        let n = [8, 12, 16, 24, 20, 16, 12, 10][this.bi++ % 8];
        (this.E.note("dot", Gt(n), this.next, { g: 0.11, pan: this.bi % 2 ? -0.7 : -0.35, to: this.L.mid }),
          (this.next += 0.5));
      }
      for (; this.nb < e;)
        (this.mix > 0.05 &&
          this.E.raw("_chirp", this.nb, {
            g: this.r(0.25, 0.8),
            rate: this.r(0.8, 1.15),
            pan: this.r(0, 0.95),
            to: this.R() < 0.6 ? this.Rr.wet : this.Rr.mid,
          }),
          (this.nb += this.R() < 0.35 ? this.r(0.15, 0.5) : this.r(1, 3.4)));
      for (; this.np < e;) {
        let n = [5.333333333333333, 8, 10, 12, 13.5, 16, 12, 10, 8, 9];
        if (this.mix > 0.05) {
          let o = n[Math.floor(this.R() * n.length)];
          (this.E.note("pluck", Gt(o), this.np, {
            g: this.r(0.2, 0.34),
            pan: this.r(0.05, 0.55),
            to: this.Rr.wet,
          }),
            this.R() < 0.35 &&
              this.E.note("pluck", Gt(o === 10 ? 13.5 : o * 1.5), this.np + 0.13, {
                g: 0.16,
                pan: 0.4,
                to: this.Rr.wet,
              }));
        }
        this.np += [0.45, 0.9, 0.9, 1.35, 1.8][Math.floor(this.R() * 5)];
      }
    }
    stop(t) {
      super.stop(t);
    }
    free() {
      (this.L.free(), this.Rr.free(), super.free());
    }
  },
  ov = class extends qi {
    declare i: any;
    declare next: any;
    declare pg: any;
    declare sp: any;
    declare riff: any;
    declare rT0: any;
    init() {
      (this.pad("d", "warm", Gt(4), { g: 0, atk: 4, lp: 900 }),
        this.pad("e", "warm", Gt(3), { g: 0.12, atk: 4, lp: 900 }),
        this.pad("a", "strings", Gt(6), { g: 0.06, atk: 5, lp: 1100 }),
        this.pad("o", "oo", Gt(8), { g: 0.04, atk: 6 }),
        this.pad("air", "air", Gt(12), { g: 0.02, atk: 5 }),
        (this.i = 64 * bs),
        (this.next = this.E.now + 0.8),
        (this.pg = this.E.now + 0.25),
        (this.sp = 1));
    }
    onBeat(t, e, n) {
      let o = this.pads,
        s = t >= 1;
      (o.d.set(s ? 0.13 : 0, 3),
        o.e.set(s ? 0 : 0.13, 3),
        o.a.set(s ? 0.04 : 0.07, 2),
        o.o.set(s ? 0.05 : 0.03, 2.5),
        o.air.set(s ? 0.035 : 0.02, 3),
        (this.riff = n && t === 0 ? this.E.now + 11.5 : 0),
        (this.rT0 = this.E.now));
    }
    step(t, e, n) {
      let o = this.beat >= 1 ? jn(2, 3.4, Vn(n / 20)) : jn(0.9, 2, qn(n / 13)),
        s = 0.25;
      for (; this.next < e;) {
        this.i = this.i > 0 ? this.i - 1 : 64 * bs;
        let a = i0[this.i % bs],
          r = this.next + 0,
          l = this.beat >= 1;
        (a &&
          (this.E.note(l ? "rglass" : this.i % 3 ? "rmarimba" : "rpluck", Gt(l ? Math.max(8, a) : a), r, {
            g: l ? 0.13 : 0.34,
            pan: Math.sin(this.i) * 0.5,
            to: this.g.wet,
          }),
          this.i % 4 === 0 && this.E.note("rpluck", Gt(a / 2), r, { g: 0.2, pan: -0.2, to: this.g.wet })),
          (this.next += s * o));
      }
      if (this.riff && t < this.riff)
        for (; this.pg < e;) {
          let a = Vn((this.pg - this.rT0) / 11.2),
            r = 4 + 24 * Math.sin(Math.PI * Math.pow(a, 0.72)) ** 1.5;
          (this.E.raw("_page", this.pg, {
            g: this.r(0.16, 0.42) * (0.5 + 0.5 * Math.sin(Math.PI * a)),
            rate: this.r(0.8, 1.15) * (1.15 - 0.3 * a),
            pan: this.r(-0.35, 0.35),
            to: this.g.mid,
          }),
            (this.pg += (1 / r) * this.r(0.8, 1.25)));
        }
    }
  },
  sv = class extends qi {
    declare on: any;
    declare wait: any;
    init() {
      (this.pad("room", "room", 1, { g: 0.04, atk: 1.5, bus: "dry", drift: 0.12 }),
        this.pad("hum", "hum", 100, { g: 0.014, atk: 2, bus: "dry", drift: 0.05 }),
        this.pad("q", "glass", Gt(11), { g: 0, atk: 5, drift: 0.35 }),
        this.pad("q2", "oo", Gt(11), { g: 0, atk: 6, drift: 0.4 }));
    }
    onBeat(t, e, n) {
      ((this.on = t >= 2),
        (this.wait = n ? 0 : 5),
        this.on || (this.pads.q.set(0, 0.8), this.pads.q2.set(0, 0.8), this.pads.hum.set(0.014, 1)));
    }
    step(t, e, n) {
      this.on &&
        n > this.wait &&
        (this.pads.q.set(0.11, 1.8), this.pads.q2.set(0.035, 3), this.pads.hum.set(0.006, 4));
    }
  },
  av = class extends qi {
    init() {
      this.pad("d", "warm", Gt(4), { g: 0.05, atk: 4, lp: 700 });
    }
  },
  fA: Record<string, typeof qi> = {
    office: Y1,
    tower: K1,
    boat: j1,
    loop: $1,
    swarm: Z1,
    dominoes: J1,
    calendar: Q1,
    lamp: tv,
    selectall: ev,
    aim: nv,
    futures: iv,
    pile: ov,
    questions: sv,
  },
  O3 = (i, t, e, n) =>
    new (fA[t] || av)(
      i,
      t,
      e,
      n,
      {
        office: { wet: 0.4, mid: 0.16 },
        boat: { wet: 0.5, mid: 0.2 },
        tower: { wet: 0.55, mid: 0.15 },
        loop: { mid: 0.16, wet: 0.5 },
        dominoes: { mid: 0.1, wet: 0.4 },
        aim: { mid: 0.14, wet: 0.4 },
        selectall: { wet: 0.5, mid: 0.1 },
        lamp: { wet: 0.6, mid: 0.2 },
        calendar: { mid: 0.18, wet: 0.6 },
      }[t] || {},
    );
