/**
 * [INPUT]: 依赖 three 与 11-futures/shaders 的 B0/GR。
 * [OUTPUT]: 提供 t2 uniforms、pn RawShaderMaterial、cn mesh、Gn instancing 与 e2 阴影烘焙。
 * [POS]: 11-futures 的材质与几何装配底座。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import type { Blending, Side } from "three";
import { B0, GR } from "./shaders";

interface MaterialOptions {
  uniforms?: Record<string, any>;
  transparent?: boolean;
  side?: Side;
  depthWrite?: boolean;
  depthTest?: boolean;
  blending?: Blending;
  premult?: boolean;
}

function t2(i, t) {
  let e = (n, o, s) => ({ value: new THREE.Vector3(n, o, s).normalize() });
  return {
    uTime: { value: 0 },
    uT: { value: 0 },
    uWorld: { value: i },
    uMode: { value: 0 },
    uWind: { value: 1 },
    uCool: { value: 0 },
    uOpen: { value: 0 },
    uSea: { value: 0 },
    uClip: { value: 0 },
    uSunL: e(0.78, 0.52, -0.34),
    uSunV: e(-0.022, 0.097, -1),
    uCamP: { value: new THREE.Vector3() },
    uDF: { value: new THREE.Vector4(-112, -176, 1 / 224, 1 / 216) },
    uDN: { value: new THREE.Vector4(-13, 11, 1 / 26, 1 / 18) },
    tBF: { value: null },
    tBN: { value: null },
    tNo: { value: t.noise },
    uScr: { value: new THREE.Vector2(1, 1) },
  };
}
function pn(i: object, t: string, e: string, n: MaterialOptions = {}) {
  let {
      uniforms: o = {},
      transparent: s = !1,
      side: a = THREE.FrontSide,
      depthWrite: r = !0,
      depthTest: l = !0,
      blending: c = THREE.NormalBlending,
      premult: u = !1,
    } = n,
    f: Record<string, any> = { ...i };
  for (let h in o) f[h] = o[h] && typeof o[h] == "object" && "value" in o[h] ? o[h] : { value: o[h] };
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: f,
    vertexShader:
      B0 +
      `uniform mat4 projectionMatrix,viewMatrix; in vec3 position;
` +
      t,
    fragmentShader: B0 + GR + e,
    transparent: s,
    side: a,
    depthWrite: r,
    depthTest: l,
    blending: c,
    premultipliedAlpha: u,
  });
}
function cn(i, t, e = 0) {
  let n = new THREE.Mesh(i, t);
  return ((n.frustumCulled = !1), (n.renderOrder = e), (n.matrixAutoUpdate = !1), n);
}
function Gn(i, t, e) {
  let n = new THREE.InstancedBufferGeometry();
  n.index = i.index;
  for (let o in i.attributes) n.setAttribute(o, i.attributes[o]);
  for (let o in e) {
    let [s, a, r] = e[o],
      l = new THREE.InstancedBufferAttribute(s, a);
    (r && l.setUsage(THREE.DynamicDrawUsage), n.setAttribute(o, l));
  }
  return ((n.instanceCount = t), n);
}
function e2(i, t, e, n, o, s, a = []) {
  let r = e[n].value,
    l = r.x,
    c = r.y,
    u = 1 / r.z,
    f = 1 / r.w,
    h = i.target({ w: o, h: o, depth: !0, type: THREE.FloatType }),
    d = i.target({ w: o, h: o, type: THREE.HalfFloatType }),
    p = new THREE.OrthographicCamera(-u / 2, u / 2, f / 2, -f / 2, 1, 200);
  (p.position.set(l + u / 2, 120, c + f / 2),
    p.up.set(0, 0, 1),
    p.rotation.set(-Math.PI / 2, 0, 0),
    p.updateMatrixWorld(!0));
  let x = a.map((b) => b.visible);
  (a.forEach((b) => (b.visible = !1)), (e.uMode.value = 1));
  let v = e.tBF.value,
    m = e.tBN.value;
  ((e.tBF.value = e.tBF.value || null),
    i.r.setRenderTarget(h),
    i.r.setClearColor(0, 1),
    i.r.clear(!0, !0, !1),
    i.r.render(t, p),
    (e.uMode.value = 0),
    a.forEach((b, y) => (b.visible = x[y])));
  let g = i.pass(
    `uniform sampler2D tA; uniform vec3 uL; uniform vec2 uWD; uniform float uStep;
   float H(vec2 u){ return texture(tA,vec2(u.x,1.-u.y)).r; } // u.y grows with z
   void main(){ vec2 u=vec2(vUv.x,vUv.y); float h0=H(u); vec2 dir=normalize(uL.xz); float tn=uL.y/length(uL.xz); float S=-20.; float t=uStep*1.2;
    for(int i=0;i<110;i++){ vec2 q=u+dir*t/uWD; if(any(greaterThan(abs(q-.5),vec2(.5))))break; S=max(S,H(q)-t*tn); t*=1.045; t+=uStep*.35; }
    float ao=0.,wS=0.; for(int k=0;k<40;k++){ float a=float(k)*2.399963, r=uStep*(1.+float(k)*float(k)*.05); vec2 q=u+vec2(cos(a),sin(a))*r/uWD; float e=atan(max(0.,H(q)-h0-.01)/r)/1.5708; ao+=e; wS+=1.; }
    o=vec4(S,clamp(1.-ao/wS*1.35,0.,1.),h0,1.); }`,
    { tA: h.texture, uL: s, uWD: new THREE.Vector2(u, f), uStep: u / o },
  );
  return (g.render(d), g.dispose(), { out: d, h });
}

export { t2, pn, cn, Gn, e2 };
