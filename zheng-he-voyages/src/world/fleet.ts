/**
 * [INPUT]: 依赖 core/runtime 的 T/U/waveH/math 工具与 core/environment 的 sea。
 * [OUTPUT]: 提供程序化网格构建器 MB、明代多桅宝船福船生成器 buildShip、64 船数组 ships（62 艘大明宝船编队 + 17 艘旧港海盗船复用槽位 + 哥伦布对比船）、initFleet、updateFleet 与 shipPt。
 * [POS]: world/ 舰队几何与运动层，负责大明六十二艘宝船编队、旧港海盗船及对比船只的参数化建模、竹篾硬帆着色与实时波浪姿态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type * as THREE from "three";
import { G_COMMON, Q, T, U, V3, clamp, lerp, mkU, rng, smooth, waveH } from "../core/runtime";
import { sea } from "../core/environment";

class MB {
  declare static t: THREE.Vector3;
  declare static t2: THREE.Vector3;
  declare p: number[];
  declare n: number[];
  declare u: number[];
  declare a: number[];
  declare e: number[];
  declare i: number[];
  declare part: number;
  declare mast: number;
  declare ext: number[];
  declare m: THREE.Matrix4 | null;
  constructor() {
    this.p = []; this.n = []; this.u = []; this.a = []; this.e = []; this.i = [];
    this.part = 0; this.mast = 0; this.ext = [0, 0, 0, 0]; this.m = null;
  }
  set(part: number, mast?: number, ext?: number[]) { this.part = part; this.mast = mast || 0; if (ext) this.ext = ext; return this; }
  col(r: number, g: number, b: number, em?: number, pat?: number) { this.ext = [r, g, b, em || 0]; this.part = pat || 0; return this; }
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, ua?: number, ub?: number) {
    if (this.m) {
      const q = MB.t.set(x, y, z).applyMatrix4(this.m); x = q.x; y = q.y; z = q.z;
      const r = MB.t.set(nx, ny, nz).transformDirection(this.m); nx = r.x; ny = r.y; nz = r.z;
    }
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(ua || 0, ub || 0);
    this.a.push(this.part, this.mast); this.e.push(this.ext[0], this.ext[1], this.ext[2], this.ext[3]);
    return this.p.length / 3 - 1;
  }
  grid(ss: any, ts: any, f: any, fixedN?: number[] | null, flip?: boolean) {
    if (typeof ss === "number") ss = Array.from({ length: ss + 1 }, (_, i) => i / ss);
    if (typeof ts === "number") ts = Array.from({ length: ts + 1 }, (_, i) => i / ts);
    const P = ss.map((s: number) => ts.map((t: number) => f(s, t))), nu = ss.length, nv = ts.length, base = this.p.length / 3;
    const A = new T.Vector3(), B = new T.Vector3(), N = new T.Vector3();
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const q = P[i][j];
      if (fixedN) N.set(fixedN[0], fixedN[1], fixedN[2]);
      else {
        const a = P[Math.min(i + 1, nu - 1)][j], b = P[Math.max(i - 1, 0)][j], c = P[i][Math.min(j + 1, nv - 1)], d = P[i][Math.max(j - 1, 0)];
        A.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); B.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]); N.crossVectors(A, B); if (flip) N.negate();
        if (N.lengthSq() < 1e-10) N.set(0, 1, 0); N.normalize();
      }
      this.v(q[0], q[1], q[2], N.x, N.y, N.z, q.length > 3 ? q[3] : ss[i], q.length > 4 ? q[4] : ts[j]);
    }
    for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) {
      const a = base + i * nv + j, b = a + nv, c = a + 1, d = b + 1;
      this.i.push(a, b, c, c, b, d);
    }
    return this;
  }
  box(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, ua?: number) {
    const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const n of F) {
      const u = n[0] ? [0, 1, 0] : [1, 0, 0];
      const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      const b = this.p.length / 3;
      for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = cx + (n[0] + u[0] * a + w[0] * c) * sx / 2;
        const y = cy + (n[1] + u[1] * a + w[1] * c) * sy / 2;
        const z = cz + (n[2] + u[2] * a + w[2] * c) * sz / 2;
        this.v(x, y, z, n[0], n[1], n[2], ua == null ? x : ua, ua == null ? (n[1] ? z : y) : 0);
      }
      this.i.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }
    return this;
  }
  cyl(a: number[], b: number[], r0: number, r1: number, seg: number, ua?: number, caps?: boolean) {
    const ax = MB.t2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); ax.normalize();
    const u = Math.abs(ax.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
    const s = new T.Vector3().crossVectors(ax, u).normalize(), w = new T.Vector3().crossVectors(ax, s), base = this.p.length / 3;
    for (let i = 0; i <= seg; i++) {
      const th = i / seg * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
      const nx = s.x * c + w.x * sn, ny = s.y * c + w.y * sn, nz = s.z * c + w.z * sn;
      this.v(a[0] + nx * r0, a[1] + ny * r0, a[2] + nz * r0, nx, ny, nz, ua || 0, 0);
      this.v(b[0] + nx * r1, b[1] + ny * r1, b[2] + nz * r1, nx, ny, nz, ua || 0, 1);
    }
    for (let i = 0; i < seg; i++) { const q = base + i * 2; this.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    if (caps) for (const [c, r, d] of ([[a, r0, -1], [b, r1, 1]] as Array<[number[], number, number]>)) {
      const cb = this.v(c[0], c[1], c[2], ax.x * d, ax.y * d, ax.z * d, ua || 0, 0);
      for (let i = 0; i <= seg; i++) {
        const th = i / seg * Math.PI * 2, cc = Math.cos(th), sn = Math.sin(th);
        this.v(c[0] + (s.x * cc + w.x * sn) * r, c[1] + (s.y * cc + w.y * sn) * r, c[2] + (s.z * cc + w.z * sn) * r, ax.x * d, ax.y * d, ax.z * d, ua || 0, 0);
      }
      for (let i = 0; i < seg; i++) this.i.push(cb, cb + 1 + i, cb + 2 + i);
    }
    return this;
  }
  tri(a: number[], b: number[], c: number[], ua: number[], ub: number[], uc: number[]) {
    const A = MB.t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), B = MB.t2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    const N = new T.Vector3().crossVectors(A, B).normalize();
    const q = this.v(a[0], a[1], a[2], N.x, N.y, N.z, ua[0], ua[1]);
    this.v(b[0], b[1], b[2], N.x, N.y, N.z, ub[0], ub[1]);
    this.v(c[0], c[1], c[2], N.x, N.y, N.z, uc[0], uc[1]);
    this.i.push(q, q + 1, q + 2); return this;
  }
  ribbon(a: number[], b: number[], w: number) {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const up = Math.abs(d.y) > .95 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
    const s1 = new T.Vector3().crossVectors(d, up).normalize().multiplyScalar(w);
    const s2 = new T.Vector3().crossVectors(d, s1).normalize().multiplyScalar(w);
    for (const s of [s1, s2]) {
      const q = this.v(a[0] - s.x, a[1] - s.y, a[2] - s.z, 0, 1, 0, -1, 0);
      this.v(a[0] + s.x, a[1] + s.y, a[2] + s.z, 0, 1, 0, 1, 0);
      this.v(b[0] - s.x, b[1] - s.y, b[2] - s.z, 0, 1, 0, -1, 1);
      this.v(b[0] + s.x, b[1] + s.y, b[2] + s.z, 0, 1, 0, 1, 1);
      this.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
    }
    return this;
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute("aUv", new T.Float32BufferAttribute(this.u, 2));
    g.setAttribute("aPM", new T.Float32BufferAttribute(this.a, 2));
    g.setAttribute("aExt", new T.Float32BufferAttribute(this.e, 4));
    g.setIndex(this.i); return g;
  }
}
MB.t = new T.Vector3();
MB.t2 = new T.Vector3();

// Ming Fuchuan Nine-Masted Treasure Ship hull & rig geometry specification
const MASTS = [
  null,
  { x: 27.5, z: 1.3, H: 44, w: 12.2, cant: .56, grp: 1 },
  { x: 15.5, z: -1.6, H: 57, w: 15.8, cant: .64, grp: 1 },
  { x: 2.5, z: 0.0, H: 67, w: 18.8, cant: .58, grp: 2 },
  { x: -10.2, z: 1.5, H: 60, w: 16.6, cant: .65, grp: 2 },
  { x: -22.2, z: -1.1, H: 46, w: 12.6, cant: .54, grp: 3 },
  // 4 auxiliary staggered masts on high-detail Nine-Masted flagship hulls
  { x: 21.6, z: -4.8, H: 38, w: 10.2, cant: .68, grp: 1 },
  { x: 9.2, z: 5.4, H: 49, w: 13.0, cant: .52, grp: 2 },
  { x: -4.2, z: -5.4, H: 47, w: 12.4, cant: .67, grp: 2 },
  { x: -16.8, z: 4.5, H: 37, w: 9.8, cant: .50, grp: 3 }
];

const SH = {
  L: 72,
  x0: -35,
  masts: MASTS,
  deckY(u: number) {
    return 8.1 + 1.15 * (2 * u - 1) * (2 * u - 1) + (u < .322 ? 2.4 : 0) + (u < .152 ? 2.3 : 0) + (u > .782 ? 1.85 : 0);
  },
  hb(u: number) {
    const stern = .72 + .28 * smooth(0, .24, u);
    const bow = u > .72 ? lerp(1, .38, Math.pow((u - .72) / .28, 1.35)) : 1;
    return 10.6 * stern * bow;
  },
  prof(v: number) {
    return Math.pow(Math.sin(Math.min(v / .48, 1) * Math.PI / 2), .52) * (1 + .10 * smooth(.52, 1, v));
  },
  sec(u: number, v: number, side: number) {
    const yr = SH.deckY(u) + 1.3, y = -4.2 + (yr + 4.2) * v;
    const rakeBow = Math.max(y + 1.5, 0) * .26 * smooth(.74, 1, u);
    const rakeStern = Math.max(y - 1.2, 0) * .24 * smooth(.18, 0, u);
    return [SH.x0 + SH.L * u + rakeBow - rakeStern, y, side * SH.hb(u) * SH.prof(v)];
  },
  deckAt(x: number) { return SH.deckY(clamp((x - SH.x0) / SH.L, 0, 1)); },
  railZ(x: number) { const u = clamp((x - SH.x0) / SH.L, 0, 1); return SH.hb(u) * SH.prof(1); }
};

function buildShip(hi: boolean) {
  const b = new MB(), nu = hi ? Q.hiHull : 16, nv = hi ? 12 : 6, ns = hi ? Q.hiSail : 4, cs = hi ? 8 : 5;
  const us: number[] = [];
  for (let i = 0; i <= nu; i++) us.push(i / nu);
  us.push(.149, .153, .319, .323, .779, .783); us.sort((a, c) => a - c);
  const vs: number[] = [];
  for (let j = 0; j <= nv; j++) vs.push(Math.pow(j / nv, .9));

  // Flaring Fuchuan hull sides, cambered teak deck, elevated stern gallery & bluff bow shield
  for (const side of [1, -1]) {
    b.set(0);
    b.grid(us, vs, (u: number, v: number) => {
      const q = SH.sec(u, v, side);
      return [q[0], q[1], q[2], q[0], q[1] - .6 * (2 * u - 1) * (2 * u - 1)];
    }, null, side < 0);
  }
  b.set(1);
  b.grid(us, 4, (u: number, t: number) => {
    const z = SH.hb(u) * SH.prof(1) * .985 * (t * 2 - 1), x = SH.sec(u, 1, 1)[0];
    return [x, SH.deckY(u), z, x, z];
  }, [0, 1, 0]);
  // High stern transom gallery (with glowing lattice cabin windows)
  b.set(7);
  b.grid(hi ? 8 : 4, vs, (s: number, v: number) => {
    const q = SH.sec(0, v, 1);
    return [q[0], q[1], q[2] * (s * 2 - 1), s * 2 - 1, q[1]];
  }, null, true);
  // Square Fuchuan bow shield bulkhead
  b.set(0);
  b.grid(hi ? 6 : 3, vs, (s: number, v: number) => {
    const q = SH.sec(1, v, 1);
    return [q[0], q[1], q[2] * (1 - s * 2), q[0], q[1]];
  }, null, true);

  // Carved Stern Command Pavilion (飞檐尾楼官厅)
  const py = SH.deckAt(-30);
  b.set(7);
  b.box(-30.2, py + 1.85, 0, 8.8, 3.5, 11.4, .5);
  // Swept Ming flying-eave roof canopy
  b.set(2);
  b.grid(hi ? 8 : 4, hi ? 8 : 4, (s: number, t: number) => {
    const rx = -35.6 + s * 10.8, rz = (t * 2 - 1) * 6.8;
    const ridge = (1 - Math.abs(t * 2 - 1)) * 1.45;
    const cornerLift = Math.pow(Math.abs(s * 2 - 1), 2.4) * Math.pow(Math.abs(t * 2 - 1), 1.8) * 1.15;
    return [rx, py + 3.55 + ridge + cornerLift, rz, .75, t];
  });
  // Huge stern axial rudder post (升降大柁)
  b.set(2);
  b.box(-37.8, 3.2, 0, 2.8, 12.5, .45, 0);

  const maxM = hi ? 9 : 5;
  for (let m = 1; m <= maxM; m++) {
    const M = MASTS[m]!, x = M.x, z0 = M.z, H = M.H, dk = SH.deckAt(x), zr = SH.railZ(x) + .5, rl = dk + 1.4;
    const grp = M.grp;
    b.set(2, grp);
    // Heavy lacquered nanmu mast + partner tabernacle + masthead crow's nest斗
    b.cyl([x, dk - 1.2, z0], [x + .5, H, z0], m <= 5 ? .68 : .46, m <= 5 ? .26 : .18, cs + 1, 0);
    b.box(x, dk + .8, z0, 1.9, 1.8, 1.7, .35);
    if (m <= 5) b.box(x + .42, .84 * H, z0, 2.5, .42, 2.8, .75);

    // Chinese asymmetric bamboo-battened lug sail (扇形竹篾硬帆)
    const ca = Math.cos(M.cant), sa = Math.sin(M.cant);
    const nx = -sa, nz = ca;
    const yb = dk + 4.0, yt = H * .88, sh = yt - yb, sw = M.w;
    // Upper tilted bamboo yard & lower boom
    const luff = -.24 * sw, leechTop = .64 * sw, leechBot = .78 * sw;
    const pTopA = [x + .4 + nx * .7 + ca * luff, yt - sh * .14, z0 + nz * .7 + sa * luff];
    const pTopB = [x + .4 + nx * .7 + ca * leechTop, yt + sh * .05, z0 + nz * .7 + sa * leechTop];
    const pBotA = [x + .2 + nx * .7 + ca * luff * .9, yb + sh * .03, z0 + nz * .7 + sa * luff * .9];
    const pBotB = [x + .2 + nx * .7 + ca * leechBot, yb, z0 + nz * .7 + sa * leechBot];
    b.set(2, grp);
    b.cyl(pTopA, pTopB, .24, .17, Math.max(4, cs - 2), .35);
    b.cyl(pBotA, pBotB, .24, .18, Math.max(4, cs - 2), .35);

    // Sail surface with curved fan leech and camber
    b.set(3, grp, [1.55 + sw * .06, sw, sh, m * .29]);
    b.grid(ns, ns + 2, (s: number, t: number) => {
      // t: 0 at head (top), 1 at foot (bottom); s: 0 at luff (fore), 1 at leech (aft)
      const uL = lerp(luff, luff * .9, t);
      const uR = lerp(leechTop, leechBot, Math.pow(t, .8)) + Math.sin(t * Math.PI) * sw * .08;
      const u = lerp(uL, uR, s);
      const yHead = lerp(yt - sh * .14, yt + sh * .05, s);
      const yFoot = lerp(yb + sh * .03, yb, s) - Math.sin(s * Math.PI) * .55;
      const y = lerp(yHead, yFoot, t);
      const mx = x + lerp(.4, .2, t) + nx * .75 + ca * u;
      const mz = z0 + nz * .75 + sa * u;
      return [mx, y, mz, s, t];
    }, [nx, 0, nz]);

    // Stochastic anti-aliased shrouds & multi-strand bamboo sheet fan (多股缭绳)
    for (const sd of [1, -1]) {
      if (m <= 5) {
        b.set(4, grp, [6, (.78 * H) / .55, 0, 0]);
        b.tri([x + .6, rl, sd * zr], [x - 5.8, rl, sd * zr], [x + .38, .82 * H, z0 + sd * .35], [1, 0], [0, 1], [0, 0]);
      }
    }
    b.set(5, grp);
    const sheetAnchor = [Math.max(SH.x0 + 2, x - sw * .85), SH.deckAt(Math.max(SH.x0 + 2, x - sw * .85)) + 1.6, z0 + sa * sw * .45];
    for (const f of [.18, .48, .78, .98]) {
      const uR = lerp(leechTop, leechBot, f) + Math.sin(f * Math.PI) * sw * .08;
      const sy = lerp(yt + sh * .05, yb, f);
      b.ribbon([x + .3 + nx * .8 + ca * uR, sy, z0 + nz * .8 + sa * uR], sheetAnchor, .22);
    }
    if (m <= 4) {
      const prevX = m === 1 ? 35.5 : MASTS[m - 1]!.x;
      const prevY = m === 1 ? SH.deckAt(35.5) + 2.2 : .76 * MASTS[m - 1]!.H;
      b.ribbon([x + .45, .94 * H, z0], [prevX, prevY, 0], .26);
    }

    // Fluttering swallowtail Ming dragon / command banners on tall central masts
    if (m === 2 || m === 3 || m === 4) {
      const pL = m === 3 ? 11.5 : 8.2, pH = m === 3 ? 2.6 : 1.9;
      b.set(6, grp);
      b.grid(hi ? 8 : 4, 2, (s: number, t: number) => [x + .5 - s * pL, H - .4 - t * pH * (1 - .22 * s) - s * .35, z0, s, t], [0, 0, 1]);
    }
  }
  return b.build();
}

const shipMat = new T.ShaderMaterial({
  uniforms: mkU(), side: T.DoubleSide,
  vertexShader: G_COMMON + `
    attribute vec2 aUv, aPM; attribute vec4 aExt, iA; attribute vec3 iMasts, iPaint; uniform float uFill;
    varying vec3 vW, vN, vPaint; varying vec2 vUv2; varying float vPart; varying vec4 vA, vExt;
    void main(){
      vec3 p=position, n=normal; float part=aPM.x, m=aPM.y;
      if(part>2.5&&part<3.5){
        float s=aUv.x, t=aUv.y, sd=aExt.w*6.+iA.w*17.;
        float f=sin(3.14159*pow(s,.82))*(.28+.72*sin(2.4*t+.35));
        float D=aExt.x*(.18+.82*uFill+(1.-uFill)*.32*sin(uTime*.85+sd+t*2.6));
        float rp=aExt.x*.055*sin(t*26.+uTime*2.2+sd*3.)*s*(1.3-uFill);
        p+=normal*(D*f+rp);
        vec3 S=normalize(cross(normal,vec3(0.,1.,0.))+vec3(1e-4));
        n=normalize(normal-S*(D*2.8*cos(3.14159*s)/max(aExt.y,1.))+vec3(0.,1.,0.)*(D*1.5*cos(2.4*t+.35)/max(aExt.z,1.)));
      }
      if(part>5.5&&part<6.5){
        float s=aUv.x;
        p.z+=sin(s*7.5-uTime*(2.0+3.2*uFill)+iA.w*9.)*.75*s*(.35+.65*uFill);
        p.y-=s*s*(1.-uFill)*1.8;
      }
      if(m>.5){
        float fr=m<1.5?iMasts.x:(m<2.5?iMasts.y:iMasts.z);
        if(fr<.999){ float cut=13.5+fr*58.; if(p.y>cut) p=vec3(p.x,cut,p.z); }
      }
      mat4 mm=modelMatrix*instanceMatrix; vec4 wp=mm*vec4(p,1.);
      vW=wp.xyz; vN=normalize(mat3(mm)*n); vUv2=aUv; vPart=part; vA=iA; vPaint=iPaint; vExt=aExt;
      gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
  fragmentShader: G_COMMON + `
    varying vec3 vW, vN, vPaint; varying vec2 vUv2; varying float vPart; varying vec4 vA, vExt;
    void main(){
      vec3 N=normalize(vN), V=normalize(cameraPosition-vW); int part=int(vPart+.5);
      float fa=dot(N,V)>0.?1.:-1.; float dmg=vA.y, seed=vA.w, na=vA.x;
      vec3 alb=vec3(.1), em=vec3(0.); float wpp=length(fwidth(vW))+1e-5;
      vec3 col;
      if(part==3){
        float s=vUv2.x, t=vUv2.y;
        float hn=fbm2(vUv2*vec2(7.5,9.)+seed*13.+vExt.w*7.)+.16*vnoise(vUv2*31.+seed*3.);
        float th=1.13-dmg*.52;
        if(dmg>.01&&hn>th) discard;
        // Sailcloth palette: 0=Ming Cinnabar Vermilion, 1=Ming Ochre Supply, 2=Pirate/Dhow Ash-Hemp, 3=European Flax Canvas
        vec3 base=na<.5?vec3(.66,.165,.085):(na<1.5?vec3(.66,.43,.21):(na<2.5?vec3(.33,.29,.24):vec3(.76,.69,.56)));
        alb=base*(.82+.28*vnoise(vUv2*vec2(7.,11.)+seed*5.));
        if(na>2.5){
          float cx=step(abs(s-.52),.055)*step(abs(t-.48),.22)+step(abs(t-.48),.055)*step(abs(s-.52),.18);
          alb=mix(alb,vec3(.58,.11,.08),clamp(cx,0.,1.));
        } else {
          // Horizontal bamboo battens (竹篾横骨) & vertical cloth seams
          float batten=smoothstep(.41,.5,abs(fract(t*8.5)-.5))*clamp(.45/wpp,0.,1.);
          alb=mix(alb,vec3(.24,.14,.06),batten*.58);
          alb*=1.-.12*smoothstep(.42,.5,abs(fract(s*5.5)-.5))*clamp(.4/wpp,0.,1.);
        }
        // Swallowtail notch on swallowtail pennants / weathered sail foot
        alb*=mix(1.,.32,smoothstep(.1,0.,th-hn)*step(.01,dmg));
        alb*=.74+.26*sin(3.14159*clamp(s,0.,1.))*(.65+.35*(1.-t));
        float ndl=dot(N,uSunDir)*fa;
        vec3 transCol=na<.5?vec3(1.05,.46,.20):vec3(1.,.78,.48);
        vec3 lit=uAmb*(.95+.25*N.y*fa)+uSunCol*uSunK*(max(ndl,0.)*.92+max(-ndl,0.)*.66*transCol);
        col=alb*lit+alb*ptLights(vW,N*fa);
      } else {
        vec3 n=N;
        if(part==0){
          float x=vUv2.x, y=vUv2.y;
          alb=vec3(.048,.029,.019);
          float band1=smoothstep(.75,.55,abs(y-6.6));
          float band2=smoothstep(.52,.36,abs(y-4.4));
          float goldLine=smoothstep(.22,.10,abs(y-7.45));
          float port=step(abs(fract(x/3.6)-.5),.15)*step(abs(y-5.5),.38)*step(-22.,x)*step(x,24.);
          alb=mix(alb,vPaint,max(band1,band2*.82));
          if(na<1.5) alb=mix(alb,vec3(.76,.56,.20),goldLine*.75);
          alb=mix(alb,vec3(.012),port);
          // Painted Ming Fuchuan bow oculus (船眼)
          if(na<1.5&&x>31.2&&y>6.8&&y<9.2){
            float eye=length(vec2((x-33.2)*.75,y-8.0));
            if(eye<.78) alb=eye<.36?vec3(.03):vec3(.86,.82,.72);
          }
          // Traditional Ming white lime-putty anti-fouling lower hull (蛎灰水线底)
          if(y<1.15){
            vec3 under=na<1.5?vec3(.56,.53,.46):vec3(.17,.11,.07);
            alb=mix(under,vec3(.10,.16,.13),vnoise(vUv2*1.4+seed)*.55)*.85;
          }
          alb*=.74+.48*vnoise(vec2(x*1.6,y*7.5)+seed*9.);
          if(fa<0.&&vW.y>0.) alb=vec3(.38,.26,.13)*(.8+.3*vnoise(vec2(x*2.,y*6.)));
          n=N*fa;
          em=vec3(3.4,.85,.14)*vA.z*pow(vnoise(vec2(x*.35+seed,y*.5-uTime*1.7)),2.)*smoothstep(1.,6.,y);
        } else if(part==1){
          alb=vec3(.41,.32,.21)*(.78+.34*vnoise(vec2(vUv2.x*.5,vUv2.y*12.)));
          alb*=1.-.38*smoothstep(.44,.5,abs(fract(vUv2.y*3.2)-.5))*clamp(.25/wpp,0.,1.);
          alb*=1.-.28*step(.94,fract(vUv2.x*.21+floor(vUv2.y*3.2)*.37))*clamp(.2/wpp,0.,1.);
          n=N*fa;
        } else if(part==2){
          alb=vUv2.x>.6?mix(vec3(.09,.095,.11),vec3(.68,.48,.16),smoothstep(.42,.5,abs(vUv2.y-.5))):mix(vec3(.38,.16,.08),vec3(.06,.045,.035),step(.3,vUv2.x));
          n=N*fa;
        } else if(part==4){
          float a=vUv2.x, b=vUv2.y, v=1.-a-b, u=b/(a+b+1e-4);
          float lu=abs(fract(u*vExt.x-.5)-.5)/(fwidth(u*vExt.x)+1e-5), lv=abs(fract(v*vExt.y-.5)-.5)/(fwidth(v*vExt.y)+1e-5);
          float cov=max(clamp(1.25-lu,0.,1.),clamp(1.-lv,0.,1.)*.75)*clamp(.085/wpp,.16,1.);
          if(cov<ign(gl_FragCoord.xy)+.02) discard;
          alb=vec3(.055,.045,.035); n=vec3(0.,1.,0.);
        } else if(part==5){
          float lu=abs(vUv2.x)/(fwidth(vUv2.x)+1e-5); float cov=clamp(1.2-lu,0.,1.)*clamp(.1/wpp,.14,1.);
          if(cov<ign(gl_FragCoord.xy)+.02) discard;
          alb=vec3(.07,.055,.04); n=vec3(0.,1.,0.);
        } else if(part==6){
          float s=vUv2.x, t=vUv2.y;
          if(s>.74&&abs(t-.5)<(s-.74)*.95) discard; // swallowtail notch
          vec3 red=vec3(.68,.10,.06), gold=vec3(.88,.66,.18), dark=vec3(.12,.11,.10);
          if(na<1.5){
            alb=red;
            float border=step(.82,abs(t-.5)*2.);
            float sunDisc=1.-smoothstep(.12,.16,length(vec2((s-.28)*1.7,t-.5)));
            alb=mix(alb,gold,max(border*.85,sunDisc));
          } else {
            alb=mix(dark,vec3(.48,.12,.08),step(.5,fract(t*3.)));
          }
          n=N*fa; alb*=.85+.15*sin(s*7.-uTime*3.);
        } else {
          float s=vUv2.x, y=vUv2.y;
          alb=mix(vec3(.05,.032,.022),vPaint*.95,step(5.5,y)*(.4+.6*step(.5,fract(y*.38))));
          float win=step(abs(fract(s*4.0)-.5),.31)*(step(abs(y-8.8),.58)+step(abs(y-11.8),.62)+step(abs(y-15.4),.68));
          alb=mix(alb,vec3(.03,.02,.015),win);
          em=vec3(2.9,1.45,.42)*uLamp*win*(.58+.42*vnoise(vec2(s*7.,y)+seed*4.));
          if(y<.8) alb=vec3(.45,.43,.38);
          n=N*fa;
        }
        float ndl=max(dot(n,uSunDir),0.);
        vec3 lit=uAmb*(.75+.45*n.y)+uSunCol*uSunK*ndl;
        col=alb*lit+alb*ptLights(vW,n)+em;
        if(part<=1) col+=uSunCol*uSunK*pow(max(dot(reflect(-V,n),uSunDir),0.),24.)*.05;
      }
      gl_FragColor=vec4(applyFog(col,vW),1.);
    }`
});

const NB = 47, NA = 17, NS = NB + NA;
const BAO = 0, FU = 12, A0 = NB, CHEN = A0 + 7, PIR_BURN = A0 + 4;
const ships: any[] = [], fleet: Record<string, any> = {};

(() => {
  const r = rng(1405);
  for (let i = 0; i < NS; i++) {
    const ming = i < NB;
    // Division 0..8: Nine-masted Treasure Ships; 9..22: Horse & Troop Ships; 23..46: Grain, Water & Patrol Ships
    const treasure = ming && (i < 9 || i === FU);
    const supply = ming && i >= 24;
    const nation = ming ? (supply ? 1 : 0) : 2;
    const paint = ming
      ? (treasure ? V3(.58, .14, .08) : supply ? V3(.52, .34, .14) : V3(.50, .18, .09))
      : V3(.24, .18, .12);
    const baseScale = i === BAO ? 1.16 : i === FU ? 1.04 : treasure ? .92 + r() * .10 : ming ? .64 + r() * .18 : (i === CHEN ? .76 : .54 + r() * .14);
    ships.push({
      i, ming, brit: ming, nation, baseNation: nation, paint, seed: r(),
      scale: baseScale, baseScale,
      x: 0, z: 0, h: 0, y: 0, pitch: 0, roll: 0, heel: 0,
      dmg: 0, masts: [1, 1, 1], burn: 0, sink: 0, M: new T.Matrix4(), hero: -1, vis: 1
    });
  }
  ships[BAO].hero = 0;
  ships[CHEN].hero = 1;
})();

function initFleet() {
  const mk = (geo: THREE.BufferGeometry, n: number) => {
    const m = new T.InstancedMesh(geo, shipMat, n); m.frustumCulled = false;
    for (const [k, s] of ([["iA", 4], ["iMasts", 3], ["iPaint", 3]] as Array<[string, number]>)) {
      const at = new T.InstancedBufferAttribute(new Float32Array(n * s), s);
      at.setUsage(T.DynamicDrawUsage); geo.setAttribute(k, at);
    }
    sea.add(m); return m;
  };
  fleet.lo = mk(buildShip(false), NS);
  fleet.hi = mk(buildShip(true), 2);
}

const _e = new T.Euler(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), ZERO = new T.Matrix4().makeScale(0, 0, 0);

function updateFleet(t: number) {
  const big = U.uSwell.value;
  for (const s of ships) {
    const sc = s.curScale != null ? s.curScale : s.scale;
    const c = Math.cos(s.h), sn = Math.sin(s.h), L = 26 * sc, Bm = 8 * sc;
    const hb = waveH(s.x + c * L, s.z - sn * L, t), hs = waveH(s.x - c * L, s.z + sn * L, t);
    const hp = waveH(s.x - sn * Bm, s.z - c * Bm, t), hst = waveH(s.x + sn * Bm, s.z + c * Bm, t);
    s.y = (hb + hs + hp + hst) * .25 * .85 - s.sink;
    s.pitch = Math.atan2(hb - hs, L * 2) * .72;
    s.roll = Math.atan2(hp - hst, Bm * 2) * .48 + Math.sin(t * .29 + s.seed * 40) * .01 * (1 + big) + (s.heel || 0);
    _e.set(s.roll, s.h, s.pitch, "YZX"); _q.setFromEuler(_e); _p.set(s.x, s.y, s.z); _s.setScalar(sc * s.vis);
    s.M.compose(_p, _q, _s);
    const put = (mesh: THREE.InstancedMesh, k: number) => {
      mesh.setMatrixAt(k, s.M);
      const g = mesh.geometry.attributes as Record<string, THREE.InstancedBufferAttribute>;
      g.iA.setXYZW(k, s.nation, s.dmg, s.burn, s.seed);
      g.iMasts.setXYZ(k, s.masts[0], s.masts[1], s.masts[2]);
      g.iPaint.setXYZ(k, s.paint.x, s.paint.y, s.paint.z);
    };
    if (s.hero >= 0) { put(fleet.hi, s.hero); fleet.lo.setMatrixAt(s.i, ZERO); }
    else put(fleet.lo, s.i);
  }
  for (const m of [fleet.lo, fleet.hi]) {
    m.instanceMatrix.needsUpdate = true;
    const g = m.geometry.attributes as Record<string, THREE.InstancedBufferAttribute>;
    g.iA.needsUpdate = g.iMasts.needsUpdate = g.iPaint.needsUpdate = true;
  }
}

function shipPt(s: any, x: number, y: number, z: number, out?: THREE.Vector3) {
  return (out || new T.Vector3()).set(x, y, z).applyMatrix4(s.M);
}

export { A0, BAO, CHEN, FU, MB, NA, NB, NS, PIR_BURN, SH, ZERO, _e, _p, _q, _s, initFleet, shipPt, ships, updateFleet };
