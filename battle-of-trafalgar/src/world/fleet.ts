/**
 * [INPUT]: 依赖 core/runtime 的 T/U/waveH/math 工具与 core/environment 的 sea。
 * [OUTPUT]: 提供程序化网格构建器 MB、船体生成器 buildShip、60 艘战舰舰队数组 ships、initFleet、updateFleet 与 shipPt。
 * [POS]: world/ 舰队几何与运动层，负责特拉法尔加双方 60 艘风帆战列舰的建模与实时波浪姿态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { G_COMMON, Q, T, U, V3, clamp, lerp, mkU, rng, smooth, waveH } from "../core/runtime";
import { sea } from "../core/environment";

class MB {
  declare static t: any;
  declare static t2: any;
  declare p: number[];
  declare n: number[];
  declare u: number[];
  declare a: number[];
  declare e: number[];
  declare i: number[];
  declare part: number;
  declare mast: number;
  declare ext: number[];
  declare m: any;
  constructor() { this.p = []; this.n = []; this.u = []; this.a = []; this.e = []; this.i = []; this.part = 0; this.mast = 0; this.ext = [0, 0, 0, 0]; this.m = null; }
  set(part: number, mast?: number, ext?: number[]) { this.part = part; this.mast = mast || 0; if (ext) this.ext = ext; return this; }
  col(r: number, g: number, b: number, em?: number, pat?: number) { this.ext = [r, g, b, em || 0]; this.part = pat || 0; return this; }
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, ua?: number, ub?: number) {
    if (this.m) { const q = MB.t.set(x, y, z).applyMatrix4(this.m); x = q.x; y = q.y; z = q.z; const r = MB.t.set(nx, ny, nz).transformDirection(this.m); nx = r.x; ny = r.y; nz = r.z; }
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(ua || 0, ub || 0); this.a.push(this.part, this.mast); this.e.push(this.ext[0], this.ext[1], this.ext[2], this.ext[3]); return this.p.length / 3 - 1;
  }
  /* parametric grid; f(s,t)->[x,y,z,(u,v)], normals from the surface unless fixed */
  grid(ss: any, ts: any, f: any, fixedN?: any, flip?: boolean) {
    if (typeof ss === 'number') ss = Array.from({ length: ss + 1 }, (_, i) => i / ss);
    if (typeof ts === 'number') ts = Array.from({ length: ts + 1 }, (_, i) => i / ts);
    const P = ss.map(s => ts.map(t => f(s, t))), nu = ss.length, nv = ts.length, base = this.p.length / 3;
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
    for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const a = base + i * nv + j, b = a + nv, c = a + 1, d = b + 1; this.i.push(a, b, c, c, b, d); }
    return this;
  }
  box(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, ua?: number) {
    const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const n of F) {
      const u = n[0] ? [0, 1, 0] : [1, 0, 0], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], b = this.p.length / 3;
      for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = cx + (n[0] + u[0] * a + w[0] * c) * sx / 2, y = cy + (n[1] + u[1] * a + w[1] * c) * sy / 2, z = cz + (n[2] + u[2] * a + w[2] * c) * sz / 2;
        this.v(x, y, z, n[0], n[1], n[2], ua == null ? x : ua, ua == null ? (n[1] ? z : y) : 0);
      }
      this.i.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }
    return this;
  }
  cyl(a: number[], b: number[], r0: number, r1: number, seg: number, ua?: number, caps?: boolean) {
    const ax = MB.t2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = ax.length(); ax.normalize();
    const u = Math.abs(ax.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), s = new T.Vector3().crossVectors(ax, u).normalize(), w = new T.Vector3().crossVectors(ax, s), base = this.p.length / 3;
    for (let i = 0; i <= seg; i++) {
      const th = i / seg * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th), nx = s.x * c + w.x * sn, ny = s.y * c + w.y * sn, nz = s.z * c + w.z * sn;
      this.v(a[0] + nx * r0, a[1] + ny * r0, a[2] + nz * r0, nx, ny, nz, ua || 0, 0); this.v(b[0] + nx * r1, b[1] + ny * r1, b[2] + nz * r1, nx, ny, nz, ua || 0, 1);
    }
    for (let i = 0; i < seg; i++) { const q = base + i * 2; this.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    if (caps) for (const [c, r, d] of ([[a, r0, -1], [b, r1, 1]] as Array<[number[], number, number]>)) {
      const cb = this.v(c[0], c[1], c[2], ax.x * d, ax.y * d, ax.z * d, ua || 0, 0);
      for (let i = 0; i <= seg; i++) { const th = i / seg * Math.PI * 2, cc = Math.cos(th), sn = Math.sin(th); this.v(c[0] + (s.x * cc + w.x * sn) * r, c[1] + (s.y * cc + w.y * sn) * r, c[2] + (s.z * cc + w.z * sn) * r, ax.x * d, ax.y * d, ax.z * d, ua || 0, 0); }
      for (let i = 0; i < seg; i++) this.i.push(cb, cb + 1 + i, cb + 2 + i);
    }
    return this;
  }
  tri(a, b, c, ua, ub, uc) {
    const A = MB.t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), B = MB.t2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]), N = new T.Vector3().crossVectors(A, B).normalize();
    const q = this.v(a[0], a[1], a[2], N.x, N.y, N.z, ua[0], ua[1]); this.v(b[0], b[1], b[2], N.x, N.y, N.z, ub[0], ub[1]); this.v(c[0], c[1], c[2], N.x, N.y, N.z, uc[0], uc[1]); this.i.push(q, q + 1, q + 2); return this;
  }
  ribbon(a: number[], b: number[], w: number) {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), up = Math.abs(d.y) > .95 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
    const s1 = new T.Vector3().crossVectors(d, up).normalize().multiplyScalar(w), s2 = new T.Vector3().crossVectors(d, s1).normalize().multiplyScalar(w);
    for (const s of [s1, s2]) { const q = this.v(a[0] - s.x, a[1] - s.y, a[2] - s.z, 0, 1, 0, -1, 0); this.v(a[0] + s.x, a[1] + s.y, a[2] + s.z, 0, 1, 0, 1, 0); this.v(b[0] - s.x, b[1] - s.y, b[2] - s.z, 0, 1, 0, -1, 1); this.v(b[0] + s.x, b[1] + s.y, b[2] + s.z, 0, 1, 0, 1, 1); this.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    return this;
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aUv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('aPM', new T.Float32BufferAttribute(this.a, 2)); g.setAttribute('aExt', new T.Float32BufferAttribute(this.e, 4));
    g.setIndex(this.i); return g;
  }
}
MB.t = new T.Vector3();
MB.t2 = new T.Vector3();
const SH = {
  L: 57, x0: -28, masts: [null, { x: 17.5, H: 56 }, { x: .5, H: 62 }, { x: -16, H: 46 }],
  deckY(u) { return 8.5 + .7 * (2 * u - 1) * (2 * u - 1) + (u < .472 ? 2 : 0) + (u < .172 ? 1.9 : 0) + (u > .758 ? 1.6 : 0); },
  hb(u) { return 7.75 * (.66 + .34 * smooth(0, .28, u)) * (u > .74 ? Math.pow(Math.max(1 - Math.pow((u - .74) / .26, 2), 0), .55) : 1); },
  prof(v) { return Math.pow(Math.sin(Math.min(v / .42, 1) * Math.PI / 2), .55) * (1 - .17 * smooth(.42, 1, v)); },
  sec(u, v, side) { const yr = SH.deckY(u) + 1.25, y = -4 + (yr + 4) * v; return [SH.x0 + SH.L * u + Math.max(y, -1) * .13 * smooth(.72, 1, u) - Math.max(y - 2, 0) * .2 * smooth(.14, 0, u), y, side * SH.hb(u) * SH.prof(v)]; },
  deckAt(x) { return SH.deckY(clamp((x - SH.x0) / SH.L, 0, 1)); },
  railZ(x) { const u = clamp((x - SH.x0) / SH.L, 0, 1); return SH.hb(u) * SH.prof(1); }
};
function buildShip(hi) {
  const b = new MB(), nu = hi ? Q.hiHull : 14, nv = hi ? 12 : 6, ns = hi ? Q.hiSail : 3, cs = hi ? 8 : 5;
  let us = []; for (let i = 0; i <= nu; i++) us.push(i / nu);
  us.push(.168, .1721, .468, .4721, .7579, .762); us.sort((a, c) => a - c);
  const vs = []; for (let j = 0; j <= nv; j++) vs.push(Math.pow(j / nv, .9));
  // hull sides, deck, transom
  for (const side of [1, -1]) { b.set(0); b.grid(us, vs, (u, v) => { const q = SH.sec(u, v, side); return [q[0], q[1], q[2], q[0], q[1] - .55 * (2 * u - 1) * (2 * u - 1)]; }, null, side < 0); }
  b.set(1); b.grid(us, 4, (u, t) => { const z = SH.hb(u) * SH.prof(1) * .985 * (t * 2 - 1), x = SH.sec(u, 1, 1)[0]; return [x, SH.deckY(u), z, x, z]; }, [0, 1, 0]);
  b.set(7); b.grid(hi ? 8 : 3, vs, (s, v) => { const q = SH.sec(0, v, 1); return [q[0], q[1], q[2] * (s * 2 - 1), s * 2 - 1, q[1]]; }, null, true);
  // bowsprit
  b.set(2, 0); b.cyl([24, 10.5, 0], [41, 17, 0], .55, .36, cs, 0); b.cyl([40, 16.6, 0], [51, 21, 0], .24, .14, cs, 1);
  for (let m = 1; m <= 3; m++) {
    const M = SH.masts[m], x = M.x, H = M.H, dk = SH.deckAt(x), zr = SH.railZ(x) + .7, rl = dk + 1.6;
    b.set(2, m);
    b.cyl([x, dk - 1, 0], [x, .44 * H, 0], .62, .5, cs + 1, 0); b.cyl([x + .55, .4 * H, 0], [x + .55, .75 * H, 0], .36, .28, cs, .35); b.cyl([x + .9, .71 * H, 0], [x + .9, H, 0], .22, .1, cs, .35);
    b.box(x + .2, .43 * H, 0, 4, .3, 5.6, 1); b.box(x + .7, .73 * H, 0, 1.6, .2, 2.6, 1);
    const hy = [.36 * H, .63 * H, .87 * H], hl = [.255 * H, .19 * H, .13 * H];
    for (let k = 0; k < 3; k++) b.cyl([x + 1.2, hy[k], -hl[k]], [x + 1.2, hy[k], hl[k]], .3 - k * .06, .3 - k * .06, cs, 1);
    // square sails
    const sq = (yt, yb, wt, wb, sd) => { const h = yt - yb; b.set(3, m, [.13 * Math.min(2 * wt, h) + .5, 2 * wt, h, sd]); b.grid(ns, ns, (s, t) => { const w = lerp(wt, wb, t); return [x + 1.55, lerp(yt, yb, t), (s * 2 - 1) * w, s, t]; }, [1, 0, 0]); };
    if (m < 3) sq(hy[0] - .5, dk + 3.6, hl[0] * .95, hl[0] * .9, m * .31);
    sq(hy[1] - .4, hy[0] + .9, hl[1] * .95, hl[0] * .93, m * .31 + .1);
    sq(hy[2] - .3, hy[1] + .7, hl[2] * .95, hl[1] * .93, m * .31 + .2);
    // shrouds
    for (const sd of [1, -1]) {
      b.set(4, m, [7, .44 * H / .5, 0, 0]); b.tri([x - .4, rl, sd * zr], [x - 7.5, rl, sd * zr], [x, .43 * H, sd * .5], [1, 0], [0, 1], [0, 0]);
      b.set(4, m, [4, .3 * H / .5, 0, 0]); b.tri([x + 1.6, .435 * H, sd * 2.7], [x - 1.4, .435 * H, sd * 2.7], [x + .55, .73 * H, sd * .25], [1, 0], [0, 1], [0, 0]);
      b.set(5, m); b.ribbon([x + .55, .73 * H, 0], [x - 10, rl, sd * zr], .3); b.ribbon([x + .9, .97 * H, 0], [x - 12.5, rl, sd * zr], .3);
      if (hi) for (let k = 0; k < 3; k++) { b.ribbon([x + 1.2, hy[k], sd * hl[k]], [x - 9 - k * 2, k ? hy[k - 1] : rl, sd * (k ? hl[k - 1] * .5 : zr)], .25); b.ribbon([x + 1.2, hy[k], sd * hl[k] * .98], [x + .7, hy[k] + .09 * H, 0], .22); }
    }
    // stays
    b.set(5, m);
    const fw = m === 1 ? [[33, 14, 0], [40.5, 16.8, 0], [50.5, 20.8, 0]] : m === 2 ? [[19.5, 12.5, 0], [18, .43 * 56, 0], [18.4, .74 * 56, 0]] : [[2.5, 13.5, 0], [.5, .43 * 62, 0], [1, .74 * 62, 0]];
    b.ribbon([x, .43 * H, 0], fw[0], .32); b.ribbon([x + .55, .74 * H, 0], fw[1], .3); b.ribbon([x + .9, .98 * H, 0], fw[2], .28);
  }
  // jibs and spanker (fore-and-aft sails billow to leeward)
  const tris = (head, tack, clew, sd) => { b.set(3, 1, [1.3, 9, 16, sd]); b.grid(ns, ns, (s, t) => { const q = [lerp(tack[0], clew[0], s), lerp(tack[1], clew[1], s), 0]; return [lerp(head[0], q[0], t), lerp(head[1], q[1], t), 0, s, t]; }, [0, 0, 1]); };
  tris([18.5, 40, 0], [40, 16.8, 0], [21, 13.5, 0], .7); tris([18.8, 50, 0], [50, 20.6, 0], [26, 15.5, 0], .9);
  const dq = SH.deckAt(-22), gy = .36 * 46 + 1;
  b.set(3, 3, [1.4, 10, 12, .5]); b.grid(ns, ns, (s, t) => [lerp(-16.7, lerp(-26, -29.5, t), s), lerp(lerp(gy, gy + 9.5, s), lerp(dq + 3.4, dq + 4.2, s), t), 0, s, t], [0, 0, 1]);
  b.set(2, 3); b.cyl([-16.5, gy, 0], [-26.4, gy + 9.9, 0], .22, .14, cs, 1); b.cyl([-16.5, dq + 3.2, 0], [-30.2, dq + 4.1, 0], .24, .16, cs, 1);
  // ensign at the gaff peak
  b.set(6, 3); b.grid(hi ? 8 : 4, 2, (s, t) => [-26.6 - s * 6.2, gy + 9.4 - t * 3.9 - s * .5, 0, s, t], [0, 0, 1]);
  return b.build();
}
const shipMat = new T.ShaderMaterial({
  uniforms: mkU(), side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: G_COMMON + `
    attribute vec2 aUv, aPM; attribute vec4 aExt, iA; attribute vec3 iMasts, iPaint; uniform float uFill;
    varying vec3 vW, vN, vPaint; varying vec2 vUv2; varying float vPart; varying vec4 vA, vExt;
    void main(){
      vec3 p=position, n=normal; float part=aPM.x, m=aPM.y;
      if(part>2.5&&part<3.5){
        float s=aUv.x, t=aUv.y, sd=aExt.w*6.+iA.w*17.;
        float f=sin(3.14159*s)*sin(1.9*t);
        float D=aExt.x*(.16+.84*uFill+(1.-uFill)*.45*sin(uTime*.8+sd+t*2.4));
        float rp=aExt.x*.07*sin(s*9.+uTime*2.1+sd*3.)*t*(1.35-uFill)*sin(3.14159*s);
        p+=normal*(D*f+rp);
        vec3 S=cross(normal,vec3(0.,1.,0.));
        n=normalize(normal-S*(D*3.14159*cos(3.14159*s)*sin(1.9*t)/aExt.y)+vec3(0.,1.,0.)*(D*1.9*sin(3.14159*s)*cos(1.9*t)/aExt.z));
      }
      if(part>5.5&&part<6.5){ float s=aUv.x; p.z+=sin(s*7.-uTime*(1.6+3.*uFill)+iA.w*9.)*.55*s*(.35+.65*uFill); p.y-=s*s*(1.-uFill)*2.2; }
      if(m>.5){ float fr=m<1.5?iMasts.x:(m<2.5?iMasts.y:iMasts.z); if(fr<.999){ float cut=12.5+fr*60.; if(p.y>cut) p=vec3(m<1.5?17.5:(m<2.5?.5:-16.),cut,0.); } }
      mat4 mm=modelMatrix*instanceMatrix; vec4 wp=mm*vec4(p,1.);
      vW=wp.xyz; vN=normalize(mat3(mm)*n); vUv2=aUv; vPart=part; vA=iA; vPaint=iPaint; vExt=aExt;
      gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
  fragmentShader: G_COMMON + `
    varying vec3 vW, vN, vPaint; varying vec2 vUv2; varying float vPart; varying vec4 vA, vExt;
    void main(){
      vec3 N=normalize(vN), V=normalize(cameraPosition-vW); int part=int(vPart+.5);
      float fa=dot(N,V)>0.?1.:-1.; float dmg=vA.y, seed=vA.w; vec3 alb=vec3(.1), em=vec3(0.); float wpp=length(fwidth(vW))+1e-5;
      vec3 col;
      if(part==3){
        float s=vUv2.x, t=vUv2.y;
        float hn=fbm2(vUv2*vec2(7.5,9.)+seed*13.+vExt.w*7.)+.16*vnoise(vUv2*31.+seed*3.);
        float th=1.13-dmg*.52;
        if(dmg>.01&&hn>th) discard;
        alb=vec3(.74,.67,.54)*(.84+.24*vnoise(vUv2*vec2(8.,5.)+seed*5.));
        alb*=1.-.14*smoothstep(.40,.5,abs(fract(s*vExt.y/1.05)-.5))*clamp(.5/wpp,0.,1.);
        alb*=1.-.1*step(abs(t-.2),.012)-.1*step(abs(t-.34),.01);
        alb*=mix(1.,.3,smoothstep(.1,0.,th-hn)*step(.01,dmg));
        alb*=.72+.28*sin(3.14159*clamp(s,0.,1.))*(.6+.4*t);
        float ndl=dot(N,uSunDir)*fa;
        vec3 lit=uAmb*(.95+.25*N.y*fa)+uSunCol*uSunK*(max(ndl,0.)*.9+max(-ndl,0.)*.55*vec3(1.,.8,.55));
        col=alb*lit+alb*ptLights(vW,N*fa);
      } else {
        vec3 n=N;
        if(part==0){
          float x=vUv2.x, y=vUv2.y;
          alb=vec3(.034,.031,.028); float band=0., port=0.;
          for(int i=0;i<3;i++){ float yc=2.3+2.45*float(i); band=max(band,smoothstep(.72,.6,abs(y-yc))); port=max(port,step(abs(fract(x/3.15+.5*float(i))-.5),.165)*step(abs(y-yc),.45)); }
          band*=step(-24.,x)*step(x,25.5); port*=step(-24.,x)*step(x,25.5);
          alb=mix(alb,vPaint,band); alb=mix(alb,vec3(.012),port);
          if(y<.4) alb=mix(vec3(.17,.10,.06),vec3(.09,.15,.12),vnoise(vUv2*1.3+seed))*.8;
          alb*=.72+.5*vnoise(vec2(x*1.7,y*8.)+seed*9.);
          if(fa<0.&&vW.y>0.){ alb=vec3(.40,.29,.13)*(.8+.3*vnoise(vec2(x*2.,y*6.))); }
          n=N*fa;
          em=vec3(3.2,.8,.12)*vA.z*pow(vnoise(vec2(x*.35+seed,y*.5-uTime*1.7)),2.)*smoothstep(1.,6.,y);
        } else if(part==1){
          alb=vec3(.40,.33,.235)*(.78+.34*vnoise(vec2(vUv2.x*.5,vUv2.y*13.)));
          alb*=1.-.4*smoothstep(.44,.5,abs(fract(vUv2.y*3.3)-.5))*clamp(.25/wpp,0.,1.);
          alb*=1.-.3*step(.94,fract(vUv2.x*.21+floor(vUv2.y*3.3)*.37))*clamp(.2/wpp,0.,1.);
          n=N*fa;
        } else if(part==2){
          alb=mix(vec3(.47,.34,.16),vec3(.04,.036,.032),step(.2,vUv2.x)); if(vUv2.x>.3&&vUv2.x<.4) alb=vec3(.3,.22,.12); n=N*fa;
        } else if(part==4){
          float a=vUv2.x, b=vUv2.y, v=1.-a-b, u=b/(a+b+1e-4);
          float lu=abs(fract(u*vExt.x-.5)-.5)/(fwidth(u*vExt.x)+1e-5), lv=abs(fract(v*vExt.y-.5)-.5)/(fwidth(v*vExt.y)+1e-5);
          float cov=max(clamp(1.25-lu,0.,1.),clamp(1.-lv,0.,1.)*.75)*clamp(.085/wpp,.16,1.);
          if(cov<ign(gl_FragCoord.xy)+.02) discard;
          alb=vec3(.04,.036,.032); n=vec3(0.,1.,0.);
        } else if(part==5){
          float lu=abs(vUv2.x)/(fwidth(vUv2.x)+1e-5); float cov=clamp(1.2-lu,0.,1.)*clamp(.1/wpp,.14,1.);
          if(cov<ign(gl_FragCoord.xy)+.02) discard;
          alb=vec3(.045,.04,.035); n=vec3(0.,1.,0.);
        } else if(part==6){
          float s=vUv2.x, t=vUv2.y; float na=vA.x; vec3 red=vec3(.62,.06,.05), wh=vec3(.82,.8,.74);
          if(na<.5){ alb=wh; if(abs(s-.5)<.06||abs(t-.5)<.1) alb=red;
            if(s<.42&&t<.38){ vec2 c=vec2(s/.42,t/.38)-.5; alb=vec3(.05,.08,.3); if(abs(abs(c.x)-abs(c.y))<.1) alb=wh; if(abs(c.x)<.17||abs(c.y)<.2) alb=wh; if(abs(c.x)<.09||abs(c.y)<.11) alb=red; } }
          else if(na<1.5) alb=s<.33?vec3(.05,.09,.36):(s<.66?wh:red);
          else alb=abs(t-.5)<.25?vec3(.85,.62,.08):red;
          n=N*fa; alb*=.85+.15*sin(s*7.-uTime*3.);
        } else {
          float s=vUv2.x, y=vUv2.y;
          alb=mix(vec3(.034,.031,.028),vPaint*.9,step(5.2,y)*(.35+.65*step(.5,fract(y*.42))));
          float win=step(abs(fract(s*3.5)-.5),.3)*(step(abs(y-7.4),.62)+step(abs(y-10.1),.62)+step(abs(y-12.6),.5));
          alb=mix(alb,vec3(.02,.025,.03),win); em=vec3(2.6,1.35,.42)*uLamp*win*(.55+.45*vnoise(vec2(s*7.,y)+seed*4.));
          if(y<.4) alb=vec3(.12,.11,.08); n=N*fa;
        }
        float ndl=max(dot(n,uSunDir),0.);
        vec3 lit=uAmb*(.75+.45*n.y)+uSunCol*uSunK*ndl;
        col=alb*lit+alb*ptLights(vW,n)+em;
        if(part<=1) col+=uSunCol*uSunK*pow(max(dot(reflect(-V,n),uSunDir),0.),24.)*.05;
      }
      gl_FragColor=vec4(applyFog(col,vW),1.);
    }`
});
const NB = 27, NA = 33, NS = NB + NA, VIC = 0, RSOV = 12, A0 = NB, BUC = A0 + 11, TRIN = A0 + 10, RED = A0 + 12, SANA = A0 + 18, ACH = A0 + 29;
const ships = [], fleet: Record<string, any> = {};
(() => {
  const r = rng(1805);
  for (let i = 0; i < NS; i++) {
    const brit = i < NB, a = i - NB, spanish = !brit && [1, 3, 6, 8, 10, 13, 15, 16, 18, 21, 23, 25, 28, 31, 32].includes(a);
    const paint = brit ? V3(.56, .40, .13) : (i === TRIN ? V3(.5, .1, .07) : spanish ? (r() < .5 ? V3(.5, .12, .08) : V3(.55, .5, .4)) : (r() < .6 ? V3(.5, .36, .14) : V3(.52, .48, .4)));
    ships.push({
      i, brit, nation: brit ? 0 : spanish ? 2 : 1, paint, seed: r(),
      scale: i === VIC || i === RSOV ? 1 : i === TRIN ? 1.08 : i === BUC ? .94 : i === RED ? .86 : i === SANA ? 1 : .8 + r() * .1,
      x: 0, z: 0, h: 0, y: 0, pitch: 0, roll: 0, dmg: 0, masts: [1, 1, 1], burn: 0, sink: 0, M: new T.Matrix4(), hero: -1, vis: 1
    });
  }
  ships[VIC].hero = 0; ships[RED].hero = 1;
})();
function initFleet() {
  const mk = (geo, n) => {
    const m = new T.InstancedMesh(geo, shipMat, n); m.frustumCulled = false;
    for (const [k, s] of ([['iA', 4], ['iMasts', 3], ['iPaint', 3]] as Array<[string, number]>)) { const at = new T.InstancedBufferAttribute(new Float32Array(n * s), s); at.setUsage(T.DynamicDrawUsage); geo.setAttribute(k, at); }
    sea.add(m); return m;
  };
  fleet.lo = mk(buildShip(false), NS); fleet.hi = mk(buildShip(true), 2);
}
const _e = new T.Euler(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
function updateFleet(t) {
  const big = U.uSwell.value;
  for (const s of ships) {
    const c = Math.cos(s.h), sn = Math.sin(s.h), L = 22 * s.scale, Bm = 6 * s.scale;
    const hb = waveH(s.x + c * L, s.z - sn * L, t), hs = waveH(s.x - c * L, s.z + sn * L, t), hp = waveH(s.x - sn * Bm, s.z - c * Bm, t), hst = waveH(s.x + sn * Bm, s.z + c * Bm, t);
    s.y = (hb + hs + hp + hst) * .25 * .85 - s.sink;
    s.pitch = Math.atan2(hb - hs, L * 2) * .8; s.roll = Math.atan2(hp - hst, Bm * 2) * .55 + Math.sin(t * .31 + s.seed * 40) * .012 * (1 + big) + (s.heel || 0);
    _e.set(s.roll, s.h, s.pitch, 'YZX'); _q.setFromEuler(_e); _p.set(s.x, s.y, s.z); _s.setScalar(s.scale * s.vis);
    s.M.compose(_p, _q, _s);
    const put = (mesh, k) => {
      mesh.setMatrixAt(k, s.M); const g = mesh.geometry.attributes;
      g.iA.setXYZW(k, s.nation, s.dmg, s.burn, s.seed); g.iMasts.setXYZ(k, s.masts[0], s.masts[1], s.masts[2]); g.iPaint.setXYZ(k, s.paint.x, s.paint.y, s.paint.z);
    };
    if (s.hero >= 0) { put(fleet.hi, s.hero); fleet.lo.setMatrixAt(s.i, ZERO); } else put(fleet.lo, s.i);
  }
  for (const m of [fleet.lo, fleet.hi]) { m.instanceMatrix.needsUpdate = true; const g = m.geometry.attributes; g.iA.needsUpdate = g.iMasts.needsUpdate = g.iPaint.needsUpdate = true; }
}
function shipPt(s: any, x: number, y: number, z: number, out?: any) { return (out || new T.Vector3()).set(x, y, z).applyMatrix4(s.M); }

export { A0, ACH, BUC, MB, NA, NB, NS, RED, RSOV, SH, VIC, ZERO, _e, _p, _q, _s, initFleet, shipPt, ships, updateFleet };
