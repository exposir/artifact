/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx 与同目录 terrain/terrainNoise/materials/geometry。
 * [OUTPUT]: 提供横幅、阶梯、雾水、草、作物、人物和饰物构建函数。
 * [POS]: 11-futures 的世界搭建层之二；按固定顺序生成可交互前景。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, K, Ve, ze } from "../../engine/math";
import { Bn, Fe } from "../../engine/gfx";
import { Rn } from "./geometry";
import { En, Mh, Tc, a2, o2 } from "./terrain";
import { ho, xi, Yi } from "./terrainNoise";
import { cn, Gn, pn } from "./materials";
import { O0, WORLD_POSITION, Ur, type Rng, type WorldParts } from "./environmentCommon";
import type { GfxContext } from "../../engine/types";

export function buildBanners(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  {
    let w = new Rn();
    w.quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], [0, 0, 0, 0]);
    let E = new Float32Array(610 * 4);
    for (let R = 0; R < 610; R++) {
      let L = R / 610;
      E.set([L, R % 5, n(), n()], R * 4);
    }
    let T = (R) =>
        pn(
          i,
          `in vec4 iA; out vec3 vW,vN; out vec2 vU; out float vY; uniform vec4 uTw; void main(){ float u=iA.x; float y=pow(u,1.08)*66.-.4; float k=iA.y; float r=mix(1.55,.60,smoothstep(0.,10.,y)); r=mix(r,2.5,smoothstep(13.,50.,y)); float th=k*1.2566+y*.155+uT*.012+.25*sin(y*.12-uT*.15); float sw=sin(uT*.35+y*.07)*.0035*y*uWind; vec3 c=vec3(cos(th),0.,sin(th)); vec3 t=vec3(-sin(th),.0,cos(th)); float br=sin(uT*.6-y*.22+k)*.5+.5; vec3 up=normalize(vec3(0.,1.,0.)+c*(.05+.34*br+(iA.z-.5)*.35)+t*.42); vec3 sd=normalize(cross(up,c)); vec3 nn=cross(sd,up); float s=mix(.95,1.5,u); vW=uTw.xyz+(vec3(sw*2.,y,sw)+c*r+(sd*position.x*.95+up*position.y*.534)*s)*uTw.w; vN=nn; vU=position.xy+.5; vY=y; ${s} }`,
          "in vec3 vW,vN; in vec2 vU; in float vY; uniform vec4 uTw; void main(){ vec3 N=normalize(vN),V=normalize(uCamP-vW); if(dot(N,V)<0.) N=-N; float nl=dot(N,uSunL); float tr=sat(-nl)*.75+pow(sat(dot(-V,uSunV)),4.)*.35; vec3 c=vec3(.93,.91,.87)*(sunC()*(sat(nl)+tr)*.46+ambient(N)*.85); vec2 e=min(vU,1.-vU); c*=.90+.10*smoothstep(0.,.06,min(e.x*1.78,e.y)); if(uTw.w>1.2) c=mix(c,skyBase(normalize(vec3(vW.x-uCamP.x,max(vW.y-uCamP.y,0.)*.6+6.,vW.z-uCamP.z)))*1.12+.015,.74); fin(c,vW); }",
          { uniforms: { uTw: R }, side: THREE.DoubleSide },
        ),
      _ = Gn(w.build(), 610, { iA: [E, 4] });
    t.add(
      cn(_, T(new THREE.Vector4(Ur.x, En(Ur.x, Ur.z) - 0.3, Ur.z, 1)), 5),
      cn(_, T(new THREE.Vector4((0.534 * 2 - 1) * 0.543 * 200, -1, ho.z - 200, 1.3)), 5),
    );
  }
}

export function buildTerraces(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  {
    let M = new Rn(),
      w = [],
      E = (P, C, A, N, G, B, ot) => {
        let ut = Math.hypot(A, N);
        ((A /= ut), (N /= ut));
        let lt = 46,
          Z = null,
          H = 99;
        for (let Y = 0; Y <= lt; Y++) {
          let q = Y / lt,
            st = P + A * q * ot,
            ct = C + N * q * ot,
            V = Math.min(H, En(st, ct) + 0.1);
          ((H = V), (V = Math.max(V, 0)));
          let ft = K(G, B, q),
            nt = [st - N * ft, V, ct + A * ft],
            Mt = [st + N * ft, V, ct - A * ft];
          (Z &&
            M.quad(Z[0], Z[1], Mt, nt, [
              [0, Z[2], 0, 0],
              [1, Z[2], 0, 0],
              [1, q, 0, 0],
              [0, q, 0, 0],
            ]),
            (Z = [nt, Mt, q]));
        }
        w.push(Z[0], Z[1], B);
      },
      T = (P, C, A, N, G, B, ot = 4.2) => {
        for (let Y = 0; Y < 160 && !(En(P, C) < ot); Y++) ((P += A * 0.2), (C += N * 0.2));
        let ut = Math.hypot(A, N),
          lt = 0,
          Z = P,
          H = C;
        for (; lt < 16 && ((Z += (A / ut) * 0.2), (H += (N / ut) * 0.2), !(En(Z, H) < -0.05)); lt += 0.2);
        E(P - (A / ut) * 0.8, C - (N / ut) * 0.8, A, N, G, B, lt + 1);
      };
    (T(-30, -27, 1, 0.12, 0.34, 0.75, 5.6),
      T(-28, -21.5, 1, 0.15, 0.2, 0.5, 5),
      T(-36, -33, 1, -0.05, 0.4, 0.9, 6.5),
      T(23.5, -37, -0.05, 1, 0.2, 0.46, 5.8),
      t.add(
        cn(
          M.build(),
          pn(
            i,
            `in vec4 aG; out vec3 vW; out vec2 vU; void main(){ vW=position+vec3(0.,.02,0.); vU=aG.xy; ${s} }`,
            "in vec3 vW; in vec2 vU; void main(){ float n=texture(tNo,vec2(vU.x*.75+vU.y*.05,vW.y*.07+uT*.11)).g*.55+texture(tNo,vec2(vU.x*2.1+.3,vW.y*.14+uT*.2)).g*.55; float ed=.32+.2*texture(tNo,vec2(vU.y*1.7,uT*.05)).g; float e=smoothstep(0.,ed,vU.x)*smoothstep(1.,1.-ed,vU.x); float a=sat(e*(smoothstep(.30,.72,n)*1.05+.12))*.92; vec3 c=vec3(.80,.90,.95)*(ambient(vec3(0.,.6,.8))*1.1+sunC()*.34*(.5+n)); if(uMode>.5) discard; if(uClip>.5&&vW.y<uSea-.02) discard; o=vec4(air(c,vW),a); }",
            { transparent: !0, depthWrite: !1, side: THREE.DoubleSide },
          ),
          70,
        ),
      ));
    let _ = w.length / 3,
      R = 5,
      L = new Float32Array(_ * R * 4),
      k = new Rn();
    k.quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], [0, 0, 0, 0]);
    for (let P = 0; P < _; P++) {
      let C = w[P * 3],
        A = w[P * 3 + 1],
        N = w[P * 3 + 2];
      for (let G = 0; G < R; G++)
        L.set(
          [
            (C[0] + A[0]) / 2 + (n() - 0.5) * N,
            Math.max(C[1], 0),
            (C[2] + A[2]) / 2 + (n() - 0.5) * N,
            N * (1.6 + 1.6 * n()) + n() * 0.1,
          ],
          (P * R + G) * 4,
        );
    }
    t.add(
      cn(
        Gn(k.build(), _ * R, { iA: [L, 4] }),
        pn(
          i,
          `in vec4 iA; out vec3 vW; out vec2 vU; out float vK; void main(){ float k=fract(uT*.07+fract(iA.w*91.7)); vec3 c=iA.xyz+vec3(-k*.5,k*1.3*iA.w*.4+.1,k*.2); vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); float s=iA.w*(.5+.8*k); vW=c+(r*position.x*1.4+u*position.y)*s; vU=position.xy*2.; vK=sin(k*3.1416); ${s} }`,
          "in vec3 vW; in vec2 vU; in float vK; void main(){ if(uMode>.5||uClip>.5) discard; float a=smoothstep(1.,.0,length(vU))*vK*.30*(.5+texture(tNo,vW.xy*.2+vW.z).r); o=vec4(air(vec3(.78,.84,.88)*(sunC()*.16+ambient(vec3(0.,1.,0.))),vW),sat(a)); }",
          { transparent: !0, depthWrite: !1 },
        ),
        72,
      ),
    );
  }
}

export function buildGrass(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  {
    let w = new THREE.BufferGeometry();
    (w.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.36, 0.45, 0, 0.36, 0.45, 0, 0, 1, 0]),
        3,
      ),
    ),
      w.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]));
    let E = new Float32Array(84e3 * 4),
      T = new Float32Array(84e3 * 4),
      _ = 0;
    for (let L = 0; L < 84e3 * 6 && _ < 84e3; L++) {
      let k = 6 + 14.5 * Math.sqrt(n()),
        P = (n() * 2 - 1) * k * 0.74,
        C = ho.z - k,
        A = o2(P, C);
      if (A < 0.15 + n() * 0.06) continue;
      let N = En(P, C);
      if (N < 0.55) continue;
      let G = Yi(P * 0.5, C * 0.5, 2) + 0.5,
        B = (0.075 + 0.1 * n()) * (0.55 + 0.95 * Ct(G)) * (A < 0.5 ? 0.6 : 1);
      E.set([P, N - 0.01, C, B], _ * 4);
      let ot =
        n() <
        0.034 *
          Ct(
            Yi(P * 0.4 + 9, C * 0.4, 2) * 5 +
              0.3 +
              (P < -2.5 && C > 21 ? 1.6 + 4 * Yi(P * 0.9, C * 0.9, 2) : 0),
            0,
            3,
          )
          ? 1 + Math.floor(n() * 3.99)
          : 0;
      (T.set([n() * Ve, n(), ot, 0.007 + 0.007 * n() + k * 5e-4], _ * 4), _++);
    }
    let R = cn(
      Gn(w, _, { iP: [E, 4], iA: [T, 4] }),
      pn(
        i,
        `in vec4 iP,iA; out vec3 vW; out vec3 vC; out float vH; void main(){ float c=cos(iA.x),s=sin(iA.x); float g=gust(iP.xz); float h=iP.w*(iA.z>.5?1.2:1.); float y=position.y; if(iA.z>.5&&y>.4&&y<.9) y=.84; vec2 bend=(vec2(-1.,.35)*(g*.9+.18*sin(uT*3.+iP.x*7.+iA.y*9.)*.5)*uWind+vec2(c,s)*.25)*y*y*h; float w=iA.w*(iA.z>.5&&y>.4?2.6:1.); vec3 p=vec3(position.x*w*c,y*h,position.x*w*s); p.xz+=bend; p.y-=dot(bend,bend)*2.;  vW=iP.xyz+p; vH=y; vC=vec3(iA.yz,g); ${s} }`,
        O0 +
          "in vec3 vW,vC; in float vH; void main(){ float pn=texture(tNo,vW.xz*.11).g; vec3 alb=mix(vec3(.020,.050,.010),mix(mix(vec3(.060,.108,.028),vec3(.115,.145,.042),pn),vec3(.25,.215,.09),smoothstep(.4,1.,vC.x)*smoothstep(.35,.75,pn)*.8),vH); alb*=.8+(vC.z)*.7*vH; if(vC.y>.5&&vH>.80) alb=vC.y<1.5?vec3(.62,.50,.16):vC.y<2.9?vec3(.74,.72,.66):vC.y<3.3?vec3(.50,.13,.08):vec3(.34,.28,.50); vec4 b=baked(vW.xz); float sh=shadow(vW,.06); vec3 V=normalize(uCamP-vW); float tr=pow(sat(dot(-V,uSunL)*.5+.5),4.); vec3 c=alb*(sunC()*(.30+.4*vH)*sh+ambient(vec3(0.,1.,0.))*mix(.7,1.7,vH)*mix(.5,1.,b.g)); c+=alb*vec3(1.2,1.1,.4)*sunC()*tr*.7*sh*vH; fin(c,vW); }",
        { side: THREE.DoubleSide },
      ),
      4,
    );
    (t.add(R), (o.grass = R), (o.grassN = _));
  }
}

export function buildCrops(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  {
    let M = new Rn();
    ((P) => {
      let C = [-0.5, 0.12, 0],
        A = [0.55, 0.16, 0];
      for (let N of [1, -1]) {
        let G = [0, 0.13, 0.16 * N],
          B = [0, -0.06, 0.05 * N],
          ot = N > 0 ? (ut, lt, Z) => M.tri(ut, lt, Z, P) : (ut, lt, Z) => M.tri(ut, Z, lt, P);
        (ot(C, B, G), ot(G, B, A));
      }
      (M.tri([-0.5, 0.12, 0], [0, 0.13, 0.16], [0.55, 0.16, 0], [0, 1, 0, 0]),
        M.tri([-0.5, 0.12, 0], [0.55, 0.16, 0], [0, 0.13, -0.16], [0, 1, 0, 0]));
    })([0, 0, 0, 0]);
    let E = (P, C, A, N) => {
      let G = [(P[0] + C[0] + A[0]) / 3, (P[1] + C[1] + A[1]) / 3, 0.09];
      (M.tri(P, C, G, N),
        M.tri(C, A, G, N),
        M.tri(A, P, G, N),
        M.tri(C, P, G, N),
        M.tri(A, C, G, N),
        M.tri(P, A, G, N));
    };
    (E([0.06, 0.2, 0], [-0.46, 0.24, 0.06], [0.04, 1.25, 0], [1, 0, 0, 0]),
      E([0.1, 0.2, 0], [0.5, 0.22, 0.05], [0.07, 1.02, 0], [1, 1, 0, 0]),
      M.tube([0.06, 0.1, 0], [0.05, 1.3, 0], 0.012, 0.008, 3, [0, 2, 0, 0]));
    let T = new Rn();
    for (let A of [1, -1]) {
      let N = [-0.62, 0.3, 0],
        G = [0.62, 0.3, 0],
        B = [-0.3, 0, 0],
        ot = [0.3, 0, 0],
        ut = [0, 0.15, 0.2 * A],
        lt = (Z, H, Y) => {
          (T.tri(Z, H, Y, [2, 0, 0, 0]), T.tri(Z, Y, H, [2, 0, 0, 0]));
        };
      (lt(N, B, ut),
        lt(B, ot, ut),
        lt(ot, G, ut),
        lt([-0.3, 0.12, 0.02 * A], [0.3, 0.12, 0.02 * A], [0, 0.55, 0]));
    }
    let _ = (P, C, A, N = 2, G = 5.6, B = 22, ot = 92) => {
        let ut = new Float32Array(C * 4),
          lt = new Float32Array(C * 4),
          Z = 0;
        for (let H = 0; H < 4e3 && Z < C; H++) {
          let Y = K(B, ot, n()),
            q = (n() * 2 - 1) * Y * 0.5,
            st = ho.z - Y,
            ct = K(N, G, n()),
            V = 0.5 + 0.6 * n(),
            ft = En(q, st) < -0.8;
          for (let nt = 0; nt < 8 && ft; nt++)
            En(q + Math.cos(nt * 0.785) * ct * 1.15, st + Math.sin(nt * 0.785) * ct * V * 1.15) > -0.5 &&
              (ft = !1);
          ft &&
            (ut.set([q, st, ct, ct * V], Z * 4),
            lt.set(
              [
                ((0.045 + 0.04 * n()) / ct) * (n() < 0.5 ? 1 : -1) * 3,
                n() * Ve,
                A * (0.8 + 0.5 * n()) * (1 + Y * 0.004),
                n(),
              ],
              Z * 4,
            ),
            Z++);
        }
        return cn(Gn(P, Z, { iC: [ut, 4], iA: [lt, 4] }), R, 5);
      },
      R = pn(
        i,
        `in vec3 normal; in vec4 aG,iC,iA; out vec3 vW,vN; out vec4 vG; void main(){ float t=uT*iA.x*.35+iA.y; vec2 p=iC.xy+vec2(cos(t),sin(t))*iC.zw; vec2 dv=vec2(-sin(t),cos(t))*iC.zw*sign(iA.x); dv=normalize(dv); float heel=(.13+.10*gust(p))*uWind*sign(dv.y+.2)+.04*sin(uT*1.3+iA.y*9.); float pit=.05*sin(uT*1.7+iA.y*5.); vec3 q=position*iA.z; float c=cos(heel),s=sin(heel); q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c); c=cos(pit); s=sin(pit); q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z); vW=vec3(p.x+q.x*dv.x-q.z*dv.y,uSea+.02+.03*sin(uT*1.5+iA.y*7.)+q.y,p.y+q.x*dv.y+q.z*dv.x); vN=vec3(normal.x*dv.x-normal.z*dv.y,normal.y,normal.x*dv.y+normal.z*dv.x); vG=vec4(aG.xy,iA.w,0.); ${s} }`,
        "in vec3 vW,vN; in vec4 vG; void main(){ vec3 N=normalize(vN); float k=vG.z; vec3 alb=vG.x>1.5?vec3(.93,.93,.92):vG.x>.5?(k<.5?vec3(.92,.89,.82):k<.64?vec3(.80,.30,.16):k<.78?vec3(.86,.60,.16):k<.9?vec3(.16,.42,.50):vec3(.90,.78,.60)):vG.y>1.5?vec3(.3,.22,.15):k<.4?vec3(.85,.83,.8):k<.7?vec3(.12,.24,.36):vec3(.45,.17,.1); float nl=dot(N,uSunL); float tr=vG.x>.5?.55*sat(-nl)+.25:0.; vec3 c=alb*(sunC()*(sat(nl)+tr)*.8*shadow(vW+vec3(0.,.2,0.),.4)+ambient(N)*.9); fin(c,vW); }",
        { side: THREE.DoubleSide },
      ),
      L = new Rn();
    {
      let P = [0, 0, 0, 0],
        C = [
          [-1.15, 0.3, 0.04],
          [-0.9, 0.24, 0.17],
          [-0.2, 0.18, 0.22],
          [0.6, 0.2, 0.18],
          [1.25, 0.34, 0.02],
        ];
      for (let A = 0; A < C.length - 1; A++)
        for (let N of [1, -1]) {
          let [G, B, ot] = C[A],
            [ut, lt, Z] = C[A + 1],
            H = [G, B, ot * N],
            Y = [ut, lt, Z * N],
            q = [ut * 0.9, -0.1, Z * 0.3 * N],
            st = [G * 0.9, -0.1, ot * 0.3 * N];
          (N > 0 ? L.quad(st, q, Y, H, P) : L.quad(H, Y, q, st, P),
            L.quad([G, B - 0.03, 0], H, Y, [ut, lt - 0.03, 0], [0, 1, 0, 0]));
        }
      for (let [A, N] of [
        [-0.62, 0.86],
        [0.02, 1],
        [0.62, 0.9],
      ]) {
        L.tube([A, 0.1, 0], [A, 1.75 * N, 0], 0.02, 0.012, 4, [0, 2, 0, 0]);
        for (let G = 0; G < 3; G++) {
          let B = 0.34 + G * 0.46 * N,
            ot = 0.42 * N,
            ut = ((ot * 16) / 9) * (1 - G * 0.1) * 0.5,
            lt = 6;
          for (let Z = 0; Z < lt; Z++) {
            let H = Z / lt,
              Y = (Z + 1) / lt,
              q = (ct) => 0.16 * N * Math.sin(ct * Math.PI),
              st = (ct, V) => [A + V * ut * 0.82, B + ot * ct, 0.03 + q(ct) * 0.7 + V * 0.06];
            (L.quad(st(H, -1), st(H, 1), st(Y, 1), st(Y, -1), [1, 0, 0, 0]),
              L.quad(st(Y, -1), st(Y, 1), st(H, 1), st(H, -1), [1, 0, 0, 0]));
          }
        }
      }
    }
    let k = _(L.build(), 8, 0.95, 3.5, 7, 46, 104);
    {
      let P = k.geometry.attributes.iA.array;
      for (let C = 0; C < P.length; C += 4) ((P[C] *= 0.55), (P[C + 3] = 0.2));
    }
    t.add(_(M.build(), 40, 0.78), _(T.build(), 18, 0.62), k);
  }
}
