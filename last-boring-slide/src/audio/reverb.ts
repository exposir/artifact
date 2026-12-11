/**
 * [INPUT]: 依赖 ./dsp 的确定性随机数与区间夹取。
 * [OUTPUT]: N3：卷积混响脉冲响应生成器。
 * [POS]: audio 的空间残响源；catalog 用它注册 ir.hall 与 ir.room。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Eo, Vn } from "./dsp";

export function N3(i, { seed: t = 1, pre: e = 0, damp: n = 3, bright: o = 1, sr: s = 44100, early: a = 0 } = {}) {
  return function* () {
    let r = Math.floor(i * s),
      l = [new Float32Array(r), new Float32Array(r)];
    for (let c = 0; c < 2; c++) {
      let u = Eo(t + c * 7),
        f = l[c],
        h = 0,
        d = 0,
        p = Math.floor(e * s);
      for (let m = p; m < r; m++) {
        let g = (m - p) / (r - p),
          b = Vn(0.62 * o * Math.exp(-n * g) + 0.03, 0.01, 1);
        ((h += (u() * 2 - 1 - h) * b),
          (d += (h - d) * Vn(b * 1.6, 0, 1)),
          (f[m] = (d * Math.exp(-6.2 * g) * Math.min(1, (m - p) / (0.012 * s))) / Math.sqrt(b)),
          (m & 16383) === 0 && (yield));
      }
      for (let m = 0; m < a; m++) {
        let g = Math.floor((0.004 + 0.05 * Math.pow(u(), 1.3)) * s);
        g < r && (f[g] += (u() < 0.5 ? -1 : 1) * 0.5 * Math.exp(-m * 0.12));
      }
      let x = 0,
        v = 0;
      for (let m = 0; m < r; m++) {
        let g = f[m];
        ((v = g - x + 0.985 * v), (x = g), (f[m] = v));
      }
    }
    return { ch: l, sr: s };
  };
}
