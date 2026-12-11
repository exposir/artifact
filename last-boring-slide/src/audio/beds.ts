/**
 * [INPUT]: 依赖 ./dsp 的确定性随机、音高与插值工具。
 * [OUTPUT]: H3、rA、lA、cA、B3、uA、qi、Y1、K1、j1、i0、bs、$1、Z1、J1：基础 bed 节奏与前半段场景控制器。
 * [POS]: audio 的 bed 基础层；beds-extra 继承 qi 并组装后半段场景控制器。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Eo, Gt, Vn, jn, qn } from "./dsp";

interface BedPadOptions {
  bus?: string;
  [key: string]: any;
}

export var H3 = [8, 12, 9, 11],
  rA = 0.28,
  lA = [0, 204, 386, 551, 702, 906, 1088],
  cA = [1, 9 / 8, 5 / 4, 11 / 8, 3 / 2, 27 / 16, 15 / 8],
  B3 = (i) => {
    let t = 1,
      e = 9;
    for (let n = -2; n < 3; n++)
      for (let o of cA) {
        let s = o * Math.pow(2, n),
          a = Math.abs(Math.log2(i / s));
        a < e && ((e = a), (t = s));
      }
    return t;
  },
  uA = {
    office: 0.9,
    tower: 0.74,
    boat: 0.85,
    loop: 0.84,
    swarm: 0.64,
    dominoes: 1,
    calendar: 1.15,
    lamp: 0.9,
    selectall: 1,
    aim: 0.8,
    futures: 0.74,
    pile: 1.3,
    questions: 0.9,
  },
  qi = class {
    declare E: any;
    declare id: any;
    declare g: any;
    declare t0: any;
    declare trim: any;
    declare V: any[];
    declare pads: any;
    declare beat: number;
    declare bt: number;
    declare R: () => number;
    declare _br: number;
    declare settled: boolean;
    declare init(): void;
    declare onBeat(...args: any[]): void;
    declare step(...args: any[]): void;
    declare endAt: number;
    declare fwd: boolean;
    live(_?: any): any {
      return 0;
    }
    constructor(t, e, n, o, s = {}) {
      ((this.E = t),
        (this.id = e),
        (this.g = t.group(t.bedBus, s)),
        (this.g.out.gain.value = 0),
        (this.g.send.gain.value = 0),
        (this.t0 = t.now),
        (this.trim = uA[e] ?? 1),
        this.g.fade(this.trim, this.t0, o),
        (this.V = []),
        (this.pads = {}),
        (this.beat = -1),
        (this.bt = 0),
        (this.R = Eo(e.length * 31 + e.charCodeAt(0))),
        (this._br = 0),
        (this.settled = n > 0),
        this.init && this.init(),
        this.to(n, !0));
    }
    pad(t, e, n, o: BedPadOptions = {}) {
      let s = this.E.pad(e, n, { to: this.g[o.bus || "wet"], ...o });
      return (this.V.push(s), t && (this.pads[t] = s), s);
    }
    to(t, e = !1) {
      if (t === this.beat) return;
      let n = !e && t > this.beat;
      ((this.beat = t), (this.bt = this.E.now), (this.fwd = n), this.onBeat && this.onBeat(t, n, e));
    }
    tick(t) {
      if (t - this._br > 0.12) {
        this._br = t;
        for (let e of this.V) e.breathe(t);
      }
      this.step && this.step(t, t + rA, t - this.bt);
    }
    stop(t) {
      this.g.fade(0, this.E.now, t);
      let e = this.E.now + t;
      for (let n of this.V) n.kill(e, 0.25);
      this.endAt = e + 5;
    }
    cutAt(t, e) {
      this.g.fade(0, t, e);
      for (let n of this.V) n.kill(t + e, 0.2);
      this.endAt = t + e + 5;
    }
    free() {
      this.g.free();
    }
    r(t, e) {
      return t + (e - t) * this.R();
    }
  },
  Y1 = class extends qi {
    declare ver: any;
    declare queue: any;
    declare sel: any;
    declare lastFig: any;
    init() {
      (this.pad("room", "room", 1, { g: 0.04, atk: 0.6, bus: "dry", drift: 0.12 }),
        this.pad("hum", "hum", 100, { g: 0.016, atk: 0.6, bus: "dry", drift: 0.05 }),
        (this.ver = 0),
        (this.queue = []),
        (this.sel = 0),
        (this.lastFig = 0));
    }
    onBeat(t, e) {
      let n = this.pads,
        o = t >= 2;
      if (
        (n.hum.freq(o ? Gt(3) : 100, 2.2).set(o ? 0.026 : 0.016, 1.2), n.room.set(o ? 0.03 : 0.04, 1.5), !o)
      ) {
        ((this.ver = 0), (this.sel = 0));
        for (let s of ["d", "a", "o"]) n[s] && n[s].set(0, 0.5);
      }
      this.lastFig = this.E.now;
    }
    hit(t) {
      t === "select" && this.beat >= 2 && (this.sel++, this.figure(this.E.now + 0.16));
    }
    figure(t) {
      if (t - this.lastFig < 0.25) return;
      this.lastFig = t;
      let e = this.sel,
        n = Math.max(0, e - 4),
        o = this.pads,
        s = e <= 4 ? [0.36, 0.36, 0.34, 0.32, 0.3][e] : Math.max(0.075, 0.27 * Math.pow(0.87, n)),
        a = e <= 4 ? e + 1 : Math.min(16, 4 + n),
        r = n > 6 ? 2 : 1,
        l = [8, 12, 9, 11, 16, 12, 18, 22, 10, 20, 16, 24, 18, 22, 27, 33];
      for (let c = 0; c < a; c++) {
        let u = l[(c + (n > 3 ? n % 3 : 0)) % l.length],
          f = (0.55 + 0.25 * (c === 0) + 0.1 * this.R()) * (0.7 + 0.03 * n);
        this.E.note("pluck", Gt(u) * (c % 5 === 4 ? r : 1), t + c * s * (1 + 0.04 * (this.R() - 0.5)), {
          g: f * 0.62,
          pan: -0.35 + (0.7 * ((c * 5) % 8)) / 8,
          to: this.g.mid,
        });
      }
      if (n >= 2)
        for (let c = 0; c < a; c += 2)
          this.E.note("marimba", Gt(l[c % 4] / 2), t + c * s, {
            g: 0.12 + 0.012 * n,
            to: this.g.mid,
            pan: 0.25,
          });
      n >= 1 &&
        (o.d ||
          (this.pad("d", "warm", Gt(4), { g: 0, atk: 2, lp: 900 }),
          this.pad("a", "strings", Gt(6), { g: 0, atk: 2, lp: 1200 }),
          this.pad("o", "oo", Gt(11), { g: 0, atk: 3 })),
        o.d.set(0.05 + 0.022 * Math.min(8, n), 1.4),
        o.a.set(0.012 * Math.min(9, n), 1.6),
        o.a.cut(900 + 260 * n, 1),
        o.o.set(n > 4 ? 0.008 * (n - 4) : 0, 2));
    }
    step(t) {
      if (this.beat >= 2 && t - this.lastFig > (this.sel > 12 ? 4.2 : 6)) {
        this.sel || (this.sel = 2);
        let e = this.sel;
        (this.sel > 12 && (this.sel = 9 + Math.floor(this.R() * 3)), this.figure(t + 0.05), (this.sel = e));
      }
    }
  },
  K1 = class extends qi {
    declare pos: any;
    declare K: any;
    declare vox: any;
    declare lv: any;
    declare rate: any;
    declare _p: any;
    declare cut: any;
    declare lvT: any;
    declare rateT: any;
    init() {
      ((this.pos = [0, 2]), (this.K = 5), (this.vox = []));
      for (let t = 0; t < 2; t++)
        for (let e = 0; e < this.K; e++)
          this.vox.push({
            l: t,
            k: e,
            v: this.pad(null, "strings", 200, {
              g: 0,
              atk: 0.5,
              pan: t ? 0.35 : -0.35,
              drift: 0.12,
              lp: 3200,
            }),
          });
      (this.pad("p1", "low", Gt(2), { g: 0, atk: 3, bus: "mid" }),
        this.pad("p2", "warm", Gt(3), { g: 0, atk: 3, lp: 700 }),
        this.pad("air", "air", Gt(12), { g: 0, atk: 4 }),
        this.pad("thin", "glass", Gt(24), { g: 0, atk: 6 }),
        this.pad("wind", "pink", 1, { g: 0, atk: 3, lp: 900, hp: 260, bus: "mid", drift: 0.5 }),
        (this.lv = 0),
        (this.rate = 0.5),
        (this._p = 0),
        (this.cut = 2400));
    }
    onBeat(t, e, n) {
      let o = this.pads,
        s = t >= 3;
      (o.p1.set([0.3, 0.27, 0.2, 0.012][Math.min(3, t)], 1.6),
        o.p2.set([0.2, 0.22, 0.16, 0.008][Math.min(3, t)], 1.6),
        o.air.set([0.05, 0.07, 0.1, 0.05][Math.min(3, t)], 2),
        o.thin.set(s ? 0.07 : 0.01, 3),
        o.wind.set([0.02, 0.035, 0.06, 0.035][Math.min(3, t)], 2),
        o.wind.cut([700, 1100, 2e3, 3600][Math.min(3, t)], 2),
        o.wind.low([200, 260, 420, 1200][Math.min(3, t)], 2),
        (this.lvT = [0.27, 0.3, 0.3, 0.03][Math.min(3, t)]),
        (this.rateT = [0.5, 0.72, 1.05, 0.34][Math.min(3, t)]),
        n && (this.rate = this.rateT));
    }
    step(t) {
      if (t - this._p < 0.05) return;
      let e = Math.min(0.2, this._p ? t - this._p : 0.05);
      this._p = t;
      let n = 1 - Math.exp(-e / 1.6);
      ((this.lv += (this.lvT - this.lv) * n), (this.rate += (this.rateT - this.rate) * n));
      let o = this.beat >= 3;
      for (let a = 0; a < 2; a++) this.pos[a] += e * this.rate;
      let s = (a) => {
        let r = Math.floor(a),
          l = a - r,
          c = qn((l - 0.5 - 0) / 0.42),
          u = (f) => 1200 * Math.floor(f / 7) + lA[((f % 7) + 7) % 7];
        return jn(u(r), u(r + 1), c);
      };
      for (let a of this.vox) {
        let r = s(this.pos[a.l] + (a.l ? 0.5 : 0)),
          l = this.K * 1200,
          c = (r + a.k * 1200) % l,
          u = c / l,
          f = Gt(1.5) * Math.pow(2, c / 1200),
          h = Math.pow(Math.sin(Math.PI * u), 2) * (1 - 0.45 * u) * (o ? qn((u - 0.45) / 0.4) * 2 : 1);
        (a.x != null && u < a.x - 0.5 ? a.v.jump(f) : a.v.freq(f, 0.045),
          (a.x = u),
          a.v.set(this.lv * h, 0.12));
      }
    }
  },
  j1 = class extends qi {
    declare ch: any;
    declare next: any;
    declare sw: any;
    declare rel: any;
    declare relT: any;
    init() {
      (this.pad("sea", "brown", 1, { g: 0.2, atk: 2, lp: 420, bus: "dry", drift: 0.1 }),
        this.pad("seb", "pink", 1, { g: 0.09, atk: 2, lp: 700, hp: 120, bus: "dry", drift: 0.1 }),
        this.pad("spray", "hiss", 1, { g: 0, atk: 3, bus: "mid", drift: 0.3, lp: 6e3 }),
        this.pad("lo", "low", Gt(1) * 1, { g: 0.2, atk: 3, bus: "mid", lp: 320 }),
        this.pad("d", "strings", Gt(4), { g: 0.05, atk: 4, lp: 700 }),
        this.pad("f", "strings", Gt(4) * 1.2, { g: 0, atk: 4, lp: 800, pan: 0.3 }),
        this.pad("eb", "strings", (Gt(4) * 16) / 15, { g: 0, atk: 3, lp: 900, pan: -0.3 }),
        this.pad("iron", "iron", Gt(1.5), { g: 0, atk: 3, lp: 900, drift: 0.6 }),
        (this.ch = null),
        (this.next = this.E.now + 1.6),
        (this.sw = 0));
    }
    onBeat(t, e, n) {
      let o = this.pads,
        s = t >= 2;
      if (
        ((this.rel = s),
        o.lo.set(s ? 0.1 : [0.18, 0.24][t] || 0.2, s ? 0.6 : 2),
        o.d.set(s ? 0 : [0.1, 0.13][t], s ? 0.25 : 1.5),
        o.f.set(s ? 0 : [0.085, 0.13][t], s ? 0.25 : 1.5),
        o.eb.set(s ? 0 : [0, 0.1][t], s ? 0.2 : 3),
        o.iron.set(s ? 0.01 : [0.09, 0.17][t], s ? 0.4 : 2.5),
        s)
      ) {
        this.ch ||
          (this.ch = [
            ["low", 2, 0.42, 0, 0.5],
            ["warm", 3, 0.3, -0.2, 0.7],
            ["warm", 4, 0.34, 0.2, 0.7],
            ["warm", 5, 0.2, -0.3, 0.9],
            ["strings", 6, 0.2, 0.35, 1.1],
            ["strings", 8, 0.16, -0.4, 1.3],
            ["choir", 9, 0.085, 0.3, 1.8],
            ["choir", 10, 0.075, -0.3, 2.1],
            ["oo", 12, 0.07, 0.1, 2.4],
            ["strings", 16, 0.035, 0.4, 3],
          ].map(([r, l, c, u, f]) => ({
            v: this.pad(null, r, Gt(l), { g: 0, atk: 2, pan: u, drift: 0.25 }),
            g: c,
            at: f,
          })));
        let a = this.E.now;
        ((this.relT = n ? a - 12 : a),
          this.ch.forEach((r) => r.v.set(r.g * (n ? 0.5 : 0), n ? 1 : 0.05)),
          n || this.E.raw("boom", a + 0.05, { g: 0.5, to: this.g.mid }));
      } else this.ch && this.ch.forEach((a) => a.v.set(0, 0.6));
    }
    step(t, e, n) {
      let o = this.pads;
      if (t - this.sw > 0.2) {
        this.sw = t;
        let s = t * 0.11,
          a = 0.5 + 0.5 * Math.sin(s * 6.28) * 0.7 + 0.3 * 0.5 * Math.sin(s * 2.3 * 6.28),
          r = (this.rel ? 0.62 : 1) * (1 - 0.65 * Math.min(1, 1.5 * this.live("water")));
        if (
          (o.sea.set((0.13 + 0.15 * a) * r, 0.5),
          o.sea.cut(240 + 340 * a, 0.5),
          o.seb.set((0.035 + 0.09 * a * a) * r, 0.5),
          o.spray.set(0.018 * a * a * a * r, 0.5),
          this.ch && this.rel)
        ) {
          let l = t - this.relT;
          this.ch.forEach((c, u) => {
            let f = qn((l - c.at * 0.55) / 1.5),
              h = jn(1, 0.46, qn((l - 5) / 7)),
              d = 1 + 0.12 * Math.sin(t * 0.7 + u);
            c.v.set(c.g * 1.3 * f * h * d, 0.35);
          });
        }
      }
      for (; this.next < e;)
        if (this.rel)
          (this.R() < 0.5 &&
            this.E.raw("creak", this.next, {
              g: 0.12,
              rate: this.r(0.6, 0.8),
              pan: this.r(-0.6, 0.6),
              to: this.g.wet,
            }),
            (this.next += this.r(6, 11)));
        else {
          let s = Math.min(1, this.beat);
          (this.E.raw(this.R() < 0.55 ? "_groan" : "creak", this.next, {
            g: this.r(0.8, 1.4) * (s ? 1.3 : 0.95),
            rate: this.r(0.55, 1),
            pan: this.r(-0.6, 0.6),
            to: this.g.wet,
          }),
            (this.next += this.beat === 1 ? this.r(1.5, 3) : this.r(2.6, 5)));
        }
    }
  },
  i0 = [8, 0, 12, 9, 0, 11, 10, 0, 12, 16, 0, 9, 10, 12, 0, 0],
  bs = i0.length,
  $1 = class extends qi {
    declare vo: any;
    declare start: any;
    declare ph: any;
    declare _t: any;
    declare act: any;
    init() {
      ((this.vo = [
        { o: 1, sp: 1, ins: "marimba", oct: 1, pan: -0.25, g: 0.62 },
        { o: 0, sp: 0.5, ins: "marimba", oct: 0.5, pan: 0.25, g: 0.8 },
        { o: 0, sp: 2, ins: "pluck", oct: 2, pan: 0.5, g: 0.2 },
        { o: 0, sp: 0.25, ins: "marimba", oct: 0.25, pan: 0, g: 0.8 },
        { o: 0, sp: 4, ins: "pluck", oct: 4, pan: -0.55, g: 0.1 },
      ].map((t, e) => ({ ...t, i: e, n: 0, next: 0, a: 0 }))),
        (this.start = this.E.now + 0.35),
        this.vo.forEach((t) => {
          t.next = this.start;
        }),
        this.pad("dr", "warm", Gt(6), { g: 0.07, atk: 4, lp: 800 }),
        this.pad("a", "oo", Gt(9), { g: 0.035, atk: 5 }),
        this.pad("b", "low", Gt(3), { g: 0, atk: 4, lp: 320 }),
        (this.ph = 0),
        (this._t = this.E.now));
    }
    onBeat(t) {
      ((this.act = [1, 2, 4, 5, 5][Math.min(4, t)]),
        this.pads.dr.set([0.06, 0.08, 0.09, 0.1][Math.min(3, t)], 2),
        this.pads.a.set([0.02, 0.03, 0.045, 0.06][Math.min(3, t)], 2),
        this.pads.b.set([0, 0.03, 0.06, 0.08][Math.min(3, t)], 3));
    }
    step(t, e) {
      let n = Math.min(0.3, t - this._t);
      this._t = t;
      let o = this.beat >= 3;
      if (o) this.ph += n / 7.5;
      else if (this.ph > 0) {
        let a = this.ph % 1;
        ((this.ph = a < 0.02 ? 0 : a + n * (a > 0.5 ? 0.5 : -0.5)), this.ph >= 1 && (this.ph = 0));
      }
      let s = 60 / 112 / 2;
      for (let a of this.vo) {
        let r = this.beat === 0 && a.i === 1 && t - this.start > s * bs * 2 - 0.2,
          l = a.i < this.act || r ? 1 : 0;
        a.a += (l - a.a) * (1 - Math.exp(-n / 1.1));
      }
      if (!o && this.ph === 0)
        for (let a of this.vo) {
          let r = s / a.sp;
          if (a.mode !== 0) {
            ((a.mode = 0), (a.n = 0));
            let l = this.start + Math.ceil((t - this.start) / (s * bs)) * s * bs;
            ((a.n = 0), (a.next = Math.max(l, t)));
            let c = (t - this.start) / r;
            ((a.n = Math.max(0, Math.ceil(c))), (a.next = this.start + a.n * r));
          }
          for (; a.next < e;)
            (this.fire(a, i0[a.n % bs], a.next, a.oct, a.a * a.g, r), a.n++, (a.next = this.start + a.n * r));
        }
      else {
        let a = this.vo.length;
        for (let r of this.vo) {
          r.mode !== 1 && (r.mode = 1);
          let l = (r.i + this.ph) % a,
            c = Math.pow(2, l - 2),
            u = Math.pow(Math.sin(Math.PI * Vn((l + 0.35) / (a + 0.2))), 1.6),
            f = s / c,
            h = (r.oct0 = [0.25, 0.5, 1, 2, 4][Math.min(4, Math.floor(l + 0.5))] || 1);
          for (r.next < t - 0.1 && (r.next = t + 0.02); r.next < e;)
            (this.fire(
              { ...r, ins: h >= 2 ? "pluck" : "marimba" },
              i0[r.n % bs],
              r.next,
              h,
              u * [1, 0.8, 0.62, 0.22, 0.1][Math.min(4, Math.floor(l + 0.5))],
              f,
            ),
              r.n++,
              (r.next += f));
        }
        this.start = t - ((t - this.start) % (s * bs));
      }
    }
    fire(t, e, n, o, s, a) {
      if (!e || s < 0.015 || a < 0.03) return;
      let r = t.n % bs === 0 ? 1.2 : t.n % 4 === 0 ? 1 : 0.8;
      this.E.note(t.ins, Gt(e) * o, n, {
        g: s * r * (0.85 + 0.3 * this.R()),
        pan: t.pan,
        to: t.sp < 0.5 ? this.g.mid : this.g.mid,
      });
    }
  },
  Z1 = class extends qi {
    declare dens: any;
    declare next: any;
    init() {
      for (let [t, e, n] of [
        ["m1", "murmurA", 0],
        ["m2", "murmurB", -0.2],
        ["m3", "murmurC", 0.2],
      ] as Array<[string, string, number]>)
        this.pad(t, e, 1, { g: 0, atk: 4, pan: n, drift: 0.35 });
      for (let [t, e, n] of [
        ["c1", "oo", 9],
        ["c2", "oo", 12],
        ["c3", "choir", 13.5],
        ["c4", "oo", 11],
        ["c5", "choir", 18],
      ] as Array<[string, string, number]>)
        this.pad(t, e, Gt(n), { g: 0, atk: 4, drift: 0.4, pan: ((n % 3) - 1) * 0.4 });
      (this.pad("lo", "low", Gt(2.25), { g: 0, atk: 5, lp: 300 }), (this.next = this.E.now + 0.3));
    }
    onBeat(t, e, n) {
      let o = this.pads,
        s = Math.min(3, t),
        a = n ? 2 : 1.6;
      (o.m1.set([0.035, 0.26, 0.3, 0.34][s], a),
        o.m2.set([0, 0.16, 0.26, 0.34][s], a),
        o.m3.set([0, 0.05, 0.16, 0.28][s], a),
        o.c1.set([0.06, 0.1, 0.12, 0.13][s], a),
        o.c2.set([0.015, 0.07, 0.1, 0.12][s], a),
        o.c3.set([0, 0.04, 0.07, 0.1][s], a),
        o.c4.set([0, 0, 0.06, 0.09][s], a),
        o.c5.set([0, 0, 0.02, 0.05][s], a),
        o.lo.set([0.04, 0.08, 0.13, 0.18][s], a),
        (this.dens = [1.4, 8, 14, 20][s]),
        t > 0 && this.next > this.E.now + 0.3 && (this.next = this.E.now + 0.1));
    }
    step(t, e) {
      for (; this.next < e;) {
        let n = [8, 9, 12, 16, 18, 20, 22, 24],
          o = Gt(n[Math.floor(this.R() * n.length)] * (this.R() < 0.2 ? 2 : 1));
        (this.E.voice(Math.floor(this.R() * 5), o, this.next, {
          g: Math.pow(this.R(), 2) * 0.16 + 0.015,
          pan: this.r(-0.9, 0.9),
          to: this.R() < 0.5 ? this.g.wet : this.g.mid,
        }),
          (this.next += -Math.log(1 - this.R() * 0.98) / this.dens));
      }
    }
  },
  J1 = class extends qi {
    declare next: any;
    declare run: any;
    declare dread: any;
    declare dT: any;
    declare _d: any;
    declare pan: any;
    init() {
      (this.pad("rm", "room", 1, { g: 0.035, atk: 1.5, bus: "mid", drift: 0.2 }),
        this.pad("lo", "low", Gt(1), { g: 0, atk: 5, lp: 180, bus: "mid" }),
        this.pad("lo2", "low", (Gt(1) * 16) / 15, { g: 0, atk: 5, lp: 160, bus: "mid" }),
        this.pad("x", "strings", Gt(3), { g: 0, atk: 6, lp: 420, drift: 0.5 }),
        this.pad("x2", "strings", Gt(3) * 1.06, { g: 0, atk: 6, lp: 420, drift: 0.5 }),
        (this.next = this.E.now + 1.2),
        (this.run = 0));
    }
    onBeat(t, e, n) {
      if (((this.dread = t >= 1), (this.dT = n ? -20 : 0), !this.dread))
        for (let o of ["lo", "lo2", "x", "x2"]) this.pads[o].set(o === "lo" ? 0.06 : 0, 1.2);
    }
    step(t, e, n) {
      if (this.dread && t - (this._d || 0) > 0.3) {
        this._d = t;
        let o = this.beat >= 2 ? 1.1 : qn((n - 7.5 - this.dT) / 7),
          s = this.pads;
        (s.lo.set(0.06 + 0.27 * o, 0.8),
          s.lo2.set(0.17 * o, 0.8),
          s.x.set(0.14 * o, 0.8),
          s.x2.set(0.1 * o * (0.5 + 0.5 * Math.sin(t * 0.31)), 0.8));
      }
      for (; this.next < e;)
        this.run <= 0
          ? ((this.run = 1 + Math.floor(this.R() * 5)),
            (this.pan = this.r(-0.8, 0.8)),
            (this.next += this.r(0.9, 2.6)))
          : (this.run--,
            this.E.raw("domino", this.next, {
              g: this.r(0.14, 0.36),
              rate: this.r(0.85, 1.15),
              pan: this.pan + 0.06 * this.run,
              to: this.g.mid,
            }),
            (this.next += this.r(0.07, 0.12)));
    }
  };
