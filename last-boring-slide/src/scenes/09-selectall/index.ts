/**
 * [INPUT]: 依赖 three、engine/math 与同目录 data/earth/sky/sphere/compositor。
 * [OUTPUT]: 提供 Select All 场景 yb 的节拍、轨道相机、太阳展开和最终合成。
 * [POS]: 09-selectall 的场景入口；编排地球、太阳、球壳与体积光。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Fn, K, Mr, Te, bt, kt } from "../../engine/math";
import { cb } from "./data";
import { ub } from "./earth";
import { fb } from "./sky";
import { db, pb } from "./sphere";
import { xb } from "./compositor";
import type { SceneDef } from "../../engine/types";

interface SelectAllState {
  D: number;
  RE: number;
  RS: number;
  ex: number;
  ey: number;
  sx: number;
  sy: number;
  showEarth: boolean;
  showSun: boolean;
  A: number;
  tanE: number;
  Ds: number;
  exposure: number;
  h1?: number;
  h2?: number;
  k1?: number;
  k2?: number;
  cx?: number;
  cy?: number;
}

var _c = 0.268,
  jv = Math.PI / 180,
  I0 = 540 / _c,
  gb = (i, t) => (Math.exp(t * i) - 1) / (Math.exp(t) - 1);

export const yb: SceneDef = {
    id: "selectall",
    title: "Select all",
    enterWith: "daybreak",
    hud: { color: "#ffffff", font: "monoMed" },
    beats: [
      { dur: 6, delay: 3.1, hold: 3, page: "3.5 \xD7 10^52" },
      { dur: 7, hold: 2.5, page: "10^80" },
      { dur: 12, hold: 6, page: "\u221E" },
    ],
    notes: [
      "Up to now it has only been editing screens. Then it gets hands: robots, factories, factories that build factories. Farming economies doubled about every thousand years. Ours doubles about every twenty.",
      "Once machines build the machines, the doubling time falls to a year, then to a month. That is not a new law of physics. It is what any copying process does when nothing holds it back. This part is my speculation, not a published forecast.",
      "And there is a great deal of room. Everything our civilisation uses is about one part in twenty trillion of what the Sun puts out. So: select all.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({}),
        o = ub(i),
        s = fb(i),
        a = db(),
        r = pb(i, a),
        l = xb(i, r, s.u.tN.value),
        c = i.overlay(),
        u = i.text("Then it gets hands.", { x: 118, y: 150, size: 100, valign: "middle" }),
        f = i.text(
          `Farming economies doubled every thousand years.
Ours, every twenty.`,
          { x: 118, y: 150, size: 58, valign: "middle", leading: 1.45 },
        ),
        h = i.text("Then every year.", { x: 110, y: 486, size: 76, valign: "middle" }),
        d = i.text("Then every month.", { x: 110, y: 592, size: 76, valign: "middle" }),
        p = i.text("illustration", {
          x: 114,
          y: 676,
          size: 28,
          font: "text",
          color: "#b9b2a4",
          valign: "middle",
        }),
        x = i.text(
          `We use one part
in twenty trillion
of the Sun.`,
          { x: 110, y: 540, size: 74, valign: "middle", leading: 1.3 },
        ),
        v = i.text("Select all.", { x: 108, y: 668, size: 112, valign: "middle" }),
        m = new i.SelectBox({ handle: 10, line: 2.6 });
      c.add(u, f, h, d, p, x, v, m);
      let g = new THREE.Vector3(),
        b = new THREE.Vector3(),
        y = new THREE.Vector3(),
        S = new THREE.Vector3(),
        M = new THREE.Vector3(),
        w = new THREE.Vector3(),
        E = new THREE.Vector3(),
        T = new THREE.Vector3(),
        _ = new THREE.Matrix3(),
        R = new THREE.Matrix3(),
        L = new THREE.Camera(),
        k = Array.from({ length: 48 }, () => new THREE.Vector3()),
        P = new THREE.Object3D(),
        C = new THREE.Matrix4(),
        A = {
          D: 0,
          RE: 370,
          RS: 0,
          ex: 1395,
          ey: 540,
          sx: 1395,
          sy: 540,
          showEarth: !0,
          showSun: !1,
          A: 0,
          tanE: _c,
          Ds: 8,
          exposure: 1,
        } as SelectAllState,
        N = {},
        G = (H, Y, q, st, ct, V) => {
          let ft = N[Y];
          ((N[Y] = q), ft !== void 0 && ft < st && q >= st && H.dt > 0 && H.dir >= 0 && i.sfx(ct, V));
        },
        B = o.u,
        ot = s.u,
        ut = r.U,
        lt = l.vol.u;
      function Z(H, Y, q, st, ct = 0.1, V = 2e3) {
        let ft = (Y * e.h) / 1080,
          nt = t.aspect,
          Mt = H.projectionMatrix;
        return (
          Mt.set(
            1 / (ft * nt),
            0,
            -q,
            0,
            0,
            1 / ft,
            -st,
            0,
            0,
            0,
            -(V + ct) / (V - ct),
            (-2 * V * ct) / (V - ct),
            0,
            0,
            -1,
            0,
          ),
          H.projectionMatrixInverse.copy(Mt).invert(),
          ft
        );
      }
      return {
        async init() {
          (s.init(),
            await o.init(),
            s.render(n),
            r.draw(n, 0),
            r.draw(n, 1),
            l.render(n, { sx: 0.5, sy: 0.5, rays: 0, vols: 0 }),
            o.render(n, !0));
        },
        enter() {
          for (let H in N) delete N[H];
          A.h1 = A.h2 = void 0;
        },
        update(H) {
          let Y = H.t,
            q = H.mouse.x,
            st = H.mouse.y;
          {
            let Re = 1 - Math.exp(-Math.max(0, H.since(1) - 7) / 12),
              Ne = 1 - Math.exp(-H.since(2) / 40),
              Ge = H.dt > 0 ? Mr(2.5, H.dt) : 1;
            ((A.h1 = A.h1 === void 0 ? Re : A.h1 + (Re - A.h1) * Ge),
              (A.h2 = A.h2 === void 0 ? Ne : A.h2 + (Ne - A.h2) * Ge));
          }
          let ct = H.at(0),
            V = H.at(1),
            ft = H.at(2),
            nt =
              3.2 * kt(Te(0.1, 1.9, ct)) +
              5.8 * gb(Te(1.2, 6, ct), 0.8) +
              3.2 * (1 - Math.exp(-Math.max(0, H.since(0) - 8.4) / 32)) * (1 - H.p[1]),
            Mt =
              K(nt, 17.6, gb(Te(0.2, 6.8, V), 1)) + 1.4 * A.h1 * H.p[1] * (1 - H.p[2]) + 5 * Te(0, 2.4, ft);
          A.D = Mt;
          let Et = H.k(1, 0, 3, bt.io3),
            at = H.k(2, 0, 4.1, (Re) => Fn(Re)),
            rt = bt.out3(Ct(Y / 14)),
            U = K(1.5, 1.565, rt) + 0.01 * Math.sin(Y * 0.13),
            j = K(0.4, _c, Et),
            J = Math.asin(1 / U),
            Pt = Math.atan(K(0.16, 0.2, rt) * 0.4) + st * 0.012,
            $ = J - Pt,
            tt = -0.13 + 0.015 * Math.sin(Y * 0.09);
          g.set(Math.sin($) * Math.sin(tt) + q * 0.02, -Math.sin($) * Math.cos(tt), -Math.cos($)).normalize();
          let D = Math.exp(K(Math.log(U), Math.log(5.53), Et));
          (b.set(q * 0, 0, -1), g.lerp(b, kt(Et)).normalize());
          let z = I0 / Math.sqrt(D * D - 1),
            pt = -1.4 * Fn(Te(0, 1.75, ft)) - 0.3 * kt(Te(1.35, 2.75, ft)) - 2.95 * Fn(Te(2.3, 4.2, ft)),
            ht = ft > 0 ? Math.sqrt(1 + (I0 / (z * Math.exp(pt))) ** 2) : D,
            gt = Fn(Te(2.1, 4.2, ft));
          B.uC.copy(g).multiplyScalar(ht);
          let dt = bt.io3(Te(4.6, 9.5, ft)),
            Kt =
              Math.exp(K(K(Math.log(81), Math.log(330), Fn(Te(2.2, 4.5, ft))), Math.log(222), dt)) *
              (1 + 0.045 * A.h2);
          A.RS = Kt;
          let Ot = K(1385, 1352, gt),
            Ut = 540;
          ((A.sx = Ot + q * 6), (A.sy = Ut + st * 4));
          let O = K(1385 + 4 * kt(Te(0.5, 1.6, ft)), Ot - Kt * 0.47, gt),
            I = K(540 + 5 * kt(Te(0.5, 1.6, ft)), Ut + Kt * 0.33, gt),
            et = j,
            [Tt, vt] = e.toClip(O + q * 14 * Et, I + st * 8 * Et),
            zt = Tt * kt(Et),
            Ft = vt * kt(Et),
            wt = Z(L, et, zt, Ft);
          ((A.RE = I0 / Math.sqrt(ht * ht - 1)),
            (A.ex = O),
            (A.ey = I),
            B.uShift.set(zt, Ft),
            (B.uTan = wt),
            (B.uAsp = t.aspect),
            (B.uPx = (2 * wt) / t.H),
            (B.uT = Y),
            (B.uQ = H.q),
            (o.tu.uC.value = B.uC),
            (o.tu.uShift.value = B.uShift));
          let Dt = -0.3 * H.k(1, 3.7, 5.6, bt.io3) * (1 - H.k(2, 0.2, 2.2)),
            it = 34 * (1 - Math.exp(-Y / 110)),
            Rt = K(4, 17, Et) * jv,
            xt = (K(47, 52, Et) - it) * jv;
          (M.copy(B.uC).multiplyScalar(-1 / ht),
            S.set(0, 1, 0).addScaledVector(M, -M.y).normalize(),
            y.crossVectors(S, M).normalize());
          let Wt = Math.cos(Dt),
            Xt = Math.sin(Dt),
            Vt = y.x * Wt - S.x * Xt,
            Q = y.y * Wt - S.y * Xt,
            Lt = y.z * Wt - S.z * Xt,
            yt = S.x * Wt + y.x * Xt,
            It = S.y * Wt + y.y * Xt,
            St = S.z * Wt + y.z * Xt;
          (T.set(Math.cos(Rt) * Math.cos(xt), Math.sin(Rt), -Math.cos(Rt) * Math.sin(xt)),
            w.set(-Math.sin(xt), 0, -Math.cos(xt)),
            E.set(-Math.sin(Rt) * Math.cos(xt), Math.cos(Rt), Math.sin(Rt) * Math.sin(xt)),
            _.set(w.x, E.x, T.x, w.y, E.y, T.y, w.z, E.z, T.z),
            R.set(Vt, Q, Lt, yt, It, St, M.x, M.y, M.z),
            B.uGeo.copy(_).multiply(R),
            o.tu.uView.value.copy(B.uGeo).transpose());
          let _t = K(K(143.5, 163, Et), 180, H.k(2, 0, 1.6, bt.io3)) * jv,
            Yt = K(1.02, 0.62, Et);
          (B.uSun
            .copy(M)
            .multiplyScalar(Math.cos(_t))
            .addScaledVector(y, Math.sin(_t) * Math.cos(Yt))
            .addScaledVector(S, Math.sin(_t) * Math.sin(Yt))
            .normalize(),
            B.uMoon
              .copy(M)
              .multiplyScalar(0.55)
              .addScaledVector(y, -0.72)
              .addScaledVector(S, 0.42)
              .normalize());
          let jt = Te(8, 19, Mt);
          ((B.uD = Mt),
            cb(Mt, B.uR.value),
            (B.uFac = K(2.5, 3, kt(jt)) * K(1, 0.006, kt(Te(0.7, 2, ft)))),
            (B.uCity = (1 - 0.55 * kt(Te(9, 18, Mt))) * (1 - kt(Te(1, 2.2, ft)))),
            (B.uFadeFac = kt(Te(10, 22, Mt)) * 0.8 * (1 - kt(Te(1, 2.2, ft)))),
            (B.uMoonI = K(2.1, 1.7, Et) * (1 - kt(Te(0.8, 2.2, ft)))),
            (B.uSunI = K(K(38, 24, Et), 9, at)),
            (B.uAir = K(1, 0.5, Et) * (1 - at)),
            (o.tu.uOn.value = kt(Te(2.6, 14, Mt)) * 0.8),
            (o.tu.uWid.value = K(2, 1.15, Et)),
            (o.tu.uGain.value = K(1.15, 0.8, Et) * (1 - at)),
            (A.showEarth = A.RE > 0.6),
            (A.k1 = Et),
            (A.k2 = at),
            (A.showSun = ft > 0));
          let le = Math.sqrt(1 + (I0 / Kt) ** 2);
          A.Ds = le;
          let [ye, Jt] = e.toClip(A.sx, A.sy);
          ((A.cx = ye), (A.cy = Jt));
          let te = t.aspect;
          (ot.uSc.value.set(ye * te, Jt),
            (ot.uSr.value = A.showSun ? (Kt / e.h) * 2 : 0),
            (ot.uAsp.value = te),
            (ot.uTan.value = (K(0.4, _c, Et) * e.h) / 1080),
            (ot.uT.value = Y),
            (ot.uYaw.value = 0.25),
            ot.uStarShift.value.set(Y * 9e-4 + q * 0.006, st * 0.004 + K(0, 0.05, Et)));
          let se = Te(4.7, 12, ft);
          A.A = se;
          let ee = kt(Te(1.3, 2.7, ft));
          ((ot.uStar.value = K(1, 0.12, ee) + 0.25 * kt(Te(0.75, 1, se))),
            (ot.uGain.value = K(5.5, 1.15, kt(Te(1.9, 3.3, ft))) * K(1, 2.6, kt(Te(0.45, 0.95, se)))),
            (ot.uCor.value = K(0.55, 0.9, ee) * K(1, 0.12, kt(Te(0.5, 0.95, se)))));
          let me = 0.5 + 0.1 * Math.sin(Y * 0.031) + 0.16 * A.h2 + q * 0.05,
            be = K(0.04, 0.3, bt.io3(Te(5, 11, ft))) + st * 0.03 + 0.02 * Math.sin(Y * 0.05);
          (P.position.set(
            Math.sin(me) * Math.cos(be) * le,
            Math.sin(be) * le,
            Math.cos(me) * Math.cos(be) * le,
          ),
            P.up.set(Math.sin(-0.12), Math.cos(-0.12), 0),
            C.lookAt(P.position, y.set(0, 0, 0), P.up),
            C.setPosition(P.position),
            ut.uV.value.copy(C).invert());
          let Ae = (_c * e.h) / 1080;
          (Z({ projectionMatrix: ut.uP.value, projectionMatrixInverse: IR }, _c, ye, Jt, 0.05, 200),
            ut.uCam.value.copy(P.position),
            (ut.uA.value = se),
            (ut.uT.value = Y),
            (ut.uPxS.value = (t.H * 0.5) / Ae),
            ut.uSunS.value.set(ye * t.W * 0.5, Jt * t.H * 0.5),
            (ut.uSunR2.value = Kt * e.ppu * (t.H / (e.h * e.ppu))));
          {
            let [Re, Ne] = e.toClip(470, 668);
            (ut.uCalm.value.set(Re, Ne, (600 / e.w) * 2, (220 / e.h) * 2),
              H.p[2] <= 0 && (ut.uCalm.value.x = -9));
          }
          ((ot.uWhite.value = kt(Te(0.5, 0.95, se)) * 0.8), r.spin(Y + 40));
          {
            let Re = me - q * 0.05,
              Ne = be - st * 0.03,
              Ge = Math.cos(Ne);
            (M.set(Math.sin(Re) * Ge, Math.sin(Ne), Math.cos(Re) * Ge),
              y.crossVectors(P.up, M).normalize(),
              S.crossVectors(M, y));
            let yn = 0.1 + 0.035 * Math.sin(Y * 0.083),
              si = 0.016 * Math.sin(Y * 0.17 + 1),
              gi = kt(Te(0.78, 1, se));
            (S.multiplyScalar(Math.cos(yn))
              .addScaledVector(y, Math.sin(yn))
              .addScaledVector(M, si)
              .normalize(),
              ut.uSlit.value.set(S.x, S.y, S.z, gi * (0.0205 + 0.005 * Math.sin(Y * 0.23))));
          }
          (lt.uCamM.value.setFromMatrix4(C),
            lt.uShift.value.set(ye, Jt),
            (lt.uTan.value = Ae),
            (lt.uAsp.value = te),
            (lt.uQ.value = H.q),
            (lt.uT.value = Y),
            (lt.uI.value = K(0, 1, kt(Te(0.05, 0.5, se))) * K(0.035, 1, kt(Te(0.58, 1, se)))));
          let ln = H.k(0, 3.5, 4.2, bt.lin);
          (u.show(H.k(0, 0.1, 1.3, bt.lin), { style: "rise", by: "word", q: Math.max(ln, 0) }),
            f.show(H.k(0, 4, 5.6, bt.lin), {
              style: "rise",
              by: "line",
              q: H.k(1, 0, 0.6, bt.lin),
              stagger: 0.45,
            }));
          let mn = H.k(2, 0, 0.7, bt.lin);
          (h.show(H.k(1, 1.3, 2.3, bt.lin), { by: "word", q: mn }),
            d.show(H.k(1, 4.4, 5.4, bt.lin), { by: "word", q: mn }),
            p.show(H.k(1, 5.2, 6.2, bt.lin), { style: "fade", q: mn }),
            x.show(H.k(2, 2.3, 3.5, bt.lin), { by: "line", q: H.k(2, 5, 5.6, bt.lin) }),
            v.show(H.k(2, 5.9, 6.8, bt.lin), { by: "word" }));
          let un = H.k(1, 2.5, 3.1, bt.lin);
          if (un > 0) {
            let Re = Math.acos(1 / ht);
            for (let Ht = 0; Ht < 48; Ht++) {
              let Bt = (Ht / 48) * Math.PI * 2,
                ue = 1 / ht,
                Me = Math.sin(Re);
              (k[Ht].copy(B.uC).addScaledVector(M, ue).addScaledVector(NR, 0),
                (k[Ht].x += Math.cos(Bt) * Me),
                (k[Ht].y += Math.sin(Bt) * Me));
            }
            let Ne = i.rectOf(k, L, e),
              Ge = 20 * K(1, 0.55, at);
            ((Ne.x -= Ge), (Ne.y -= Ge), (Ne.w += Ge * 2), (Ne.h += Ge * 2));
            let yn = H.k(2, 4.8, 5.9, bt.io4),
              si = H.k(2, 6.2, 8.8, bt.io3),
              gi = Kt * K(1.16, 1.86, si),
              no = K(Ne.x, A.sx - gi, yn),
              as = K(Ne.y, A.sy - gi, yn),
              Ls = K(Ne.w, gi * 2, yn),
              X = K(Ne.h, gi * 2, yn);
            (m.set(no, as, Ls, X, Dt), m.appear(un));
            let At = H.k(1, 3.4, 3.7) * (1 - H.k(1, 5.6, 6)),
              qt = un >= 1 ? 1 : null;
            (un >= 1 &&
              ((qt = K(1, 0.62, at)),
              (qt = K(qt, 2.3, yn) + 0.28 * At),
              m.size(qt),
              (m.mat.uniforms.uLine.value = K(2.6, 3.4, yn))),
              m.alpha(Math.min(1, un * 3) * (1 - H.k(2, 8.2, 9.6))));
          } else m.alpha(0);
          for (let Re = 1; Re <= 7; Re++)
            G(H, "d" + Re, Mt, Re, "shimmer", {
              gain: 0.14 + 0.03 * Re,
              pitch: 0.7 + Re * 0.09,
              pan: ((Re * 37) % 10) / 10 - 0.5,
            });
          for (let Re = 9; Re <= 18; Re += 1.5)
            G(H, "e" + Re, Mt, Re, "shimmer", { gain: 0.3, pitch: 1.2 + (Re - 9) * 0.06 });
          (G(H, "r0", ct, 2.4, "rise", { gain: 0.4 }),
            G(H, "b1", V, 2.5, "select", {}),
            G(H, "r1", V, 3.7, "rise", { gain: 0.7, pitch: 1.1 }),
            G(H, "p2", ft, 0.15, "sub", { gain: 0.9 }),
            G(H, "m2", ft, 1.75, "boom", { gain: 0.5 }),
            G(H, "s2", ft, 6, "select", { pitch: 0.7 }),
            G(H, "h2", ft, 6.8, "shimmer", { gain: 0.5, pitch: 0.8 }),
            G(H, "r2", ft, 7.2, "rise", { gain: 0.6, pitch: 0.7 }),
            G(H, "c2", ft, 11.2, "boom", { gain: 0.45, pitch: 0.7 }),
            H.dt > 0 && i.audio.param("tension", Ct(0.15 + 0.25 * H.p[0] + 0.3 * H.p[1] + 0.3 * H.p[2])));
        },
        render(H, Y) {
          (s.render(n),
            A.showSun && A.A > 0 && r.draw(n, 0),
            A.showSun && A.A > 0 && r.draw(n, 1),
            A.showSun &&
              A.A > 0.02 &&
              l.render(n, {
                sx: A.cx * 0.5 + 0.5,
                sy: A.cy * 0.5 + 0.5,
                rays: K(0.15, 0.85, kt(Te(0.3, 0.9, A.A))),
                vols: 1,
              }),
            A.showEarth && o.render(n, A.k2 < 0.5 && A.D > 1.5));
          let q = A.A;
          (t.post(n, H, {
            exposure: 1,
            bloom: K(K(0.75, 0.2, kt(Te(1.6, 2.6, Y.at(2)))), 0.8, kt(Te(0.35, 0.85, q))),
            threshold: K(0.7, 1.15, kt(Te(0.8, 2.4, Y.at(2)))),
            radius: 0.85,
            tone: "aces",
            contrast: 1.07,
            saturation: 1.08,
            vignette: 0.22,
            grain: 0.03,
            halation: 0.5,
            time: Y.t,
          }),
            c.render(H));
        },
      };
    },
  },
  IR = new THREE.Matrix4(),
  NR = new THREE.Vector3();

