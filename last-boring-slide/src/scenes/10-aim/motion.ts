/**
 * [INPUT]: 依赖 engine/math 的 Ct/K/bt/kt 与 10-aim/timeline 的 fo/ta。
 * [OUTPUT]: 提供 H 相机姿态插值、Y 样条表和 q 距离曲线。
 * [POS]: 10-aim 的运动层；把场景状态映射为相机位置、朝向和视场。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Ct, K, bt, kt } from "../../engine/math";
import { ta, fo, bh } from "./timeline";
import type { SceneState } from "../../engine/types";

export const createAimMotion = () => {
      let Y = {
          x: fo([
            [0, -1.9],
            [0.25, -0.75],
            [0.6, -0.72],
            [0.8, -1.1],
            [1, 0],
          ]),
          y: fo([
            [0, 0.27],
            [0.25, 0.13],
            [0.6, 0.1],
            [1, 0.24],
          ]),
          z: fo([
            [0, 0.34],
            [0.25, 0.62],
            [0.6, 0.66],
            [1, 0.66],
          ]),
          yaw: fo([
            [0, 10],
            [0.25, 34],
            [0.55, 40],
            [0.8, 22.5],
            [1, 23.5],
          ]),
          pitch: fo([
            [0, -5.5],
            [0.3, -5],
            [0.6, -4],
            [1, -3],
          ]),
          fov: fo([
            [0, 33],
            [0.3, 40],
            [0.7, 39],
            [1, 31],
          ]),
        },
        q = (V) => {
          let ft = V.k(1, 0.3, 3.3, bt.lin);
          return 0.08 + 9.93 * (0.1 * bt.out3(ft * 4) + 0.9 * Math.pow(ft, 1.15));
        };
      function H(V, ft?) {
        let nt = V.k(0, -0.6, 3.6, bt.io3),
          Mt = nt * 80 * ta,
          Et = K(1.72, 1.78, nt),
          at = -0.3 - Et * Math.sin(Mt),
          rt = K(0.015, 0.27, nt),
          U = Et * Math.cos(Mt) + 0.02,
          j = 90 - 80 * nt,
          J = -5.5 * nt,
          Pt = K(31, 33, nt),
          $ = V.t;
        ((at += 0.03 * Math.sin($ * 0.23) * nt),
          (rt += 0.012 * Math.sin($ * 0.31)),
          (U += 0.03 * Math.sin($ * 0.19 + 1) * nt),
          (j += 0.5 * Math.sin($ * 0.17) * nt));
        let tt = V.k(1, 0.25, 3.4, bt.lin);
        if (tt > 0) {
          let W = q(V),
            D = (Kt) => Kt(tt),
            z = Y.x(tt),
            pt = Y.y(tt),
            ht = Y.z(tt),
            gt = kt(tt / 0.16);
          ((at = K(at, z + W * (1 - kt((tt - 0.72) / 0.28)) + bh * kt((tt - 0.72) / 0.28) * 1, gt)),
            (rt = K(rt, pt, gt)),
            (U = K(U, ht, gt)),
            (j = K(j, Y.yaw(tt), gt)),
            (J = K(J, Y.pitch(tt), gt)),
            (Pt = K(Pt, Y.fov(tt), gt)));
          let dt = V.k(1, 3, 5, bt.io3);
          ((at += dt * 0.05 * Math.sin($ * 0.21)),
            (rt += dt * 0.02 * Math.sin($ * 0.27)),
            (U += dt * 0.05 * Math.sin($ * 0.18 + 0.6)),
            (j += dt * 0.7 * Math.sin($ * 0.18 + 0.6)));
        }
        return [at, rt, U, j, J, 0, Pt];
      }
  return { H, Y, q };
};
