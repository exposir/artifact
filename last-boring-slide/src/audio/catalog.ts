/**
 * [INPUT]: 依赖 ./sfx-bank 的 Sr、./instrument-bank 的 cc、./instruments 的生成器、./reverb 的 N3 与 ./dsp 的音高工具。
 * [OUTPUT]: k3：完整声音缓存目录工厂。
 * [POS]: audio 的缓存清单；D3 用键名预生成 AudioBuffer。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Eo, Gt } from "./dsp";
import { cc } from "./instrument-bank";
import { aA, I3, iA, n0, nA, oA, sA } from "./instruments";
import { N3 } from "./reverb";
import { Sr } from "./sfx-bank";

export function k3() {
  let i = {};
  for (let o in Sr) {
    let [s, a, r, l] = Sr[o];
    for (let c = 0; c < s; c++)
      i["hit." + o + "." + c] = {
        prio: (r.prio ?? 5) + c * 0.01,
        make: function* () {
          let u = l(Eo(o.length * 131 + o.charCodeAt(0) * 17 + o.charCodeAt(1) * 5 + c * 977 + 3), c);
          u.next && (u = yield* u);
          for (let f of u) for (let h = 0; h < f.length; h++) f[h] *= a;
          return { ch: u, sr: 48e3 };
        },
      };
  }
  let t = {
    hum: 0,
    room: 0,
    pink: 1,
    strings: 1.5,
    air: 1.6,
    warm: 1.7,
    low: 2.5,
    brown: 2.6,
    iron: 2.8,
    hiss: 3.2,
    organ: 4,
    choir: 4,
    oo: 4.2,
    murmurA: 4.3,
    murmurB: 4.4,
    murmurC: 4.5,
    glass: 4,
    solo: 5,
    rip: 5,
    sine: 5.5,
  };
  for (let o in cc) i["pad." + o] = { prio: t[o] ?? 5, make: cc[o].make };
  let e = {
      pluck: 0.5,
      marimba: 3.6,
      glass: 4.6,
      dot: 5.4,
      voice: 4.4,
      rpluck: 6,
      rmarimba: 6.1,
      rglass: 6.2,
    },
    n = {
      pluck: (o) => () => nA(Gt(o), o + 5),
      marimba: (o) => () => iA(Gt(o), o + 6),
      glass: (o) => () => oA(Gt(o), o + 7),
      dot: (o) => () => sA(Gt(o)),
      voice: () => () => I3(3),
    };
  for (let o in n0)
    for (let s of n0[o]) {
      let a = o[0] === "r" ? o.slice(1) : o;
      i["ins." + o + "." + s] = { prio: e[o], make: o[0] === "r" ? aA(n[a](s)) : n[a](s) };
    }
  for (let o = 0; o < 5; o++) i["ins.voice" + o + ".8"] = { prio: 4.4, make: () => I3(o) };
  return (
    (i["ir.hall"] = { prio: 0.2, make: N3(4.6, { seed: 71, pre: 0.022, damp: 3.2, bright: 0.85 }) }),
    (i["ir.room"] = { prio: 0.3, make: N3(0.55, { seed: 72, pre: 0.004, damp: 2, bright: 0.8, early: 14 }) }),
    i
  );
}
