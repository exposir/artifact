/**
 * [INPUT]: 依赖 three；依赖 engine/math、engine/fonts；依赖 ./visuals 的着色器、海报数据和六边形几何。
 * [OUTPUT]: 提供 n5 场景定义。
 * [POS]: 04-loop 的场景装配入口，组合循环画布、相机与交互。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, Fn, K, bt } from "../../engine/math";
import { Ln } from "../../engine/fonts";
import { m0, jy, Pa, wv, $y } from "./visuals";
import type { LoopPoster } from "./visuals";

type LoopMesh = THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>;

interface LoopCard {
  d: LoopPoster;
  i: number;
  me: LoopMesh;
  u: Record<string, THREE.IUniform>;
  tag: LoopMesh | null;
  pen: LoopMesh | null;
  on?: boolean;
  idx?: number;
  dep?: number;
  sc?: number;
  m0?: number;
  m1?: number;
  tx?: number;
  ty?: number;
  ver?: number;
}

export var Sv = 3,
  Qy = Pa.length,
  t5 = Qy - Sv,
  DA = 6,
  Ar = (i) => (i < Qy ? Math.max(0, i) : Sv + ((i - Sv) % t5)),
  UA = `precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uM; uniform vec2 uExt; uniform float uZ; out vec2 vP;
void main(){ vec2 p=position.xy*uExt; vP=p; vec2 w=uM.zw+vec2(uM.x*p.x-uM.y*p.y,uM.y*p.x+uM.x*p.y); gl_Position=projectionMatrix*vec4(960.+60.*w.x,540.-60.*w.y,0.,1.); gl_Position.z=uZ; }`,
  v0 = (i, t, e, n, o) => {
    let s = o * o,
      a = s * o;
    return (2 * a - 3 * s + 1) * i + (a - 2 * s + o) * e + (-2 * a + 3 * s) * t + (a - s) * n;
  },
  Zy = (i, t, e, n, o) => {
    let s = o * o;
    return (6 * s - 6 * o) * i + (3 * s - 4 * o + 1) * e + (-6 * s + 6 * o) * t + (3 * s - 2 * o) * n;
  },
  e5 = 0.78,
  ih = 120,
  x0 = (() => {
    let i = [0],
      t = 0;
    for (let e = 0; e < 14 * ih; e++) {
      let n = (e + 0.5) / ih,
        o = 0.165 * Math.exp(0.3 * Math.min(n, 7.5)) * Fn(n / 1.6),
        s = Fn((n - 7.2) / 3.4);
      ((t += K(o, e5, s) / ih), i.push(t));
    }
    return i;
  })(),
  Jy = (i) => {
    let t = Math.max(0, i) * ih,
      e = Math.floor(t),
      n = x0.length - 1;
    return e >= n ? x0[n] + ((t - n) / ih) * e5 : K(x0[e], x0[e + 1], t - e);
  },
  Mv = (i) => ((i = Ct(i)), i * i * i * i * (35 + i * (-84 + i * (70 - 20 * i)))),
  n5 = {
    id: "loop",
    title: "The loop",
    enterWith: "wash",
    hud: {
      font: "monoMed",
      color: (i) =>
        i.beat === 0 ? "#ffc414" : i.beat === 1 ? (i.at(1) < 1.9 ? "#ffc414" : "#292ba3") : "#151412",
    },
    beats: [
      { dur: 4, hold: 4, delay: 1.8, page: "2,584" },
      { dur: 4, hold: 5, page: "4,181" },
      { dur: 4, hold: 5, page: "10,946" },
      { dur: 10, hold: 7, page: "75,025" },
    ],
    notes: [
      "Start with the plain fact. In May 2026, Anthropic said Claude wrote over 80 percent of the code it merged.",
      "Code is only the first part. By Anthropic's own measure, Claude led under 1 percent of its AI research in February 2026 and 26 percent in August. The fan has 26 blades. The sliver is one.",
      "METR looked at Anthropic in November 2026 and put progress at about twice the old rate, mostly thanks to AI. The small wheel turns exactly twice for each turn of the big one.",
      "And then it closes. Each version helps build the next one, and each step takes less time than the last. Let it run.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({ samples: 4, depth: !0, type: THREE.UnsignedByteType }),
        o = new THREE.Scene();
      o.matrixWorldAutoUpdate = !1;
      let s = new THREE.PlaneGeometry(32, 18),
        a = (U, j, J = {}) => {
          let Pt = new THREE.RawShaderMaterial({
              vertexShader: UA,
              fragmentShader: U,
              glslVersion: THREE.GLSL3,
              side: THREE.DoubleSide,
              uniforms: {
                uM: { value: new THREE.Vector4() },
                uZ: { value: 0 },
                uT: { value: 0 },
                uPx: { value: 0.01 },
                uK: { value: 0 },
                uV: { value: 1 },
                uChild: { value: new THREE.Vector4() },
                uMean: { value: new THREE.Vector3() },
                uExt: { value: new THREE.Vector2(1, 1) },
                ...J,
              },
            }),
            $ = new THREE.Mesh(j, Pt);
          return (($.frustumCulled = !1), ($.visible = !1), o.add($), $);
        },
        r = "v0123456789",
        l = 192,
        c = [],
        u = document.createElement("canvas");
      ((u.width = l * r.length), (u.height = 256));
      {
        let U = u.getContext("2d");
        ((U.font = Ln("displayBold", 190)),
          (U.textAlign = "center"),
          (U.textBaseline = "alphabetic"),
          (U.fillStyle = "#fff"),
          [...r].forEach((j, J) => {
            let Pt = U.measureText(j).width,
              $ = Math.min(1, 176 / Pt);
            (c.push((Pt * $) / l),
              U.save(),
              U.translate(l * (J + 0.5), 196),
              U.scale($, 1),
              U.fillText(j, 0, 0),
              U.restore());
          }));
      }
      let f = new THREE.CanvasTexture(u);
      ((f.colorSpace = THREE.NoColorSpace),
        (f.generateMipmaps = !0),
        (f.minFilter = THREE.LinearMipmapLinearFilter),
        (f.anisotropy = 4));
      let h = `precision highp float; in vec2 vP; out vec4 o; uniform sampler2D tA; uniform vec3 uBg,uFg; uniform vec4 uDig; uniform float uN,uPx,uT; uniform vec3 uMean;
      uniform vec4 uOff,uWid;
      void main(){ vec2 p=vec2(vP.x+.5,vP.y+.5); float x=p.x*uN; vec2 gx=vec2(dFdx(x)/11.,dFdx(p.y)),gy=vec2(dFdy(x)/11.,dFdy(p.y)); float mag=length(gx*vec2(2112.,256.)),a=0.; for(int i=0;i<4;i++){ float l=x-uOff[i]-uWid[i]*.5; if(abs(l)<uWid[i]*.5){ float s=textureGrad(tA,vec2((uDig[i]+.5+l)/11.,p.y),gx,gy).a; float k=clamp(.5*mag,.06,.5); a=mag<1.?smoothstep(.5-k,.5+k,s):s; } }
        o=vec4(mix(uBg,uFg,a),1.); }`,
        d = $y({ cx: 2.2, cy: -1.4, radius: 38, steps: 7 }),
        p: LoopCard[] = Pa.map((U, j): LoopCard => {
          let J = a(m0 + U.glsl + jy, s),
            Pt = J.material.uniforms;
          (Pt.uChild.value.set(...U.child), Pt.uMean.value.set(...U.mean));
          let $: LoopCard = { d: U, i: j, me: J, u: Pt, tag: null, pen: null };
          if (U.tag) {
            let tt = new THREE.PlaneGeometry(1, 1);
            (($.tag = a(h, tt, {
              tA: { value: f },
              uBg: { value: new THREE.Vector3(...wv[U.tag.bg]) },
              uFg: { value: new THREE.Vector3(...wv[U.tag.fg]) },
              uDig: { value: new THREE.Vector4() },
              uN: { value: 2 },
              uOff: { value: new THREE.Vector4() },
              uWid: { value: new THREE.Vector4() },
            })),
              ($.tag.material.vertexShader =
                "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uM,uRect; uniform float uZ; out vec2 vP; void main(){ vP=position.xy; vec2 p=uRect.xy+position.xy*uRect.zw; vec2 w=uM.zw+vec2(uM.x*p.x-uM.y*p.y,uM.y*p.x+uM.x*p.y); gl_Position=projectionMatrix*vec4(960.+60.*w.x,540.-60.*w.y,0.,1.); gl_Position.z=uZ; }"),
              ($.tag.material.uniforms.uRect = { value: new THREE.Vector4() }),
              ($.ver = -1));
          }
          return (
            U.penrose &&
              (($.pen = a(
                m0 +
                  `in vec4 vI; in vec3 vA; in float vF; vec3 pal(float k,float or,float s){ if(s>.5) return k<.5?(mod(or,2.)<.5?PAP:PNK):(mod(or,5.)<1.5?YEL:mod(or,5.)<3.5?ORG:PNK); return k<.5?(mod(or,2.)<.5?ULT:BLU):(mod(or,5.)<1.5?RED:mod(or,5.)<3.5?vec3(.82,.16,.14):ORG); }
          uniform vec2 uExt; void main(){ if(abs(vP.x)>16.*uExt.x||abs(vP.y)>9.*uExt.y) discard; vec2 q=rot(-vA.z)*(vP-vA.xy); float ha=vI.z,hb=vI.w; float side=step(0.,vF); vec3 c=pal(vI.x,vI.y,side); float n=1./length(vec2(ha,hb)); float e=(abs(q.x)*hb+abs(q.y)*ha-ha*hb)*n; float r=length(q); vec3 k2=side>.5?(vI.x<.5?RED:ULT):(vI.x<.5?YEL:PAP); float m=min(ha,hb); if(vI.x>.5) ink(c,k2,abs(r-m*.46)-m*.12); else ink(c,k2,max(abs(q.x)-ha*.45,abs(q.y)-hb*.22)); if(vI.x>.5) ink(c,k2,r-m*.14);
            c=mix(c,ULT,fil(-e-.075)*.0+clamp(.5+(e+.055)/uPx,0.,1.)); float sh=1.-.28*(1.-abs(vF)); c*=sh; ink(c,PAP,childD(vP)-.16); c=tooth(c,vP); c=mix(c,uMean,smoothstep(.2,.6,uPx)); o=vec4(c,1.); }`,
                d,
              )),
              ($.pen.material.vertexShader = `precision highp float; in vec3 position; in vec2 cen; in vec4 inf; in vec3 axs; uniform mat4 projectionMatrix; uniform vec4 uM,uChild; uniform float uZ,uT; out vec2 vP; out vec4 vI; out vec3 vA; out float vF;
          void main(){ float d=length(axs.xy-uChild.xy); float ph=fract(uT*.16-d*.052+.012*sin(axs.x*1.7+axs.y*2.3)); float t=smoothstep(0.,.16,ph)-smoothstep(.5,.66,ph); float f=cos(t*3.14159265); vF=f; vI=inf; vA=axs; vP=position.xy; vec2 ax=vec2(-sin(axs.z),cos(axs.z)); vec2 v=position.xy-cen; float al=dot(v,ax); float sc=max(abs(f),.02); v+=ax*al*(sc-1.); vec2 p=cen+v; vec2 w=uM.zw+vec2(uM.x*p.x-uM.y*p.y,uM.y*p.x+uM.x*p.y); gl_Position=projectionMatrix*vec4(960.+60.*w.x,540.-60.*w.y,0.,1.); gl_Position.z=uZ; }`)),
            $
          );
        }),
        x = (U, j) => {
          let J = i.text(U, { raster: 1.6, ...j });
          return ((J.home = [J.x, J.y]), o.add(J.mesh), J);
        },
        v = x("AI now writes the code.", {
          x: 112,
          y: 148,
          size: 112,
          font: "display",
          color: "#151412",
          valign: "middle",
          tracking: -0.02,
        }),
        m = x("Claude wrote over 80% of the code Anthropic merged. May 2026.", {
          x: 118,
          y: 262,
          size: 32,
          font: "textMed",
          color: "#151412",
          valign: "middle",
        }),
        g = x("And leads 26% of the research.", {
          x: 112,
          y: 148,
          size: 88,
          font: "display",
          color: "#292ba3",
          valign: "middle",
          tracking: -0.02,
        }),
        b = x("Share of Anthropic's AI research led by Claude, its own measure.", {
          x: 118,
          y: 262,
          size: 32,
          font: "textMed",
          color: "#292ba3",
          valign: "middle",
        }),
        y = x("under 1%", { x: 190, y: 404, size: 50, font: "display", color: "#ef4129", valign: "middle" }),
        S = x("February 2026", {
          x: 192,
          y: 460,
          size: 28,
          font: "textMed",
          color: "#292ba3",
          valign: "middle",
        }),
        M = x("26%", {
          x: 888,
          y: 560,
          size: 190,
          font: "displayBold",
          color: "#f4efe3",
          align: "center",
          valign: "middle",
          tracking: -0.03,
        }),
        w = x("August 2026", {
          x: 888,
          y: 694,
          size: 30,
          font: "textMed",
          color: "#f4efe3",
          align: "center",
          valign: "middle",
        }),
        E = x(
          `So the next one comes
twice as fast.`,
          {
            x: 112,
            y: 214,
            size: 108,
            font: "display",
            color: "#151412",
            valign: "middle",
            tracking: -0.02,
            leading: 1.14,
          },
        ),
        T = x("METR on Anthropic, November 2026: about 2x the old rate, mostly thanks to AI.", {
          x: 118,
          y: 386,
          size: 32,
          font: "textMed",
          color: "#151412",
          valign: "middle",
        }),
        _ = [
          [0, v, m],
          [1, g, b, y, S, M, w],
          [2, E, T],
        ],
        R = i.overlay(),
        L = i.overlay(),
        k = new i.SelectBox({ handle: 10, line: 3 }),
        P = i.text(
          `The next version builds
the next version.`,
          {
            x: 112,
            y: 946,
            size: 94,
            font: "display",
            color: "#151412",
            valign: "middle",
            tracking: -0.02,
            leading: 1.13,
          },
        );
      (R.add(P), L.add(k));
      let C = t.pass(
          m0.replace(
            "precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform float uT,uPx,uK,uV; uniform vec4 uChild; uniform vec3 uMean;",
            "uniform float uPx; uniform vec4 uChild;",
          ) +
            `
      uniform sampler2D tA; uniform vec4 uView; uniform vec2 uC; uniform float uRate,uTw,uBand,uScroll,uGen;
      void main(){ vec2 d=vec2(uView.x+vUv.x*uView.z,uView.y+(1.-vUv.y)*uView.w); vec2 v=d-uC; float mag=length(v)*length(vec2(uRate,uTw))*uRes.x/uView.z; vec3 c;
        if(mag<.6) c=texture(tA,vUv).rgb; else { c=vec3(0.); float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); const int NS=22; for(int i=0;i<NS;i++){ float t=(float(i)+jt)/float(NS)-.5; vec2 q=rot(uTw*t)*v*exp(uRate*t)+uC; vec2 u=vec2((q.x-uView.x)/uView.z,1.-(q.y-uView.y)/uView.w); c+=texture(tA,clamp(u,.001,.999)).rgb; } c/=float(NS); }
        float px=uView.z/uRes.x; if(d.y>uBand-2.){ vec3 b=PAP; float sh=46.; float w=92.; float x=d.x+uScroll; float i=floor(x/w); float f=x-(i+.5)*w; float y=d.y-uBand-sh*.5; float m=mod(i,11.); vec3 k=m<1.?RED:m<2.?YEL:m<3.?BLU:m<4.?BLK:m<5.?PNK:m<6.?ULT:m<7.?MNT:m<8.?ORG:m<9.?PAP:m<10.?GRN:BLK; float ss=d.y-uBand-sh; vec3 strip=k; if(m>=8.&&m<9.){ strip=mix(PAP,BLK,clamp(.5-(length(vec2(f,y))-13.)/px,0.,1.)); strip=mix(strip,PAP,clamp(.5-(length(vec2(f,y))-9.)/px,0.,1.)); strip=mix(strip,BLK,clamp(.5-(min(abs(f),abs(y))-1.2)/px,0.,1.)*step(max(abs(f),abs(y)),20.)); } if(m>=10.){ vec2 g=mod(vec2(f,y)+46.,11.5)-5.75; float r=mix(1.,7.2,clamp(f/w+.5,0.,1.)); strip=mix(PAP,BLK,clamp(.5-(length(g)-r)/px,0.,1.)); }
          b=mix(b,strip,clamp(.5-ss/px,0.,1.)); b*=1.+(vn(d*.7)-.5)*.02; c=mix(c,b,clamp(.5-(uBand-d.y)/px,0.,1.)); }
        o=vec4(c,1.); }`,
          {
            tA: null,
            uPx: 1,
            uChild: new THREE.Vector4(),
            uView: new THREE.Vector4(),
            uC: new THREE.Vector2(),
            uRate: 0,
            uTw: 0,
            uBand: 2e3,
            uScroll: 0,
            uGen: 0,
          },
        ),
        A = 0,
        N = 0,
        G = 0,
        B = !1,
        ot = 0,
        ut = 0,
        lt = -1,
        Z = 0,
        H = !1,
        Y = [0, 0, 0, 0, 0, 0, 0, 0],
        q = [0, 0],
        st = { x: 0, y: 0, rate: 0, tw: 0 },
        ct = (U, j) => {
          let J = 0,
            Pt = 0;
          for (let $ = U + 14; $ >= U; $--) {
            let [tt, W, D, z] = Pa[Ar($)].child,
              pt = D * Math.cos(z),
              ht = D * Math.sin(z),
              gt = tt + pt * J - ht * Pt;
            ((Pt = W + ht * J + pt * Pt), (J = gt));
          }
          ((j[0] = J), (j[1] = Pt));
        },
        V = (U) => Math.log(Pa[Ar(U)].child[2]),
        ft = (U) => Pa[Ar(U)].child[3],
        nt = new Float64Array(4),
        Mt = {};
      function Et(U) {
        let j = Math.floor(A),
          J = A - j;
        for (let zt = 0; zt < 4; zt++)
          (ct(Math.max(0, j - 1 + zt), q), (Y[zt * 2] = q[0]), (Y[zt * 2 + 1] = q[1]));
        let Pt = v0(Y[2], Y[4], (Y[4] - Y[0]) / 2, (Y[6] - Y[2]) / 2, J),
          $ = v0(Y[3], Y[5], (Y[5] - Y[1]) / 2, (Y[7] - Y[3]) / 2, J) + U,
          tt = -(V(Math.max(0, j - 1)) + V(j)) / 2,
          W = -(V(j) + V(j + 1)) / 2,
          D = v0(0, -V(j), tt, W, J),
          z = -(ft(Math.max(0, j - 1)) + ft(j)) / 2,
          pt = -(ft(j) + ft(j + 1)) / 2,
          ht = v0(0, -ft(j), z, pt, J);
        ((st.x = Pt), (st.y = $), (st.rate = Zy(0, -V(j), tt, W, J)), (st.tw = Zy(0, -ft(j), z, pt, J)));
        let gt = Math.exp(D),
          dt = gt * Math.cos(ht),
          Kt = gt * Math.sin(ht),
          Ot = Pt - (dt * Y[2] - Kt * Y[3]),
          Ut = $ - (Kt * Y[2] + dt * Y[3]);
        for (let zt of p)
          ((zt.on = !1),
            (zt.me.visible = !1),
            zt.tag && (zt.tag.visible = !1),
            zt.pen && (zt.pen.visible = !1));
        let O = (zt, Ft) => {
            let wt = p[Ar(zt)];
            if (wt.on) return;
            ((wt.on = !0), (wt.idx = zt), (wt.dep = Ft));
            let mt = Math.hypot(dt, Kt),
              Dt = e.w / t.W / 60 / mt;
            ((wt.sc = mt), (wt.m0 = dt), (wt.m1 = Kt), (wt.tx = Ot), (wt.ty = Ut));
            let it = 0.85 - Ft * 0.18,
              Rt = 32 / Dt;
            ((wt.me.visible = Rt > 1),
              (wt.me.renderOrder = -Ft * 4),
              wt.u.uM.value.set(dt, Kt, Ot, Ut),
              (wt.u.uZ.value = it),
              (wt.u.uPx.value = Dt));
            {
              let xt = bt.io3((A - zt) * 1.6 + 1.4),
                Wt = Math.max(1, e.w / 1920) + 0.002,
                Xt = Math.max(1, e.h / 1080) + 0.002;
              wt.u.uExt.value.set(zt ? K(1, Wt, xt) : Wt * 1.3, zt ? K(1, Xt, xt) : Xt * 1.3);
            }
            if (wt.pen) {
              wt.pen.visible = Rt > 40;
              let xt = wt.pen.material.uniforms;
              (xt.uM.value.copy(wt.u.uM.value),
                (xt.uZ.value = it - 0.03),
                (xt.uPx.value = Dt),
                xt.uChild.value.copy(wt.u.uChild.value),
                xt.uMean.value.copy(wt.u.uMean.value),
                xt.uExt.value.copy(wt.u.uExt.value),
                (wt.pen.renderOrder = -Ft * 4 - 1));
            }
            if (wt.tag) {
              wt.tag.visible = Rt > 30;
              let xt = wt.tag.material.uniforms,
                Wt = zt + 1;
              if (wt.ver !== Wt) {
                wt.ver = Wt;
                let Xt = "v" + Wt,
                  Vt = 0.42;
                for (let St = 0; St < 4; St++) {
                  let _t = St < Xt.length ? r.indexOf(Xt[St]) : 0,
                    Yt = St < Xt.length ? c[_t] : 0;
                  (xt.uDig.value.setComponent(St, _t),
                    xt.uOff.value.setComponent(St, Vt),
                    xt.uWid.value.setComponent(St, Yt),
                    (Vt += Yt + (Yt ? 0.02 : 0)));
                }
                ((Vt += 0.4), (xt.uN.value = Vt));
                let Q = 2.5,
                  Lt = Vt * Q * 0.75,
                  [yt, It] = wt.d.tag.c;
                xt.uRect.value.set(yt * (16 - Lt / 2), It * (9 - Q / 2), Lt, Q);
              }
              (xt.uM.value.copy(wt.u.uM.value),
                (xt.uZ.value = it - 0.06),
                (wt.tag.renderOrder = -Ft * 4 - 2));
            }
          },
          I = dt,
          et = Kt,
          Tt = Ot,
          vt = Ut;
        for (let zt = 0; zt <= DA; zt++) {
          O(j + zt, zt + 1);
          let [Ft, wt, mt, Dt] = Pa[Ar(j + zt)].child,
            it = mt * Math.cos(Dt),
            Rt = mt * Math.sin(Dt);
          ((Ot += dt * Ft - Kt * wt), (Ut += Kt * Ft + dt * wt));
          let xt = dt * it - Kt * Rt;
          ((Kt = Kt * it + dt * Rt), (dt = xt));
        }
        if (j > 0) {
          let [zt, Ft, wt, mt] = Pa[Ar(j - 1)].child,
            Dt = Math.cos(-mt) / wt,
            it = Math.sin(-mt) / wt;
          ((dt = I * Dt - et * it),
            (Kt = et * Dt + I * it),
            (Ot = Tt - (dt * zt - Kt * Ft)),
            (Ut = vt - (Kt * zt + dt * Ft)),
            O(j - 1, 0));
        }
        for (let zt of _) {
          let Ft = p[zt[0]];
          for (let wt = 1; wt < zt.length; wt++) {
            let mt = zt[wt];
            if (!Ft.on) {
              mt.mesh.visible = !1;
              continue;
            }
            let Dt = (mt.home[0] - 960) / 60,
              it = (540 - mt.home[1]) / 60;
            ((mt.x = 960 + 60 * (Ft.tx + Ft.m0 * Dt - Ft.m1 * it)),
              (mt.y = 540 - 60 * (Ft.ty + Ft.m1 * Dt + Ft.m0 * it)),
              (mt.scale = Ft.sc),
              (mt.rotation = -Math.atan2(Ft.m1, Ft.m0)),
              mt.mesh.position.set(mt.x, mt.y, 0),
              mt.mesh.scale.setScalar(mt.scale),
              (mt.mesh.rotation.z = mt.rotation),
              mt.mesh.updateMatrix(),
              mt.mesh.matrixWorld.copy(mt.mesh.matrix));
          }
        }
      }
      let at = (U, j) => {
          let J = p[Ar(U)];
          if (!J.on || J.idx !== U) return !1;
          let Pt = 960 + 60 * J.tx,
            $ = 540 - 60 * J.ty,
            tt = 1920 * J.sc + j * 2,
            W = 1080 * J.sc + j * 2;
          return (k.set(Pt - tt / 2, $ - W / 2, tt, W, -Math.atan2(J.m1, J.m0)), !0);
        },
        rt = (U, j, J) => {
          j <= 0 ? (U.mesh.visible = !1) : U.show(j, J);
        };
      return {
        async init() {
          (t.r.compile(o, e.cam), (A = 0), Et(0));
          for (let U of p)
            ((U.me.visible = !0), U.tag && (U.tag.visible = !0), U.pen && (U.pen.visible = !0));
          (t.draw(o, e.cam, n), (C.u.tA.value = n.texture));
        },
        enter(U) {
          ((G = U.beat >= 3 ? Jy(U.since(3)) : 0),
            (B = !1),
            (lt = U.beat),
            (H = U.beat >= 3),
            (ot = 0),
            (A = N = Math.min(U.beat, 2) + G));
        },
        update(U) {
          if (U.beat >= 3) {
            let ht = Jy(U.since(3));
            ((G = B ? Math.max(ht, G - U.dt * 3) : ht), G <= ht && ((G = ht), (B = !1)));
          } else
            G > 0
              ? (B || ((B = !0), G > 1 && (G = 1 + ((G - 1) % t5))),
                (G = Math.max(0, G - U.dt * (1.2 + G * 3.2))))
              : (B = !1);
          ((A = U.k(1, 0.1, 2.9, Mv) + U.k(2, 0.1, 2.9, Mv) + G),
            U.dt > 1e-5 && (ot = Ct((A - N) / U.dt, -6, 6)),
            (N = A));
          let j = U.k(3, 5, 6.6, bt.out4);
          ((ut = U.k(3, 4.6, 7, bt.io3)), (p[1].u.uK.value = U.k(1, 1.6, 3.7, Mv)));
          for (let ht of p)
            ((ht.u.uT.value = U.t + 3), ht.pen && (ht.pen.material.uniforms.uT.value = U.t + 3));
          let J = { style: "rise", by: "glyph", stagger: 0.6 };
          (rt(v, U.k(0, 0.1, 1.5, bt.lin), { style: "drop", stagger: 0.7 }),
            rt(m, U.k(0, 1.1, 2.1, bt.lin), { style: "rise", by: "word" }),
            rt(g, U.k(1, 1.9, 3.2, bt.lin), J),
            rt(b, U.k(1, 2.7, 3.6, bt.lin), { style: "rise", by: "word" }),
            rt(y, U.k(1, 1.9, 2.6, bt.lin), J),
            rt(S, U.k(1, 2.2, 2.9, bt.lin), { style: "fade" }),
            rt(M, U.k(1, 2.7, 3.5, bt.lin), J),
            rt(w, U.k(1, 3.1, 3.8, bt.lin), { style: "fade" }));
          {
            let ht = U.at(2);
            ht < 1.95
              ? (E.mesh.visible = !1)
              : E.animate((gt, dt) => {
                  let Kt = gt.line,
                    Ot = Kt ? 2.95 : 1.95,
                    Ut = Kt ? 0.023 : 0.046,
                    O = bt.out4((ht - Ot - gt.j * Ut) / 0.5);
                  ((dt.dy = (1 - O) * gt.size * 1.15), (dt.clip = 1), (dt.alpha = O > 0 ? 1 : 0));
                });
          }
          (rt(T, U.k(2, 3, 3.9, bt.lin), { style: "rise", by: "word" }), Et(2.35 * ut));
          let Pt = Math.floor(A + 1e-6),
            $ = A - Pt,
            tt = 0,
            W = Pt + 1;
          (A < 1
            ? (tt = U.k(0, 2.5, 3.2, bt.lin))
            : A < 2
              ? (tt = U.k(1, 3.3, 4, bt.lin))
              : A < 3
                ? (tt = U.k(2, 3.3, 4, bt.lin))
                : (tt = Ct($ / 0.3)),
            U.dir < 0 && A % 1 > 0.001 && (tt = Math.min(tt, 1)));
          let D = Ct((1 - $) / 0.16) * (1 - 0 * j);
          (tt > 0 && at(W, K(26, 5, bt.outBack(tt, 2)) + Math.sin(U.t * 2.2) * 1.2)
            ? (k.appear(tt), k.alpha(Ct(tt * 3) * D))
            : k.alpha(0),
            U.dt > 1e-5 &&
              U.dir > 0 &&
              (tt > 0 &&
                lt < W &&
                tt < 0.9 &&
                ((lt = W), i.sfx("select", { gain: A > 3 ? 0.35 : 0.8, pitch: 1 + Math.min(0.6, A * 0.03) })),
              Math.floor(A) > Z &&
                i.sfx("pop", { gain: A > 3 ? 0.3 : 0.6, pitch: 1 + Math.min(0.8, A * 0.04) }),
              ot > 0.05 &&
                Math.floor(A + 0.85) > Math.floor(A + 0.85 - ot * U.dt) &&
                A < 4 &&
                i.sfx("whoosh", { gain: 0.7 }),
              U.beat === 3 && !H && U.since(3) > 0.3 && ((H = !0), i.sfx("riser", { gain: 0.8 }))),
            U.beat < 3 && (H = !1),
            lt > W && (lt = W - 1),
            (Z = Math.floor(A)),
            i.audio.param("speed", Ct(Math.abs(ot) / 1.6)));
          let z = C.u,
            pt = K(0.022, 0.07, Ct((Math.abs(ot) - 0.78) / 0.75)) * Ct(Math.abs(ot) * 3);
          (z.uView.value.set(e.x0, e.y0, e.w, e.h),
            z.uC.value.set(960 + 60 * st.x, 540 - 60 * st.y),
            (z.uRate.value = st.rate * ot * pt),
            (z.uTw.value = st.tw * ot * pt),
            (z.uBand.value = K(e.y1 + 30, 762, j)),
            (z.uScroll.value = A * 210 + U.t * 14),
            rt(P, U.k(3, 5.6, 7.4, bt.lin), { style: "rise", by: "glyph", stagger: 0.6 }));
        },
        render(U) {
          (t.draw(o, e.cam, n), (C.u.tA.value = n.texture), C.render(U));
          let j = Math.max(0, Math.round(((e.y1 - C.u.uBand.value) / e.h) * U.height));
          (j > 0
            ? (U.scissor.set(0, j, U.width, U.height - j),
              (U.scissorTest = !0),
              L.render(U),
              (U.scissorTest = !1),
              U.scissor.set(0, 0, U.width, U.height))
            : L.render(U),
            R.render(U));
        },
      };
    },
  };
