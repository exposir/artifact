/**
 * [INPUT]: 依赖 engine/math 的 Ct/K/kt/ze。
 * [OUTPUT]: 提供地形噪声表、ho/Ib/Nb/xi 常量、qR/Yi/Dr/vi 与 n2 山脊函数。
 * [POS]: 11-futures 的地形数值层；土地、树木和道路共享噪声场。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Ct, K, kt, ze } from "../../engine/math";

var ho = { x: 0, y: 7.2, z: 34, tan: Math.tan((17 * Math.PI) / 180) },
  Ib = 0,
  Nb = -0.9,
  xi = { x: -1.72, z: 19.6 },
  ea = new Uint8Array(512);
{
  let i = ze(77),
    t = Array.from({ length: 256 }, (e, n) => n);
  for (let e = 255; e > 0; e--) {
    let n = (i() * (e + 1)) | 0;
    [t[e], t[n]] = [t[n], t[e]];
  }
  for (let e = 0; e < 512; e++) ea[e] = t[e & 255];
}
var qR = (i, t) => {
    let e = Math.floor(i),
      n = Math.floor(t),
      o = i - e,
      s = t - n,
      a = o * o * o * (o * (o * 6 - 15) + 10),
      r = s * s * s * (s * (s * 6 - 15) + 10),
      l = e & 255,
      c = n & 255,
      u = ea[ea[l] + c],
      f = ea[ea[l + 1] + c],
      h = ea[ea[l] + c + 1],
      d = ea[ea[l + 1] + c + 1];
    return (u + (f - u) * a + (h - u) * r + (u - f - h + d) * a * r) / 127.5 - 1;
  },
  Yi = (i, t, e = 4) => {
    let n = 0,
      o = 0.5;
    for (let s = 0; s < e; s++) {
      n += o * qR(i, t);
      let a = i * 1.6 - t * 1.2;
      ((t = i * 1.2 + t * 1.6 + 7.3), (i = a + 3.1), (o *= 0.5));
    }
    return n;
  },
  Dr = (i, t, e) => {
    let n = Math.max(e - Math.abs(i - t), 0) / e;
    return Math.max(i, t) + n * n * e * 0.25;
  },
  vi = (i, t, e) => kt(Ct((e - i) / (t - i)));
function n2(i, t, e) {
  let n = -9;
  for (let o = 0; o < e.length - 1; o++) {
    let s = e[o],
      a = e[o + 1],
      r = a[0] - s[0],
      l = a[1] - s[1],
      c = Ct(((i - s[0]) * r + (t - s[1]) * l) / (r * r + l * l)),
      u = s[0] + r * c - i,
      f = s[1] + l * c - t,
      h = K(s[3], a[3], c),
      d = K(s[2], a[2], c),
      p = (u * u + f * f) / (h * h);
    n = Math.max(n, (d + 3.4) * Math.exp(-p) - 3.4);
  }
  return n;
}

export { ho, Ib, Nb, xi, ea, qR, Yi, Dr, vi, n2 };
