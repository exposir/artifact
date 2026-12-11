/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx 与同目录 terrain/terrainNoise/materials/geometry/white。
 * [OUTPUT]: 提供 Ub 白色城市、平台、海面、玻璃与远景结构构建器。
 * [POS]: 11-futures 的城市几何层；生成两套世界共享的白色建筑群。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, K, Ve, ze } from "../../engine/math";
import { Bn, Fe } from "../../engine/gfx";
import { Rn } from "./geometry";
import { Sh } from "./terrain";
import { ho, xi, Yi } from "./terrainNoise";
import { cn, Gn, pn } from "./materials";
import { WORLD_POSITION, Ur, type Rng, type WorldParts } from "./environmentCommon";
import { Ps } from "./white";

function Ub(i, t, e) {
  let n = "gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);",
    o = ze(7),
    s = [],
    a = (y, S) => Sh(y, S),
    r = (y, S, M, w) => {
      let E = M * 0.5625,
        T = Math.max(6, ho.z - S),
        _ = Math.hypot(y, T);
      if (Math.abs(y) - M > T * 0.98 + 4) return;
      let R = 99,
        L = -99,
        k = 0,
        P = 0;
      for (let Z = 0; Z <= 4; Z++)
        for (let H = 0; H <= 4; H++) {
          let Y = a(y + (Z / 4 - 0.5) * M, S + (H / 4 - 0.5) * E);
          ((R = Math.min(R, Y)), (L = Math.max(L, Y)), (k += Y), P++);
        }
      if (L < -4) return;
      let C = Math.max(0.42, _ * 0.021),
        A = _ * 0.15,
        N = (L - R) / M,
        G = Yi(y * 0.07 + 3, S * 0.07, 2);
      if ((N > 0.42 || M > A || (N > 0.16 && M > A * 0.5) || (G > 0.02 && M > A * 0.42)) && M > C * 1.9) {
        for (let H = 0; H < 2; H++)
          for (let Y = 0; Y < 2; Y++)
            r(y + ((H + 0.5) / 2 - 0.5) * M, S + ((Y + 0.5) / 2 - 0.5) * E, M / 2, w + 1);
        return;
      }
      let ot = Math.hypot(y - xi.x, (S - xi.z) * 1.2),
        ut =
          _ < 22 ? Math.max(0.1, M * 0.09) : Math.max(0.16, Math.pow(2, Math.round(Math.log2(_ * 0.0135)))),
        lt = Math.round(((k / P) * 0.6 + L * 0.4) / ut) * ut;
      (ot < 3.6 && S > 16.5 && (lt = Math.min(lt, 4.4)), !(lt < -3.4) && s.push(y, lt, S, M, E, o(), w));
    };
  for (let y = -7; y <= 7; y++) for (let S = 0; S < 23; S++) r(y * 16, 33 - S * 9, 16, 0);
  let l = s.length / 7,
    c = new Float32Array(l * 4),
    u = new Float32Array(l * 4);
  for (let y = 0; y < l; y++)
    (c.set([s[y * 7], s[y * 7 + 1], s[y * 7 + 2], s[y * 7 + 5]], y * 4),
      u.set([s[y * 7 + 3], s[y * 7 + 4], s[y * 7 + 6], 0], y * 4));
  let f = new Rn();
  f.box(-0.5, -1, -0.5, 0.5, 0, 0.5, [0, 0, 0, 0], !0);
  let h = f.build(),
    p = pn(
      i,
      "in vec3 normal; in vec4 iP,iS; out vec3 vW,vN,vL; out vec4 vS; float lift(vec2 c){ float a=dot(c,vec2(.085,.052))-uTime*.16; float p=pow(.5+.5*sin(a),10.); float b=pow(.5+.5*sin(dot(c,vec2(-.041,.066))-uTime*.11+2.),14.); return p+b*.8; }" +
        `void main(){ float gap=.018*iS.x; float lf=(uMode>.5?0.:lift(iP.xz))*iS.x*.16; vec2 hs=vec2(iS.x,iS.y)-gap; float dep=3.2+iS.x*.3; vL=vec3(position.x*iS.x,position.y*dep,position.z*iS.y); vW=vec3(iP.x+position.x*hs.x,iP.y+lf+position.y*dep,iP.z+position.z*hs.y); vN=normal; vS=vec4(iS.xy,iP.w,lf); ${n} }`,
      Ps +
        `in vec3 vW,vN,vL; in vec4 vS; float ln(float x,float w){ float a=fwidth(x); return smoothstep(w+a,w,abs(fract(x-.5)-.5)/1.)*smoothstep(.5,.15,a); }
    void main(){ vec3 N=vN; vec4 b=baked(vW.xz); float d=length(vW-uCamP); vec3 alb=vec3(.93,.94,.935)*(.965+.035*vS.z); float ao=mix(.30,1.,b.g*b.g); float sh; float lit=0.;
     if(N.y>.5){ sh=shadow(vW+vec3(0.,.06,0.),.09); vec2 e=vS.xy*.5-abs(vL.xz); float ed=min(e.x,e.y); float aa=max(fwidth(ed),1e-4); float lip=smoothstep(.022*vS.x+aa,.022*vS.x-aa,ed); float g=0.; float sc=1.; vec2 q=vL.xz/vS.xy; for(int i=1;i<4;i++){ sc*=i==1?4.:4.; vec2 f=q*sc; vec2 w=fwidth(f); vec2 l=smoothstep(vec2(.05)+w,vec2(.05),abs(fract(f-.5)-.5))*smoothstep(.45,.1,max(w.x,w.y)); float on=step(.35,fract(vS.z*7.3+float(i)*.37)); g=max(g,max(l.x,l.y)*on*(.5/float(i))); } alb*=1.-.20*g; 
       // heliostats: every cell tilts together, so the glint walks over the hills
       float w=dot(vW.xz,vec2(.085,.052))-uTime*.16; vec2 cell=floor(q*4.); float tl=sin(w*1.0+cell.x*.0)*.10; N=normalize(N+vec3(tl*.35,0.,tl)); alb=mix(alb,vec3(1.),lip*.8); lit=lip*.07; vec3 c=white(N,vW,sh,ao,alb); c+=vec3(.86,.94,1.)*lit*.35; fin(c,vW); return; }
     float y=-vL.y; float st=.085; float f=y/st; float aw=fwidth(f); float seam=smoothstep(.16+aw,.14,abs(fract(f)-.5)*-1.+.5)*smoothstep(.9,.25,aw); float under=smoothstep(.0,.5,y); sh=shadow(vW+N*.12,.12); ao*=mix(1.,.42,smoothstep(.0,.8,y)); alb*=1.-.28*seam; vec3 c=white(N,vW,sh,ao,alb); float row=floor(f); float run=fract(row*.137+vS.z*.5-uTime*.05+ (abs(N.x)>.5?vL.z:vL.x)/vS.x*.5); c+=vec3(.78,.90,1.)*seam*smoothstep(.0,.06,run)*smoothstep(.16,.06,run)*.30*smoothstep(70.,20.,d); fin(c,vW); }`,
    ),
    x = cn(Gn(h, l, { iP: [c, 4], iS: [u, 4] }), p, 10);
  t.add(x);
  let v =
      "float lift(vec2 c){ float a=dot(c,vec2(.085,.052))-uTime*.16; float p=pow(.5+.5*sin(a),10.); float b=pow(.5+.5*sin(dot(c,vec2(-.041,.066))-uTime*.11+2.),14.); return p+b*.8; }",
    m =
      Ps +
      "in vec3 vW,vN,vL; void main(){ float sh=shadow(vW+vN*.05,.05); float ao=mix(.50,1.,smoothstep(.0,.8,vL.y)); vec3 c=white(vN,vW,mix(sh,1.,.12),ao,vec3(.95)); fin(c,vW); }",
    g = new Rn();
  g.box(-0.5, 0, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]);
  let b = g.build();
  {
    let y = [],
      S = [];
    for (let T = 0; T < l; T++) {
      let _ = s[T * 7],
        R = s[T * 7 + 1],
        L = s[T * 7 + 2],
        k = s[T * 7 + 3],
        P = k * 0.5625,
        C = Math.hypot(_, ho.z - L);
      if (R < -0.6 || C > 118) continue;
      let A = C > 74 ? 2 : 1,
        N = 0.92 * A,
        G = 0.8 * A;
      for (let B = Math.ceil((_ - k / 2) / N); B * N < _ + k / 2; B++)
        for (let ot = Math.ceil((L - P / 2) / G); ot * G < L + P / 2; ot++) {
          let ut = B * N,
            lt = ot * G;
          (Math.abs(ut - xi.x) < 3.75 && Math.abs(lt - xi.z) < 2.4) ||
            (L > 24.6 && Math.abs(ut) < 9 && lt > 27.4) ||
            (y.push(ut, R, lt, A), S.push(_, L, k, 0));
        }
    }
    let E = y.length / 4;
    (t.add(
      cn(
        Gn(b, E, { iA: [new Float32Array(y), 4], iB: [new Float32Array(S), 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA,iB; out vec3 vW,vN,vL; ${v} void main(){ float lf=(uMode>.5?0.:lift(iB.xy))*iB.z*.16; float s=mix(1.,1.5,step(1.5,iA.w)); vL=position; vW=iA.xyz+vec3(position.x*.205*s,position.y*.364*s+lf-.005,position.z*.032*s); vN=normal; ${n} }`,
          m,
        ),
        4,
      ),
    ),
      (e.stones = E));
  }
  {
    let y = [];
    for (let _ = -12; _ <= 12; _++)
      for (let R = -62; R <= 12; R++) {
        let L = _ * 1.84,
          k = R * 1.035,
          P = -9;
        for (let [A, N] of [
          [0, 0],
          [0.9, 0],
          [-0.9, 0],
          [0, 0.5],
          [0, -0.5],
        ])
          P = Math.max(P, Sh(L + A, k + N));
        if (P > -0.95 || k > 9 || Math.abs(L) > 20) continue;
        let C = (9 - k) / 72 + 0.006 * Yi(L * 0.21, k * 0.21, 2) + 0.0035 * Math.abs(L - 2);
        y.push(L, k, C, o());
      }
    let w = y.length / 4,
      E = "float up(float d){ return smoothstep(0.,1.,(uTime*.0043+.30-iA.z)*9.+d); }";
    t.add(
      cn(
        Gn(h, w, { iA: [new Float32Array(y), 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN; out vec2 vL; ${E} void main(){ float k=up(0.); float y=mix(-2.4,-.46,k); vW=vec3(iA.x+position.x*${(1.84 * 0.955).toFixed(3)},y+position.y*1.6,iA.y+position.z*${(1.035 * 0.925).toFixed(3)}); vN=normal; vL=vec2(k,position.y); ${n} }`,
          Ps +
            "in vec3 vW,vN; in vec2 vL; void main(){ if(uMode>.5||vW.y<-1.6) discard; float wet=smoothstep(.95,.5,vL.x); vec3 c=white(vN,vW,shadow(vW,.15),vN.y>.5?1.:mix(1.,.35,smoothstep(0.,-.3,vL.y)),vec3(.93)*(1.-.35*wet)); fin(c,vW); }",
        ),
        7,
      ),
    );
    let T = new Float32Array(w * 8);
    for (let _ = 0; _ < w; _++)
      for (let R = 0; R < 2; R++)
        T.set([y[_ * 4] + (R - 0.5) * 0.92, y[_ * 4 + 1], y[_ * 4 + 2], y[_ * 4 + 3]], (_ * 2 + R) * 4);
    (t.add(
      cn(
        Gn(b, w * 2, { iA: [T, 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN,vL; ${E} void main(){ float k=up(-.75); k=k*k*(3.-2.*k); vL=position; float y=mix(-2.4,-.46,up(0.)); vW=vec3(iA.x+position.x*.205,y+(position.y-1.+k)*.364,iA.y+position.z*.032); vN=normal; ${n} }`,
          m.replace("void main(){", "void main(){ if(uMode>.5||vW.y<-.9) discard;"),
        ),
        7,
      ),
    ),
      t.add(
        cn(
          Gn(h, w, { iA: [new Float32Array(y), 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iA; out vec3 vW,vN; void main(){ float q=clamp((uTime*.0043+.30-iA.z)*8.5+1.04,0.,1.); float e=q*q*(3.-2.*q); float s=smoothstep(0.,.10,q)*step(q,.999); float y=mix(11.,-.40,pow(e,.85)); float an=(1.-smoothstep(.25,.97,e))*1.25; float ca=cos(an),sa=sin(an); vec3 pp=position*vec3(${(1.84 * 0.86).toFixed(3)},.04,${(1.84 * 0.86 * 0.5625).toFixed(3)})*s; vW=vec3(iA.x,y,iA.y)+vec3(pp.x,pp.y*ca-pp.z*sa,pp.y*sa+pp.z*ca); vN=vec3(normal.x,normal.y*ca-normal.z*sa,normal.y*sa+normal.z*ca); ${n} }`,
            Ps +
              "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 N=normalize(vN); fin(white(N,vW,1.,1.,vec3(.96))+sunC()*vec3(.90,.97,1.)*(.10+.16*sat(dot(-N,uSunL))),vW); }",
          ),
          7,
        ),
      ),
      (e.sea = w));
  }
  {
    let y = [],
      S = [];
    for (let E = 0; E < l; E++) {
      let T = s[E * 7],
        _ = s[E * 7 + 1],
        R = s[E * 7 + 2],
        L = s[E * 7 + 3],
        k = Math.hypot(T - xi.x, R - xi.z);
      if (_ < -0.4 || R > -8 || Yi(T * 0.06 + 5, R * 0.06 + 2, 2) < 0.06) continue;
      let C = L > 2.2 ? 3 : L > 1.1 ? 2 : 1;
      for (let A = 0; A < C; A++)
        for (let N = 0; N < C; N++)
          (y.push(T + ((A + 0.5) / C - 0.5) * L, _, R + ((N + 0.5) / C - 0.5) * L * 0.5625, (L / C) * 0.74),
            S.push(T, R, L, 0));
    }
    let M = y.length / 4,
      w = new Rn();
    (w.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, [0, 0, 0, 0], !0),
      w.box(-0.02, -1, -0.02, 0.02, 0, 0.02, [1, 0, 0, 0]),
      t.add(
        cn(
          Gn(w.build(), M, { iA: [new Float32Array(y), 4], iB: [new Float32Array(S), 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 aG,iA,iB; out vec3 vW,vN; out vec2 vL; float lift(vec2 c){ float a=dot(c,vec2(.085,.052))-uTime*.16; float p=pow(.5+.5*sin(a),10.); float b=pow(.5+.5*sin(dot(c,vec2(-.041,.066))-uTime*.11+2.),14.); return p+b*.8; } void main(){ float w=dot(iA.xz,vec2(.060,.034))-uTime*.30; float an=.22+.62*sin(w); float c=cos(an),s=sin(an); float lf=(uMode>.5?0.:lift(iB.xy))*iB.z*.16; vec3 p; vec3 nn=normal; if(aG.x<.5){ p=position*vec3(iA.w,.035*iA.w+.008,iA.w*.5625); p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c); nn=vec3(normal.x,normal.y*c-normal.z*s,normal.y*s+normal.z*c); } else { p=position*vec3(iA.w,iA.w*.36,iA.w); } vW=iA.xyz+vec3(0.,iA.w*.36+lf,0.)+p; vN=nn; vL=vec2(aG.x,position.x); ${n} }`,
            Ps +
              "in vec3 vW,vN; in vec2 vL; void main(){ if(uMode>.5) discard; vec3 N=normalize(vN); vec3 c=white(N,vW,mix(.5,1.,shadow(vW+vec3(0.,.1,0.),.2)),1.,vL.x>.5?vec3(.6):vec3(.97)); vec3 V=normalize(uCamP-vW); if(vL.x<.5){ float g=pow(sat(dot(reflect(-V,N),normalize(uSunL+vec3(-.3,.1,.2)))),24.); c+=sunC()*g*.22; } fin(c,vW); }",
          ),
          6,
        ),
      ),
      (e.coll = M));
  }
  {
    let y = new Set(),
      S = [],
      M = 0.82,
      w = 0.62;
    for (let [R, , L, , k] of e.houses) {
      let P = Math.round(R / M),
        C = Math.round(L / w),
        A = P + "," + C;
      if (y.has(A)) continue;
      y.add(A);
      let N = P * M,
        G = C * w,
        B = Sh(N, G);
      B < 0.1 || S.push(N, B, G, ((P * 31 + C * 17) % 7) / 7);
    }
    let E = S.length / 4,
      T = new Float32Array(S),
      _ = new Rn();
    (_.box(-0.5, -0.8, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]),
      t.add(
        cn(
          Gn(_.build(), E, { iP: [T, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iP; out vec3 vW,vN,vL; void main(){ float s=.62; vL=position; float lf=uMode>.5?0.:(.5+.5*sin(dot(iP.xz,vec2(.22,.31))-uTime*.22))*.28; vW=iP.xyz+position*vec3(s*1.0,s*.5625*1.55,.085)+vec3(0.,lf,0.); vN=normal; ${n} }`,
            Ps +
              "in vec3 vW,vN,vL; void main(){ float sh=shadow(vW+vec3(0.,.1,0.)+vN*.1,.15); float ao=mix(.6,1.,smoothstep(-.1,.8,vL.y)); vec3 c=white(vN,vW,sh,ao,vec3(.95,.955,.95)); float f=vL.y*9.; float aw=fwidth(f); float l=smoothstep(.14+aw,.12,abs(fract(f)-.5))*smoothstep(.8,.2,aw)*step(.5,vN.z); c*=1.-.12*l; c+=vec3(.8,.9,1.)*.05*l*pow(.5+.5*sin(vW.x*.7+vW.z*.4-uTime*.5),6.); fin(c,vW); }",
          ),
          6,
        ),
      ));
  }
  {
    let y = [],
      S = (R, L, k, P, C, A, N) => {
        let G = Math.floor((P - k) / C);
        for (let B = 0; B < G; B++) y.push(0, R, L, A, B * C, P - k, k, N);
      },
      M = (R, L, k, P, C, A, N, G = 0) => {
        let B = Math.floor((P - k) / C);
        for (let ot = 0; ot < B; ot++) y.push(R, L, G, A, ot * C, P - k, k, 100 + N);
      };
    for (let R = 0; R < 3; R++) S(0.9, -22 - R * 15, -70, 70, 2.4, 1.05, 0.75);
    for (let R = 0; R < 3; R++) S(6.2 + R * 0.75, -30, -80, 80, 2.6, 1.1, -0.75);
    for (let R = 0; R < 2; R++) S(13 + R * 1.6, -86, -150, 150, 4.2, 2.2, 0.6);
    for (let R = 0; R < 2; R++) M(2.4 + R * 7.4, -0.35, -130, 11, 3.6, 1.1, 0.5);
    for (let R = 0; R < 2; R++) M(-19 + R * 34, 8.2, -120, 30, 3.4, 1.3, -0.5);
    let w = y.length / 8,
      E = new Float32Array(w * 4),
      T = new Float32Array(w * 4);
    for (let R = 0; R < w; R++)
      (E.set(y.slice(R * 8, R * 8 + 4), R * 4), T.set(y.slice(R * 8 + 4, R * 8 + 8), R * 4));
    let _ = new Rn();
    (_.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, [0, 0, 0, 0], !0),
      t.add(
        cn(
          Gn(_.build(), w, { iA: [E, 4], iB: [T, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iA,iB; out vec3 vW,vN; void main(){ float alongZ=step(50.,iB.w); float v=iB.w-alongZ*100.; float s=iB.z+mod(iB.x+uTime*v,iB.y); vec3 c=alongZ>.5?vec3(iA.x,iA.y,s):vec3(s,iA.y,iA.z); vec3 p=position*vec3(iA.w,.03,iA.w*.5625); vW=c+p; vN=normal; ${n} }`,
            Ps +
              "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 c=white(vN,vW,shadow(vW,.2),1.,vec3(.96));  fin(c,vW); }",
          ),
          6,
        ),
      ));
  }
  {
    let y = new Rn(),
      S = 8,
      M = 4.5,
      w = 0.1,
      E = 0.1;
    (y.box(-S, M - w, -E, S, M, E, [0, 0, 0, 0], !0),
      y.box(-S, -M, -E, S, -M + w, E, [0, 0, 0, 0], !0),
      y.box(-S, -M, -E, -S + w, M, E, [0, 0, 0, 0], !0),
      y.box(S - w, -M, -E, S, M, E, [0, 0, 0, 0], !0));
    let T = [],
      _ = 6;
    for (let L = 0; L < _; L++) T.push(L * 20.25, 0, 0, 1);
    for (let L = 0; L < 5; L++) T.push(L * 24, 1, 0, 1.9);
    let R = new Float32Array(T);
    t.add(
      cn(
        Gn(y.build(), T.length / 4, { iA: [R, 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN; out float vF; void main(){ float L=iA.y<.5?121.5:120.; float s=mod(iA.x+uTime*(iA.y<.5?.8:.6),L); vec3 c=iA.y<.5?vec3(8.5,4.2,-122.+s):vec3(-58.+s,9.6,-64.); vec3 p=position; p.xy*=iA.w; vW=c+p; vN=normal; vF=iA.y<.5?smoothstep(-6.,-20.,c.z)*smoothstep(-122.,-104.,c.z):smoothstep(-58.,-48.,c.x)*smoothstep(62.,50.,c.x); ${n} }`,
          Ps +
            "in vec3 vW,vN; in float vF; void main(){ if(uMode>.5||vF<.01) discard; vec3 c=white(vN,vW,1.,1.,vec3(.98))+vec3(.05,.06,.07); if(uClip>.5&&vW.y<uSea-.02) discard; o=vec4(air(c,vW),vF); }",
          { transparent: !0 },
        ),
        71,
      ),
    );
  }
  {
    let y = new Rn();
    y.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, [0, 0, 0, 0], !0);
    let S = [];
    for (let E = 0; E < 150; E++) S.push(0, E, 0, 0);
    for (let E = 0; E < 4; E++) for (let T = 0; T < 64; T++) S.push(E + 1, T, 0, 0);
    let M = new Float32Array(S),
      w = [];
    for (let [E, T] of [
      [0.016, 92],
      [0.044, 130],
      [0.536, 190],
      [0.675, 150],
      [0.7, 118],
      [0.775, 170],
      [0.865, 140],
      [0.955, 120],
    ]) {
      let _ = (E * 2 - 1) * 0.543 * T,
        R = ho.z - T;
      for (let L = 0; L < 90; L++) w.push(_, L, R, T * 0.0085);
    }
    (t.add(
      cn(
        Gn(y.build(), w.length / 4, { iA: [new Float32Array(w), 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN; void main(){ float sp=iA.w*.62; float y=mod(iA.y*sp+uTime*.9,90.*sp); vW=vec3(iA.x,y-1.,iA.z)+position*vec3(iA.w,iA.w*.07,iA.w*.5625); vN=normal; ${n} }`,
          Ps + "in vec3 vW,vN; void main(){ if(uMode>.5) discard; fin(white(vN,vW,1.,1.,vec3(.96)),vW); }",
        ),
        5,
      ),
    ),
      t.add(
        cn(
          Gn(y.build(), S.length / 4, { iA: [M, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iA; uniform vec4 uTw; out vec3 vW,vN; void main(){ float k=iA.x; float sp=k<.5?.46:1.08; float H0=k<.5?69.:69.12; float y=mod(iA.y*sp+uTime*(k<.5?.8:-.55),H0); float sz=k<.5?2.7:.9; vec2 o2=k<.5?vec2(0.):vec2(k<2.5?-1.:1.,mod(k,2.)<.5?-1.:1.)*vec2(2.25,1.35); vec3 p=position*vec3(sz,.085,sz*.5625); vW=uTw.xyz+vec3(o2.x,y,o2.y)+p; vN=normal; ${n} }`,
            Ps +
              "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 c=white(vN,vW,1.,1.,vec3(.96)); if(vN.y<-.5) c*=.78; fin(c,vW); }",
            { uniforms: { uTw: new THREE.Vector4(Ur.x, 1, Ur.z, 0) } },
          ),
          5,
        ),
      ));
  }
  {
    let y = new Rn(),
      S = 3.4,
      M = 3.825,
      w = 1.9,
      E = 4.36;
    y.box(-S, 0, -w, S, M, w, [0, 0, 0, 0]);
    let T = cn(
      y.build(),
      pn(
        i,
        `in vec3 normal; out vec3 vW,vN,vL; uniform vec3 uO; void main(){ vL=position; vN=normal; vW=uO+position; ${n} }`,
        `in vec3 vW,vN,vL; void main(){ if(uMode>.5) discard; vec3 V=normalize(uCamP-vW); float fr=pow(1.-abs(dot(vN,V)),4.); vec3 r=reflect(-V,gl_FrontFacing?vN:-vN); vec3 sk=skyBase(vec3(r.x,abs(r.y)+.03,r.z)); vec3 hs=vec3(${S.toFixed(3)},${(M / 2).toFixed(3)},${w.toFixed(3)}); vec3 q=hs-abs(vL-vec3(0.,hs.y,0.)); float e=vN.x!=0.?min(q.y,q.z):vN.y!=0.?min(q.x,q.z):min(q.x,q.y); float aa=fwidth(e); float ed=smoothstep(.034+aa,.034-aa,e); float ed2=smoothstep(.30,.0,e); float band=vN.z>.5?smoothstep(.0,.02,sin((vL.x*.8+vL.y*.9)*1.1+.9)-.72)*.05:0.; float a=.045+min(fr,.5)*.22+ed*.96+ed2*ed2*.16+band; vec3 c=mix(min(sk,vec3(.16,.18,.2))+vec3(.012,.016,.02),vec3(.80,.88,.96),ed)+vec3(.10,.12,.14)*ed2*ed2; a=sat(a); if(!gl_FrontFacing){ float bk=vN.z<-.5?.90:.60; float gy=vL.y/3.825; vec3 fc=mix(vec3(.046,.056,.068),vec3(.016,.021,.028),gy); c=mix(fc,vec3(.55,.62,.70),ed*.8); a=max(bk*step(.5,1.-step(.5,abs(vN.y))),ed*.8); } o=vec4(air(c,vW),a); }`,
        {
          transparent: !0,
          depthWrite: !1,
          side: THREE.DoubleSide,
          uniforms: { uO: new THREE.Vector3(xi.x, E, xi.z) },
        },
      ),
      80,
    );
    (t.add(T), (e.glass = T));
  }
  return ((e.slabCount = l), e);
}

export { Ub };
