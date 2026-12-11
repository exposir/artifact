/**
 * [INPUT]: 依赖 engine/math 的 Ct 阈值函数。
 * [OUTPUT]: 提供灯塔空间尺度、曲线高度和地形函数 zr/Xv/ka/dR。
 * [POS]: 08-lamp 的几何数学底座；点云、地形与主场景共用地形参数。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Ct } from "../../engine/math";

var Wv = 0.32;
var zr = (i) => 9 + Wv * Math.max(10 - i, 0) + 0.22 * Math.max(i - 20, 0),
  Xv = (i) => 0.56 * (Wv * Math.max(10 - i, 0));
function ka(i, t) {
  let e = zr(t),
    n = i / e,
    o = t < 10 ? Math.log(e / 9) / Wv : t < 20 ? (10 - t) / 9 : -1.111 - Math.log(e / 9) / 0.22,
    s = Math.hypot(i, t),
    a = Ct((s - 0.4) / 2.4);
  return e * dR(n, o) * a * a * (3 - 2 * a);
}
function dR(i, t) {
  return (
    0.02 * (1 + Math.sin(i * 5.3 + 1) * Math.sin(t * 4.1 + 0.5)) +
    0.01 * Math.sin(i * 11 + t * 7) +
    0.05 * Ct((Math.abs(i) - 0.45) / 0.6) ** 2
  );
}

export { Wv, zr, Xv, ka, dR };
