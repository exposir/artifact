/**
 * [INPUT]: 依赖 core/runtime、core/environment 的 sea 与 world/fleet 的宝船几何与舰队坐标。
 * [OUTPUT]: 提供旗舰尾楼甲板、过洋牵星板、旧港火攻战术扇区、水密隔舱、官舱海图室与亚非针路古海图（initDeck/initSignal/initFans/initGlyphs/initGunDeck/initOrlop/initMap）。
 * [POS]: world/ 电影置景层，构建露天帅台与三山帽蟒衣内官人物、十二指乌木牵星台、水密隔舱、烛光官舱与万里海图等全部近景与宏观舞台。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type * as THREE from "three";
import { G_COMMON, G_WAVE, T, U, V3, camera, clamp, ease, lerp, mkU, rng, scene, smooth } from "../core/runtime";
import { sea } from "../core/environment";
import { A0, BAO, FU, MB, NS, SH, ZERO, _e, _p, _q, _s, ships } from "./fleet";

const propMat = new T.ShaderMaterial({
  uniforms: mkU(), side: T.DoubleSide,
  vertexShader: G_COMMON + `
    attribute vec2 aUv, aPM; attribute vec4 aExt; varying vec3 vW, vN; varying vec2 vUv2; varying float vPat; varying vec4 vExt;
    void main(){ mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
      mm=mm*instanceMatrix;
      #endif
      vec4 wp=mm*vec4(position,1.); vW=wp.xyz; vN=normalize(mat3(mm)*normal); vUv2=aUv; vPat=aPM.x; vExt=aExt;
      gl_Position=projectionMatrix*viewMatrix*wp; }`,
  fragmentShader: G_COMMON + `
    varying vec3 vW, vN; varying vec2 vUv2; varying float vPat; varying vec4 vExt;
    void main(){
      vec3 N=normalize(vN), V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N;
      vec3 alb=vExt.rgb; float em=vExt.a; int pat=int(vPat+.5);
      if(pat==1){
        float wpp=length(fwidth(vW))+1e-5;
        alb*=.76+.38*vnoise(vec2(vUv2.x*.6,vUv2.y*11.));
        alb*=1.-.42*smoothstep(.43,.5,abs(fract(vUv2.y*3.6)-.5))*clamp(.2/wpp,0.,1.);
      } else if(pat==2){
        em*=.4+.6*pow(.5+.5*sin(uTime*2.1+vW.x*7.+vW.z*5.),3.);
      } else if(pat==3){
        em*=max(uLamp,.18)*(.85+.15*sin(uTime*9.5+vW.x));
      } else if(pat==4){
        float blue=smoothstep(.25,.65,vnoise(vUv2*9.5+vW.x));
        alb=mix(vec3(.82,.85,.88),vec3(.11,.24,.48),blue*.78);
      }
      vec3 lit=uAmb*(.74+.45*N.y)+uSunCol*uSunK*max(dot(N,uSunDir),0.);
      vec3 col=alb*lit+alb*ptLights(vW,N)+alb*em;
      gl_FragColor=vec4(applyFog(col,vW),1.);
    }`
});

const M4 = () => new T.Matrix4();
const TR = (x: number, y: number, z: number, ry?: number, rz?: number, rx?: number, s?: number) => {
  const m = new T.Matrix4();
  m.compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, "YZX")), V3(s || 1, s || 1, s || 1));
  return m;
};

function figure(b: MB, m: THREE.Matrix4, o?: Record<string, any>) {
  o = o || {};
  const robe = o.coat || [.48, .10, .07], legs = o.legs || [.22, .20, .18], skin = [.54, .39, .28], hat = o.hat || [.04, .04, .05];
  b.m = m; let ty = 1.18;
  if (o.kneel) {
    ty = .84; b.col(legs[0], legs[1], legs[2]); b.box(.08, .2, 0, .6, .2, .4); b.box(.2, .42, .11, .2, .5, .17);
  } else {
    b.col(legs[0], legs[1], legs[2]); b.box(0, .42, .11, .18, .84, .18); b.box(o.stride ? .12 : 0, .42, -.11, .18, .84, .18);
  }
  // Ming robe skirt & torso
  b.col(robe[0], robe[1], robe[2]);
  b.box(0, ty, 0, .28, .66, .46);
  b.box(-.02, ty - .44, 0, .30, .34, .48);
  // Sleeves / raised sighting arm
  if (o.sight) {
    b.box(.34, ty + .28, .18, .58, .15, .15);
    b.box(.30, ty + .22, -.20, .50, .15, .15);
  } else {
    b.box(.04, ty + .02, .29, .16, .58, .15);
    b.box(.04, ty + .02, -.29, .16, .58, .15);
  }
  b.col(skin[0], skin[1], skin[2]); b.box(.02, ty + .47, 0, .21, .25, .21);
  // Ming headwear: Sanshanmao (三山帽 for Inner-Court Eunuch Commanders), Wushamao (乌纱帽 for outer civil officials), or bamboo/cloth cap
  b.col(hat[0], hat[1], hat[2]);
  if (o.sanshan) {
    // Rounded front lacquer-gauze cap + rear three-peaked ridge (无展角三山帽)
    b.box(.03, ty + .62, 0, .20, .13, .22);
    b.box(-.05, ty + .68, 0, .07, .22, .10);
    b.box(-.05, ty + .65, .09, .07, .16, .07);
    b.box(-.05, ty + .65, -.09, .07, .16, .07);
  } else if (o.official) {
    b.box(.01, ty + .64, 0, .22, .17, .23);
    b.box(-.05, ty + .63, 0, .06, .045, .56);
  } else if (o.bambooHat) {
    b.cyl([.02, ty + .59, 0], [.02, ty + .72, 0], .34, .04, 8, 0, true);
  } else {
    b.box(.02, ty + .62, 0, .23, .11, .23);
  }
  // Imperial gift woven-gold Mangyi python pattern (赐织金蟒衣) & white jade belt (白玉腰带)
  if (o.mang) {
    b.col(.88, .68, .24, 3.2, 2);
    b.box(.15, ty + .14, .04, .02, .22, .24);
    b.box(.05, ty + .27, .22, .16, .08, .08);
    b.box(.05, ty + .27, -.22, .16, .08, .08);
    b.col(.88, .86, .80, .9);
    b.box(.01, ty - .11, 0, .31, .05, .49);
  } else if (o.badge) {
    b.col(.84, .64, .22, 2.2, 2);
    b.box(.15, ty + .12, 0, .02, .16, .16);
  }
  b.m = null;
}

function cannon(b: MB, m: THREE.Matrix4, sc?: number) {
  b.m = m; sc = sc || 1;
  // Ming bronze breech-loading Wankouchong (碗口铜铳) on heavy timber carriage
  b.col(.42, .31, .14);
  b.cyl([-1.05 * sc, .72, 0], [1.25 * sc, .72, 0], .23, .17, 8, 0, true);
  b.cyl([1.15 * sc, .72, 0], [1.38 * sc, .72, 0], .26, .28, 8, 0, true);
  b.col(.28, .15, .07);
  for (const z of [.32, -.32]) b.box(-.15 * sc, .44, z, 1.65 * sc, .34, .14);
  b.box(-.12 * sc, .24, 0, 1.55 * sc, .14, .68);
  b.m = null;
}

function palaceLantern(b: MB, x: number, y: number, z: number, sc = 1) {
  b.col(.28, .12, .06);
  b.box(x, y + .48 * sc, z, .68 * sc, .10 * sc, .68 * sc);
  b.box(x, y - .46 * sc, z, .56 * sc, .09 * sc, .56 * sc);
  b.col(.96, .44, .14, 7.5, 3);
  b.cyl([x, y - .42 * sc, z], [x, y + .44 * sc, z], .32 * sc, .36 * sc, 6, 0, true);
}

const vicG = new T.Group(), redG = new T.Group();
vicG.matrixAutoUpdate = redG.matrixAutoUpdate = false;
sea.add(vicG, redG);

let zhengG: THREE.Group, sigMesh: THREE.InstancedMesh, steleMesh: THREE.Mesh;
const QD = SH.deckAt(-18);
const FD = SH.deckAt(31.8);
const ZHENG = V3(-18.2, QD, 4.4);

function initDeck() {
  const b = new MB();
  // Bronze Wankouchong cannons along quarterdeck & foredeck bulwarks
  for (const sd of [1, -1]) {
    for (let k = 0; k < 5; k++) {
      const x = -22 + k * 3.8;
      cannon(b, TR(x, SH.deckAt(x), sd * (SH.railZ(x) - 1.55), -sd * Math.PI / 2), .85);
    }
    for (let k = 0; k < 2; k++) {
      const x = 23.5 + k * 3.6;
      cannon(b, TR(x, SH.deckAt(x), sd * (SH.railZ(x) - 1.45), -sd * Math.PI / 2), .8);
    }
    // Carved vermilion deck balustrades
    b.col(.44, .11, .06);
    for (let x = -33; x < 34; x += 2.8) {
      const xm = x + 1.4, rz = SH.railZ(xm) - .12, dy = SH.deckAt(xm);
      b.box(xm, dy + 1.18, sd * rz, 2.75, .14, .22);
      b.box(xm, dy + .62, sd * rz, .18, 1.15, .20);
    }
  }
  // 24-Mountain Water Compass Pavilion (针房罗盘亭) & cargo hatch gratings
  b.col(.36, .14, .07);
  b.box(-15.6, QD + .58, 0, 1.5, 1.16, 1.5);
  b.col(.74, .56, .22, 1.4);
  b.cyl([-15.6, QD + 1.16, 0], [-15.6, QD + 1.28, 0], .46, .42, 12, 0, true);
  b.col(.14, .10, .07, 0, 1);
  b.box(-4.0, SH.deckAt(-4) + .08, 0, 5.2, .16, 5.4);
  b.box(8.5, SH.deckAt(8.5) + .08, 0, 5.8, .16, 5.6);

  // Bronze departure gong & great vermilion naval drum (启航铜锣与战鼓)
  b.col(.36, .12, .06);
  b.box(-20.5, QD + 1.05, -4.2, .22, 2.1, 2.1);
  b.col(.82, .60, .20, 1.2);
  b.cyl([-20.5, QD + 1.18, -4.2], [-20.32, QD + 1.18, -4.2], .68, .68, 14, 0, true);
  b.col(.52, .12, .07);
  b.cyl([-20.5, QD + .75, 4.4], [-19.3, QD + .75, 4.4], .58, .64, 12, 0, true);

  // Glowing palace lanterns at stern gallery & pavilion eaves
  const py = SH.deckAt(-30);
  for (const z of [-4.6, 0, 4.6]) palaceLantern(b, -35.2, py + 2.8, z, .95);
  for (const z of [-5.5, 5.5]) palaceLantern(b, -25.6, py + 3.2, z, .78);
  for (const z of [-3.4, 3.4]) palaceLantern(b, 35.8, SH.deckAt(35.8) + 1.9, z, .72);

  // Foredeck celestial navigator (火长) sighting Polaris over the bow + officers & crew
  figure(b, TR(32.2, FD, .2, 0, 0, 0, 1.02), { coat: [.11, .18, .32], official: 1, sight: 1, legs: [.32, .30, .26] });
  const rr = rng(1407);
  for (let k = 0; k < 10; k++) {
    const x = -23 + rr() * 46, z = (rr() - .5) * 11;
    if (Math.abs(x + 18) < 4 || Math.abs(x - 2.5) < 3 || Math.abs(x - 15.5) < 3) continue;
    const red = rr() < .42;
    figure(b, TR(x, SH.deckAt(x), z, rr() * 6.28), red
      ? { coat: [.50, .12, .08], official: 1 }
      : { coat: [.14, .20, .30], bambooHat: rr() < .6, legs: [.38, .35, .28] });
  }
  const deck = new T.Mesh(b.build(), propMat); deck.frustumCulled = false; vicG.add(deck);

  // Diplomatic Stone Stele & Porcelain Gift Chests on mid-quarterdeck (shown at Calicut / Malindi)
  const sb = new MB();
  sb.col(.62, .60, .55);
  sb.box(-13.2, QD + .35, -3.2, 1.35, .7, 1.0);
  sb.box(-13.2, QD + 1.65, -3.2, .36, 2.1, .82);
  sb.col(.78, .58, .20, 1.5);
  sb.box(-13.2, QD + 2.78, -3.2, .48, .32, .94);
  sb.col(.8, .84, .88, 0, 4);
  for (const dz of [-1.7, -1.0]) sb.cyl([-12.4, QD + .02, dz], [-12.4, QD + .76, dz], .28, .32, 10, 0, true);
  steleMesh = new T.Mesh(sb.build(), propMat); steleMesh.visible = false; vicG.add(steleMesh);

  // Admiral Zheng He & Deputy Wang Jinghong on the Quarterdeck
  zhengG = new T.Group(); zhengG.position.copy(ZHENG); vicG.add(zhengG);
  const zb = new MB();
  figure(zb, TR(0, 0, 0, -.18, 0, 0, 1.08), { coat: [.58, .09, .06], sanshan: 1, mang: 1, stride: 1, legs: [.18, .16, .16] });
  figure(zb, TR(-.75, 0, -1.15, .08, 0, 0, 1.01), { coat: [.48, .11, .07], sanshan: 1, mang: 1, legs: [.22, .20, .20] });
  const zMesh = new T.Mesh(zb.build(), propMat); zMesh.frustumCulled = false; zhengG.add(zMesh);

  // Chen Zuyi's pirate deck crew & fire braziers on redG
  const pb = new MB();
  for (let k = 0; k < 6; k++) {
    const px = -14 + k * 5.2, pz = (k % 2 ? 1 : -1) * 3.1;
    figure(pb, TR(px, SH.deckAt(px), pz, Math.PI * .5), { coat: [.18, .14, .11], hat: [.35, .12, .08] });
  }
  const pMesh = new T.Mesh(pb.build(), propMat); pMesh.frustumCulled = false; redG.add(pMesh);
}

// 12-Plate Ebony Qianxingban (过洋牵星板十二指北辰测高器)
const STAR_CODES = ["1°36′", "3°12′", "4°48′", "6°24′", "8°00′", "9°36′", "11°12′", "12°48′", "14°24′", "16°00′", "17°36′", "19°12′"];
const sig = { cur: 0, p: 0, hot: 0, pos: V3(), HX: 33.8, HZ: .2, BASE: FD + 1.48 };

function initSignal() {
  const g = new T.BoxGeometry(.08, 1, 1);
  const iF = new T.InstancedBufferAttribute(new Float32Array(12 * 4), 4);
  iF.setUsage(T.DynamicDrawUsage); g.setAttribute("iF", iF);
  const m = new T.ShaderMaterial({
    uniforms: mkU(), side: T.DoubleSide,
    vertexShader: G_COMMON + `
      attribute vec4 iF; varying vec2 vUv2; varying vec4 vF; varying vec3 vW, vN;
      void main(){
        mat4 mm=modelMatrix*instanceMatrix; vec4 wp=mm*vec4(position,1.);
        vW=wp.xyz; vN=normalize(mat3(mm)*normal); vUv2=uv; vF=iF;
        gl_Position=projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader: G_COMMON + `
      varying vec2 vUv2; varying vec4 vF; varying vec3 vW, vN;
      void main(){
        float s=vUv2.x, t=vUv2.y;
        vec3 ebony=vec3(.07,.048,.032)*(.85+.3*vnoise(vUv2*14.+vF.x*3.));
        vec3 brass=vec3(.88,.66,.24);
        float border=max(step(.91,abs(s-.5)*2.),step(.91,abs(t-.5)*2.));
        float ticks=step(.82,t)*step(abs(fract(s*max(vF.x+1.,2.))-.5),.07);
        float topEdge=smoothstep(.90,.99,t);
        vec3 c=mix(ebony,brass,max(border*.85,ticks*.75));
        vec3 N=normalize(vN);
        vec3 lit=uAmb*1.5+uSunCol*uSunK*max(dot(N,uSunDir),0.)+vec3(.35,.28,.18);
        vec3 col=c*lit+brass*(topEdge*(.18+vF.w*.38)+border*(.12+vF.w*.32));
        gl_FragColor=vec4(applyFog(col,vW),1.);
      }`
  });
  sigMesh = new T.InstancedMesh(g, m, 12); sigMesh.frustumCulled = false; vicG.add(sigMesh);
}

const _m4 = new T.Matrix4();
function updateSignal(show: boolean) {
  const iF = sigMesh.geometry.attributes.iF as THREE.InstancedBufferAttribute;
  sigMesh.visible = show;
  if (!show) return;
  const active = clamp(sig.cur, 0, 11), e = ease(sig.p);
  for (let j = 0; j < 12; j++) {
    const sz = .32 + (j + 1) * .085;
    if (j === active && sig.p > .01) {
      const y = lerp(sig.BASE + .2, sig.BASE + 1.45 + j * .06, e);
      _e.set(0, -.28, -.12); _q.setFromEuler(_e); _p.set(sig.HX, y, sig.HZ - .95); _s.set(1, sz, sz * 1.12);
      _m4.compose(_p, _q, _s);
      sigMesh.setMatrixAt(j, _m4);
      iF.setXYZW(j, j + 1, 1, j * .5, sig.hot);
      sig.pos.set(sig.HX, y + sz * .62, sig.HZ - .95);
    } else {
      sigMesh.setMatrixAt(j, ZERO);
      iF.setXYZW(j, j + 1, 0, 0, 0);
    }
  }
  sigMesh.instanceMatrix.needsUpdate = true; iF.needsUpdate = true;
}

// Water-surface tactical fire-ambush & windward counterstrike arcs (旧港海峡伏击与顺风火攻扇区)
const fans: Record<string, any> = { n: 0, mesh: null, k: { value: 0 } };
function initFans() {
  const NR = 22, NA2 = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA2; j++) { pos.push(i / NR, 0, (j / NA2) * 2 - 1); uv.push(i / NR, (j / NA2) * 2 - 1); }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA2; j++) { const a = i * (NA2 + 1) + j, b = a + NA2 + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const N = 22, iFan = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  iFan.setUsage(T.DynamicDrawUsage); g.setAttribute("iFan", iFan);
  const m = new T.ShaderMaterial({
    uniforms: mkU({ uK: fans.k }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: G_COMMON + G_WAVE + `
      attribute vec4 iFan; varying vec2 vUv2; varying vec4 vF;
      void main(){
        float r=position.x*iFan.x, a=position.z*iFan.y; vec3 p=vec3(cos(a)*r,0.,sin(a)*r);
        vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.); wp.y=waveD(wp.xz,uTime).x+.38;
        vUv2=uv; vF=iFan; gl_Position=projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader: G_COMMON + `
      varying vec2 vUv2; varying vec4 vF; uniform float uK;
      void main(){
        float r=vUv2.x, a=abs(vUv2.y); float k=clamp(uK*1.35-vF.w*.35,0.,1.); if(r>k) discard;
        float body=pow(1.-r,.9)*smoothstep(1.,.86,a)*smoothstep(0.,.03,r);
        float ring=pow(.5+.5*sin(r*32.-uTime*2.4+vF.w*20.),6.);
        float edge=smoothstep(.86,.95,a)*(1.-smoothstep(.95,1.,a));
        float al=body*(.22+.5*ring)+edge*pow(1.-r,.5)*.9+smoothstep(k-.02,k,r)*.5*smoothstep(1.,.9,a);
        vec3 c=vF.z<.5?vec3(2.8,.85,.25):vec3(.55,1.25,1.8);
        gl_FragColor=vec4(c*al*uK*(vF.z<.5?.45:.68),1.);
      }`
  });
  fans.mesh = new T.InstancedMesh(g, m, N); fans.mesh.frustumCulled = false; fans.mesh.renderOrder = 4; fans.mesh.visible = false; sea.add(fans.mesh);
}

function placeFans() {
  const L: any[] = [], iFan = fans.mesh.geometry.attributes.iFan as THREE.InstancedBufferAttribute;
  // Ming windward fire-cannon sweep forward & abeam; Chen Zuyi's pirate pincer arcs closing from ahead
  for (const i of [BAO, 1, 2, FU, 13]) L.push({ s: ships[i], ang: ships[i].h, r: 440, w: .44, c: 0 });
  for (const a of [2, 5, 7, 9, 12]) L.push({ s: ships[A0 + a], ang: ships[A0 + a].h, r: 300, w: .38, c: 1 });
  L.forEach((f, j) => {
    const s = f.s;
    _e.set(0, f.ang, 0); _q.setFromEuler(_e); _p.set(s.x, 0, s.z); _s.set(1, 1, 1); _m4.compose(_p, _q, _s);
    fans.mesh.setMatrixAt(j, _m4); iFan.setXYZW(j, f.r, f.w, f.c, (j * .37) % 1);
  });
  fans.mesh.count = L.length; fans.mesh.instanceMatrix.needsUpdate = true; iFan.needsUpdate = true;
}

// Top-down anti-aliased parchment ship glyphs (宣纸海图船符)
const glyphs: Record<string, any> = {};
function initGlyphs() {
  const g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
  const iG = new T.InstancedBufferAttribute(new Float32Array(NS * 4), 4);
  iG.setUsage(T.DynamicDrawUsage); g.setAttribute("iG", iG);
  const m = new T.ShaderMaterial({
    uniforms: mkU({ uChartC: U.uChartC }), transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `attribute vec4 iG; varying vec2 vP; varying vec4 vG; varying vec3 vW;
      void main(){ vP=vec2(position.x,position.z); vG=iG; vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `varying vec2 vP; varying vec4 vG; varying vec3 vW; uniform float uChart; uniform vec3 uChartC;
      void main(){
        if(vG.y<.01) discard;
        float x=vP.x, y=abs(vP.y);
        // Bluff Ming Fuchuan outline vs narrow European caravel outline (vG.x > 1.5)
        float w=vG.x>1.5
          ?(x>0.?.31*(1.-pow(smoothstep(.08,.96,x),1.6)):.31*(1.-.35*smoothstep(-.5,-.98,x)))
          :(x>0.?.40*(1.-.52*pow(smoothstep(.25,.98,x),1.8)):.40*(1.-.22*smoothstep(-.55,-.98,x)));
        float d=min(w-y,min((x+.96)*.7,(0.96-x)*.85)); float aa=fwidth(d)+1e-4;
        float fill=smoothstep(0.,aa,d), edge=fill*(1.-smoothstep(.08,.08+aa,d));
        float ribs=0.;
        for(int i=0;i<5;i++){ ribs=max(ribs,1.-smoothstep(.045,.045+aa,abs(x-(-.62+.32*float(i))))*step(y,w*.85)); }
        vec3 ink=vG.x<.5?vec3(.52,.11,.06):(vG.x<1.5?vec3(.46,.28,.09):vec3(.07,.14,.36));
        float a=mix(fill,max(edge,fill*.38),vG.z);
        vec3 c=mix(ink,vec3(.88,.76,.54),ribs*(1.-vG.z)*.55);
        vec2 q=vW.xz-uChartC.xz; float lamp=exp(-dot(q,q)/(uChartC.y*uChartC.y));
        c*=(.2+.85*lamp)*mix(1.,.42,vG.w);
        gl_FragColor=vec4(c,a*vG.y*uChart*mix(1.,.48,vG.w));
      }`
  });
  glyphs.mesh = new T.InstancedMesh(g, m, NS); glyphs.mesh.frustumCulled = false; glyphs.mesh.renderOrder = 6; sea.add(glyphs.mesh);
  glyphs.iG = iG; glyphs.size = 66; glyphs.ghost = 0; glyphs.dim = new Float32Array(NS);
}

function updateGlyphs() {
  const on = U.uChart.value > .02; glyphs.mesh.visible = on; if (!on) return;
  for (const s of ships) {
    const sc = s.curScale != null ? s.curScale : s.scale;
    _e.set(0, s.h, 0); _q.setFromEuler(_e); _p.set(s.x, 3.5, s.z);
    _s.set(glyphs.size * sc, 1, glyphs.size * sc); _m4.compose(_p, _q, _s);
    glyphs.mesh.setMatrixAt(s.i, _m4);
    const kind = s.nation >= 2 ? 2 : s.nation;
    glyphs.iG.setXYZW(s.i, kind, s.gvis == null ? 1 : s.gvis, s.ming ? glyphs.ghost : 0, glyphs.dim[s.i]);
  }
  glyphs.mesh.instanceMatrix.needsUpdate = true; glyphs.iG.needsUpdate = true;
}

// Interior Stage A: 13-Compartment Watertight Treasure Hold (宝船水密隔舱与青花瓷丝绸货舱, GY = -500)
const GY = -500, OY = -800, BAYS = 6, bayX = (i: number) => -25 + i * 10;
const gunG = new T.Group(), orlG = new T.Group();
scene.add(gunG, orlG);
gunG.visible = orlG.visible = false;

const shaftMat = new T.ShaderMaterial({
  uniforms: mkU({ uK: { value: 1 } }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
  vertexShader: `attribute vec2 aUv; attribute vec4 aExt; varying vec2 vUv2; varying vec3 vW; varying vec4 vE;
    void main(){ vUv2=aUv; vE=aExt; vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
  fragmentShader: G_COMMON + `varying vec2 vUv2; varying vec3 vW; varying vec4 vE; uniform float uK;
    void main(){ float l=vUv2.y, s=abs(vUv2.x); float n=fbm2(vec2(vW.x*.8+uTime*.06,vW.y*1.5-uTime*.05+vW.z*.6));
      float a=smoothstep(1.,.22,s)*pow(1.-l,1.25)*smoothstep(0.,.06,l)*(.36+.88*n); gl_FragColor=vec4(vE.rgb*a*vE.a*uK,1.); }`
});

const gd: Record<string, any> = { shafts: null };

function initGunDeck() {
  const b = new MB(), W = 8.4, Hh = 3.9;
  b.m = TR(0, GY, 0);
  // Heavy nanmu keel floor, bilge planking & overhead deck beams
  b.col(.19, .13, .08, 0, 1); b.box(0, -.12, 0, 68, .24, W * 2);
  b.col(.10, .07, .045, 0, 1); b.box(0, Hh + .15, 0, 68, .26, W * 2);
  b.col(.26, .16, .08); b.box(0, .14, 0, 68, .28, .75); // central dragon-spine keelson (龙骨)
  for (let x = -31; x <= 31; x += 2.0) b.box(x, Hh - .16, 0, .32, .34, W * 2 - .6);

  // Curved hull walls & heavy ribs
  for (const sd of [1, -1]) {
    b.col(.16, .11, .07, 0, 1); b.box(0, Hh * .5, sd * W, 68, Hh + .2, .55);
    b.col(.22, .14, .08);
    for (let x = -30; x <= 30; x += 2.5) b.box(x, Hh * .5, sd * (W - .35), .36, Hh, .45);
  }

  // Transverse Watertight Bulkheads (水密隔舱壁) with central inspection archway (z in [-2.1, 2.1] kept open!)
  for (let i = 0; i <= BAYS; i++) {
    const bx = -30 + i * 10;
    b.col(.22, .13, .075, 0, 1);
    b.box(bx, Hh * .5, -5.25, .52, Hh, 6.2);
    b.box(bx, Hh * .5, 5.25, .52, Hh, 6.2);
    b.box(bx, Hh - .48, 0, .52, .96, 4.3); // lintel beam above archway
    // Watertight rabbeted timber door jambs & iron clamps
    b.col(.36, .14, .07);
    b.box(bx, 1.45, -2.15, .64, 2.9, .26);
    b.box(bx, 1.45, 2.15, .64, 2.9, .26);
  }

  // Offset massive mast trunks (at z = +/- 2.9 so central corridor sightline stays dramatic & clear), freshwater tanks, porcelain & silk crates
  const rr = rng(1409);
  for (let i = 0; i < BAYS; i++) {
    const cx = bayX(i);
    if (i === 1 || i === 3 || i === 5) {
      const mz = i === 3 ? 2.85 : -2.85;
      b.col(.38, .17, .08); b.cyl([cx, 0, mz], [cx, Hh, mz], .62, .58, 10);
    }
    // Sealed teak freshwater cisterns (甘泉水柜) & crimson silk/tea chests on port; Jingdezhen blue-and-white porcelain jars on starboard
    b.col(.25, .17, .09); b.box(cx - 1.8, .68, -5.4, 3.2, 1.36, 2.4);
    b.col(.46, .12, .07); b.box(cx + 1.9, .48, -5.1, 2.2, .96, 1.6);
    b.col(.74, .56, .20); b.box(cx + 1.9, .52, -4.28, .3, .24, .06);
    for (let k = 0; k < 5; k++) {
      const jx = cx - 2.6 + k * 1.3, jz = 4.2 + (k % 2) * 1.35, jh = .78 + rr() * .28;
      b.col(.82, .85, .89, 0, 4);
      b.cyl([jx, 0, jz], [jx, jh * .65, jz], .26, .38, 10, 0, true);
      b.cyl([jx, jh * .65, jz], [jx, jh, jz], .38, .20, 10, 0, true);
    }
    // Hanging brass hold lantern
    b.col(.28, .18, .07); b.box(cx, Hh - .52, 1.65, .22, .38, .22);
    b.col(1, .58, .18, 5.5, 3); b.box(cx, Hh - .54, 1.65, .14, .24, .14);
  }
  b.m = null;

  // Shipwrights & quartermasters inspecting bulkheads & cargo
  figure(b, TR(-14.2, GY, -1.3, .45, 0, 0, 1), { coat: [.14, .20, .32], official: 1, legs: [.32, .30, .24] });
  figure(b, TR(-4.5, GY, 1.4, -1.2, 0, 0, .98), { coat: [.34, .27, .19], kneel: 1, bambooHat: 1 });
  figure(b, TR(5.8, GY, -1.1, .9, 0, 0, 1.02), { coat: [.48, .12, .08], stride: 1 });
  gunG.add(new T.Mesh(b.build(), propMat));

  // Volumetric shafts of golden daylight pouring down through overhead cargo hatches
  const s = new MB();
  for (let i = 0; i < BAYS; i++) {
    const x = bayX(i);
    s.ext = [1.55, 1.22, .76, .52];
    let q = s.v(x - 1.1, GY + Hh - .05, -.9, 0, 1, 0, -1, 0);
    s.v(x + 1.1, GY + Hh - .05, -.9, 0, 1, 0, 1, 0);
    s.v(x - 2.3, GY + .05, 1.8, 0, 1, 0, -1, 1);
    s.v(x + 2.3, GY + .05, 1.8, 0, 1, 0, 1, 1);
    s.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
    q = s.v(x, GY + Hh - .05, -1.3, 1, 0, 0, -1, 0);
    s.v(x, GY + Hh - .05, .4, 1, 0, 0, 1, 0);
    s.v(x - .9, GY + .05, .2, 1, 0, 0, -1, 1);
    s.v(x + .9, GY + .05, 2.5, 1, 0, 0, 1, 1);
    s.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
  }
  gd.shafts = new T.Mesh(s.build(), shaftMat); gd.shafts.renderOrder = 15; gunG.add(gd.shafts);
}

// Interior Stage B: Candlelit Admiral's Chart & Archive Cabin (宣德八年 · 宝船官舱灯下, OY = -800)
const orl: Record<string, any> = { lantern: null, ang: 0, vel: 0, pos: V3(-.15, OY + 2.32, -1.95) };
function initOrlop() {
  const b = new MB(); b.m = TR(0, OY, 0);
  // Dark polished lacquered cabin floor, overhead beams, vermilion pillars & stern lattice casements
  b.col(.16, .10, .065, 0, 1); b.box(0, -.1, 0, 16, .2, 10.6);
  b.col(.09, .06, .04, 0, 1); b.box(0, 2.55, 0, 16, .2, 10.6);
  b.col(.15, .095, .06);
  for (let x = -7; x <= 7; x += 1.4) b.box(x, 2.36, 0, .28, .28, 10.2);
  b.col(.12, .08, .055);
  b.box(0, 1.25, -4.6, 16, 2.6, .45); b.box(0, 1.25, 4.9, 16, 2.6, .45);
  b.box(-7.6, 1.25, 0, .45, 2.6, 10.6); b.box(7.6, 1.25, 0, .45, 2.6, 10.6);
  // Warm moonlit lattice windows on back cabin wall
  for (const wx of [-3.4, 0, 3.4]) {
    b.col(.36, .11, .06); b.box(wx, 1.48, -4.34, 1.9, 1.25, .1);
    b.col(.16, .22, .34, 1.1); b.box(wx, 1.48, -4.3, 1.62, .98, .06);
    b.col(.28, .10, .05);
    for (const d of [-.4, 0, .4]) { b.box(wx + d, 1.48, -4.26, .05, 1.0, .08); b.box(wx, 1.48 + d * .6, -4.26, 1.64, .05, .08); }
  }
  // Red-lacquer cabin pillars
  b.col(.42, .10, .06);
  for (const px of [-4.6, 4.6]) for (const pz of [-3.2, 2.6]) b.cyl([px, 0, pz], [px, 2.45, pz], .22, .20, 10);

  // Carved Ming chart table (海图长案) at (0, OY, -2.1)
  b.col(.22, .11, .06);
  b.box(-.2, .80, -2.1, 3.9, .10, 1.45);
  for (const [lx, lz] of [[-1.95, -2.7], [1.55, -2.7], [-1.95, -1.5], [1.55, -1.5]]) b.box(lx, .39, lz, .14, .78, .14);
  // Unrolled 20-foot "Zheng He Hanghai Tu" silk scroll + wooden rollers
  b.col(.76, .64, .42, .18); b.box(-.25, .86, -2.1, 2.85, .025, .92);
  b.col(.46, .14, .08);
  b.cyl([-1.7, .88, -2.6], [-1.7, .88, -1.6], .06, .06, 10, 0, true);
  b.cyl([1.2, .89, -2.6], [1.2, .89, -1.6], .085, .085, 10, 0, true);
  // Ink coastline strokes & bronze 24-mountain water compass bowl + celadon vessel on the scroll
  b.col(.22, .14, .08); b.box(-.35, .876, -2.15, 2.2, .008, .035); b.box(-.1, .876, -1.95, 1.5, .008, .025);
  b.col(.78, .58, .22, 1.2); b.cyl([.72, .86, -1.85], [.72, .96, -1.85], .19, .21, 12, 0, true);
  b.col(.75, .82, .86, 0, 4); b.cyl([-1.15, .86, -1.82], [-1.15, 1.08, -1.82], .10, .12, 10, 0, true);

  // Stacked wooden Zhenlubu route ledgers (《针路簿》与《瀛涯胜览》书匣) & folded crimson Admiral's robe with golden badge
  b.col(.18, .11, .06); b.box(-3.2, .34, -3.1, 1.35, .68, .72);
  b.col(.54, .09, .06); b.box(-3.2, .73, -3.1, .92, .11, .56);
  b.col(.92, .74, .28, 12, 2); b.box(-3.12, .795, -3.1, .22, .025, .22);
  b.col(.24, .16, .09); b.box(3.1, .42, -3.1, 1.5, .84, .78);

  // Chronicler Ma Huan (马欢) & navigator standing vigil beside the chart table
  b.m = null;
  figure(b, TR(-.35, OY, -3.18, 0, -.12, 0, 1.04), { coat: [.48, .09, .06], sanshan: 1, mang: 1, legs: [.18, .16, .16] });
  figure(b, TR(-2.15, OY, -1.95, Math.PI * .36, -.16, 0, .99), { coat: [.12, .18, .32], official: 1 });
  figure(b, TR(1.85, OY, -2.15, -Math.PI * .42, -.15, 0, 1.0), { coat: [.28, .24, .18], kneel: 1 });
  orlG.add(new T.Mesh(b.build(), propMat));

  // Physically swinging brass palace lantern
  const l = new MB();
  l.col(.24, .16, .07); l.box(0, -.02, 0, .03, .48, .03);
  l.box(0, -.28, 0, .28, .045, .28); l.box(0, -.64, 0, .24, .045, .24);
  for (const [x, z] of [[.11, .11], [-.11, .11], [.11, -.11], [-.11, -.11]]) l.box(x, -.46, z, .026, .34, .026);
  l.col(1, .58, .20, 16); l.box(0, -.46, 0, .11, .19, .11);
  orl.lantern = new T.Mesh(l.build(), propMat); orl.lantern.position.copy(orl.pos); orlG.add(orl.lantern);
}

// Seamless Nanjing-to-Malindi Asia-Africa Sea Chart (《郑和航海图》宣纸舆图与渐进朱砂针路)
const MAP: Record<string, any> = { S: 145, lon0: 82.0, lat0: 14.0, a: 0, k: 0, routeK: 1, parts: [], mat: null, lmat: null, rmat: null, routes: [] };
const PRE = { on: false, t: 0 };
const mapPt = (lon: number, lat: number, out?: THREE.Vector3) => (out || new T.Vector3()).set((lon - MAP.lon0) * .96 * MAP.S, 5, -(lat - MAP.lat0) * MAP.S);

function initMap() {
  const polys: Array<Array<[number, number]>> = [
    // East Asia + Indochina + Malay Peninsula + India + Iran (clean simple polygon, split at Mesopotamia lon=48)
    [[48.0, 36.0], [123.5, 36.0], [122.2, 34.5], [120.8, 33.1], [121.9, 31.5], [121.3, 30.3], [122.0, 29.1], [120.6, 27.3], [119.5, 25.6], [118.1, 24.3], [116.5, 23.2], [114.1, 22.3], [111.4, 21.4], [110.1, 20.3], [108.3, 21.5], [106.7, 20.6], [105.8, 18.8], [107.7, 16.4], [109.2, 13.8], [109.0, 11.5], [106.8, 10.2], [105.0, 8.7], [103.6, 10.6], [101.2, 13.2], [100.2, 13.4], [99.8, 10.2], [101.4, 6.5], [103.6, 3.6], [104.1, 1.3], [102.25, 2.19], [100.3, 4.9], [98.6, 8.2], [98.3, 12.9], [96.5, 16.5], [94.3, 16.2], [93.2, 19.6], [91.4, 22.2], [88.5, 21.7], [86.8, 20.4], [83.3, 17.7], [80.3, 13.1], [79.8, 10.3], [77.55, 8.08], [76.2, 9.95], [75.78, 11.25], [74.8, 13.0], [73.3, 16.9], [72.8, 19.2], [72.4, 21.7], [70.1, 20.9], [68.8, 23.4], [66.7, 25.1], [61.5, 25.3], [57.6, 26.2], [56.3, 27.2], [53.2, 27.4], [50.6, 29.4], [48.8, 30.2], [48.0, 30.2]],
    // Arabian Peninsula & Levant (clean simple polygon)
    [[34.5, 36.0], [48.0, 36.0], [48.0, 29.6], [50.0, 26.8], [51.6, 25.2], [54.6, 24.4], [56.2, 25.8], [59.6, 22.5], [58.3, 20.1], [54.4, 17.0], [49.2, 14.5], [45.0, 12.8], [43.4, 12.7], [42.4, 16.0], [40.5, 20.5], [38.2, 24.8], [35.2, 29.2], [34.5, 31.5]],
    // East Africa (Red Sea West Coast -> Horn of Africa -> Mogadishu -> Malindi -> Mombasa)
    [[34.5, 29.5], [37.4, 22.5], [39.2, 18.2], [41.5, 14.5], [43.1, 11.9], [45.2, 10.6], [49.0, 11.4], [51.3, 11.8], [51.0, 10.0], [49.5, 7.6], [47.8, 4.6], [45.34, 2.04], [43.5, .5], [41.6, -1.2], [40.12, -3.22], [39.66, -4.05], [39.3, -6.8], [39.6, -9.5], [34.5, -9.5]],
    // Sumatra (Palembang / Samudera)
    [[95.3, 5.6], [97.8, 4.9], [99.7, 3.4], [102.3, 1.3], [104.8, -2.6], [105.8, -5.8], [104.2, -5.9], [102.0, -3.5], [99.8, -.8], [97.4, 1.8], [95.2, 4.2]],
    // Java
    [[105.4, -6.1], [108.5, -6.4], [111.5, -6.7], [114.4, -7.8], [114.2, -8.7], [110.8, -8.1], [107.2, -7.5], [105.3, -6.9]],
    // Borneo
    [[109.2, 1.8], [111.8, 2.8], [115.4, 5.2], [117.5, 6.8], [118.8, 4.2], [118.1, .8], [116.2, -3.5], [113.2, -3.2], [110.3, -2.8], [108.9, .2]],
    // Ceylon (Sri Lanka)
    [[79.8, 9.6], [80.8, 8.9], [81.8, 7.4], [81.2, 6.1], [80.1, 6.0], [79.8, 7.5]],
    // Taiwan & Hainan
    [[120.2, 25.2], [121.9, 25.1], [121.5, 23.1], [120.8, 21.9], [120.0, 23.1]],
    [[108.7, 19.9], [110.9, 20.0], [111.0, 18.9], [109.6, 18.2], [108.6, 18.7]],
    // Luzon & Mindanao accents
    [[120.0, 18.4], [122.2, 18.2], [122.4, 15.2], [123.8, 13.2], [121.0, 13.6], [119.8, 16.0]]
  ];
  MAP.mat = new T.ShaderMaterial({
    uniforms: mkU({ uA: { value: 0 } }), transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec3 vW; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: G_COMMON + `varying vec3 vW; uniform vec3 uChartC; uniform float uA;
      void main(){ vec2 p=vW.xz; float n=fbm(p*.0015)*.6+fbm2(p*.018)*.4; vec3 col=mix(vec3(.29,.21,.12),vec3(.46,.35,.21),n);
        col*=1.-.1*smoothstep(.36,.5,abs(fract((p.x+p.y)*.01)-.5));
        vec2 c=p-uChartC.xz; float lamp=exp(-dot(c,c)/(uChartC.y*uChartC.y)); col*=(.17+.85*lamp)*vec3(1.08,.93,.72);
        gl_FragColor=vec4(col,uA*.92); }`
  });
  MAP.lmat = new T.LineBasicMaterial({ color: 0x160e06, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  MAP.rmat = new T.ShaderMaterial({
    uniforms: mkU({ uA: { value: 0 } }), transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    vertexShader: `attribute float aDist; varying vec3 vW; varying float vD;
      void main(){ vD=aDist; vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: G_COMMON + `varying vec3 vW; varying float vD; uniform vec3 uChartC; uniform float uA;
      void main(){
        float dash=smoothstep(.18,.28,fract(vD*.012))*(1.-smoothstep(.78,.88,fract(vD*.012)));
        vec2 c=vW.xz-uChartC.xz; float lamp=exp(-dot(c,c)/(uChartC.y*uChartC.y));
        vec3 col=vec3(.56,.13,.07)*(.22+.88*lamp)*vec3(1.08,.93,.72);
        gl_FragColor=vec4(col,uA*(.42+.52*dash));
      }`
  });

  for (const P of polys) {
    const sh = new T.Shape();
    P.forEach(([lo, la], i) => { const x = (lo - MAP.lon0) * .96 * MAP.S, y = (la - MAP.lat0) * MAP.S; i ? sh.lineTo(x, y) : sh.moveTo(x, y); });
    const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, MAP.mat); m.position.y = 4; m.renderOrder = 5; m.frustumCulled = false; sea.add(m);
    const l = new T.LineLoop(new T.BufferGeometry().setFromPoints(P.map(([lo, la]) => mapPt(lo, la))), MAP.lmat);
    l.renderOrder = 5; l.frustumCulled = false; sea.add(l);
    MAP.parts.push(m, l);
  }

  const trunk: Array<[number, number]> = [
    [121.3, 31.5], [122.4, 29.5], [120.8, 25.8], [117.6, 22.4], [112.5, 18.2], [109.5, 13.8],
    [108.2, 8.8], [105.2, 2.2], [104.8, -2.2], [103.9, 1.1], [102.2, 2.2], [99.2, 5.2], [95.0, 6.2],
    [87.5, 6.4], [80.2, 5.7], [78.6, 7.6], [75.7, 11.2], [71.8, 16.5], [65.2, 22.8], [58.8, 25.2], [56.3, 27.0]
  ];
  const africa: Array<[number, number]> = [
    [75.7, 11.2], [67.0, 11.8], [57.5, 12.2], [51.2, 12.6], [45.0, 12.6], [43.5, 12.5],
    [51.6, 11.6], [49.5, 7.2], [45.4, 2.0], [42.4, -.6], [40.1, -3.2]
  ];
  for (const pts of [trunk, africa]) {
    const curve = new T.CatmullRomCurve3(pts.map(([lo, la]) => mapPt(lo, la).setY(5.6)));
    const sampled = curve.getPoints(200);
    const pos: number[] = [], dist: number[] = [], idx: number[] = [];
    let acc = 0; const hw = 15;
    for (let i = 0; i < sampled.length; i++) {
      const p = sampled[i];
      if (i > 0) acc += p.distanceTo(sampled[i - 1]);
      const a = sampled[Math.max(0, i - 1)], b = sampled[Math.min(sampled.length - 1, i + 1)];
      const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len * hw, nz = dx / len * hw;
      pos.push(p.x - nx, 5.6, p.z - nz, p.x + nx, 5.6, p.z + nz);
      dist.push(acc, acc);
      if (i < sampled.length - 1) { const v = i * 2; idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); }
    }
    const rg = new T.BufferGeometry();
    rg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    rg.setAttribute("aDist", new T.Float32BufferAttribute(dist, 1));
    rg.setIndex(idx);
    const rl = new T.Mesh(rg, MAP.rmat);
    rl.renderOrder = 6; rl.frustumCulled = false; sea.add(rl);
    MAP.routes.push({ line: rl, geo: rg, total: idx.length });
    MAP.parts.push(rl);
  }
}

function updateMap(isMapScene: boolean) {
  if (PRE.on || isMapScene) MAP.k = Math.min(1, (MAP.k || 0) + .03);
  else MAP.k = Math.min(MAP.k || 0, smooth(9500, 14500, camera.position.y));
  MAP.a = MAP.k * U.uChart.value;
  const on = MAP.a > .01;
  for (const m of MAP.parts) m.visible = on;
  MAP.mat.uniforms.uA.value = MAP.a;
  MAP.lmat.opacity = MAP.a * .82;
  MAP.rmat.uniforms.uA.value = MAP.a * .9;
  if (on) {
    const rk = clamp(MAP.routeK, 0, 1);
    const kMain = clamp(rk * 1.35, 0, 1), kAf = clamp((rk - .38) / .62, 0, 1);
    MAP.routes[0].geo.setDrawRange(0, Math.floor((MAP.routes[0].total * kMain) / 6) * 6);
    MAP.routes[1].geo.setDrawRange(0, kAf > .01 ? Math.floor((MAP.routes[1].total * kAf) / 6) * 6 : 0);
  }
}

export {
  FD, GY, MAP, OY, PRE, QD, STAR_CODES, ZHENG,
  fans, gd, glyphs, gunG, initDeck, initFans, initGlyphs, initGunDeck, initMap, initOrlop, initSignal,
  mapPt, orl, orlG, placeFans, redG, sig, steleMesh, updateGlyphs, updateMap, updateSignal, vicG, zhengG
};
