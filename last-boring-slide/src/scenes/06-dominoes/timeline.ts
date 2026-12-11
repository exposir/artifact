/**
 * [INPUT]: 依赖 engine/math 的插值函数；依赖 ./geometry 中 La 定义的倾角反演。
 * [OUTPUT]: 提供多米诺时间轴关键帧、样条插值、页码表与倾角反演常量。
 * [POS]: 06-dominoes 的时间轴数据层，向上支撑场景动画。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, Si, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { Qf } from "../03-boat";
import { ah, Bo, _0, lh, As, jA, ch, y5, T0, uh, $A, b5, w5, ZA, JA, QA, M5, Cr, bc, kv, rh, S5, A0, La } from "./geometry";
import { Dv, tR, E5, fh, Uv, _5, T5, A5, R5, C5, P5, L5, z5, Hv, I5, N5, F5, k5, D5, U5, H5, nR, Wn, Qe, Rs, Pr, Ro, hh, B5, O5, za, iR, oR } from "./shaders";
import { V5 } from "./landmarks";
import { G5, q5, W5 } from "./world";
export var Ia = [
    [0, 0.1, 0.62, 4.2, 1.72, 0.86, 0, 36, 0.03],
    [3, 0.1, 0.72, 4, 1.8, 0.86, 0, 36, 0.024],
    [7, -0.25, 1.25, 3.7, 1.8, 0.74, 0, 38, 0.017],
    [10.5, -0.75, 1.75, 3.7, 1.75, 0.66, 0, 40, 0.011],
    [13.5, 0.15, 0.95, 4.2, 1.85, 0.86, 0, 39, 0.008],
    [16.5, -0.55, 0.5, 3.9, 1.85, 0.95, 0, 41, 0.006],
    [19, -0.95, 0.8, 3.7, 1.85, 0.95, 0, 41, 0.004],
    [22, -0.95, 1.62, 3.8, 1.85, 0.78, 0, 42, 0.003],
    [25, 0.25, 0.95, 4.3, 1.85, 0.86, 0, 39, 0.002],
    [27, 1.15, 0.5, 4.2, 2, 0.86, 0, 39, 0.0015],
    [28.2, 2.1, 0.22, 3.1, 1.7, 0.66, 0, 39, 0.001],
    [29, 2.62, 0.075, 1.62, 0.86, 0.47, 0, 41, 8e-4],
  ],
  sR = (i, t) => {
    let e = 0;
    for (; e < Ia.length - 2 && Ia[e + 1][0] < i;) e++;
    let n = Ia[Math.max(0, e - 1)],
      o = Ia[e],
      s = Ia[e + 1],
      a = Ia[Math.min(Ia.length - 1, e + 2)],
      r = Ct((i - o[0]) / (s[0] - o[0])),
      l = s[0] - o[0],
      c = r * r,
      u = c * r;
    for (let f = 1; f < 9; f++) {
      let h = e === 0 ? 0 : ((s[f] - n[f]) / (s[0] - n[0])) * l,
        d = e === Ia.length - 2 ? (s[f] - o[f]) * 0.9 : ((a[f] - o[f]) / (a[0] - o[0])) * l;
      t[f - 1] = (2 * u - 3 * c + 1) * o[f] + (u - 2 * c + r) * h + (-2 * u + 3 * c) * s[f] + (u - c) * d;
    }
    return t;
  },
  aR = [0, 2, 4, 7, 9],
  rR = (i) => -(Math.floor(i / 5) * 12 + ((12 - aR[4 - (i % 5)]) % 12)),
  Na = La(29),
  dh = Math.PI / 180;
