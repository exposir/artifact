/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx 与同目录 terrain/terrainNoise/materials/geometry。
 * [OUTPUT]: 提供人物、旗帜、船、鸟和远景水体构建函数。
 * [POS]: 11-futures 的世界搭建层之三；按固定随机序列生成活动元素。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, K, Ve, ze } from "../../engine/math";
import { Bn, Fe } from "../../engine/gfx";
import { Rn } from "./geometry";
import { En, wh } from "./terrain";
import { ho, xi, Yi } from "./terrainNoise";
import { cn, Gn, pn } from "./materials";
import { O0, WORLD_POSITION, type Rng, type WorldParts } from "./environmentCommon";
import type { GfxContext } from "../../engine/types";

export function buildPeople(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  {
    let w = new Rn();
    (w.tube([0.011, 0, 0], [0.01, 0.062, 0], 0.009, 0.013, 5, [0, 1, 0, 0.6]),
      w.tube([-0.011, 0, 0], [-0.01, 0.062, 0], 0.009, 0.013, 5, [0, 1, 0, -0.6]),
      w.tube([0, 0.055, 0], [0, 0.108, 0], 0.021, 0.025, 6, [0, 0, 0, 0]),
      w.blob(0, 0.11, 0, 0.026, 0.01, 0.018, 0, [0, 0, 0, 0]),
      w.blob(0, 0.138, 0, 0.0145, 0.0175, 0.0145, 1, [1, 0, 0, 0]),
      w.tube([0.026, 0.107, 0], [0.038, 0.06, 0], 0.007, 0.006, 4, [0, 0, 0, 1]),
      w.tube([-0.026, 0.107, 0], [-0.038, 0.06, 0], 0.007, 0.006, 4, [0, 0, 0, -1]));
    let E = new Float32Array(256),
      T = new Float32Array(256);
    for (let k = 0; k < 64; k++) T.set([n(), n(), 0.78 + 0.4 * n(), n()], k * 4);
    let _ = Gn(w.build(), 64, { iP: [E, 4, 1], iA: [T, 4] }),
      R = Array.from({ length: 64 }, (k, P) => {
        let C = n(),
          A = P < 34 ? 0 : 1,
          N = 0,
          G = 0;
        if (A)
          for (let B = 0; B < 300; B++)
            if (n() < 0.45) {
              if (
                ((N = K(-6.5, 1.8, n())),
                (G = K(17.6, 23, n())),
                Math.hypot(N - xi.x, G - xi.z) > 0.6 && En(N, G) > 3.5)
              )
                break;
            } else {
              ((N = K(4, 10.5, n())), (G = K(8, 19, n())));
              let ot = En(N, G);
              if (ot > 0.25 && ot < 3.2) break;
            }
        return {
          mode: A,
          u: C,
          v: (0.006 + 0.004 * n()) * (n() < 0.5 ? -1 : 1),
          off: (n() - 0.5) * 0.16,
          sx: N,
          sz: G,
          ph: n() * Ve,
          run: n() < 0.35,
        };
      }),
      L = _.attributes.iP;
    ((o.people = (k) => {
      for (let P = 0; P < 64; P++) {
        let C = R[P],
          A,
          N,
          G;
        if (C.mode) {
          let ot = C.run ? 0.55 : 0.12,
            ut = C.run ? 0.42 : 0.2;
          ((A = C.sx + Math.cos(k * ot + C.ph) * ut),
            (N = C.sz + Math.sin(k * ot * 1.3 + C.ph) * ut),
            (G = k * ot + C.ph));
        } else {
          let ot = (C.u + C.v * k) % 1;
          ot < 0 && (ot += 1);
          let [ut, lt] = wh(ot),
            [Z, H] = wh(Math.min(1, ot + 0.01)),
            [Y, q] = wh(Math.max(0, ot - 0.01)),
            st = Z - Y,
            ct = H - q,
            V = Math.hypot(st, ct) || 1;
          ((A = ut - (ct / V) * C.off),
            (N = lt + (st / V) * C.off),
            (G = Math.atan2(st * Math.sign(C.v), ct * Math.sign(C.v))));
        }
        let B = Math.abs(Math.sin(k * (C.run ? 7 : 4) + C.ph)) * (C.run ? 0.016 : 0.006);
        ((L.array[P * 4] = A),
          (L.array[P * 4 + 1] = En(A, N) + B),
          (L.array[P * 4 + 2] = N),
          (L.array[P * 4 + 3] = G));
      }
      L.needsUpdate = !0;
    }),
      t.add(
        cn(
          _,
          pn(
            i,
            `in vec3 normal; in vec4 aG,iP,iA; out vec3 vW,vN; out vec3 vG; void main(){ float c=cos(iP.w),s=sin(iP.w); vec3 p=position*iA.z*.95; p.z+=aG.w*.018*sin(uT*5.+iA.x*20.)*p.y*8.; vW=iP.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vN=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c); vG=vec3(aG.x,iA.y,iA.x); ${s} }`,
            "in vec3 vW,vN,vG; void main(){ vec3 N=normalize(vN); float k=vG.y; vec3 alb=vG.x>.5?mix(vec3(.22,.12,.07),vec3(.55,.36,.25),vG.z):k<.2?vec3(.85,.83,.78):k<.36?vec3(.78,.22,.13):k<.52?vec3(.88,.62,.12):k<.68?vec3(.10,.36,.46):k<.84?vec3(.16,.24,.52):vec3(.80,.42,.42); fin(alb*(sunC()*(sat(dot(N,uSunL))+.16)*shadow(vW,.08)+ambient(N)),vW); }",
          ),
          5,
        ),
      ));
  }
}

export function buildProps(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  {
    let M = new Rn(),
      w = (k, P, C, A, N) => {
        M.quad(k, P, C, A, N);
      };
    {
      let k = [0, 0.62, 0],
        P = [0.46, 0.14, -0.1],
        C = [0, -0.62, 0],
        A = [-0.46, 0.14, -0.1],
        N = [0, 0.14, 0.04];
      ([
        [k, N, P, 0],
        [P, N, C, 1],
        [C, N, A, 0],
        [A, N, k, 1],
      ] as [number[], number[], number[], number][]).forEach(([G, B, ot, ut]) =>
        M.tri(G, B, ot, [0, ut, 0, 0]),
      );
    }
    let E = 18;
    for (let k = 0; k < E; k++) {
      let P = k / E,
        C = (k + 1) / E;
      w(
        [-1, P, 0],
        [1, P, 0],
        [1, C, 0],
        [-1, C, 0],
        [
          [1, P, -1, 0],
          [1, P, 1, 0],
          [1, C, 1, 0],
          [1, C, -1, 0],
        ],
      );
    }
    let T = 14;
    for (let k = 0; k < T; k++) {
      let P = k / T,
        C = (k + 1) / T;
      w(
        [-1, P, 0],
        [1, P, 0],
        [1, C, 0],
        [-1, C, 0],
        [
          [2, P, -1, 0],
          [2, P, 1, 0],
          [2, C, 1, 0],
          [2, C, -1, 0],
        ],
      );
    }
    let _ = [
        [9.6, -9.6, 2, 4.4, 0.62, 4],
        [18, -32, 1, 6, 0.9, 0],
      ],
      R = new Float32Array(_.length * 4),
      L = new Float32Array(_.length * 4);
    (_.forEach((k, P) => {
      (R.set([k[0], En(k[0], k[1]) + 0.15, k[1], k[5]], P * 4), L.set([-k[2], k[3], k[4], P * 2.4], P * 4));
    }),
      t.add(
        cn(
          Gn(M.build(), _.length, { iA: [R, 4], iB: [L, 4] }),
          pn(
            i,
            `in vec4 aG,iA,iB; out vec3 vW; out vec3 vG; out vec2 vU; void main(){ float ph=iB.w; vec3 K=iA.xyz+vec3(iB.x*(1.+.12*sin(uT*.4+ph)),iB.y+.22*sin(uT*.7+ph*2.)+.1*sin(uT*1.9+ph),-iB.y*.25+.2*sin(uT*.5+ph*1.3)); float rl=.22*sin(uT*.8+ph)+.1*sin(uT*2.3+ph); vec3 R=normalize(vec3(cos(rl),sin(rl),.25)); vec3 Up=normalize(vec3(-sin(rl)*.9,cos(rl),-.45)); vec3 p; float sz=iB.z; if(aG.x<.5){ p=K+(R*position.x+Up*position.y+cross(R,Up)*position.z)*sz*.82; } else if(aG.x<1.5){ float u=aG.y; float L=sz*3.2*u; vec3 q=K-Up*.50*sz+vec3(-.55,-.42,.1)*L; float w=uT*3.4-u*7.+ph; q+=vec3(.0,sin(w),cos(w*.8))*.16*sz*u; p=q+vec3(.2,.9,.2)*aG.z*.045*sz*(1.-.6*u); } else { float u=aG.y; vec3 a=iA.xyz,b=K; p=mix(a,b,u); p.y-=.35*u*(1.-u)*iB.y*.35; vec3 V=normalize(uCamP-p); vec3 s=normalize(cross(V,b-a)); p+=s*aG.z*length(uCamP-p)*.00016; } vW=p; vG=vec3(aG.x,aG.y,iA.w); vU=position.xy; ${s} }`,
            "in vec3 vW,vG; in vec2 vU; void main(){ if(uMode>.5) discard; float k=vG.z; vec3 a=k<.5?vec3(.90,.89,.86):k<1.5?vec3(.86,.26,.14):k<2.5?vec3(.92,.64,.10):k<3.5?vec3(.10,.48,.54):k<4.5?vec3(.92,.90,.86):vec3(.84,.42,.46); vec3 b=k<.5?vec3(.86,.26,.14):k<3.5?vec3(.92,.90,.86):vec3(.20,.36,.66); vec3 alb=vG.x<.5?(vG.y<.5?a:b):vG.x<1.5?mix(a,b,step(.5,fract(vG.y*6.))):vec3(.85); vec3 c=alb*(sunC()*(.42+.10*vU.x)+ambient(vec3(0.,.4,.9))*.9); fin(c,vW); }",
            { side: THREE.DoubleSide },
          ),
          5,
        ),
      ));
  }
}

export function buildLife(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  {
    let M = new Rn();
    (M.tri([0.7, 0, 0], [-0.5, 0.05, 0.46], [-0.5, 0, 0.05], [0, 0, 0, 0]),
      M.tri([0.7, 0, 0], [-0.5, 0, -0.05], [-0.5, 0.05, -0.46], [0, 0, 0, 0]),
      M.tri([0.7, 0, 0], [-0.5, 0, 0.05], [-0.48, -0.2, 0], [1, 0, 0, 0]),
      M.tri([0.7, 0, 0], [-0.48, -0.2, 0], [-0.5, 0, -0.05], [1, 0, 0, 0]));
    let w = [
        [2, 6.6, 9, 9, 3.2, 0.16, 0.5, 0.75],
        [5, 8.4, -4, 12, 7, -0.1, 2.2, 0.95],
        [-7, 8.6, -6, 8, 6, 0.12, 4.1, 0.9],
        [14, 10, -22, 12, 7, 0.09, 1, 1.4],
        [-3, 11, -20, 14, 8, -0.085, 3, 1.5],
        [3, 7.2, 14, 5, 2, -0.2, 5.6, 0.5],
        [-14, 12, -24, 9, 8, 0.1, 0.2, 1.5],
      ],
      E = new Float32Array(w.length * 4),
      T = new Float32Array(w.length * 4);
    (w.forEach((A, N) => {
      (E.set(A.slice(0, 4), N * 4), T.set(A.slice(4), N * 4));
    }),
      t.add(
        cn(
          Gn(M.build(), w.length, { iA: [E, 4], iB: [T, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 aG,iA,iB; out vec3 vW,vN; void main(){ float t=uT*iB.y*1.4+iB.z; vec3 p=iA.xyz+vec3(cos(t)*iA.w,sin(t*2.3)*.5+.3*sin(uT*.5+iB.z),sin(t)*iB.x); vec3 f=normalize(vec3(-sin(t)*iA.w,cos(t*2.3)*.4,cos(t)*iB.x)*sign(iB.y)); vec3 in_=normalize(vec3(-cos(t),0.,-sin(t))); vec3 up=normalize(vec3(0.,1.,0.)+in_*.55+vec3(0.,0.,.15)*sin(uT*1.1+iB.z)); vec3 rt=normalize(cross(f,up)); up=cross(rt,f); vec3 q=position*iB.w*.75; vW=p+f*q.x+up*q.y+rt*q.z; vN=f*normal.x+up*normal.y+rt*normal.z; ${s} }`,
            "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 N=normalize(vN); if(dot(N,uCamP-vW)<0.) N=-N; float nl=dot(N,uSunL); fin(vec3(.94,.93,.91)*(sunC()*(sat(nl)+sat(-nl)*.5)*.75+ambient(N)*.95),vW); }",
            { side: THREE.DoubleSide },
          ),
          5,
        ),
      ));
    let _ = new Rn();
    (_.tri([0, 0, 0.1], [0, 0, -0.08], [0.5, 0, -0.03], [1, 0, 0, 0]),
      _.tri([0, 0, 0.1], [-0.5, 0, -0.03], [0, 0, -0.08], [-1, 0, 0, 0]),
      _.tri([0.03, 0, 0.12], [0, 0, -0.2], [-0.03, 0, 0.12], [0, 0, 0, 0]));
    let R = 74,
      L = new Float32Array(R * 4);
    for (let A = 0; A < R; A++) L.set([n(), n(), n(), A < 40 ? 0 : 1 + Math.floor(n() * 2)], A * 4);
    t.add(
      cn(
        Gn(_.build(), R, { iA: [L, 4] }),
        pn(
          i,
          `in vec4 aG,iA; out vec3 vW; void main(){ float f=iA.w; float t=uT*(.13+.02*f)+f*2.1; vec3 c=f<.5?vec3(-4.+sin(t)*13.,10.5+sin(t*1.7)*1.6,-14.+cos(t)*12.):f<1.5?vec3(9.+sin(t)*8.,6.+sin(t*2.)*1.,2.+cos(t)*7.):vec3(-14.+sin(t*.8)*8.,9.+sin(t)*1.5,-22.+cos(t*.8)*9.); vec3 vel=vec3(cos(t),.0,-sin(t)); float w=uT*.5+iA.x*9.; vec3 off=(iA.xyz-.5)*vec3(7.,2.4,5.)+vec3(sin(w),cos(w*1.3),sin(w*.7))*.5; vec3 f3=normalize(vel+vec3(0.,.1*sin(w),0.)); vec3 up=vec3(0.,1.,0.); vec3 r=normalize(cross(f3,up)); float fl=sin(uT*(8.+3.*iA.y)+iA.x*30.)*(.35+.65*smoothstep(-.2,.6,sin(uT*.9+iA.z*12.))); float s=.34+.12*iA.y; vec3 q=position*s; q.y+=abs(position.x)*fl*s*.9; q.x*=1.-.25*abs(fl)*abs(position.x); vW=c+off+r*q.x+up*q.y+f3*q.z; ${s} }`,
          "in vec3 vW; void main(){ if(uMode>.5) discard; fin(vec3(.12,.13,.15)*ambient(vec3(0.,.2,1.))+vec3(.05,.04,.03),vW); }",
          { side: THREE.DoubleSide },
        ),
        5,
      ),
    );
    let k = new Rn();
    k.quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], [0, 0, 0, 0]);
    let P = 170,
      C = new Float32Array(P * 4);
    for (let A = 0; A < P; A++) C.set([n(), n(), n(), n()], A * 4);
    t.add(
      cn(
        Gn(k.build(), P, { iA: [C, 4] }),
        pn(
          i,
          `in vec4 iA; out vec3 vW; out float vK; void main(){ vec3 p=vec3(7.5-mod(iA.x*15.+uT*(.55+.5*iA.w),15.),4.2+iA.y*3.4+.35*sin(uT*.9+iA.x*30.),17.+iA.z*8.+.4*sin(uT*.7+iA.y*20.)); float a=uT*(2.+3.*iA.w)+iA.x*40.,b=uT*1.7+iA.z*30.; vec3 u=vec3(cos(a),sin(a)*.6,sin(b)),v=normalize(cross(u,vec3(sin(b),cos(a),.4))); float s=.018+.016*iA.w; vW=p+(normalize(u)*position.x+v*position.y*.7)*s; vK=iA.w; ${s} }`,
          "in vec3 vW; in float vK; void main(){ if(uMode>.5) discard; fin((vK<.5?vec3(.9,.86,.8):vK<.8?vec3(.85,.62,.5):vec3(.5,.6,.15))*(sunC()*.5+ambient(vec3(0.,1.,0.))*.7),vW); }",
          { side: THREE.DoubleSide },
        ),
        5,
      ),
    );
  }
}
