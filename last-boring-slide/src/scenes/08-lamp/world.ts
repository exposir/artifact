/**
 * [INPUT]: 依赖 three、engine/math 与 engine/gfx 的 Bn/Fe。
 * [OUTPUT]: 提供地形、草、灯柱、灯焰、雾光和 ab 世界渲染器。
 * [POS]: 08-lamp 的近景世界构建层；点云和后期从这里取得场景与灯光状态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, ze } from "../../engine/math";
import { Bn, Fe } from "../../engine/gfx";
import { bR, wR } from "./post";

var P0 = (i, t) =>
    0.05 * Math.sin(i * 0.9 + 1) * Math.sin(t * 0.7) +
    0.03 * Math.sin(i * 2.1 + t * 1.7) +
    0.012 * Math.sin(i * 5.3 - t * 4.1),
  xR = 12,
  Da = "vec3(1.,.50,.175)",
  gR =
    Bn +
    `
precision highp float; uniform vec3 uL[2]; uniform vec2 uI,uTw; uniform sampler2D tS0,tS1; uniform vec3 uCam; uniform float uT;
float gh(vec2 p){ return .05*sin(p.x*.9+1.)*sin(p.y*.7)+.03*sin(p.x*2.1+p.y*1.7)+.012*sin(p.x*5.3-p.y*4.1); }
vec2 shUv(vec3 d){ return d.xz/(1.-d.y)*.40+.5; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadow(int i,vec3 P){ vec3 v=P-uL[i]; float r=length(v); vec3 d=v/r; if(d.y>.55) return 1.; vec2 u=shUv(d); float s=0.; float a=ign(gl_FragCoord.xy)*6.2832; float rad=.0018+.0030*clamp(r*.22,0.,1.); for(int k=0;k<7;k++){ float f=sqrt((float(k)+.5)/7.); float t=a+float(k)*2.399963; vec2 o=vec2(cos(t),sin(t))*f*rad; float z=i==0?textureLod(tS0,u+o,0.).r:textureLod(tS1,u+o,0.).r; s+=step(r-.025-.012*r,z); } return s/7.; }
float cage(int i,vec3 d){ float a=atan(d.z,d.x)+(i==0?uTw.x:uTw.y); float b=abs(fract(a/1.5708)-.5)*1.5708; float bar=1.-.72*smoothstep(.10,.03,abs(b)); float base=smoothstep(-.99,-.90,d.y); float top=smoothstep(.80,.55,d.y); return mix(.55,bar,smoothstep(-.9,-.5,d.y))*base*top; }
vec3 lit(vec3 P,vec3 N,float wrap,float tr,vec3 alb,float gloss,bool sh){ vec3 c=vec3(0); vec3 V=normalize(uCam-P); for(int i=0;i<2;i++){ float I=i==0?uI.x:uI.y; if(I<=0.) continue; vec3 v=uL[i]-P; float r2=dot(v,v),r=sqrt(r2); if(r>14.) continue; vec3 l=v/r; float nl=dot(N,l); float df=max((nl+wrap)/(1.+wrap),0.)+tr*max(-nl,0.); float s=sh?shadow(i,P):1.; float E=I/(r2+.015)*s*cage(i,-l); vec3 H=normalize(l+V); float sp=gloss*pow(max(dot(N,H),0.),38.); c+=${Da}*E*(alb*df+vec3(sp)); } return c; }
`,
  Yv = `uniform vec3 uLs; out float vR; void shProj(vec3 w){ vec3 v=w-uLs; float r=length(v); vec3 d=v/r; vR=r; vec2 u=d.xz/(1.-d.y)*.80; gl_Position=vec4(u,r/${xR.toFixed(1)}*2.-1.,1.); if(d.y>.6) gl_Position=vec4(9.,9.,9.,1.); }`,
  yR = "precision highp float; in float vR; out vec4 o; void main(){ o=vec4(vR,0.,0.,1.); }";
function ab(i) {
  let { gfx: t } = i,
    e = t.target({ samples: 4, depth: !0 }),
    n = new THREE.PerspectiveCamera(40, 1.78, 0.06, 600),
    o = (Y) => t.target({ w: Y, h: Y, type: THREE.HalfFloatType, filter: THREE.NearestFilter, depth: !0 }),
    s = [o(1536), o(1024)],
    a = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(2.5, 1, 3.2)],
    r = {
      uL: { value: a },
      uI: { value: new THREE.Vector2(0, 0) },
      uTw: { value: new THREE.Vector2() },
      tS0: { value: s[0].texture },
      tS1: { value: s[1].texture },
      uCam: { value: new THREE.Vector3() },
      uT: { value: 0 },
    },
    l = new THREE.Scene(),
    c = [new THREE.Scene(), new THREE.Scene()],
    u = [{ value: a[0] }, { value: a[1] }],
    f = (Y, q, st = {}, ct = {}) =>
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        uniforms: { ...r, ...st },
        vertexShader: Y,
        fragmentShader: gR + q,
        side: THREE.DoubleSide,
        ...ct,
      }),
    h = (Y, q, st) => {
      let ct = new THREE.ShaderMaterial({
          glslVersion: THREE.GLSL3,
          uniforms: { ...r, uLs: u[st] },
          vertexShader: q,
          fragmentShader: yR,
          side: THREE.DoubleSide,
        }),
        V = Y.isInstancedMesh ? Y : new THREE.Mesh(Y.geometry, ct);
      return (
        (V.material = ct),
        (V.frustumCulled = !1),
        (V.matrixAutoUpdate = !1),
        (V.matrix = Y.matrixWorld),
        (V.matrixWorldAutoUpdate = !1),
        (V.matrixWorld = Y.matrixWorld),
        c[st].add(V),
        V
      );
    },
    d =
      "out vec3 vP,vN,vO; out vec2 vU; void main(){ vO=position; vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }",
    p = Yv + "void main(){ shProj((modelMatrix*vec4(position,1.)).xyz); }",
    x = new THREE.PlaneGeometry(44, 44, 150, 150);
  x.rotateX(-Math.PI / 2);
  {
    let Y = x.attributes.position;
    for (let q = 0; q < Y.count; q++) Y.setY(q, P0(Y.getX(q), Y.getZ(q)));
    x.computeVertexNormals();
  }
  let v = new THREE.Mesh(
    x,
    f(
      d,
      Fe.replace(Bn, "") +
        "in vec3 vP,vN,vO; out vec4 o; void main(){ vec2 p=vP.xz; float a=fbm(p*3.),b=fbm(p*17.+4.),c=vnoise(p*90.); vec3 N=normalize(vN+vec3(vnoise(p*31.)-.5,0.,vnoise(p*31.+9.)-.5)*.9); vec3 alb=mix(vec3(.030,.022,.014),vec3(.085,.066,.040),b); float fr=smoothstep(.45,.75,a*.5+b*.5+.15*c); alb=mix(alb,vec3(.42,.43,.45),fr*.55); float d=length(uCam-vP); float sp=step(.986,hash12(floor(p*420.)))*step(.5,fract(hash12(floor(p*420.)+3.)*7.+dot(normalize(uCam-vP),vec3(31.,17.,23.))*1.5))*smoothstep(7.,2.,d); o=vec4(lit(vP,N,.25,0.,alb,.04+sp*9.*fr,true),1.); }",
    ),
  );
  l.add(v);
  let m = new THREE.BufferGeometry();
  {
    let Y = [],
      q = [];
    for (let ct = 0; ct <= 5; ct++)
      if ((Y.push(-1, ct / 5, 0, 1, ct / 5, 0), ct < 5)) {
        let V = ct * 2;
        q.push(V, V + 1, V + 2, V + 1, V + 3, V + 2);
      }
    (m.setAttribute("position", new THREE.BufferAttribute(new Float32Array(Y), 3)), m.setIndex(q));
  }
  let g = `in vec4 iP,iQ; uniform float uT; float gh(vec2 p){ return .05*sin(p.x*.9+1.)*sin(p.y*.7)+.03*sin(p.x*2.1+p.y*1.7)+.012*sin(p.x*5.3-p.y*4.1); }
   vec3 blade(out vec3 n,out float t){ t=position.y; float a=iP.z; vec2 d=vec2(cos(a),sin(a)); vec2 s=vec2(-d.y,d.x); float gust=sin(uT*.9+iP.x*.55+iP.y*.35)*.5+.5; float w=(.06+.16*gust*gust)*sin(uT*2.1+iQ.w*6.28+iP.x*1.3)+.10*gust; float bend=iQ.x+w*.5; float h=iP.w; vec3 root=vec3(iP.x,gh(iP.xy)-.01,iP.y); float th=bend*t; vec3 p=root+vec3(d.x,0.,d.y)*h*(1.-cos(th*1.2))*.9*sign(bend+.001)+vec3(d.x,0.,d.y)*h*.25*t+vec3(.35,0.,.12)*w*h*t*t+vec3(0.,h*sin(min(abs(th),1.6)*1.0+.0001)/max(abs(bend),.001),0.); float wd=iQ.y*(1.-t*t*.94); p.xz+=s*position.x*wd; vec3 tn=normalize(vec3(d.x*sin(th),cos(th)+.15,d.y*sin(th))); n=normalize(cross(vec3(s.x,0.,s.y),tn)); n=normalize(n+vec3(s.x,0.,s.y)*position.x*.55); return p; }`,
    b =
      g +
      "out vec3 vP,vN; out vec3 vK; void main(){ vec3 n; float t; vec3 p=blade(n,t); vP=p; vN=n; vK=vec3(t,iQ.z,iQ.w); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
    y = g + Yv + "void main(){ vec3 n; float t; vec3 p=blade(n,t); shProj(p); }",
    S =
      "in vec3 vP,vN,vK; out vec4 o; void main(){ vec3 N=normalize(vN); vec3 V=normalize(uCam-vP); if(dot(N,V)<0.) N=-N; float t=vK.x; vec3 alb=mix(vec3(.13,.11,.05),mix(vec3(.42,.35,.19),vec3(.30,.32,.16),vK.y),t); float fr=smoothstep(.15,.95,t+.45*(vK.z-.5)); alb=mix(alb,vec3(.74,.75,.78),fr*.6); o=vec4(lit(vP,N,.35,.55,alb*mix(.45,1.25,t),.03+.16*fr,true),1.); }",
    M = ze(17),
    w = [
      [-1.16, 0.72, 0.34],
      [0.86, 0.05, 0.25],
      [1.35, 1.15, 0.42],
      [-0.55, 1.9, 0.2],
      [1.55, 3.9, 0.33],
      [3.5, 2.9, 0.26],
      [-2.6, -0.2, 0.3],
    ],
    E = { x: -0.36, z: 0.26, a: 0.22, w: 0.98, h: 0.551 },
    T = (Y, q) => {
      let st = Y - E.x,
        ct = q - E.z,
        V = Math.cos(E.a),
        ft = Math.sin(E.a);
      return Math.abs(st * V - ct * ft) < E.w * 0.52 && Math.abs(st * ft + ct * V) < E.h * 0.54;
    };
  function _(Y, q, st) {
    let ct = new Float32Array(q * 4),
      V = new Float32Array(q * 4),
      ft = 0,
      nt = 0,
      Mt = Y ? [2.5, 3.2] : [0, 0],
      Et = [];
    for (let U = 0; U < 260; U++) {
      let j = st * Math.sqrt(M()),
        J = M() * Ve;
      Et.push([
        Mt[0] + Math.cos(J) * j,
        Mt[1] + Math.sin(J) * j,
        0.06 + 0.16 * M(),
        M() * Ve,
        0.6 + 0.8 * M(),
      ]);
    }
    for (; ft < q && nt++ < q * 8;) {
      let U,
        j,
        J = 1,
        Pt = M() * Ve;
      if (M() < 0.55) {
        let D = Et[(M() * Et.length) | 0],
          z = D[2] * Math.sqrt(-2 * Math.log(1 - M() * 0.99)) * 0.8,
          pt = M() * Ve;
        ((U = D[0] + Math.cos(pt) * z),
          (j = D[1] + Math.sin(pt) * z),
          (J = D[4] * 1.25),
          (Pt = pt + (M() - 0.5) * 1.4));
      } else {
        let D = st * Math.pow(M(), 0.62),
          z = M() * Ve;
        ((U = Mt[0] + Math.cos(z) * D), (j = Mt[1] + Math.sin(z) * D), (J = 0.55));
      }
      if (T(U, j)) continue;
      let $ = 0;
      for (let D of w) Math.hypot(U - D[0], j - D[1]) < D[2] * 0.86 && ($ = 1);
      if ($ || (Y === 1 && Math.hypot(U, j) < 2.05) || (Y === 0 && Math.hypot(U - 2.5, j - 3.2) < 2))
        continue;
      let tt = Math.hypot(U - Mt[0], j - Mt[1]),
        W = (0.12 + 0.26 * Math.pow(M(), 1.5)) * J * (0.8 + 0.5 * Math.sin(U * 1.7) * Math.sin(j * 1.3));
      (ct.set([U, j, Pt, Math.max(0.04, W * K(0.75, 1.05, Ct(tt / 2)))], ft * 4),
        V.set([0.25 + 1.15 * M(), 0.0022 + 0.0024 * M(), M(), M()], ft * 4),
        ft++);
    }
    let at = new THREE.InstancedBufferGeometry();
    ((at.index = m.index),
      at.setAttribute("position", m.attributes.position),
      at.setAttribute("iP", new THREE.InstancedBufferAttribute(ct, 4)),
      at.setAttribute("iQ", new THREE.InstancedBufferAttribute(V, 4)),
      (at.instanceCount = ft));
    let rt = new THREE.Mesh(at, f(b, S));
    return ((rt.frustumCulled = !1), l.add(rt), h(rt, y, Y), rt);
  }
  let R = [_(0, 76e3, 8), _(1, 26e3, 5.5)],
    L = new THREE.Vector3();
  w.forEach((Y, q) => {
    let st = new THREE.IcosahedronGeometry(1, 14),
      ct = st.attributes.position,
      V = ze(q + 5),
      ft = V() * 9,
      nt = V() * 9;
    for (let Et = 0; Et < ct.count; Et++) {
      L.fromBufferAttribute(ct, Et).normalize();
      let rt =
          1 +
          (0.16 * Math.sin(L.x * 3.1 + ft) * Math.sin(L.y * 2.7 + nt) +
            0.1 * Math.sin(L.z * 4.3 + ft) +
            0.035 * Math.sin(L.x * 11 + nt) * Math.sin(L.z * 9 + L.y * 7) +
            0.012 * Math.sin(L.y * 23 + L.x * 19)),
        U =
          Math.max(-0.2, L.dot(new THREE.Vector3(Math.cos(ft), 0.4, Math.sin(ft)).normalize()) - 0.62) * 0.55;
      (L.multiplyScalar(rt - Math.max(0, U)), ct.setXYZ(Et, L.x, L.y * 0.72, L.z));
    }
    st.computeVertexNormals();
    let Mt = new THREE.Mesh(
      st,
      f(
        d,
        Fe.replace(Bn, "") +
          "in vec3 vP,vN,vO; out vec4 o; void main(){ float a=fbm(vO*5.),b=fbm(vO*16.),c=vnoise(vO*60.); vec3 N=normalize(vN+(vec3(vnoise(vO*22.),vnoise(vO*22.+7.),vnoise(vO*22.+13.))-.5)*.7); vec3 alb=mix(vec3(.045,.040,.036),vec3(.135,.122,.11),a*.6+b*.4); alb=mix(alb,vec3(.30,.27,.12),smoothstep(.60,.68,fbm(vO*9.+3.))*.6); float fr=smoothstep(.25,.8,N.y+.5*(b-.5)); alb=mix(alb,vec3(.40,.415,.44),fr*.6*smoothstep(.2,.6,c+.25)); o=vec4(lit(vP,N,.08,0.,alb,.10+.2*fr,true),1.); }",
      ),
    );
    (Mt.scale.setScalar(Y[2]),
      Mt.position.set(Y[0], P0(Y[0], Y[1]) + Y[2] * 0.28, Y[1]),
      (Mt.rotation.y = q * 1.7),
      Mt.updateMatrixWorld(),
      l.add(Mt),
      h(Mt, p, q === 4 || q === 5 ? 1 : 0));
  });
  let k =
      "uniform float uT; vec3 shp(vec3 p){ vec2 q=p.xz; float cx=smoothstep(.25,.5,p.x/.98)*smoothstep(.05,.5,p.z/.551); float cy=smoothstep(.2,.5,-p.x/.98)*smoothstep(0.,.5,-p.z/.551); p.y+=cx*cx*(.075+.030*sin(uT*2.3)+.018*sin(uT*5.1+p.x*9.)); p.x-=cx*.05; p.y+=cy*.03; p.y+=.010*sin(p.x*7.+1.)*sin(p.z*9.)+.004*sin(uT*3.+p.x*12.)*(1.-.5*cy); return p; }",
    P = new THREE.PlaneGeometry(E.w, E.h, 40, 24);
  P.rotateX(-Math.PI / 2);
  let C = new THREE.Mesh(
    P,
    f(
      k +
        "out vec3 vP,vN; out vec2 vU; void main(){ vec3 p=shp(position),a=shp(position+vec3(.01,0,0)),b=shp(position+vec3(0,0,.01)); vU=uv; vec3 n=normalize(cross(b-p,a-p)); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*w; }",
      "in vec3 vP,vN; in vec2 vU; out vec4 o; void main(){ vec3 N=normalize(vN); o=vec4(lit(vP,N,.12,.45,vec3(.80,.80,.79),.02,true),1.); }",
    ),
  );
  (C.position.set(E.x, P0(E.x, E.z) + 0.045, E.z),
    (C.rotation.y = E.a),
    C.updateMatrixWorld(),
    l.add(C),
    h(C, k + Yv + "void main(){ shProj((modelMatrix*vec4(shp(position),1.)).xyz); }", 0));
  let A = () =>
      f(
        d,
        `in vec3 vP,vN; out vec4 o; void main(){ vec3 N=normalize(vN); vec3 V=normalize(uCam-vP); vec3 c=vec3(0); for(int i=0;i<2;i++){ float I=i==0?uI.x:uI.y; vec3 v=uL[i]-vP; float r2=dot(v,v); vec3 l=v/sqrt(r2); float d=max(dot(N,l),0.)+.12; float s=pow(max(dot(N,normalize(l+V)),0.),24.); c+=${Da}*I*.22/(r2+.02)*(vec3(.045,.038,.030)*d+vec3(.20,.16,.11)*s); } o=vec4(min(c,vec3(.9)),1.); }`,
      ),
    N = [0, 1].map((Y) => {
      let q = new THREE.Group(),
        st = A(),
        ct = (j, J = 0, Pt = 0, $ = 0) => {
          let tt = new THREE.Mesh(j, st);
          return (tt.position.set(J, Pt, $), q.add(tt), tt);
        };
      (ct(new THREE.CylinderGeometry(0.062, 0.07, 0.022, 28), 0, -0.085, 0),
        ct(new THREE.CylinderGeometry(0.034, 0.05, 0.03, 20), 0, -0.062, 0),
        ct(new THREE.CylinderGeometry(0.026, 0.078, 0.055, 28), 0, 0.105, 0),
        ct(new THREE.CylinderGeometry(0.016, 0.024, 0.03, 16), 0, 0.146, 0));
      let V = ct(new THREE.TorusGeometry(0.026, 0.0035, 8, 24), 0, 0.186, 0);
      for (let j = 0; j < 4; j++) {
        let J = (j * Math.PI) / 2 + Math.PI / 4;
        ct(
          new THREE.CylinderGeometry(0.003, 0.003, 0.18, 8),
          Math.cos(J) * 0.058,
          0.005,
          Math.sin(J) * 0.058,
        );
      }
      ct(new THREE.TorusGeometry(0.058, 0.0026, 8, 32), 0, 0.02, 0).rotation.x = Math.PI / 2;
      let ft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.145, 32, 1, !0),
        f(
          d,
          `in vec3 vP,vN; out vec4 o; uniform float uG; void main(){ vec3 V=normalize(uCam-vP); float f=pow(1.-abs(dot(normalize(vN),V)),2.2); o=vec4(${Da}*uG*(.10+.75*f),1.); }`,
          { uG: { value: 0 } },
          { transparent: !0, blending: THREE.AdditiveBlending, depthWrite: !1 },
        ),
      );
      ((ft.position.y = 0.003), q.add(ft));
      let nt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.1, 0.15),
        f(
          "uniform vec3 uCam; out vec2 vU; void main(){ vU=uv*2.-1.; vec3 w=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 d=normalize(vec3(uCam.x-w.x,0.,uCam.z-w.z)); vec3 r=vec3(d.z,0.,-d.x); w+=r*position.x+vec3(0.,position.y,0.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",
          `in vec2 vU; out vec4 o; uniform float uG,uSeed; void main(){ vec2 p=vU; float k=uG; float y=p.y*.5+.5; p.x+=.10*sin(uT*7.+uSeed+y*5.)*y*y+.05*sin(uT*11.3+uSeed)*y; float w=.34*pow(max(y-.12,0.),.45)*pow(max(1.-y,0.),.72)*1.7*(.35+.65*k); float d=abs(p.x)-w; float f=smoothstep(.05,-.10,d)*smoothstep(.10,.2,y); float core=smoothstep(.0,-.16,d)*smoothstep(.16,.34,y)*smoothstep(.95,.35,y); vec3 c=mix(vec3(1.,.30,.05)*3.5,vec3(1.,.66,.28)*13.,core); float blue=smoothstep(.3,.12,y)*f; c=mix(c,vec3(.10,.20,.8)*1.2,blue*.7); float halo=exp(-dot(p*vec2(1.3,1.),p*vec2(1.3,1.))*3.4)*.6; o=vec4((c*f+${Da}*halo)*k,1.); }`,
          { uG: { value: 0 }, uSeed: { value: Y * 4 } },
          { transparent: !0, blending: THREE.AdditiveBlending, depthWrite: !1 },
        ),
      );
      ((nt.position.y = -0.005), q.add(nt), l.add(q));
      let Mt = Y ? [2.5, 3.2] : [0, 0],
        Et = P0(Mt[0] + 0.3, Mt[1] + 0.12),
        at = [
          [0.3, Et - 0.05, 0.12],
          [0.292, Et + 0.5, 0.118],
          [0.285, Et + 1, 0.115],
          [0.27, Et + 1.28, 0.11],
          [0.2, Et + 1.42, 0.085],
          [0.09, Et + 1.45, 0.04],
          [0, Et + 1.38, 0],
          [-0.012, Et + 1.31, -0.004],
        ].map((j) => new THREE.Vector3(j[0] + Mt[0], j[1], j[2] + Mt[1])),
        rt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(at), 60, 0.0085, 8), A());
      (l.add(rt), rt.updateMatrixWorld(), h(rt, p, Y));
      let U = at[7].clone();
      return { G: q, glass: ft, flame: nt, hook: U, len: 0.3 };
    }),
    G = 7,
    B = new THREE.BufferGeometry();
  B.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([
        0, 0, -0.5, 1, 0, -0.7, 0.9, 0, 0.35, 0, 0, -0.5, 0.9, 0, 0.35, 0, 0, 0.5, 0, 0, -0.5, -0.9, 0, 0.35,
        -1, 0, -0.7, 0, 0, -0.5, 0, 0, 0.5, -0.9, 0, 0.35,
      ]),
      3,
    ),
  );
  let ot = new THREE.InstancedBufferGeometry();
  ot.setAttribute("position", B.attributes.position);
  let ut = new Float32Array(G * 4);
  for (let Y = 0; Y < G; Y++) ut.set([Y, M(), M(), M()], Y * 4);
  (ot.setAttribute("iM", new THREE.InstancedBufferAttribute(ut, 4)), (ot.instanceCount = G));
  let lt = new THREE.Mesh(
    ot,
    f(
      "in vec4 iM; uniform float uT; uniform vec3 uL[2]; out vec3 vP; vec3 pth(float t){ float a=iM.y*6.28; float r=.16+.34*iM.z+.10*sin(t*.7+a); return vec3(cos(t*(1.4+1.1*iM.w)+a)*r+.05*sin(t*7.3+a*3.),.02+.22*sin(t*1.9+a*2.)*(.4+iM.w)+.04*sin(t*9.+a),sin(t*(1.7+.8*iM.y)+a*1.7)*r+.05*sin(t*6.1+a)); } void main(){ vec3 c=uL[0]+pth(uT),c2=uL[0]+pth(uT+.02); vec3 f=normalize(c2-c); vec3 r=normalize(cross(f,vec3(.2,1.,.1))); vec3 u=cross(r,f); float fl=sin(uT*(38.+9.*iM.z)+iM.y*30.); vec3 p=position; float an=fl*1.05*sign(p.x); float x=abs(p.x); vec3 w=c+(r*p.x*cos(an)+u*x*sin(abs(an)*sign(fl))-f*p.z)*(.013+.008*iM.z); vP=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",
      `in vec3 vP; out vec4 o; void main(){ vec3 v=uL[0]-vP; float r2=dot(v,v); o=vec4(min(${Da}*uI.x*.075/(r2+.03)+vec3(0.),vec3(2.2)),1.); }`,
    ),
  );
  ((lt.frustumCulled = !1), l.add(lt));
  let Z = t.pass(
      Fe +
        `uniform vec3 uRo,uRt,uUp,uFw,uLa,uLb; uniform vec2 uI; uniform float uTan,uAsp,uBr,uFade; 
    float sc(vec3 ro,vec3 rd,vec3 L,float t1){ vec3 q=ro-L; float b=dot(q,rd); float D=sqrt(max(dot(q,q)-b*b,.0009)); return (atan((t1+b)/D)-atan(b/D))/D; }
    void main(){ vec2 u=vUv*2.-1.; vec3 rd=normalize(uFw+uRt*u.x*uTan*uAsp+uUp*u.y*uTan); float t1=rd.y<-.001?min(-uRo.y/rd.y+.0,60.):60.; vec3 c=vec3(0);
      float ta=dot(uLa-uRo,rd); vec3 pa=uRo+rd*ta; float m=.55+.9*fbm(pa*vec3(1.6,2.6,1.6)+vec3(uTime*.12,-uTime*.05,uTime*.07)); c+=${Da}*uI.x*.0013*sc(uRo,rd,uLa,t1)*m; if(uI.y>0.){ c+=${Da}*uI.y*.0013*sc(uRo,rd,uLb,t1)*m; }
      // breath: every few seconds a cloud leaves the bottom of the frame and drifts into the light
      for(int k=0;k<2;k++){ float per=5.2; float tt=uTime+float(k)*per*.5+.6; float id=floor(tt/per); float f=fract(tt/per); vec2 p=vec2(u.x*uAsp,u.y); vec2 o0=vec2(-.05+.12*(hash11(id+3.)-.5),-1.12); vec2 ce=o0+vec2(.55*f+.35*f*f,1.0*sqrt(f)*.85); float rad=.10+.75*pow(f,.7); vec2 d=(p-ce)/rad; float n=fbm(vec3(d*1.5+id*7.,tt*.45)); float den=smoothstep(1.,.0,length(d)+.9*(n-.5))*smoothstep(0.,.10,f)*pow(1.-f,1.7); vec3 bp=uRo+rd*1.15; float E=uI.x/(dot(uLa-bp,uLa-bp)+.05); float fw=.35+.65*pow(max(dot(rd,normalize(uLa-uRo)),0.),10.); c+=mix(${Da},vec3(.9,.62,.40),.5)*den*n*E*.011*fw*uBr; }
      o=vec4(c*uFade,1.); }`,
      {
        uRo: new THREE.Vector3(),
        uRt: new THREE.Vector3(),
        uUp: new THREE.Vector3(),
        uFw: new THREE.Vector3(),
        uLa: { value: a[0] },
        uLb: { value: a[1] },
        uI: r.uI,
        uTan: 1,
        uAsp: 1,
        uBr: 1,
        uFade: 1,
      },
      { blending: THREE.AdditiveBlending, transparent: !0 },
    ),
    H = new THREE.Vector3();
  return {
    L: a,
    update(Y, q, st) {
      let ct = Y.t;
      r.uT.value = ct;
      let V = 0.18 + 0.82 * Y.k(0, 0, 1.8, bt.out2),
        ft = Y.k(1, 0.35, 1.5, bt.lin),
        nt = ft <= 0 ? 0 : Ct(bt.out3(ft) * (1 + 0.5 * Math.sin(ft * 9) * (1 - ft))),
        Mt = (Et) =>
          1 + 0.05 * Si(ct * 5 + Et * 31) + 0.035 * Si(ct * 11 + Et * 17) + 0.03 * Si(ct * 1.7 + Et * 7);
      (r.uI.value.set(5.6 * V * Mt(0), 6.6 * nt * Mt(1)),
        N.forEach((Et, at) => {
          let rt = 0.55 + 0.45 * Si(ct * 0.23 + at * 5),
            U = (0.05 * Math.sin(ct * 2.05 + at) + 0.035 * Math.sin(ct * 1.31 + at * 2)) * rt,
            j = (0.085 * Math.sin(ct * 2.3 + 1 + at * 2) + 0.03 * Math.sin(ct * 0.9)) * rt,
            J = Et.len + 0;
          (a[at].set(
            Et.hook.x + Math.sin(j) * J,
            Et.hook.y - Math.cos(j) * Math.cos(U) * J,
            Et.hook.z + Math.sin(U) * J,
          ),
            Et.G.position.copy(a[at]));
          let Pt = 0.35 * Math.sin(ct * 0.37 + at) + at * 0.5;
          (Et.G.rotation.set(U, 0, j),
            Et.G.rotateY(Pt),
            at ? (r.uTw.value.y = Pt) : (r.uTw.value.x = Pt),
            (Et.glass.material.uniforms.uG.value = (at ? nt : V) * 0.55),
            (Et.flame.material.uniforms.uG.value = (at ? nt : V) * Mt(at)),
            (Et.flame.visible = Et.glass.visible = at === 0 || nt > 0));
        }),
        (n.fov = q.fov),
        (n.aspect = q.aspect),
        n.position.copy(q.position).multiplyScalar(1e3),
        n.quaternion.copy(q.quaternion),
        (n.near = Ct(n.position.y * 0.05, 0.05, 4)),
        (n.far = 700),
        n.updateProjectionMatrix(),
        n.updateMatrixWorld(),
        r.uCam.value.copy(n.position),
        (R[1].visible = nt > 0));
    },
    render(Y, q, st) {
      let ct = t.r;
      l.updateMatrixWorld();
      for (let nt = 0; nt < 2; nt++) {
        if (nt && r.uI.value.y <= 0) continue;
        (ct.setRenderTarget(s[nt]), ct.setClearColor(16777215, 1));
        let Mt = ct.getClearColor(wR);
        (ct.setClearColor(bR, 1), ct.clear(), ct.render(c[nt], n));
      }
      t.draw(l, n, e);
      let V = Z.u,
        ft = n.matrixWorld.elements;
      return (
        V.uRo.value.copy(n.position),
        V.uRt.value.set(ft[0], ft[1], ft[2]),
        V.uUp.value.set(ft[4], ft[5], ft[6]),
        V.uFw.value.set(-ft[8], -ft[9], -ft[10]),
        (V.uTan.value = Math.tan((n.fov * Math.PI) / 360)),
        (V.uAsp.value = n.aspect),
        (V.uTime.value = Y.t),
        (V.uBr.value = 1 - Ct(st.rise * 12)),
        Z.render(e),
        e.texture
      );
    },
  };
}

export { P0, xR, Da, gR, Yv, yR, ab };
