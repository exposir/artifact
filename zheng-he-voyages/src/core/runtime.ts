/**
 * [INPUT]: 依赖 three 与宿主页面 #gl / #hud DOM 节点。
 * [OUTPUT]: 提供 Three.js 别名 T、数学工具、WebGL 渲染器、主场景/相机、全局 uniforms U、波浪函数 waveH 与动态灯光控制。
 * [POS]: core/ 底层运行时与渲染上下文单源，供全部场景、海面、宝船舰队与电影编排模块消费。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";

THREE.ColorManagement.enabled = false;

const T = THREE, $ = (s: string): any => document.querySelector(s);
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sat = (x: number) => clamp(x, 0, 1);
const smooth = (a: number, b: number, x: number) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = (t: number) => { t = sat(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const V3 = (x?: number, y?: number, z?: number) => new T.Vector3(x, y, z);
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MOBILE = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 620;
const Q = MOBILE
  ? { dpr: 2, scale: .78, rings: 72, segs: 96, pcap: 900, bloom: 4, fxaa: false, hiSail: 6, hiHull: 30 }
  : { dpr: 2, scale: 1, rings: 110, segs: 160, pcap: 2200, bloom: 5, fxaa: true, hiSail: 8, hiHull: 42 };
const canvas = $("#gl");
let renderer: THREE.WebGLRenderer, GLOK = true;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false });
} catch {
  GLOK = false;
}
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(45, 1, .3, 60000);
let HDR = false;
if (GLOK) {
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q.dpr));
  renderer.autoClear = false;
  const gl = renderer.getContext();
  HDR = renderer.capabilities.isWebGL2 && !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
}
const U = {
  uTime: { value: 0 }, uSunDir: { value: V3(1, .2, 0).normalize() }, uSunCol: { value: V3(1, 1, 1) },
  uSkyZen: { value: V3(.1, .1, .1) }, uSkyHor: { value: V3(.3, .3, .3) }, uAmb: { value: V3(.2, .2, .2) },
  uFogDen: { value: .0005 }, uSunGlow: { value: 1 }, uChart: { value: 0 }, uSwell: { value: 1 }, uChop: { value: 1 },
  uFill: { value: 1 }, uLamp: { value: 0 }, uCloud: { value: .5 }, uStars: { value: 0 }, uLightning: { value: 0 },
  uWater: { value: V3(.02, .05, .055) }, uScat: { value: 0 }, uSunK: { value: 1 }, uFoam: { value: 0 },
  uLPos: { value: [new T.Vector4(0, -9999, 0, 1), new T.Vector4(0, -9999, 0, 1), new T.Vector4(0, -9999, 0, 1), new T.Vector4(0, -9999, 0, 1)] },
  uLCol: { value: [V3(0, 0, 0), V3(0, 0, 0), V3(0, 0, 0), V3(0, 0, 0)] },
  uChartC: { value: V3(0, 2600, 0) }
};
const mkU = (extra?: Record<string, any>): Record<string, any> => Object.assign({}, U, extra || {});
const G_COMMON = `
uniform float uTime, uFogDen, uSunGlow, uChart, uScat, uSunK, uLamp;
uniform vec3 uSunDir, uSunCol, uSkyZen, uSkyHor, uAmb;
uniform vec4 uLPos[4]; uniform vec3 uLCol[4];
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x), mix(hash12(i+vec2(0.,1.)),hash12(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
float fbm2(vec2 p){ return .6*vnoise(p)+.4*vnoise(p*2.1+vec2(5.2,1.3)); }
vec3 skyBase(vec3 d){
  float h=clamp(d.y,0.,1.);
  vec3 c=mix(uSkyHor,uSkyZen,pow(h,.55));
  float sd=max(dot(d,uSunDir),0.);
  c+=uSunCol*uSunGlow*(pow(sd,5.)*.07+pow(sd,40.)*.28);
  return c;
}
vec3 ptScatter(vec3 wp){
  vec3 s=vec3(0.);
  for(int i=0;i<4;i++){ vec3 L=uLPos[i].xyz-wp; float r=uLPos[i].w; float a=1./(1.+dot(L,L)/(r*r)); s+=uLCol[i]*a*a; }
  return s;
}
vec3 ptLights(vec3 wp, vec3 n){
  vec3 s=vec3(0.);
  for(int i=0;i<4;i++){ vec3 L=uLPos[i].xyz-wp; float r=uLPos[i].w; float d2=dot(L,L); float a=1./(1.+d2/(r*r));
    s+=uLCol[i]*a*a*max(dot(n,L*inversesqrt(d2+1e-4))*.75+.25,0.); }
  return s;
}
vec3 applyFog(vec3 c, vec3 wp){
  vec3 v=wp-cameraPosition; float d=length(v);
  float f=1.-exp(-d*uFogDen);
  vec3 fc=skyBase(normalize(vec3(v.x,max(v.y,0.)*.25+d*.03,v.z)));
  fc+=ptScatter(mix(cameraPosition,wp,.65))*uScat;
  return mix(c,fc,f);
}
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;
const WAVES = [[.97, .24, 190, 1.55], [.80, -.60, 118, .78], [.55, .83, 67, .34], [-.3, .95, 37, .16], [.9, -.42, 21, .075]];
const G_WAVE = `
uniform float uSwell, uChop;
vec3 waveD(vec2 p, float t){
  vec3 r=vec3(0.);
  ${WAVES.map((w, i) => `{ vec2 d=vec2(${w[0].toFixed(3)},${w[1].toFixed(3)}); float k=${(Math.PI * 2 / w[2]).toFixed(5)}; float a=${w[3].toFixed(3)}*${i < 2 ? "uSwell" : "mix(uSwell,uChop,.6)"};
    float ph=k*dot(d,p)-${Math.sqrt(9.8 * Math.PI * 2 / w[2]).toFixed(4)}*t+${(i * 1.7).toFixed(2)}; float s=sin(ph), c=cos(ph);
    r+=vec3(a*s, a*k*c*d.x, a*k*c*d.y); }`).join("\n  ")}
  return r;
}`;
function waveH(x: number, z: number, t: number) {
  let h = 0; const sw = U.uSwell.value, ch = U.uChop.value;
  for (let i = 0; i < 5; i++) {
    const w = WAVES[i], k = Math.PI * 2 / w[2], a = w[3] * (i < 2 ? sw : lerp(sw, ch, .6));
    h += a * Math.sin(k * (w[0] * x + w[1] * z) - Math.sqrt(9.8 * k) * t + i * 1.7);
  }
  return h;
}
const LIGHTS = [0, 1, 2, 3].map(() => ({ life: 0, dur: 1, col: V3(0, 0, 0), k: 0 }));
function setLamp(x: number, y: number, z: number, r: number, g: number, b: number, rad: number) {
  U.uLPos.value[0].set(x, y, z, rad); U.uLCol.value[0].set(r, g, b);
}
let flashSlot = 1;
function flash(x: number, y: number, z: number, r: number, g: number, b: number, rad: number, dur: number) {
  const i = flashSlot; flashSlot = (flashSlot % 3) + 1;
  U.uLPos.value[i].set(x, y, z, rad); LIGHTS[i].col.set(r, g, b); LIGHTS[i].life = LIGHTS[i].dur = dur;
}
function tickLights(dt: number) {
  for (let i = 1; i < 4; i++) {
    const L = LIGHTS[i];
    if (L.life > 0) { L.life -= dt; const k = Math.max(L.life / L.dur, 0); U.uLCol.value[i].copy(L.col).multiplyScalar(k * k * k); }
    else U.uLCol.value[i].set(0, 0, 0);
  }
}

export { $, GLOK, G_COMMON, G_WAVE, HDR, MOBILE, Q, REDUCED, T, U, V3, camera, clamp, ease, flash, lerp, mkU, renderer, rng, sat, scene, setLamp, smooth, tickLights, waveH };
