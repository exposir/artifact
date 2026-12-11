/**
 * [INPUT]: 依赖 three、engine/math 与同目录 model/pointCloud/world/post。
 * [OUTPUT]: 提供灯塔场景 lb 的节拍、相机路径、音频事件和渲染编排。
 * [POS]: 08-lamp 的场景入口；组装点云、地形、灯焰和后期。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Fn, K, bt, kt } from "../../engine/math";
import { zr, Xv, ka } from "./model";
import { sb } from "./pointCloud";
import { ab } from "./world";
import { rb } from "./post";
import type { SceneDef } from "../../engine/types";

interface LampViewState {
  near: number;
  far: number;
  rise: number;
  zeta: number;
  S: number;
  h: number;
}

export const lb: SceneDef = {
  id: "lamp",
  title: "How far you can see",
  enterWith: "portal-out",
  hud: { color: "#ffffff", font: "monoMed" },
  beats: [
    { dur: 4.5, hold: 3, delay: 1.6, page: "1.6 \xD7 10^19" },
    { dur: 7, hold: 4, page: "4.1 \xD7 10^26" },
    { dur: 11, hold: 8, page: "8.9 \xD7 10^40" },
  ],
  notes: [
    "Forget test scores. Intelligence is how far you can see. This is one person, with one lantern, in the dark. Everything inside the pool you can think about. Everything outside it is not there.",
    "Now light the brightest lantern anyone ever carried. Einstein. Look at how much more of the field he lights. Almost nothing. Now everyone alive, all eight billion of us, together. It is beautiful. It is also still night.",
    "So what does it look like when the sun comes up? All of this was always here. What we called the world was one small fold in it.",
  ],
  create(i) {
    let { gfx: t, view: e } = i,
      n = new THREE.PerspectiveCamera(60, 1.78, 0.001, 4e3),
      o = sb(i),
      s = ab(i),
      a = rb(i, o, s),
      r = i.overlay(),
      l = i.text(
        `Intelligence is
how far you can see.`,
        { x: 130, y: 150, size: 78, font: "display", leading: 1.28, color: "#fff3e2" },
      ),
      c = i.text("You", { x: 0, y: 0, size: 46, font: "textMed", valign: "middle", color: "#fff6ea" }),
      u = i.text("Einstein", { x: 0, y: 0, size: 46, font: "textMed", valign: "middle", color: "#fff6ea" }),
      f = i.text("Everyone alive", { x: 130, y: 150, size: 104, font: "display", color: "#fff3e2" }),
      h = i.text("Superintelligence", { x: 130, y: 962, size: 92, font: "display", valign: "middle" });
    r.add(l, c, u, f, h);
    let d = new THREE.Vector3(),
      p = new THREE.Vector3(),
      x = new THREE.Vector3(0, 1, 0),
      v = { near: 1, far: 0, rise: 0 } as LampViewState,
      m = { creep: 0, glide: 0 },
      g = [0, 0, 0, 0, 0, 0, 0, 0, 0],
      b = -9,
      y = new THREE.Vector3(),
      S = (_, R, L, k, P) => {
        (g[_] < L && R >= L && P.dt > 0 && R - g[_] < 0.3 && k(), (g[_] = R));
      },
      M = (_, R, L, k) => (
        d.set(_, R, L).project(n),
        (k.x = e.x0 + (d.x * 0.5 + 0.5) * e.w),
        (k.y = e.y0 + (-d.y * 0.5 + 0.5) * e.h),
        k
      ),
      w = { x: 0, y: 0 };
    function E(_) {
      let R = 1 - Math.exp(-_.dt * 2.5);
      {
        let Et = Math.max(0, _.since(2) - 11),
          at = 2.05 * (1 - Math.exp(-Et / 2.6)) + (0.02 * Et) / (1 + Et / 1500);
        m.creep += (at - m.creep) * (1 - Math.exp(-_.dt * 9));
      }
      m.glide += (1 - Math.exp(-Math.max(0, _.since(1) - 6.5) / 40) - m.glide) * R;
      let L = _.t,
        k = _.mouse.x,
        P = _.mouse.y,
        C = _.k(1, 2.5, 6.8, (Et) => Fn(Et));
      v.rise = C;
      let A = _.k(1, 0, 2.6, bt.io3),
        N = _.k(2, 0, 11, bt.lin),
        G = bt.io3(Ct(N * 1));
      n.aspect = t.aspect;
      let B = Ct(1.78 / t.aspect, 0.8, 1.35),
        ot = Math.log(0.00125),
        ut = Math.log(2.55),
        lt = Math.exp(K(ot, ut, C)),
        Z = 0.0034 + 0.002 * A,
        H = lt,
        Y = -Math.hypot(Z, lt * 2.08),
        q = 0,
        st = 1 - Ct(C * 8);
      ((q += st * (12e-5 * Math.sin(L * 0.31) + 28e-5 * k * -1)),
        (H += st * (5e-5 * Math.sin(L * 0.43) + 12e-5 * P)));
      let ct = lt / 2.55;
      ((Y += ct * 1.1 * m.glide),
        (H -= ct * 0.35 * m.glide),
        (q += ct * (0.1 * Math.sin(L * 0.13) - 0.25 * k)),
        (H += ct * (0.05 * Math.sin(L * 0.17 + 1) + 0.12 * P)));
      let V = -0.105,
        ft = K(0.215, 0.15, A);
      {
        let Et = 0.0011 - q,
          at = 6e-4 - H,
          rt = 0.0014 - Y,
          U = Math.atan2(at, Math.hypot(Et, rt)) + 0.1,
          j = Math.atan2(Et, rt),
          J = kt(Ct(C / 0.14));
        ((V = K(V, U, J)), (ft = K(ft, j, J)));
        let Pt = kt(Ct((C - 0.66) / 0.34));
        ((V = K(V, -0.175, Pt)), (ft = K(ft, 0.02, Pt)));
      }
      let nt = K(36, 62, kt(Ct(C * 1.4)));
      if (N > 0 || _.since(2) > 0) {
        let at =
            Math.log(zr(-5.3) / 9) / 0.32 + (6.75 * (N < 0.35 ? (N * N) / 0.7 : N - 0.175)) / 0.825 + m.creep,
          rt = 9 * Math.exp(0.32 * at),
          U = 10 - (rt - 9) / 0.32,
          j = (2.55 + Xv(-5.3)) / zr(-5.3),
          J = kt(Ct(N * 1.6)),
          Pt = K(j, 0.62, J) + (1.05 - 0.62) * kt(Ct((N - 0.25) / 0.75)) + 0.05 * Math.sin(L * 0.07) * J,
          $ = K(0, 0.06 + 0.1 * Math.sin(L * 0.11), J);
        ((q = K(q, $ * rt + rt * (0.006 * Math.sin(L * 0.13) - 0.03 * k), J)),
          (H = K(H, Pt * rt - Xv(U) + rt * 0.015 * P, J)),
          (Y = U + K(Y + 5.3, 0, J)),
          (V = K(V, 0.11, kt(Ct(N * 3.2)))),
          (V = K(V, -0.075 + 0.012 * Math.sin(L * 0.09), kt(Ct((N - 0.3) / 0.7)))),
          (ft = K(ft, 0.125 + 0.015 * Math.sin(L * 0.06), kt(Ct(N * 1.3)))),
          (nt = K(nt, 66, kt(Ct(N * 1.5)))),
          (v.zeta = at),
          (v.S = rt));
      } else ((v.zeta = 1.36), (v.S = 13.9));
      let Mt = ka(0, 0);
      (n.position.set(q, H + Mt * 0, Y),
        (V += P * 0.015),
        (ft += k * 0.03 * -1),
        p.set(Math.sin(ft) * Math.cos(V), Math.sin(V), Math.cos(ft) * Math.cos(V)),
        n.up.set(0, 1, 0),
        (n.fov =
          (2 * Math.atan(Math.tan((nt * Math.PI) / 360) * (t.aspect < 1.6 ? 1.12 : 1)) * 180) / Math.PI),
        n.lookAt(q + p.x, n.position.y + p.y, Y + p.z),
        (n.near = Math.max(5e-5, lt * 0.04)),
        (n.far = n.near * 1e6),
        n.updateProjectionMatrix(),
        n.updateMatrixWorld(),
        (v.h = N > 0 ? Math.max(H, 2) : H));
    }
    return {
      enter(_) {
        (o.invalidate(),
          (b = -9),
          (m.creep = 0),
          (m.glide = _.beat > 1 ? 0.3 : 0),
          _.p[2] > 0.99 && (m.creep = 2.05));
      },
      resize() {
        (o.resize(), a.resize());
      },
      update(_) {
        (E(_), o.setCamera(n));
        let R = o.U,
          L = _.k(2, 0, 11, bt.lin) * 11;
        ((R.uT.value = _.t),
          (R.uZeta.value = v.zeta),
          (R.uSc.value = v.S),
          (R.uKin.value =
            Math.pow(
              _.k(1, 3.2, 7, (lt) => lt),
              1.8,
            ) * 1.2));
        let k = _.k(2, 0.4, 8, (lt) => kt(lt));
        ((R.uAmb.value = k * k * 0.95),
          (R.uSunI.value = _.k(2, 0.2, 3.2, (lt) => kt(lt)) * 0.72 + 0.28 * _.k(2, 5, 11, (lt) => kt(lt))));
        let P = _.k(2, 0.4, 7.6, (lt) => bt.io3(lt));
        ((R.uTerm.value = K(1.3, -0.9, P) * v.S * 1.05), (R.uTermW.value = v.S * K(0.75, 0.9, P)));
        let C = K(-0.6, -0.25, _.k(2, 2, 12, kt)),
          A = K(0.185, 0.235, _.k(2, 2, 11, bt.out2));
        (R.uSun.value.set(Math.sin(C), Math.sin(A), Math.cos(C)).normalize(),
          (R.uFg.value = _.k(2, 5.5, 9.5, kt)),
          (R.uNight.value = v.rise * (1 - _.k(2, 0.5, 4, kt))),
          (R.uGlowI.value = K(0.0056, 0.003, k)),
          (o.pm.uniforms.uGain.value = K(1, 0.8, k) * K(1, 0.42, kt(Ct((v.zeta - 4) / 5)))),
          (o.pm.uniforms.uEmb.value = kt(Ct((v.zeta - 4) / 5))),
          s.update(_, n, v),
          l.show(_.k(0, 0.2, 2.2, bt.lin), { style: "blur", by: "word", q: _.k(1, 0, 0.9, bt.lin) }));
        let N = _.k(0, 3.1, 4.2, bt.lin),
          G = _.k(1, 2.3, 2.9, bt.lin);
        (M(s.L[0].x * 0.001, s.L[0].y * 0.001, s.L[0].z * 0.001, w),
          (c.x = w.x + K(225, 165, _.k(1, 0, 2.6))),
          (c.y = w.y - 8),
          c.show(N, { style: "blur", q: G }),
          M(s.L[1].x * 0.001, s.L[1].y * 0.001, s.L[1].z * 0.001, w),
          (u.x = w.x + 120),
          (u.y = w.y - 8),
          u.show(_.k(1, 0.9, 1.9, bt.lin), { style: "blur", q: G }),
          f.show(_.k(1, 5, 6.6, bt.lin), { style: "blur", by: "glyph", q: _.k(2, 0, 1.1, bt.lin) }),
          h.show(_.k(2, 7, 9.4, bt.lin), { style: "blur", by: "glyph", q: Ct(_.exit * 5) }));
        let B = _.at(0),
          ot = _.at(1),
          ut = _.at(2);
        (S(0, B, 0.2, () => i.sfx("shimmer", { gain: 0.35 }), _),
          S(1, B, 3.1, () => i.sfx("bell", { gain: 0.4, pan: 0.3 }), _),
          S(
            2,
            ot,
            0.35,
            () => {
              (i.sfx("bell", { gain: 0.5, pitch: 1.12, pan: -0.2 }),
                i.sfx("shimmer", { gain: 0.3, pan: -0.2 }));
            },
            _,
          ),
          S(3, ot, 2.6, () => i.sfx("rise", { gain: 0.6 }), _),
          S(4, ot, 4.2, () => i.sfx("shimmer", { gain: 0.6, pitch: 0.8 }), _),
          S(5, ut, 0.05, () => i.sfx("sub", { gain: 0.7 }), _),
          S(6, ut, 0.6, () => i.sfx("rise", { gain: 0.8, pitch: 0.7 }), _),
          S(
            7,
            ut,
            7,
            () => {
              (i.sfx("bell", { gain: 0.7, pitch: 0.5 }), i.sfx("sub", { gain: 0.8 }));
            },
            _,
          ),
          i.audio.param && i.audio.param("wind", K(0.25, 0.6, v.rise) * (1 - 0.3 * k)));
      },
      render(_, R) {
        let L = Math.abs(R.t - b) > 0.13 || R.t < b;
        ((b = R.t), a.render(_, R, n, v, L), r.render(_));
      },
    };
  },
};
