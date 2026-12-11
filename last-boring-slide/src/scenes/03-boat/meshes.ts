/**
 * [INPUT]: 依赖 three；依赖 engine/math、engine/gfx；依赖 ./ocean 的常量、模拟类与着色器。
 * [OUTPUT]: 提供 Qf 几何合并器、船体/地形构建器与水体渲染工厂。
 * [POS]: 03-boat 的几何与渲染构建层，向上支撑场景入口和跨场景几何合并。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, kt, ze } from "../../engine/math";
import { Fe, Sn } from "../../engine/gfx";
import { Ra, Ho, _r, dc, Jf, CA, Sy, l0, c0, Zs, Ey, _y, Ty, pc, gv, Ay, u0, Ca, Ry, Cy, Py, Ly, zy, Iy } from "./ocean";

type BoatPoint = [number, number, number];
type BoatPointKey =
  | "B"
  | "S"
  | "K1"
  | "K2"
  | "Mp"
  | "Mn"
  | "Rp"
  | "Rn"
  | "A"
  | "E1"
  | "E2"
  | "Gp"
  | "Gn";
type BoatFace = [
  BoatPointKey,
  BoatPointKey,
  BoatPointKey,
  number,
  [number, number],
  [number, number],
  [number, number],
];

interface AppliedSpray {
  mesh: THREE.Mesh;
  u: Record<string, THREE.IUniform>;
}

export function Qf(i, t = !1) {
  let e = i[0].index !== null,
    n = new Set(Object.keys(i[0].attributes)),
    o = new Set(Object.keys(i[0].morphAttributes)),
    s = {},
    a = {},
    r = i[0].morphTargetsRelative,
    l = new THREE.BufferGeometry();
  l.morphTargetsRelative = r;
  let c = 0;
  for (let u = 0; u < i.length; ++u) {
    let f = i[u],
      h = 0,
      d = 0;
    if (e !== (f.index !== null))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.",
        ),
        null
      );
    for (let p in f.attributes) {
      if (!n.has(p))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              '. All geometries must have compatible attributes; make sure "' +
              p +
              '" attribute exists among all geometries, or in none of them.',
          ),
          null
        );
      (s[p] === void 0 && (s[p] = []), s[p].push(f.attributes[p]), h++);
    }
    if (h !== n.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". Make sure all geometries have the same number of attributes.",
        ),
        null
      );
    if (r !== f.morphTargetsRelative)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". .morphTargetsRelative must be consistent throughout all geometries.",
        ),
        null
      );
    for (let p in f.morphAttributes) {
      if (!o.has(p))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              ".  .morphAttributes must be consistent throughout all geometries.",
          ),
          null
        );
      if (f.morphAttributes[p].length !== i[0].morphAttributes[p].length)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              '. All geometries must have the same number of morph targets for the "' +
              p +
              '" morph attribute.',
          ),
          null
        );
      (a[p] === void 0 && (a[p] = []), a[p].push(f.morphAttributes[p]), d++);
    }
    if (d !== o.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". Make sure all geometries have the same number of morph attributes.",
        ),
        null
      );
    if (t) {
      let p;
      if (e) p = f.index.count;
      else if (f.attributes.position !== void 0) p = f.attributes.position.count;
      else
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              ". The geometry must have either an index or a position attribute",
          ),
          null
        );
      (l.addGroup(c, p, u), (c += p));
    }
  }
  if (e) {
    let u = 0,
      f = [];
    for (let h = 0; h < i.length; ++h) {
      let d = i[h].index;
      for (let p = 0; p < d.count; ++p) f.push(d.getX(p) + u);
      u += i[h].attributes.position.count;
    }
    l.setIndex(f);
  }
  for (let u in s) {
    let f = Ny(s[u]);
    if (!f)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
            u +
            " attribute.",
        ),
        null
      );
    l.setAttribute(u, f);
  }
  for (let u in a) {
    let f = a[u][0].length;
    if (f !== 0) {
      ((l.morphAttributes = l.morphAttributes || {}), (l.morphAttributes[u] = []));
      for (let h = 0; h < f; ++h) {
        let d = [];
        for (let x = 0; x < a[u].length; ++x) d.push(a[u][x][h]);
        let p = Ny(d);
        if (!p)
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
                u +
                " morphAttribute.",
            ),
            null
          );
        l.morphAttributes[u].push(p);
      }
    }
  }
  return l;
}
export function Ny(i) {
  let t,
    e,
    n,
    o = -1,
    s = 0;
  for (let c = 0; c < i.length; ++c) {
    let u = i[c];
    if ((t === void 0 && (t = u.array.constructor), t !== u.array.constructor))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.",
        ),
        null
      );
    if ((e === void 0 && (e = u.itemSize), e !== u.itemSize))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.",
        ),
        null
      );
    if ((n === void 0 && (n = u.normalized), n !== u.normalized))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.",
        ),
        null
      );
    if ((o === -1 && (o = u.gpuType), o !== u.gpuType))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.",
        ),
        null
      );
    s += u.count * e;
  }
  let a = new t(s),
    r = new THREE.BufferAttribute(a, e, n),
    l = 0;
  for (let c = 0; c < i.length; ++c) {
    let u = i[c];
    if (u.isInterleavedBufferAttribute) {
      let f = l / e;
      for (let h = 0, d = u.count; h < d; h++)
        for (let p = 0; p < e; p++) {
          let x = u.getComponent(h, p);
          r.setComponent(h + f, p, x);
        }
    } else a.set(u.array, l);
    l += u.count * e;
  }
  return (o !== void 0 && (r.gpuType = o as THREE.AttributeGPUType), r);
}
export var f0 = 1.75,
  mc: Record<BoatPointKey, BoatPoint> = {
    B: [1.04, 0.47, 0],
    S: [-1.04, 0.47, 0],
    K1: [0.5, -0.26, 0],
    K2: [-0.5, -0.26, 0],
    Mp: [0, -0.29, 0.17],
    Mn: [0, -0.29, -0.17],
    Rp: [0, 0.27, 0.42],
    Rn: [0, 0.27, -0.42],
    A: [0, 1.02, 0],
    E1: [0.52, 0.2, 0],
    E2: [-0.52, 0.2, 0],
    Gp: [0, 0.02, 0.2],
    Gn: [0, 0.02, -0.2],
  },
  Fy: BoatFace[] = [
    ["B", "K1", "Rp", 0, [0, 0], [0.25, 0.5], [0.5, 0]],
    ["K1", "Mp", "Rp", 0, [0.25, 0.5], [0.5, 0.55], [0.5, 0]],
    ["Mp", "K2", "Rp", 0, [0.5, 0.55], [0.75, 0.5], [0.5, 0]],
    ["K2", "S", "Rp", 0, [0.75, 0.5], [1, 0], [0.5, 0]],
    ["B", "Rn", "K1", 0, [1, 1], [0.5, 1], [0.75, 0.5]],
    ["K1", "Rn", "Mn", 0, [0.75, 0.5], [0.5, 1], [0.5, 0.45]],
    ["Mn", "Rn", "K2", 0, [0.5, 0.45], [0.5, 1], [0.25, 0.5]],
    ["K2", "Rn", "S", 0, [0.25, 0.5], [0.5, 1], [0, 1]],
    ["K1", "Mn", "Mp", 2, [0.2, 0.2], [0.3, 0.4], [0.4, 0.2]],
    ["K2", "Mp", "Mn", 2, [0.2, 0.2], [0.3, 0.4], [0.4, 0.2]],
    ["A", "E1", "Gp", 1, [0.5, 1], [0.98, 0.06], [0.5, 0.02]],
    ["A", "Gp", "E2", 1, [0.5, 1], [0.5, 0.02], [0.02, 0.06]],
    ["A", "Gn", "E1", 1, [0.5, 1], [0.5, 0.02], [0.98, 0.06]],
    ["A", "E2", "Gn", 1, [0.5, 1], [0.02, 0.06], [0.5, 0.02]],
    ["E1", "B", "Rp", 3, [0.3, 0.3], [0.5, 0.5], [0.5, 0.2]],
    ["E2", "Rp", "S", 3, [0.3, 0.3], [0.5, 0.5], [0.5, 0.2]],
  ],
  ky = Fy.slice(0, 14).map((i) => [mc[i[0]], mc[i[1]], mc[i[2]]]);
export function Dy(i = 7) {
  let t = [],
    e = [],
    n = [],
    o = [],
    s = [],
    a = new THREE.Vector3(),
    r = new THREE.Vector3();
  Fy.slice(0, 14).forEach((c, u) => {
    let f = new THREE.Vector3(...mc[c[0]]),
      h = new THREE.Vector3(...mc[c[1]]),
      d = new THREE.Vector3(...mc[c[2]]);
    r.copy(h).sub(f).cross(new THREE.Vector3().copy(d).sub(f)).normalize();
    let p = c[3],
      x = p === 1 ? 0.1 : p === 0 ? -0.06 : 0,
      v = u * 1.7,
      m = (y, S, M) => {
        let w = new THREE.Vector3().addScaledVector(f, y).addScaledVector(h, S).addScaledVector(d, M),
          E = y * S * M * 27,
          T = Math.sin(y * 5 + v) * Math.cos(S * 7 - v) * 0.012 * Math.min(1, E * 2);
        return w.addScaledVector(r, x * E * 0.55 + T);
      },
      g = (y: number, S: number): BoatPoint => {
        let M = y / i,
          w = S / i;
        return [M, w, 1 - M - w];
      },
      b = (y: [number, number, number]) => {
        let M = m(...y),
          w = m(y[0] + 0.004, y[1] - 0.004, y[2]),
          E = m(y[0], y[1] + 0.004, y[2] - 0.004),
          T = w.sub(M).cross(E.sub(M)).normalize();
        (T.dot(r) < 0 && T.negate(), t.push(M.x, M.y, M.z), e.push(T.x, T.y, T.z));
        let [_, R, L] = y;
        (n.push(c[4][0] * _ + c[5][0] * R + c[6][0] * L, c[4][1] * _ + c[5][1] * R + c[6][1] * L),
          o.push(_, R, L),
          s.push(p, u));
      };
    for (let y = 0; y < i; y++)
      for (let S = 0; S < i - y; S++)
        (b(g(y, S)),
          b(g(y + 1, S)),
          b(g(y, S + 1)),
          y + S < i - 1 && (b(g(y + 1, S)), b(g(y + 1, S + 1)), b(g(y, S + 1))));
  });
  let l = new THREE.BufferGeometry();
  (l.setAttribute("position", new THREE.Float32BufferAttribute(t, 3)),
    l.setAttribute("normal", new THREE.Float32BufferAttribute(e, 3)));
  for (let c = 0; c < n.length / 2; c++) {
    let u = t[c * 3],
      f = t[c * 3 + 1],
      h = t[c * 3 + 2] < 0 ? -1 : 1;
    s[c * 2] === 1
      ? ((n[c * 2] = 0.5 + u * 0.62 * h), (n[c * 2 + 1] = 0.02 + f * 0.9))
      : ((n[c * 2] = 0.5 - u * 0.46 * h), (n[c * 2 + 1] = 0.62 - f * 0.95));
  }
  return (
    l.setAttribute("uv", new THREE.Float32BufferAttribute(n, 2)),
    l.setAttribute("aB", new THREE.Float32BufferAttribute(o, 3)),
    l.setAttribute("aK", new THREE.Float32BufferAttribute(s, 2)),
    l
  );
}
export function Uy(i, t) {
  let e = i * 0.34,
    n = (i + t * 2 - 2 * e) * 0.5,
    o = [];
  class s extends THREE.Curve<THREE.Vector3> {
    constructor() {
      super();
    }
    getPoint(c: number, u = new THREE.Vector3()) {
      let f = 2 * Math.PI * e + 4 * n,
        h = (((c % 1) + 1) % 1) * f;
      if (h < 2 * n) return u.set(-n + h, -e, 0);
      if (((h -= 2 * n), h < Math.PI * e)) {
        let p = -Math.PI / 2 + h / e;
        return u.set(n + Math.cos(p) * e, Math.sin(p) * e, 0);
      }
      if (((h -= Math.PI * e), h < 2 * n)) return u.set(n - h, e, 0);
      h -= 2 * n;
      let d = Math.PI / 2 + h / e;
      return u.set(-n + Math.cos(d) * e, Math.sin(d) * e, 0);
    }
  }
  o.push(new THREE.TubeGeometry(new s(), 44, t, 10, !0));
  let a = new THREE.CylinderGeometry(t * 0.72, t * 0.72, e * 2, 8);
  return (o.push(a), Qf(o.map((l) => l.toNonIndexed())));
}
export function Hy() {
  let i = [],
    t = (l, c?: THREE.Matrix4) => {
      let u = l.index ? l.toNonIndexed() : l;
      (u.deleteAttribute("uv"), c && u.applyMatrix4(c), i.push(u));
    },
    e = new THREE.Matrix4();
  (t(new THREE.CylinderGeometry(0.075, 0.125, 2.1, 14, 6), e.clone().makeTranslation(0, 1.05, 0)),
    t(new THREE.TorusGeometry(0.17, 0.042, 10, 28), e.clone().makeTranslation(0, 2.26, 0)),
    t(new THREE.SphereGeometry(0.115, 12, 8), e.clone().makeTranslation(0, 2.07, 0)));
  let n = new THREE.CylinderGeometry(0.05, 0.085, 0.92, 12, 4),
    o = n.clone();
  (t(
    n,
    e
      .clone()
      .makeRotationX(Math.PI / 2)
      .premultiply(e.clone().makeTranslation(0, 1.86, 0.48)),
  ),
    t(
      o,
      e
        .clone()
        .makeRotationX(-Math.PI / 2)
        .premultiply(e.clone().makeTranslation(0, 1.86, -0.48)),
    ));
  for (let l of [-0.98, 0.98])
    t(new THREE.SphereGeometry(0.085, 12, 8), e.clone().makeTranslation(0, 1.86, l));
  class s extends THREE.Curve<THREE.Vector3> {
    constructor() {
      super();
    }
    getPoint(c: number, u = new THREE.Vector3()) {
      let f = K(-0.98, 0.98, c),
        h = 1.12;
      return u.set(Math.sin(f) * h, 1.14 - Math.cos(f) * h, 0);
    }
  }
  let a = new THREE.TubeGeometry(new s(), 40, 0.115, 12, !1);
  {
    let l = a.attributes.position,
      c = new THREE.Vector3(),
      u = new s();
    for (let f = 0; f < l.count; f++) {
      let h = Math.floor(f / 13) / 40;
      u.getPoint(h, c);
      let d = K(1.2, 0.42, Math.abs(h - 0.5) * 2);
      l.setXYZ(f, c.x + (l.getX(f) - c.x) * d, c.y + (l.getY(f) - c.y) * d, c.z + (l.getZ(f) - c.z) * d);
    }
    a.computeVertexNormals();
  }
  (t(a), t(new THREE.SphereGeometry(0.17, 14, 10), e.clone().makeTranslation(0, 0.03, 0)));
  for (let l of [-1, 1]) {
    let c = new THREE.Shape();
    (c.moveTo(0, 0.42),
      c.quadraticCurveTo(0.3, 0.1, 0.25, -0.24),
      c.lineTo(0, -0.12),
      c.lineTo(-0.25, -0.24),
      c.quadraticCurveTo(-0.3, 0.1, 0, 0.42));
    let u = new THREE.ExtrudeGeometry(c, {
      depth: 0.05,
      bevelEnabled: !0,
      bevelSize: 0.014,
      bevelThickness: 0.014,
      bevelSegments: 2,
      curveSegments: 10,
    });
    u.translate(0, 0, -0.02);
    let f = e.clone().makeRotationY(Math.PI / 2);
    (f.premultiply(e.clone().makeRotationZ(l * -0.62)),
      f.premultiply(e.clone().makeTranslation(l * 0.83, 0.5, 0)),
      t(u, f));
  }
  let r = Qf(i);
  return (
    r.computeVertexNormals(),
    r.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(r.attributes.position.count * 2), 2)),
    r
  );
}
export function yv(i) {
  let t = new THREE.IcosahedronGeometry(1, 4),
    e = t.attributes.position,
    n = new THREE.Vector3(),
    o = ze(i),
    s = Array.from({ length: 9 }, () => new THREE.Vector3(o() - 0.5, o() - 0.5, o() - 0.5).normalize()),
    a = s.map(() => K(0.55, 0.95, o()));
  for (let r = 0; r < e.count; r++) {
    n.fromBufferAttribute(e, r).normalize();
    let l = 1;
    (s.forEach((c, u) => {
      let f = n.dot(c);
      f > 0 && (l = Math.min(l, a[u] / f));
    }),
      (l *= 1 + 0.04 * Math.sin(n.x * 9 + n.y * 7) * Math.sin(n.z * 8)),
      e.setXYZ(r, n.x * l, n.y * l * 0.7, n.z * l));
  }
  return (t.computeVertexNormals(), t);
}
export function By(i = 10) {
  let t = new THREE.PlaneGeometry(1, 1, 2, i);
  return (t.translate(0, 0.5, 0), t);
}
export function Oy() {
  let i = [],
    t = [],
    e = [],
    s = (c) => (c < 0.78 ? 0.17 * Math.pow(Math.sin(Math.PI * Math.pow(c / 0.8, 0.72)), 0.8) + 0.012 : 0.02),
    a = (c, u) => {
      let f = (c / 10) * 0.8,
        h = (u / 8) * Ve,
        d = s(f);
      return [0.5 - f, Math.sin(h) * d, Math.cos(h) * d * 0.42];
    },
    r = (c, u, f) => {
      let h = new THREE.Vector3(...c),
        d = new THREE.Vector3(...u),
        p = new THREE.Vector3(...f),
        x = d.clone().sub(h).cross(p.clone().sub(h)).normalize();
      for (let v of [c, u, f]) (i.push(...v), t.push(x.x, x.y, x.z), e.push(v[0] + 0.5, v[1]));
    };
  for (let c = 0; c < 10; c++)
    for (let u = 0; u < 8; u++) {
      let f = a(c, u),
        h = a(c + 1, u),
        d = a(c + 1, u + 1),
        p = a(c, u + 1);
      (r(f, h, d), r(f, d, p));
    }
  (r([-0.28, 0, 0], [-0.5, 0.15, 0], [-0.43, 0, 0]),
    r([-0.28, 0, 0], [-0.43, 0, 0], [-0.5, -0.15, 0]),
    r([0.12, 0.14, 0], [-0.1, 0.22, 0], [-0.14, 0.1, 0]));
  let l = new THREE.BufferGeometry();
  return (
    l.setAttribute("position", new THREE.Float32BufferAttribute(i, 3)),
    l.setAttribute("normal", new THREE.Float32BufferAttribute(t, 3)),
    l.setAttribute("uv", new THREE.Float32BufferAttribute(e, 2)),
    l
  );
}
export var PA = `precision highp float; precision highp int;
in vec3 position,normal; in vec2 uv;
#ifdef INST
in mat4 instanceMatrix; in vec4 aS;
#endif
#if KIND==0
in vec3 aB; in vec2 aK; out vec3 vB; flat out vec2 vK; out vec3 vL;
#endif
uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform float uT,uFlut,uTen,uSL; uniform vec3 uFishC; out vec3 vP,vN; out vec2 vUv; out vec3 vO;
void main(){ vec3 p=position,n=normal; vUv=uv; vO=position; mat4 M=modelMatrix;
#ifdef INST
 M=M*instanceMatrix;
#endif
#if KIND==0
 vB=aB; vK=aK; vL=position; float up=smoothstep(.2,1.04,p.y); p.z+=up*up*(sin(uT*2.3+p.x*2.)*.018+sin(uT*5.1+p.y*6.)*.008)*uFlut; float bw=smoothstep(.45,1.04,p.x); p.y-=bw*bw*.10*uTen; p.z+=bw*uTen*sin(p.y*16.+uT*9.)*.012; p.z*=1.-bw*.25*uTen;
#endif
#if KIND==3
 { float y=p.y; float ph=aS.x*6.28; float w=sin(uT*.9+ph+instanceMatrix[3].x*.6)*.16+sin(uT*.37+ph*2.)*.14+.10; p.x*=(1.-y*.85)*(.6+.4*sin(y*9.+ph)); p.x+=y*y*w*aS.y; p.z+=y*y*sin(uT*.7+ph*1.7)*.16*aS.y+.05*sin(y*8.+ph); n=vec3(0.,0.,1.); }
#endif
#if KIND==4
 { float a=uT*(.10+.012*aS.w)+aS.x*.55; vec3 c=uFishC+vec3(cos(a)*(2.6+aS.y*.8),(aS.z-.5)*1.5+sin(a*1.7+aS.x*9.)*.35,sin(a)*(1.6+aS.y*.6)); c.y=min(c.y,uSL-.75-.3*aS.z); vec3 d=normalize(vec3(-sin(a)*2.6,.35*1.7*cos(a*1.7+aS.x*9.)*.4,cos(a)*1.9)); float sw=sin(uT*(7.+aS.w*3.)+aS.x*40.-p.x*5.)*.07*(.6-p.x); p.z+=sw; vec3 r=normalize(cross(vec3(0,1,0),d)),u=cross(d,r); float sz=.17+.14*aS.w; vec3 q=c+(d*p.x+u*p.y+r*p.z)*sz; vP=q; vN=normalize(d*n.x+u*n.y+r*n.z); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); return; }
#endif
 vec4 w=M*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(M)*n); gl_Position=projectionMatrix*viewMatrix*w; }`,
  LA =
    `precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; in vec3 vP,vN,vO; in vec2 vUv; uniform vec3 uCam; uniform float uSoak,uFlut,uSwamp;
#if KIND==0
in vec3 vB; flat in vec2 vK; in vec3 vL; uniform sampler2D tInk,tPrev; uniform float uPrev;
#endif
` +
    pc +
    u0 +
    `
float sheets(vec3 ro,vec3 rd){ float c=0.; for(int i=0;i<14;i++){ vec3 a=uTri[i*3],e1=uTri[i*3+1]-a,e2=uTri[i*3+2]-a,p=cross(rd,e2); float det=dot(e1,p); if(abs(det)<1e-6) continue; float inv=1./det; vec3 tv=ro-a; float u=dot(tv,p)*inv; if(u<0.||u>1.) continue; vec3 q=cross(tv,e1); float v=dot(rd,q)*inv; if(v<0.||u+v>1.) continue; float t=dot(e2,q)*inv; if(t>.06) c+=smoothstep(.06,.16,t); } return c; }
void main(){ vec3 V=normalize(uCam-vP); vec3 N=normalize(vN); bool face=dot(N,V)>0.; if(!face) N=-N; float sea=H(vP.xz), dep=sea-vP.y; float under=smoothstep(-.01,.02,dep); vec3 col;
 vec3 ab=exp(-vec3(.34,.15,.14)*max(dep,0.)*1.1); float cau=dep>0.?caustic(vP,dep):1.; vec3 sunW=vec3(.85,1.0,.82)*ab*mix(.75,1.4,uOpen); vec3 ambW=mix(vec3(.005,.026,.030),vec3(.040,.130,.135),N.y*.5+.5)*exp(-max(dep,0.)*vec3(.22,.10,.09));
 vec3 ambA=mix(vec3(.075,.095,.105),mix(vec3(.19,.235,.285),vec3(.17,.20,.25),uOpen),N.y*.5+.5);
#if KIND==0
 // paper (the inside of the hull stays dry until it is swamped)
 { bool ins=vK.x<.5?face:(vK.x>1.5?V.y>0.:true); if(ins) under*=clamp(uSwamp*2.5,0.,1.); }
 float fib=textureLod(tN,vUv*vec2(3.1,2.3),0.).z*.5+textureLod(tN,vUv*9.,0.).z*.5; vec3 paper=vec3(.885,.88,.862)*(.95+.08*fib);
 vec2 iu=vUv; float ink=texture(tInk,iu).r; paper*=mix(vec3(1.),vec3(.70,.75,.84),ink*(vK.x>.5&&vK.x<1.5?.85:.22));
 if(uPrev>.001){ vec3 pv=toLin(texture(tPrev,vec2(iu.x,iu.y)).rgb); paper=mix(paper,pv*1.15,uPrev); }
 // creases: along every face edge the fibre is broken and bright on the fold, darker beside it
 vec3 db=fwidth(vB); vec3 e3=vB/max(db,1e-5); float e=min(vB.x,min(vB.y,vB.z)); float eo=min(e3.x,min(e3.y,e3.z)); float cr=1.-smoothstep(.0,.030,e); paper*=1.-.11*cr; float line=1.-smoothstep(.6,1.7,eo);
 float wl=dep+uSoak*(.55+.9*textureLod(tN,vP.xz*.21+vP.y*.17,0.).x)+(textureLod(tN,vUv*2.3,0.).x-.5)*.14; float wet=smoothstep(-.12,.03,wl); if((vK.x<.5?face:vK.x<1.5)&&uSwamp<.4) wet*=.35;
 paper=mix(paper,paper*vec3(.56,.60,.62),wet*.82);
 float T=mix(.34,.50,wet); float sh=sheets(vP,uSun); if(vK.x<.5) sh=min(sh,1.); float through=pow(.70,sh);
 float nl=dot(N,uSun); vec3 sunA=uSunC*through; vec3 airc=paper*(sunA*max(nl,0.)*.85+sunA*max(-nl,0.)*T*mix(vec3(.80,.81,.80),vec3(1.06,.85,.62),uOpen)*1.25);
 // ambient with the folds closing it off
 float cav=vK.x>.5&&vK.x<1.5?smoothstep(-.05,.42,vL.y):mix(.62,1.,smoothstep(-.3,.25,vL.y)); airc+=paper*ambA*cav; { vec3 kd=normalize(vec3(-.55,.55,.62)); airc+=paper*vec3(.33,.37,.42)*pow(max(dot(N,kd)*.6+.4,0.),2.2)*cav*mix(1.,.55,uOpen); } airc+=paper*vec3(.030,.052,.050)*(1.-N.y)*.8; airc+=line*vec3(.10)*dot(airc,vec3(.33))*2.;
 float gl=wet*pow(max(dot(reflect(-V,N),vec3(0.,.8,.0)+uSun*.6),0.),10.)*.12; airc+=gl*vec3(.8,.85,.9);
 float nw=dot(N,uSunW), shw=pow(.5,sheets(vP,uSunW)); vec3 wc=paper*1.1*(sunW*shw*(max(nw,0.)*.75+max(-nw,0.)*.55+.12)*mix(.65,cau,.72)+ambW*1.35);
 col=mix(airc,wc,under);
#elif KIND==1
 float n1=textureLod(tN,vO.xy*1.1+vO.z*.7,1.).x, n2=textureLod(tN,vO.zy*4.3+vO.x*2.,0.).x; float rust=smoothstep(.42,.62,n1*.6+n2*.45); vec3 alb=mix(vec3(.030,.032,.034),vec3(.085,.040,.022),rust); alb=mix(alb,vec3(.10,.115,.08),smoothstep(.45,.75,n2)*.4); vec3 bn=normalize(N+(vec3(n2,n1,textureLod(tN,vO.xz*5.,0.).x)-.5)*.55);
 float nw=max(dot(bn,uSunW),0.); vec3 hv=normalize(uSunW+V); float sp=pow(max(dot(bn,hv),0.),28.)*mix(.9,.25,rust); float fr=pow(1.-max(dot(bn,V),0.),4.);
 vec3 wc=alb*(sunW*nw*mix(.5,cau,.8)*1.5+ambW*.9)+sunW*sp*cau*.40+fr*waterFog(reflect(-V,bn),dep)*.5; float nl=max(dot(bn,uSun),0.); vec3 ha=normalize(uSun+V); vec3 ac=alb*(uSunC*nl+ambA)+uSunC*pow(max(dot(bn,ha),0.),60.)*.18+fr*ambA*1.3+ambA*.045; col=mix(ac,wc,under); float ao=smoothstep(-.05,.35,vP.y); col*=mix(.35,1.,ao);
#elif KIND==2
 float n1=textureLod(tN,vO.xz*.7+vO.y*.4,0.).x,n2=textureLod(tN,vO.xy*2.1,0.).x; vec3 bn=normalize(N+(vec3(n2,n1,n2*n1*2.)-.5)*.8); vec3 alb=mix(vec3(.055,.060,.052),vec3(.12,.14,.085),n1*smoothstep(.0,.8,N.y)); col=alb*(sunW*max(dot(bn,uSunW),0.)*mix(.4,cau,.85)*1.5+ambW*1.9)*mix(.4,1.,smoothstep(0.,.3,vP.y));
#elif KIND==3
 vec3 alb=mix(vec3(.020,.050,.018),vec3(.10,.15,.035),vO.y); float tr=.55+.45*abs(dot(N,uSunW)); col=alb*(sunW*tr*mix(.5,cau,.7)*1.9+ambW*2.2);
#elif KIND==4
 float b=smoothstep(-.35,.5,N.y); vec3 alb=mix(vec3(.55,.60,.60),vec3(.045,.085,.095),b); float sp=pow(max(dot(normalize(uSunW+V),N),0.),24.); col=alb*(sunW*max(dot(N,uSunW),0.)*cau*1.1+ambW*1.8)+sunW*sp*.9*cau;
#endif
 o0=vec4(min(max(col,0.),vec3(60.)),1.); o1=vec4(length(uCam-vP),0.,0.,1.); }`;
export function Tr(i, t, e = !1) {
  return new THREE.RawShaderMaterial({
    vertexShader: PA,
    fragmentShader: LA,
    glslVersion: THREE.GLSL3,
    uniforms: t,
    defines: e ? { KIND: i, INST: 1 } : { KIND: i },
    side: THREE.DoubleSide,
  });
}
export function Vy() {
  let i = document.createElement("canvas");
  ((i.width = 1024), (i.height = 576));
  let t = i.getContext("2d");
  ((t.fillStyle = "#000"),
    t.fillRect(0, 0, 1024, 576),
    (t.strokeStyle = t.fillStyle = "#fff"),
    (t.lineWidth = 5),
    t.beginPath(),
    t.moveTo(150, 70),
    t.lineTo(150, 490),
    t.lineTo(900, 490),
    t.stroke(),
    (t.globalAlpha = 0.75),
    [38, 62, 96, 140, 196, 270, 360].forEach((e, n) => t.fillRect(200 + n * 98, 487 - e, 56, e)),
    (t.globalAlpha = 1),
    (t.lineWidth = 7),
    t.beginPath());
  for (let e = 0; e <= 60; e++) {
    let n = 170 + e * 11.8,
      o = 470 - 30 * Math.exp((e / 60) * 2.55);
    e ? t.lineTo(n, o) : t.moveTo(n, o);
  }
  (t.stroke(), (t.globalAlpha = 0.35), (t.lineWidth = 2));
  for (let e = 1; e < 5; e++)
    (t.beginPath(), t.moveTo(150, 490 - e * 90), t.lineTo(900, 490 - e * 90), t.stroke());
  return i;
}
export var Gy = new THREE.PlaneGeometry(1, 1);
export function zA(i, t) {
  let e = new THREE.InstancedBufferGeometry();
  ((e.index = Gy.index), e.setAttribute("position", Gy.attributes.position));
  let n = ze(t),
    o = new Float32Array(i * 4),
    s = new Float32Array(i * 4);
  for (let a = 0; a < i * 4; a++) ((o[a] = n()), (s[a] = n()));
  return (
    e.setAttribute("aA", new THREE.InstancedBufferAttribute(o, 4)),
    e.setAttribute("aC", new THREE.InstancedBufferAttribute(s, 4)),
    (e.instanceCount = i),
    (e.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)),
    e
  );
}
export var Xy =
    "precision highp float; in vec3 position; in vec4 aA,aC; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uCam,uP,uDir; uniform float uSea; uniform float uTau,uPow,uLoop,uKind,uT,uWide; out vec2 vQ; out float vA; out float vK; out vec2 vS;",
  th =
    Xy +
    `
void main(){ float kind=step(aC.w,.07)*uKind; float T=1.15+aC.x*.9; float tau=uLoop>.5?mod(uT*(.7+.3*aC.y)+aA.w*T,T):uTau-aA.w*.16; if(tau<=0.||tau>T*1.5){ gl_Position=vec4(2.,2.,2.,1.); return; }
 float jet=floor(aA.x*23.), jh=fract(sin(jet*91.7+uWide*3.)*437.5); float an=(jet+(aC.y-.5)*(.9+kind))/23.*6.2831853, up=.22+.78*sqrt(aA.y); float js=.45+.75*jh; vec3 v=vec3(cos(an)*(.45+.95*jh)*uWide,1.0+3.4*js*(.5+.5*aA.z),sin(an)*(.45+.95*jh)*uWide*.75)*uPow*up+(vec3(aC.x,aC.z,aA.z)-.5)*.5*uPow+uDir*(.4+aC.z); float dr=1.1+kind*1.6; vec3 p0=uP+vec3(cos(an),0.,sin(an)*.5)*(.15+.5*aC.y)*min(uWide,1.); float ex=(1.-exp(-dr*tau))/dr; vec3 p=p0+v*ex+vec3(0.,-1.,0.)*(3.6*(1.-kind*.75))*tau*tau; vec3 vel=v*exp(-dr*tau)-vec3(0.,7.2*(1.-kind*.75),0.)*tau;
 vec4 c=viewMatrix*vec4(p,1.); vec3 vv=mat3(viewMatrix)*vel; float sp=length(vv.xy); vec2 d=sp>1e-3?vv.xy/sp:vec2(0,1); float r=kind>.5?(.12+.42*aC.z)*(1.+tau*1.5):(.003+.015*aC.z*aC.z*aC.z)*(1.+uPow*.18); float len=kind>.5?r:r+min(sp*.011,.12); vec2 q=position.xy*2.; c.xy+=(d*q.y*len+vec2(d.y,-d.x)*q.x*r); vQ=q; vK=kind; vS=aC.xy; float f=tau/T; vA=smoothstep(0.,.05,tau)*smoothstep(1.25,.45,f)*(kind>.5?smoothstep(uSea-.1,uSea+.7,p.y):smoothstep(uSea-.12,uSea+.03,p.y))*(kind>.5?.030:1.); gl_Position=projectionMatrix*c; }`,
  eh =
    "precision highp float; in vec2 vQ; in float vA; in float vK; in vec2 vS; out vec4 o; uniform sampler2D tN; uniform vec3 uCol,uGold; uniform float uGain; void main(){ float r=length(vQ); if(r>1.) discard; float a=vK>.5?pow(1.-r,1.4)*smoothstep(.40,.72,texture(tN,vQ*.05+vS*7.).x)*2.2:smoothstep(1.,.35,r); vec3 c=mix(uCol,uGold,vK>.5?.45:.35+.5*smoothstep(.2,-.8,vQ.y+vQ.x)); a*=vA*uGain; a*=vK>.5?1.:.75; o=vec4(c*a,a*.7); }",
  qy =
    Xy +
    `
void main(){ float T=1.6+aC.x*1.8; float tau=uLoop>.5?mod(uT*.6+aA.w*T,T):uTau-aA.w*.5; if(tau<=0.||tau>T){ gl_Position=vec4(2.,2.,2.,1.); return; } float an=aA.x*6.2831853; vec3 v=vec3(cos(an)*aA.z,(aA.y-.35)*1.8,sin(an)*aA.z)*uPow; vec3 p=uP+(aC.xyz-.5)*vec3(1.9,1.2,.8)*uPow*.34+uDir*aC.y*1.2+v*(1.-exp(-2.2*tau))/2.2+vec3(sin(uT*5.+aC.z*40.)*.04,tau*(.35+.7*aC.z),0.); vec4 c=viewMatrix*vec4(p,1.); float r=.010+.045*aC.z*aC.z*aC.z; c.xy+=position.xy*2.*r; vQ=position.xy*2.; vK=aC.z; vA=smoothstep(0.,.08,tau)*smoothstep(T,T*.7,tau)*(p.y>uWide?0.:1.); gl_Position=projectionMatrix*c; }`,
  Wy =
    "precision highp float; in vec2 vQ; in float vA; in float vK; out vec4 o; uniform vec3 uCol,uGold; uniform float uGain; void main(){ float r=length(vQ); if(r>1.) discard; float ring=smoothstep(.45,.95,r)*smoothstep(1.,.93,r); float hi=smoothstep(.35,.0,length(vQ-vec2(-.35,.45))); float a=(ring*.7+hi+.08)*vA*uGain; o=vec4(uCol*a,a*.3); }",
  IA =
    "precision highp float; in vec3 position; in vec4 aA,aC; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uCam; uniform float uT,uSL; out vec2 vQ; out float vA; void main(){ vec3 B=vec3(11.,7.5,11.); vec3 p=(aA.xyz)*B; p+=vec3(sin(uT*.21+aA.w*30.)*.4+uT*.10,-uT*.045+sin(uT*.3+aC.x*20.)*.2,cos(uT*.17+aC.y*30.)*.4); vec3 c0=uCam+vec3(0.,-1.2,-5.4); p=mod(p-c0+B*.5,B)+c0-B*.5; vec4 c=viewMatrix*vec4(p,1.); float d=-c.z; float r=(.0035+.011*aC.z*aC.z*aC.z)*(1.+.7*smoothstep(2.2,.6,d)); c.xy+=position.xy*2.*r; vQ=position.xy*2.; vA=smoothstep(.5,1.5,d)*exp(-d*.20)*step(p.y,uSL-.15)*step(.02,p.y)*(.25+.75*aC.w); gl_Position=projectionMatrix*c; }",
  NA =
    "precision highp float; in vec2 vQ; in float vA; out vec4 o; void main(){ float r=length(vQ); float a=smoothstep(1.,.0,r); o=vec4(vec3(.42,.72,.62)*a*a*vA,0.); }";
export function Yy(i) {
  let t = new THREE.Scene(),
    e: Record<string, AppliedSpray> = {},
    n = (
      o: string,
      s: string,
      a: number,
      r: number,
      l: boolean,
      c: Record<string, THREE.IUniform> = {},
    ) => {
      let u = new THREE.RawShaderMaterial({
          vertexShader: o,
          fragmentShader: s,
          glslVersion: THREE.GLSL3,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          blending: THREE.CustomBlending,
          blendSrc: l ? THREE.DstAlphaFactor : THREE.OneMinusDstAlphaFactor,
          blendDst: l ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.ZeroFactor,
          blendDstAlpha: THREE.OneFactor,
          uniforms: {
            uCam: i.uCam,
            tN: i.tN,
            uT: i.uT,
            uSL: i.uSL,
            uP: { value: new THREE.Vector3() },
            uDir: { value: new THREE.Vector3() },
            uTau: { value: -1 },
            uSea: { value: 0 },
            uPow: { value: 1 },
            uLoop: { value: 0 },
            uKind: { value: 1 },
            uWide: { value: 1 },
            uGain: { value: 1 },
            uCol: { value: new THREE.Vector3(0.42, 0.48, 0.52) },
            uGold: { value: new THREE.Vector3(1.7, 1.05, 0.52) },
            ...c,
          },
        }),
        f = new THREE.Mesh(zA(a, r), u);
      return ((f.frustumCulled = !1), t.add(f), { mesh: f, u: u.uniforms });
    };
  return (
    (e.land = n(th, eh, 900, 2, !1)),
    (e.breach = n(th, eh, 3600, 3, !1)),
    (e.fall = n(th, eh, 1500, 4, !1)),
    (e.bow = n(th, eh, 900, 5, !1)),
    (e.wash = n(th, eh, 600, 6, !1)),
    (e.bub = n(qy, Wy, 700, 7, !0, { uCol: { value: new THREE.Vector3(0.5, 0.85, 0.78) } })),
    (e.leak = n(qy, Wy, 160, 8, !0, { uCol: { value: new THREE.Vector3(0.45, 0.8, 0.72) } })),
    (e.snow = n(IA, NA, 900, 9, !0)),
    (e.bow.u.uLoop.value = 1),
    (e.wash.u.uLoop.value = 1),
    (e.leak.u.uLoop.value = 1),
    { scene: t, ...e }
  );
}
