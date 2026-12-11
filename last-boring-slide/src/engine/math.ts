/**
 * [INPUT]: 依赖原生 Math、number 与时间插值参数。
 * [OUTPUT]: 提供常量 Ve、插值函数 Ct/K/Te/Fn、缓动表 bt、随机数 ze/Si/Ys、阻尼 Mr 与颜色解析 Do。
 * [POS]: engine 的纯数学底座。Deck、场景、转场、文字与 shared 共用同一套时间曲线和数值工具。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { EasingFunction, RGB } from "./types";

export interface EasingMap {
  [name: string]: EasingFunction;
  lin: EasingFunction;
  in2: EasingFunction;
  out2: EasingFunction;
  in3: EasingFunction;
  out3: EasingFunction;
  io3: EasingFunction;
  in4: EasingFunction;
  out4: EasingFunction;
  io4: EasingFunction;
  in5: EasingFunction;
  out5: EasingFunction;
  inExpo: EasingFunction;
  outExpo: EasingFunction;
  ioExpo: EasingFunction;
  outBack: (t: number, overshoot?: number) => number;
  inBack: (t: number, overshoot?: number) => number;
  spring: (t: number, period?: number, decay?: number) => number;
}

var Ve: number = Math.PI * 2,
  Ct = (i: number, t: number = 0, e: number = 1): number => (i < t ? t : i > e ? e : i),
  K = (i: number, t: number, e: number): number => i + (t - i) * e,
  Te = (i: number, t: number, e: number): number => Ct((e - i) / (t - i));
var kt = (i: number): number => ((i = Ct(i)), i * i * (3 - 2 * i)),
  Fn = (i: number): number => ((i = Ct(i)), i * i * i * (i * (i * 6 - 15) + 10)),
  bt: EasingMap = {
    lin: (i) => Ct(i),
    in2: (i) => ((i = Ct(i)), i * i),
    out2: (i) => ((i = Ct(i)), 1 - (1 - i) * (1 - i)),
    in3: (i) => ((i = Ct(i)), i * i * i),
    out3: (i) => 1 - Math.pow(1 - Ct(i), 3),
    io3: (i) => ((i = Ct(i)), i < 0.5 ? 4 * i * i * i : 1 - Math.pow(-2 * i + 2, 3) / 2),
    in4: (i) => Math.pow(Ct(i), 4),
    out4: (i) => 1 - Math.pow(1 - Ct(i), 4),
    io4: (i) => ((i = Ct(i)), i < 0.5 ? 8 * i ** 4 : 1 - Math.pow(-2 * i + 2, 4) / 2),
    in5: (i) => Math.pow(Ct(i), 5),
    out5: (i) => 1 - Math.pow(1 - Ct(i), 5),
    inExpo: (i) => ((i = Ct(i)), i === 0 ? 0 : Math.pow(2, 10 * i - 10)),
    outExpo: (i) => ((i = Ct(i)), i === 1 ? 1 : 1 - Math.pow(2, -10 * i)),
    ioExpo: (i) => (
      (i = Ct(i)),
      i === 0 ? 0 : i === 1 ? 1 : i < 0.5 ? Math.pow(2, 20 * i - 10) / 2 : (2 - Math.pow(2, -20 * i + 10)) / 2
    ),
    outBack: (i, t = 1.4) => ((i = Ct(i) - 1), 1 + (t + 1) * i * i * i + t * i * i),
    inBack: (i, t = 1.4) => ((i = Ct(i)), (t + 1) * i * i * i - t * i * i),
    spring: (i, t = 1.6, e = 5) => ((i = Ct(i, 0, 10)), 1 - Math.exp(-e * i) * Math.cos(Ve * t * i)),
  };
function ze(i: number = 1): () => number {
  let t = i >>> 0;
  return () => {
    ((t |= 0), (t = (t + 1831565813) | 0));
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
  };
}
var Ys = (i: number): number => {
    let t = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return t - Math.floor(t);
  },
  Si = (i: number): number => {
    let t = Math.floor(i),
      e = i - t,
      n = e * e * (3 - 2 * e);
    return K(Ys(t), Ys(t + 1), n) * 2 - 1;
  },
  Mr = (i: number, t: number): number => 1 - Math.exp(-i * t),
  Do = (i: string): RGB => {
    let t = parseInt(i.replace("#", ""), 16);
    return [((t >> 16) & 255) / 255, ((t >> 8) & 255) / 255, (t & 255) / 255];
  };

export {
  Ct,
  Ct as clamp,
  Do,
  Do as parseHexColor,
  Fn,
  Fn as smootherstep,
  K,
  K as lerp,
  Mr,
  Mr as damp,
  Si,
  Si as noiseSigned,
  Te,
  Te as inverseLerp,
  Ve,
  Ve as TAU,
  Ys,
  Ys as hash01,
  bt,
  bt as easing,
  kt,
  kt as smoothstep,
  ze,
  ze as createRandom,
};
