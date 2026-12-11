/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx 与同目录 geometry/terrain/materials/tree/terrainNoise。
 * [OUTPUT]: 提供地表、聚落和桥路构建函数。
 * [POS]: 11-futures 的世界搭建层之一；按固定随机序列生成地形、树木、房屋和道路。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, K, Ve, ze } from "../../engine/math";
import { Bn, Fe } from "../../engine/gfx";
import { Rn } from "./geometry";
import { En, Mh, Tc, a2, s2 } from "./terrain";
import { ho, xi, Yi } from "./terrainNoise";
import { cn, Gn, pn } from "./materials";
import { kb } from "./tree";
import { O0, WORLD_POSITION, type Rng, type WorldParts } from "./environmentCommon";
import type { GfxContext } from "../../engine/types";

export function buildLandscape(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
    let a = cn(
      s2(En),
      pn(
        i,
        `in vec3 normal; in vec4 aM; out vec3 vW,vN; out vec4 vM; void main(){ vW=position; vN=normal; vM=aM; ${s} }`,
        O0 +
          `in vec3 vW,vN; in vec4 vM;
   void main(){ float d=length(vW-uCamP); vec3 N=normalize(vN); float n1=texture(tNo,vW.xz*.031).r,n2=texture(tNo,vW.xz*.17).g,n3=texture(tNo,vW.xz*.93).g,n4=texture(tNo,vec2(vW.x+vW.z,vW.y*2.4)*.12).r; float slope=1.-N.y; float near=smoothstep(60.,12.,d);
    vec2 e=vec2(.011,0.); vec2 gx=vec2(texture(tNo,vW.xz*.23+e.xy).g-texture(tNo,vW.xz*.23-e.xy).g,texture(tNo,vW.xz*.23+e.yx).g-texture(tNo,vW.xz*.23-e.yx).g); N=normalize(N+vec3(-gx.x,0.,-gx.y)*(.5+1.6*smoothstep(.15,.5,slope)));
    float g=gust(vW.xz);
    vec3 grass=mix(vec3(.030,.058,.016),vec3(.082,.105,.030),n1*.6+n2*.4); grass=mix(grass,vec3(.165,.142,.062),smoothstep(.5,.9,n2*.5+n1*.6)*.5); grass*=mix(1.,.62,smoothstep(26.,17.,d)); grass*=.75+.5*n3; grass*=1.+(.55*g-.2)*(1.-.0*near); 
    vec3 fl=mix(vec3(.018,.042,.012),vec3(.055,.095,.022),smoothstep(.3,.8,texture(tNo,vW.xz*.42).b)); vec3 c=mix(grass,fl,smoothstep(.25,.75,vM.z)*.9);
    // garden terraces: each level its own crop
    float gm=max(vM.y,vM.w*.9); if(gm>.02){ float lv=floor(vW.y/.42+.02); float ft=fract(vW.y/.42+.02); float row=sin((vW.x*.8+vW.z*1.3)*9.+lv*2.)*.5+.5; float k=h11(lv*3.1+floor((vW.x*.32+vW.z*.21))*7.7); vec3 crop=k<.22?vec3(.36,.30,.07):k<.42?vec3(.10,.22,.035):k<.6?vec3(.21,.27,.05):k<.72?vec3(.28,.12,.22):k<.84?vec3(.42,.26,.10):vec3(.07,.15,.05); crop*=mix(.75,1.15,row*smoothstep(60.,25.,d)+.5*smoothstep(25.,60.,d)); vec3 wall=vec3(.52,.47,.38)*(.7+.5*n3); crop=mix(crop,wall,smoothstep(.26,.44,slope)); crop=mix(crop,vec3(.07,.12,.03),smoothstep(.62,.35,n3)*smoothstep(.2,.4,slope)*.7); c=mix(c,crop,smoothstep(.1,.5,gm)*step(.34,vW.y)); }
    vec3 rock=mix(vec3(.20,.18,.16),vec3(.40,.36,.30),n4*.6+n2*.4); rock*=.75+.4*smoothstep(.2,.8,texture(tNo,vec2(vW.x*.2+vW.z*.2,vW.y*1.1)).g); c=mix(c,rock,smoothstep(.34+.14*smoothstep(90.,70.,d),.56+.12*smoothstep(90.,70.,d),slope+(n2-.5)*.22)*(1.-vM.y*.8)*(1.-vM.w*.85)); float far=smoothstep(60.,85.,d); vec3 fr2=mix(vec3(.030,.060,.030),vec3(.075,.10,.045),n2); c=mix(c,fr2,far*smoothstep(13.,6.,vW.y+(n1-.5)*7.+slope*7.)*.9); float hi=smoothstep(12.,19.,vW.y+(n1-.5)*8.); c=mix(c,rock*1.15,hi*.75); float sn=smoothstep(14.,19.,vW.y+(n2-.5)*9.-slope*8.)*far; c=mix(c,vec3(.78,.82,.88),sn); 
    vec3 pave=vec3(.60,.50,.36)*(.8+.3*n3); c=mix(c,pave,smoothstep(.3,.8,vM.w)*smoothstep(.3,.5,slope)*.35*step(.3,vW.y));
    float shore=vW.y+(n2-.5)*.22; vec3 sand=vec3(.60,.49,.33)*(.8+.3*n3); c=mix(sand,c,smoothstep(.16,.42,shore)); c=mix(c*.55,c,smoothstep(-.03,.14,shore));
    c=mix(c,vec3(.55,.45,.31)*(.75+.4*n3),smoothstep(.19,.10,vM.x+(n3-.5)*.06)*smoothstep(45.,30.,d));
    vec4 b=baked(vW.xz); float sh=shadow(vW,.10); float ao=mix(1.,b.g,.9); vec3 V=normalize(uCamP-vW); float gr=1.-smoothstep(.3,.5,slope);
    vec3 col=c*(sunC()*max(dot(N,uSunL),0.)*1.1*sh+ambient(N)*ao); col+=c*vec3(1.2,1.1,.4)*sunC()*pow(sat(dot(-V,uSunL)*.5+.5),5.)*.35*sh*gr; fin(col,vW); }`,
      ),
      10,
    );
  (t.add(a),
    (o.land = a),
    (o.landLo = cn(s2(En, 200, 240), a.material, 10)),
    (o.landLo.visible = !1),
    t.add(o.landLo));
  let r = new Rn();
  (r.tube([0, -0.1, 0], [0, 0.4, 0], 0.07, 0.045, 4, [0, 0, 1, 0]),
    r.blob(0, 0.62, 0, 0.4, 0.36, 0.4, 1, [0, 0, 0, 0], 0.12, 1),
    r.blob(0.22, 0.5, 0.1, 0.28, 0.25, 0.28, 1, [0, 0, 0, 0.3], 0.14, 2),
    r.blob(-0.2, 0.54, -0.06, 0.3, 0.27, 0.3, 1, [0, 0, 0, 0.6], 0.14, 3),
    r.blob(0.02, 0.86, 0.02, 0.25, 0.22, 0.25, 1, [0, 0, 0, 0.9], 0.14, 4));
  let l = new Rn();
  (l.tube([0, -0.1, 0], [0, 0.2, 0], 0.04, 0.035, 4, [0, 0, 1, 0]),
    l.blob(0, 0.78, 0, 0.17, 0.68, 0.17, 1, [0, 0, 0, 0], 0.1, 5),
    l.blob(0, 0.5, 0, 0.2, 0.42, 0.2, 1, [0, 0, 0, 0.5], 0.12, 6));
  let c = [[], []],
    u = (M, w, E, T) => {
      let _ = En(M, w);
      c[T].push(M, _, w, E, n(), n());
    };
  for (let M = 0, w = 0; M < 6e4 && w < 4300; M++) {
    let E = 24 + 100 * Math.pow(n(), 0.8),
      T = (n() * 2 - 1) * E * 0.72,
      _ = ho.z - E;
    if (Math.hypot(T - 9.3, _ + 10) < 1) continue;
    let R = En(T, _);
    n() > a2(T, _, R) ||
      Math.abs(En(T + 0.4, _) - R) + Math.abs(En(T, _ + 0.4) - R) > 1.15 ||
      (u(T, _, (0.75 + n() * 0.75) * (1 + E * 0.003), n() < 0.13 ? 1 : 0), w++);
  }
  for (let M = 0; M < 620; M++) {
    let w = K(3, 32, n()),
      E = K(-44, -27, n());
    En(w, E) > 0.5 && Tc(w, E) > 0.2 && u(w, E, 0.35 + n() * 0.45, n() < 0.45 ? 1 : 0);
  }
  for (let M = 0; M < 240; M++) {
    let w = K(-34, -10, n()),
      E = K(-34, 2, n());
    En(w, E) > 0.5 && Mh(w, E) > 0.35 && u(w, E, 0.3 + n() * 0.3, n() < 0.3 ? 1 : 0);
  }
  for (let M = 0; M < 40; M++) {
    let w = n() * Ve,
      E = 3.6 * Math.sqrt(n()),
      T = 9.3 + Math.cos(w) * E,
      _ = -10 + Math.sin(w) * E * 0.75;
    En(T, _) > 0.5 && u(T, _, 0.45 + n() * 0.5, n() < 0.4 ? 1 : 0);
  }
  let f = pn(
    i,
    `in vec3 normal; in vec4 aG; in vec4 iP; in vec2 iA; out vec3 vW,vN,vL; out vec3 vA; void main(){ float a=iA.x*6.283; float c=cos(a),s=sin(a); vec3 p=position*vec3(1.+.25*(iA.y-.5),1.,1.+.25*(.5-iA.y)); vec3 q=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)*iP.w; vec3 n=vec3(normal.x*c-normal.z*s,normal.y,normal.x*s+normal.z*c); vW=iP.xyz+q; float g=gust(iP.xz); float sw=(g*.16+.05*sin(uT*1.7+iA.x*20.))*uWind*q.y; vW+=vec3(-.95,0.,.3)*sw; vW+=n*.02*sin(uT*4.+dot(vW,vec3(9.)))*uWind*(1.-aG.z); vN=n; vL=position; vA=vec3(iA,aG.z); ${s} }`,
    O0 +
      `in vec3 vW,vN,vL,vA; void main(){ vec3 N=normalize(vN); if(vA.z>.5){ fin(vec3(.10,.075,.05)*(ambient(N)+sunC()*.3*sat(dot(N,uSunL))),vW); return; } vec3 aN=abs(N); vec2 tu=aN.y>.75?vW.xz:aN.x>aN.z?vW.zy:vW.xy; float n=texture(tNo,tu*.58+vA.xy).b; float n2=texture(tNo,tu*.35+vA.yx).g; vec3 V=normalize(uCamP-vW); float rim=sat(dot(N,V)); if(uMode<.5&&rim<.34&&n>.35+rim*1.4) discard; N=normalize(N+(vec3(n,n2,n)-.5)*.9);
     vec3 alb=mix(vec3(.026,.056,.020),vec3(.098,.122,.036),vA.x*vA.x); alb=mix(alb,vec3(.085,.105,.066),smoothstep(.45,.6,vA.y)*.65); alb=mix(alb,vec3(.15,.125,.045),smoothstep(.84,.95,vA.y)*.7); alb=mix(alb,vec3(.15,.085,.035),smoothstep(.962,.97,vA.x)*.7); alb*=.55+.8*n2; alb*=mix(1.35,.55,smoothstep(.1,.62,n)); float ao=mix(.35,1.,smoothstep(.15,.95,vL.y))*mix(1.,.6,smoothstep(.2,.6,n)); float sh=shadow(vW+vec3(0.,.12,0.),.35); fin(foliage(alb,N,vW,mix(.12,1.,sh),ao),vW); }`,
    { side: THREE.DoubleSide },
  );
  c.forEach((M, w) => {
    let E = M.length / 6,
      T = new Float32Array(E * 4),
      _ = new Float32Array(E * 2);
    for (let L = 0; L < E; L++)
      (T.set(M.slice(L * 6, L * 6 + 4), L * 4), _.set(M.slice(L * 6 + 4, L * 6 + 6), L * 2));
    let R = cn(Gn((w ? l : r).weld(), E, { iP: [T, 4], iA: [_, 2] }), f, 6);
    (t.add(R), (o.trees = o.trees || []).push(R));
  });
}

export function buildSettlement(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  let h = new Rn();
  (h.box(-0.5, -1.2, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]),
    h.box(-0.53, 0.94, -0.53, 0.53, 1.03, 0.53, [1, 0, 0, 0], !0));
  let d = new Rn();
  (d.box(-0.5, -1.2, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]),
    d.tri([-0.56, 0.98, 0.56], [0.56, 0.98, 0.56], [0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([-0.56, 0.98, 0.56], [0.18, 1.42, 0], [-0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([0.56, 0.98, 0.56], [0.56, 0.98, -0.56], [0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([0.56, 0.98, -0.56], [-0.56, 0.98, -0.56], [-0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([0.56, 0.98, -0.56], [-0.18, 1.42, 0], [0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([-0.56, 0.98, -0.56], [-0.56, 0.98, 0.56], [-0.18, 1.42, 0], [1, 0, 0, 0]));
  let p = new Rn();
  (p.box(-0.5, -1.2, -0.5, 0.5, 0.8, 0.5, [0, 0, 0, 0]), p.blob(0, 0.8, 0, 0.5, 0.55, 0.5, 2, [1, 0, 0, 0]));
  let x = [[], [], []],
    v = new Set(),
    m = (M, w, E, T, _, R = 0) => {
      let L = En(M, w);
      x[T].push(M, L - R, w, _, E[0], E[1], E[2], n());
    };
  o.houses = [];
  let g = 0.62;
  for (let M = 0; M < 62; M++)
    for (let w = 0; w < 36; w++) {
      let E = 1.5 + M * g + (n() - 0.5) * 0.18,
        T = -46 + w * g + (n() - 0.5) * 0.18,
        _ = En(E, T),
        R = Tc(E, T);
      if (_ < 0.42 || n() > R * 1.05 - 0.12 || Yi(E * 0.35, T * 0.35 + 30, 2) > 0.24) continue;
      let L = En(E + 0.5, T) - En(E - 0.5, T);
      if (En(E, T + 0.5) - En(E, T - 0.5) > 0.5) continue;
      let P = Math.atan2(-L, 1.5) * 0.6 + (n() - 0.5) * 0.12,
        C = n() < 0.34 ? 1 : n() < 0.045 ? 2 : 0,
        A = 0.36 + n() * 0.26,
        N = 0.2 + n() * n() * 0.3 + (n() < 0.03 ? 0.5 : 0);
      (m(E, T, [A, N, 0.34 + n() * 0.18], C, P),
        o.houses.push([E, _, T, A, N]),
        C === 0 &&
          n() < 0.3 &&
          x[0].push(E + (n() - 0.5) * 0.12, _ + N, T - 0.04, P, A * 0.5, N * 0.4 + 0.08, 0.2, n()));
    }
  for (let [M, w, E, T] of [
    [24, 4, 7, 46],
    [9.3, -10, 2.6, 22],
    [-18, -6, 5, 34],
    [-26, -18, 8, 40],
    [31, -14, 7, 40],
  ])
    for (let _ = 0; _ < T; _++) {
      let R = n() * Ve,
        L = E * Math.sqrt(n()),
        k = M + Math.cos(R) * L,
        P = w + Math.sin(R) * L * 0.8,
        C = En(k, P);
      C < 0.4 ||
        C > 6 ||
        (m(k, P, [0.34 + n() * 0.2, 0.26 + n() * 0.25, 0.34], n() < 0.55 ? 1 : 0, (n() - 0.5) * 0.6),
        o.houses.push([k, C, P, 0.45, 0.4]));
    }
  let b = pn(
    i,
    `in vec3 normal; in vec4 aG; in vec4 iP,iS; out vec3 vW,vN,vL,vS; out vec2 vA; void main(){ float c=cos(iP.w),s=sin(iP.w); vec3 p=position*iS.xyz; vec3 n=normalize(normal/iS.xyz); vW=iP.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vN=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c); vL=p; vS=normal; vA=vec2(aG.x,iS.w); ${s} }`,
    `in vec3 vW,vN,vL,vS; in vec2 vA; void main(){ vec3 N=normalize(vN); vec3 alb=vA.y<.55?vec3(.80,.77,.70):vA.y<.72?vec3(.78,.64,.46):vA.y<.86?vec3(.74,.55,.47):vec3(.66,.70,.70); if(vA.x>.5||N.y>.6) alb=vec3(.90,.89,.86); else { float u=(abs(vS.x)>.5?vL.z:vL.x); vec2 w=vec2(u*8.+vA.y*3.,vL.y*6.6); vec2 f=abs(fract(w)-.5); float win=smoothstep(.26,.18,f.x)*smoothstep(.36,.28,f.y)*step(.06,vL.y); float aw=clamp(length(fwidth(w))*1.2,0.,1.); win=mix(win,.22,smoothstep(.4,1.,aw)); vec3 gl=mix(vec3(.10,.13,.16),vec3(.16,.30,.36),step(.5,h11(floor(w.x)+vA.y*31.))); alb=mix(alb,gl,win*.8); }
     float ao=baked(vW.xz).g; float sh=shadow(vW+N*.05,.12); float gnd=smoothstep(-.1,.35,vL.y); vec3 c=alb*(sunC()*max(dot(N,uSunL),0.)*sh+ambient(N)*mix(.55,1.,gnd)+vec3(.30,.23,.14)*(1.-sat(N.y))*.95+vec3(1.25,.92,.56)*.46*sat(dot(N,normalize(vec3(.62,.30,.72))))); fin(c,vW); }`,
  );
  [h, d, p].forEach((M, w) => {
    let E = x[w],
      T = E.length / 8;
    if (!T) return;
    let _ = new Float32Array(T * 4),
      R = new Float32Array(T * 4);
    for (let L = 0; L < T; L++)
      (_.set(E.slice(L * 8, L * 8 + 4), L * 4), R.set(E.slice(L * 8 + 4, L * 8 + 8), L * 4));
    t.add(cn(Gn(M.build(), T, { iP: [_, 4], iS: [R, 4] }), b, 5));
  });
}

export function buildRoads(i: GfxContext, t: THREE.Scene, n: Rng, o: WorldParts): void {
  const s = WORLD_POSITION;
  let y = new Rn(),
    S = (M, w, E, T, _, R) => {
      let k = (H, Y, q, st) => {
          for (let ct = 0; ct <= 200; ct++) {
            let V = ct / 200,
              ft = K(H, q, V),
              nt = K(Y, st, V);
            if (En(ft, nt) < 0.55) return [ft, nt];
          }
          return [q, st];
        },
        [P, C] = k(M, w, E, T),
        [A, N] = k(E, T, M, w),
        G = Math.hypot(A - P, N - C);
      if (G < 1) return;
      let B = (-(N - C) / G) * 0.16,
        ot = ((A - P) / G) * 0.16,
        ut = 40,
        lt = (H) => 0.62 + _ * 4 * H * (1 - H),
        Z = (H, Y, q = 0) => [K(P, A, H) + B * Y, lt(H) + q, K(C, N, H) + ot * Y];
      for (let H = 0; H < ut; H++) {
        let Y = H / ut,
          q = (H + 1) / ut;
        (y.quad(Z(Y, -1), Z(Y, 1), Z(q, 1), Z(q, -1), [0, 0, 0, 0]),
          y.quad(Z(Y, 1), Z(Y, -1), Z(q, -1), Z(q, 1), [0, 0, 0, 0]));
        for (let st of [-1, 1])
          (y.quad(Z(Y, st, -0.07), Z(q, st, -0.07), Z(q, st, 0.1), Z(Y, st, 0.1), [0, 0, 0, 0]),
            y.quad(Z(q, st, -0.07), Z(Y, st, -0.07), Z(Y, st, 0.1), Z(q, st, 0.1), [0, 0, 0, 0]));
      }
      if (R) {
        let H = R,
          Y = [0.24, 0.76],
          q = (ct) => {
            if (ct < 0.24) return K(lt(ct) + 0.1, lt(0.24) + H, (ct / 0.24) ** 1.5);
            if (ct > 0.76) return K(lt(ct) + 0.1, lt(0.76) + H, ((1 - ct) / 0.24) ** 1.5);
            let V = (ct - 0.5) / 0.26;
            return K(lt(0.5) + 0.25, lt(0.24) + H, V * V);
          };
        for (let ct of Y)
          for (let V of [-1, 1]) {
            let ft = Z(ct, V * 1.15);
            y.tube(
              [ft[0], -2, ft[2]],
              [ft[0] - B * V * 0.6, lt(ct) + H, ft[2] - ot * V * 0.6],
              0.1,
              0.05,
              5,
              [0, 0, 0, 0],
            );
          }
        let st = 48;
        for (let ct = 0; ct < st; ct++) {
          let V = ct / st,
            ft = (ct + 1) / st;
          for (let nt of [-1, 1]) {
            let Mt = Z(V, nt),
              Et = Z(ft, nt);
            (y.tube([Mt[0], q(V), Mt[2]], [Et[0], q(ft), Et[2]], 0.024, 0.024, 3, [0, 0, 0, 0]),
              ct % 2 === 0 &&
                y.tube([Mt[0], q(V), Mt[2]], [Mt[0], lt(V), Mt[2]], 0.011, 0.011, 3, [0, 0, 0, 0]));
          }
        }
      } else
        for (let Y = 0; Y < 5; Y++) {
          let q = Y / 5,
            st = (Y + 1) / 5,
            ct = 8;
          for (let V = 0; V < ct; V++) {
            let ft = V / ct,
              nt = (V + 1) / ct,
              Mt = -0.05 + (lt(K(q, st, ft)) - 0.1 + 0.05) * Math.sqrt(Math.max(0, 1 - (2 * ft - 1) ** 2)),
              Et = -0.05 + (lt(K(q, st, nt)) - 0.1 + 0.05) * Math.sqrt(Math.max(0, 1 - (2 * nt - 1) ** 2));
            for (let at of [-1, 1]) {
              let rt = Z(K(q, st, ft), at),
                U = Z(K(q, st, nt), at),
                j = [rt[0], Mt, rt[2]],
                J = [U[0], Et, U[2]];
              (y.quad(j, J, U, rt, [0, 0, 0, 0]), y.quad(J, j, rt, U, [0, 0, 0, 0]));
            }
          }
        }
    };
  (S(9.3, -10, 22, -6, 0.55, 0),
    S(5, -42, -9, -27, 1, 3.2),
    S(-9, -27, -20, -22, 0.8, 2.4),
    t.add(
      cn(
        y.build(),
        pn(
          i,
          `in vec3 normal; out vec3 vW,vN; void main(){ vW=position; vN=normal; ${s} }`,
          "in vec3 vW,vN; void main(){ vec3 N=normalize(vN); vec3 c=vec3(.84,.82,.78)*(sunC()*max(dot(N,uSunL),0.)*shadow(vW+vec3(0.,.1,0.),.2)+ambient(N)+vec3(.12,.1,.06)); fin(c,vW); }",
          { side: THREE.DoubleSide },
        ),
        5,
      ),
    ));
}
