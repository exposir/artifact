/**
 * [INPUT]: 依赖 three 与 engine/math 的 Ct/K/kt/ze。
 * [OUTPUT]: 提供灯焰后期、雾光和 rb 最终合成器。
 * [POS]: 08-lamp 的合成层；把点云、世界和辉光写入主渲染目标。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, K, kt, ze } from "../../engine/math";

var bR = new THREE.Color(1, 1, 1),
  wR = new THREE.Color();
function rb(i, t, e) {
  let { gfx: n } = i,
    o = n.target({ depth: !0 }),
    s = n.target({ scale: 0.25 }),
    a = n.target({ scale: 0.25 }),
    r = n.pass(
      "uniform sampler2D tA; uniform vec2 uPx; void main(){ vec3 c=vec3(0); for(int y=0;y<2;y++)for(int x=0;x<2;x++) c+=min(texture(tA,vUv+(vec2(x,y)*2.-1.)*uPx).rgb,vec3(9.)); c*=.25; float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.55,1.9,l); o=vec4(c,1.); }",
      { tA: null, uPx: new THREE.Vector2() },
    ),
    l = n.pass(
      `uniform sampler2D tA; uniform vec2 uS; uniform float uLen; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
    void main(){ vec3 c=vec3(0); float w=0.; vec2 d=(uS-vUv)*uLen; float j=ign(gl_FragCoord.xy); for(int i=0;i<24;i++){ float f=(float(i)+j)/24.; vec2 u=vUv+d*f; float k=exp(-f*1.6)*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5); c+=texture(tA,u).rgb*k; w+=exp(-f*1.6); } o=vec4(c/w,1.); }`,
      { tA: null, uS: new THREE.Vector2(), uLen: 0.9 },
    ),
    c = n.pass(
      "uniform sampler2D tA; uniform vec2 uPx; void main(){ vec3 c=vec3(0); float w=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ float g=exp(-float(x*x+y*y)*.35); c+=texture(tA,vUv+vec2(x,y)*uPx).rgb*g; w+=g; } o=vec4(c/w,1.); }",
      { tA: null, uPx: new THREE.Vector2() },
    ),
    u = n.pass(
      "uniform sampler2D tA,tR,tN; uniform float uRay,uFar,uNear,uNd; void main(){ vec3 c=texture(tA,vUv).rgb*uFar+texture(tR,vUv).rgb*uRay; if(uNear>0.) c+=texture(tN,vUv).rgb*uNear; c*=1.-uNd*smoothstep(.40,.02,vUv.y); o=vec4(c,1.); }",
      { uNd: 0, tA: null, tR: null, tN: null, uRay: 0, uFar: 0, uNear: 0 },
    ),
    f = new THREE.Vector3(),
    h = !1,
    d = 130,
    p = new THREE.InstancedBufferGeometry();
  p.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([0, 0, 0.32, 0, 0, -0.34, 1, 0, -0.1, 0, 0, 0.32, -1, 0, -0.1, 0, 0, -0.34]),
      3,
    ),
  );
  let x = ze(44),
    v = new Float32Array(d * 4);
  for (let y = 0; y < d; y++) v.set([y < 78 ? 0 : 1, x(), x(), x()], y * 4);
  (p.setAttribute("iB", new THREE.InstancedBufferAttribute(v, 4)), (p.instanceCount = d));
  let m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      side: THREE.DoubleSide,
      uniforms: {
        uRo: t.cam.uRo,
        uRt: t.cam.uRt,
        uUp: t.cam.uUp,
        uFw: t.cam.uFw,
        uSc: t.U.uSc,
        uT: t.U.uT,
        uA: { value: 0 },
        tD: { value: null },
      },
      vertexShader: `precision highp float; in vec3 position; in vec4 iB; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uRo,uRt,uUp,uFw; uniform float uSc,uT; uniform sampler2D tD; out float vA; vec3 pth(float t){ float g=iB.x; float T=t/(g<.5?64.:95.)+g*.37; float f=fract(T); float a=iB.y*6.283; vec2 o=vec2(cos(a),sin(a))*sqrt(iB.z); float D=g<.5?.85:1.9; vec3 c=uFw*(D+.22*o.y+.05*sin(t*.5+a*3.))+uRt*((f-.5)*(g<.5?-2.9:5.6)*D/.95+.34*o.x*D+.03*sin(t*.63+a*5.))+uUp*(.16*D+.30*D*sin(f*3.1+g)*.6+.11*D*(iB.w-.5)+.03*sin(t*.8+a*4.)); return uRo+uSc*c; }
      void main(){ vec3 c=pth(uT),d=pth(uT+.4)-c; vec3 f=normalize(d+vec3(1e-6)); vec3 r=normalize(cross(f,vec3(0.,1.,0.))); vec3 u=cross(r,f); float fl=sin(uT*(5.5+2.*iB.w)+iB.y*40.)*(.5+.5*sin(uT*.9+iB.z*20.)); float s=uSc*(.0058+.0030*iB.w); float an=.25+.65*fl; vec3 w=c+s*(r*position.x*cos(an)+u*abs(position.x)*sin(an)+f*position.z*.8); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vec4 cc=projectionMatrix*viewMatrix*vec4(c,1.); float td=textureLod(tD,cc.xy/cc.w*.5+.5,0.).a; float dist=length(c-uRo); vA=smoothstep(dist*.96,dist,td); float ff=abs(cc.x/cc.w); vA*=1.-smoothstep(1.02,1.12,ff); }`,
      fragmentShader:
        "precision highp float; in float vA; out vec4 o; uniform float uA; void main(){ o=vec4(vec3(.030,.034,.060),vA*uA*.92); }",
    }),
    g = new THREE.Mesh(p, m);
  g.frustumCulled = !1;
  let b = new THREE.Scene();
  return (
    b.add(g),
    {
      resize() {},
      render(y, S, M, w, E) {
        h ||
          ((h = !0),
          t.render(S, !0),
          (r.u.tA.value = t.tex),
          r.render(s),
          (l.u.tA.value = s.texture),
          l.render(a),
          (c.u.tA.value = a.texture),
          c.render(s),
          (m.uniforms.tD.value = t.pm.uniforms.tD.value = t.tex),
          n.r.setRenderTarget(o),
          n.r.render(t.pScene, M),
          n.r.render(b, M),
          t.invalidate());
        let T = t.U,
          _ = T.uSunI.value,
          R = w.h > 0.02 ? kt(Ct((w.h - 0.02) / 0.1)) : 0,
          L = 1 - kt(Ct((w.h - 0.05) / 0.1));
        R > 0 ? t.render(S, E) : t.invalidate();
        let k = 0;
        if (R > 0 && _ > 0.01) {
          f.copy(T.uSun.value).multiplyScalar(1e3).add(M.position).project(M);
          let A = f.x * 0.5 + 0.5,
            N = f.y * 0.5 + 0.5;
          ((k = 0.27 * _),
            (r.u.tA.value = t.tex),
            r.u.uPx.value.set(1 / n.W, 1 / n.H),
            r.render(s),
            (l.u.tA.value = s.texture),
            l.u.uS.value.set(Ct(A, -0.2, 1.2), Ct(N, -0.2, 1.2)),
            l.render(a),
            (c.u.tA.value = a.texture),
            c.u.uPx.value.set(1 / s.width, 1 / s.height),
            c.render(s));
        }
        let P = L > 0 ? e.render(S, M, w) : null;
        ((u.u.tA.value = t.tex),
          (u.u.tR.value = s.texture),
          (u.u.tN.value = P),
          (u.u.uRay.value = k),
          (u.u.uFar.value = R),
          (u.u.uNear.value = P ? L : 0),
          (u.u.uNd.value = 0.72 * S.k(2, 5.5, 9.5, kt)),
          u.render(o),
          w.h > 0.0025 &&
            T.uKin.value > 0 &&
            ((t.pm.uniforms.tD.value = t.tex),
            (t.pm.uniforms.uH.value = n.H),
            (t.pm.uniforms.uOcc.value = R),
            (t.pm.uniforms.uFlat.value = Math.max(0.14, Math.min(1, -t.cam.uFw.value.y + 0.12))),
            n.r.setRenderTarget(o),
            n.r.render(t.pScene, M)));
        let C = S.k(2, 4.2, 7.5, kt);
        (C > 0 &&
          ((m.uniforms.uA.value = C),
          (m.uniforms.tD.value = t.tex),
          n.r.setRenderTarget(o),
          n.r.render(b, M)),
          n.post(o, y, {
            exposure: K(0.95, 0.78, Ct(_)),
            bloom: K(0.75, 0.42, Ct(_)),
            threshold: K(0.55, 1.2, Ct(_)),
            radius: 0.85,
            tone: "aces",
            contrast: K(1.06, 1.22, Ct(_)),
            saturation: K(1.16, 1.2, Ct(_)),
            vignette: K(0.35, 0.22, Ct(_)),
            grain: 0.028,
            halation: 0.6,
            time: S.t,
          }));
      },
    }
  );
}

export { bR, wR, rb };
