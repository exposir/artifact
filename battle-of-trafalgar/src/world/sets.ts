/**
 * [INPUT]: 依赖 core/runtime、core/environment 的 sea 与 world/fleet 的舰队几何和战舰坐标。
 * [OUTPUT]: 提供胜利号甲板、纳尔逊旗语系统、战术扇形与海图（initDeck/initSignal/initFans/initGlyphs/initGunDeck/initOrlop/initMap）。
 * [POS]: world/ 电影置景层，构建甲板、炮舱、底舱与特拉法尔加海战海图等所有近景舞台。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { G_COMMON, G_WAVE, T, U, V3, camera, ease, lerp, mkU, rng, scene, smooth } from "../core/runtime";
import { sea } from "../core/environment";
import { A0, MB, NS, RSOV, SH, VIC, ZERO, _e, _p, _q, _s, ships } from "./fleet";

const propMat = new T.ShaderMaterial({
  uniforms: mkU(), side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: G_COMMON + `
    attribute vec2 aUv, aPM; attribute vec4 aExt; varying vec3 vW, vN; varying vec2 vUv2; varying float vPat; varying vec4 vExt;
    void main(){ mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
      mm=mm*instanceMatrix;
      #endif
      vec4 wp=mm*vec4(position,1.); vW=wp.xyz; vN=normalize(mat3(mm)*normal); vUv2=aUv; vPat=aPM.x; vExt=aExt; gl_Position=projectionMatrix*viewMatrix*wp; }`,
  fragmentShader: G_COMMON + `
    varying vec3 vW, vN; varying vec2 vUv2; varying float vPat; varying vec4 vExt;
    void main(){
      vec3 N=normalize(vN), V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N;
      vec3 alb=vExt.rgb; float em=vExt.a; int pat=int(vPat+.5);
      if(pat==1){ float wpp=length(fwidth(vW))+1e-5; alb*=.75+.4*vnoise(vec2(vUv2.x*.6,vUv2.y*11.)); alb*=1.-.45*smoothstep(.43,.5,abs(fract(vUv2.y*3.6)-.5))*clamp(.2/wpp,0.,1.); }
      else if(pat==2){ em*=.35+.65*pow(.5+.5*sin(uTime*2.3+vW.x*9.+vW.z*7.),3.); }
      else if(pat==3){ em*=uLamp*(.85+.15*sin(uTime*11.+vW.x)); }
      vec3 lit=uAmb*(.72+.45*N.y)+uSunCol*uSunK*max(dot(N,uSunDir),0.);
      vec3 col=alb*lit+alb*ptLights(vW,N)+alb*em;
      gl_FragColor=vec4(applyFog(col,vW),1.);
    }`
});
const M4 = () => new T.Matrix4();
const TR = (x: number, y: number, z: number, ry?: number, rz?: number, rx?: number, s?: number) => { const m = new T.Matrix4(); m.compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YZX')), V3(s || 1, s || 1, s || 1)); return m; };
function figure(b, m, o) {
  o = o || {}; const coat = o.coat || [.05, .05, .06], legs = o.legs || [.45, .43, .36], skin = [.5, .36, .27], hat = o.hat || [.02, .02, .02];
  b.m = m; let ty = 1.17;
  if (o.kneel) { ty = .82; b.col(...legs); b.box(.08, .2, 0, .62, .2, .4); b.box(.22, .42, .11, .2, .5, .17); }
  else { b.col(...legs); b.box(0, .43, .11, .17, .86, .17); b.box(o.stride ? .12 : 0, .43, -.11, .17, .86, .17); }
  b.col(...coat); b.box(0, ty, 0, .25, .64, .44); b.box(-.04, ty - .42, 0, .22, .25, .42);
  if (!o.noRight) b.box(o.aim ? .32 : 0, ty + (o.aim ? .2 : .02), .28, o.aim ? .62 : .13, o.aim ? .13 : .6, .13);
  else b.box(.05, ty + .18, .26, .13, .28, .1);
  b.box(o.aim ? .3 : 0, ty + (o.aim ? .16 : .02), -.28, o.aim ? .55 : .13, o.aim ? .13 : .6, .13);
  b.col(...skin); b.box(.02, ty + .46, 0, .2, .25, .2);
  b.col(...hat); if (o.bicorne) { b.box(.02, ty + .63, 0, .2, .13, .56); b.box(.02, ty + .72, 0, .1, .1, .3); } else if (o.shako) b.box(.02, ty + .66, 0, .22, .18, .22); else b.box(.02, ty + .61, 0, .26, .07, .26);
  if (o.stars) { b.col(1, .93, .7, 6, 2); for (const [dy, dz] of [[.12, -.1], [.03, -.16], [.03, -.04], [-.07, -.1]]) b.box(.135, ty + .08 + dy, dz, .02, .055, .055); b.col(.8, .62, .2, 1.5); b.box(0, ty + .34, .25, .16, .05, .16); b.box(0, ty + .34, -.25, .16, .05, .16); }
  if (o.musket) { b.col(.12, .08, .05); b.box(.75, ty + .2, .1, 1.55, .07, .07); b.col(.3, .3, .32); b.box(1.35, ty + .22, .1, .5, .035, .035); }
  b.m = null;
}
function cannon(b, m, sc) {
  b.m = m; sc = sc || 1;
  b.col(.035, .035, .04); b.cyl([-1.25 * sc, .78, 0], [1.55 * sc, .78, 0], .27, .17, 8, 0, true); b.cyl([1.4 * sc, .78, 0], [1.6 * sc, .78, 0], .21, .2, 8, 0, true); b.cyl([-1.45 * sc, .78, 0], [-1.25 * sc, .78, 0], .1, .22, 6, 0, true);
  b.col(.36, .25, .1); for (const z of [.34, -.34]) { b.box(-.25 * sc, .5, z, 1.75 * sc, .34, .13); b.box(-.75 * sc, .74, z, .7 * sc, .2, .13); }
  b.box(-.2 * sc, .3, 0, 1.6 * sc, .12, .7);
  b.col(.2, .14, .07); for (const x of [.42, -.82]) for (const z of [.44, -.44]) b.cyl([x * sc, .2, z - .06], [x * sc, .2, z + .06], .2, .2, 8, 0, true);
  b.m = null;
}
const vicG = new T.Group(), redG = new T.Group();
vicG.matrixAutoUpdate = redG.matrixAutoUpdate = false;
sea.add(vicG, redG);
let wheelMesh, nelsonUp, nelsonDown, nelsonG, sigMesh, marksmanMesh, musketMesh;
const QD = SH.deckAt(-10);
const NELSON = V3(-12, QD, 2.4);
function initDeck() {
  const b = new MB();
  // guns on the quarterdeck and forecastle
  for (const sd of [1, -1]) {
    for (let k = 0; k < 6; k++) { const x = -15.5 + k * 2.75; cannon(b, TR(x, QD, sd * (SH.railZ(x) - 1.75), -sd * Math.PI / 2), .8); }
    for (let k = 0; k < 2; k++) { const x = 17 + k * 3; cannon(b, TR(x, SH.deckAt(x), sd * (SH.railZ(x) - 1.6), -sd * Math.PI / 2), .8); }
    // hammock nettings along the rail
    b.col(.3, .27, .2);
    for (let x = -27; x < 24; x += 2.6) { if (x > -1.5 && x < 12) continue; const xm = x + 1.3; b.m = TR(xm, SH.deckAt(xm) + 1.36, sd * (SH.railZ(xm) - .1), 0); b.box(0, 0, 0, 2.5, .3, .46); b.m = null; }
  }
  // binnacle, skylight, hatch gratings, poop ladder
  b.col(.34, .24, .1); b.box(-11.6, QD + .55, 0, .7, 1.1, 1.5); b.box(-6.5, QD + .3, 0, 2.6, .6, 2.2);
  b.col(.1, .08, .06, 0, 1); b.box(-2.6, QD + .06, 0, 2.4, .12, 3.2); b.box(6, SH.deckAt(6) + .06, 0, 7.5, .12, 4.2);
  b.col(.3, .22, .1); for (let k = 0; k < 6; k++) b.box(-18.1 + k * .28, QD + .3 + k * .3, 3.2, .3, .08, 1.3);
  // boats on the booms
  b.col(.5, .47, .4); b.grid(8, 6, (s, t) => { const u = s * 2 - 1, w = 1 - Math.pow(Math.abs(u), 2.6), a = t * Math.PI; return [6 + u * 4.2, SH.deckAt(6) + 1.6 - Math.sin(a) * .95 * w - .1, Math.cos(a) * 1.1 * w]; });
  // stern lanterns
  for (const z of [0, 2.4, -2.4]) { b.col(.3, .22, .08); b.box(-31.4, 15.3 + (z ? -.5 : 0), z, .1, 1.6, .1); b.col(1, .62, .22, 7, 3); b.box(-31.4, 16.6 + (z ? -.5 : 0), z, .55, .85, .55); b.col(.3, .22, .08); b.box(-31.4, 17.1 + (z ? -.5 : 0), z, .7, .12, .7); }
  // marines and seamen
  const rr = rng(77);
  for (let k = 0; k < 9; k++) { const x = -26 + rr() * 22, z = (rr() - .5) * 8; if ((Math.abs(x + 12) < 3.5 && Math.abs(z - 2) < 2.6) || (x > -15 && z > 1.5)) continue; const red = rr() < .5; figure(b, TR(x, SH.deckAt(x), z, rr() * 6.28), red ? { coat: [.5, .06, .05], shako: 1 } : { coat: [.1, .13, .22], legs: [.4, .38, .3] }); }
  const deck = new T.Mesh(b.build(), propMat); deck.frustumCulled = false; vicG.add(deck);
  // the double wheel
  const w = new MB(); w.col(.3, .2, .09);
  for (const x of [-13.75, -12.95]) { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; w.m = TR(x, QD + 1.12, 0, 0, 0, a); w.box(0, .42, 0, .06, .92, .06); w.box(0, .72, 0, .07, .07, .42); } }
  w.m = null; w.cyl([-13.75, QD + 1.12, 0], [-12.95, QD + 1.12, 0], .2, .2, 8, 0, true); w.box(-14.05, QD + .56, 0, .14, 1.12, .3); w.box(-12.65, QD + .56, 0, .14, 1.12, .3);
  wheelMesh = new T.Mesh(w.build(), propMat); vicG.add(wheelMesh);
  // Nelson and Hardy
  nelsonG = new T.Group(); vicG.add(nelsonG);
  const n1 = new MB(); figure(n1, TR(0, 0, 0, 0, 0, 0, .95), { coat: [.035, .05, .13], bicorne: 1, stars: 1, noRight: 1, legs: [.6, .58, .5], stride: 1 });
  figure(n1, TR(-.2, 0, -.85, .1, 0, 0, 1.1), { coat: [.035, .05, .13], bicorne: 1, legs: [.6, .58, .5], stride: 1 });
  nelsonUp = new T.Mesh(n1.build(), propMat); nelsonG.add(nelsonUp);
  const n2 = new MB(); figure(n2, TR(0, 0, 0, 0, -.5, 0, .95), { coat: [.035, .05, .13], stars: 1, noRight: 1, legs: [.6, .58, .5], kneel: 1 });
  figure(n2, TR(-.35, 0, -.6, .9, -.25, 0, 1.1), { coat: [.035, .05, .13], bicorne: 1, legs: [.6, .58, .5], kneel: 1 });
  n2.m = TR(.3, .06, .5, .4); n2.col(.02, .02, .02); n2.box(0, 0, 0, .2, .12, .56); n2.m = null;
  nelsonDown = new T.Mesh(n2.build(), propMat); nelsonDown.visible = false; nelsonG.add(nelsonDown);
  // Redoutable's mizzen top: the marksman and two more
  const r = new MB(), ty = .43 * 46 + .16;
  const aim = V3(-17 + 17.6, 13.6 - ty - 1.1, -15.4 + 1.7), yaw = Math.atan2(-aim.z, aim.x), pit = Math.atan2(aim.y, Math.hypot(aim.x, aim.z));
  const mkb = new MB(); figure(mkb, TR(-17.6, ty, -1.7, yaw, pit * .45, 0, 1), { coat: [.07, .09, .2], kneel: 1, aim: 1, musket: 1, shako: 1, legs: [.5, .48, .42] });
  marksmanMesh = new T.Mesh(mkb.build(), propMat); marksmanMesh.frustumCulled = false; redG.add(marksmanMesh);
  const mu = new MB(); mu.col(.05, .05, .055); mu.cyl([.11, -.13, -.2], [.02, -.05, -1.5], .011, .008, 6, 0, true); mu.col(.16, .1, .05); mu.cyl([.115, -.15, -.1], [.045, -.075, -1.0], .02, .012, 6, 0, true);
  musketMesh = new T.Mesh(mu.build(), propMat); musketMesh.frustumCulled = false; musketMesh.visible = false; scene.add(camera); camera.add(musketMesh);
  figure(r, TR(-16.6, ty, 1.3, yaw + .5, 0, 0, 1), { coat: [.07, .09, .2], kneel: 1, shako: 1 });
  figure(r, TR(-14.7, ty, 1.2, yaw - .3, 0, 0, 1), { coat: [.07, .09, .2], shako: 1 });
  const top = new T.Mesh(r.build(), propMat); top.frustumCulled = false; redG.add(top);
}
const MARKSMAN = V3(-17.6, .43 * 46 + 1.25, -1.7);
const HOISTS = [[11, 2, 5, 3], [2, 6, 9], [8, 6, 3], [2, 6, 1], [4, 7, 1], [9, 5, 8], [2, 10, 0], [3, 7, 0], [4], [2, 1], [1, 9], [2, 4], [1, 6]];
const HCODE = ['253', '269', '863', '261', '471', '958', '220', '370', '4', '21', '19', '24', '16'];
const sig = { cur: 0, p: 0, hot: 0, flags: [], pos: V3(), HX: -15.1, HZ: 1.3, TOP: 45.6 };
function initSignal() {
  const g = new T.PlaneGeometry(2.3, 1.56, 8, 3); g.translate(1.15, 0, 0);
  let n = 0; HOISTS.forEach((h, i) => h.forEach((d, k) => { sig.flags.push({ h: i, d, k }); n++; }));
  const iF = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); iF.setUsage(T.DynamicDrawUsage); g.setAttribute('iF', iF);
  const m = new T.ShaderMaterial({
    uniforms: mkU(), side: T.DoubleSide,
    vertexShader: G_COMMON + `attribute vec4 iF; uniform float uFill; varying vec2 vUv2; varying vec4 vF; varying vec3 vW, vN;
      void main(){ vec3 p=position; float s=uv.x; float ph=s*5.5-uTime*(2.2+2.*uFill)+iF.z;
        p.z+=sin(ph)*.3*s*(.5+.5*uFill)+sin(ph*.43+1.)*.2*s; p.y-=s*s*(1.-uFill)*.5; p.x-=s*s*(1.-uFill)*.22;
        mat4 mm=modelMatrix*instanceMatrix; vec4 wp=mm*vec4(p,1.); vW=wp.xyz; vN=normalize(mat3(mm)*vec3(-cos(ph)*.5*s,0.,1.)); vUv2=uv; vF=iF; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: G_COMMON + `varying vec2 vUv2; varying vec4 vF; varying vec3 vW, vN;
      void main(){ float s=vUv2.x, t=1.-vUv2.y; int d=int(vF.x+.5);
        vec3 B=vec3(.05,.09,.42), Y=vec3(.92,.68,.06), R=vec3(.68,.06,.05), W=vec3(.86,.84,.77), c=W;
        if(d==0) c=(s+t<1.)?W:B; else if(d==1) c=(abs(s-.5)<.13||abs(t-.5)<.18)?B:W; else if(d==2) c=(abs(s-.5)<.17&&abs(t-.5)<.23)?W:B;
        else if(d==3) c=abs(abs(s-.5)-abs(t-.5))<.12?Y:B; else if(d==4) c=((s<.5)==(t<.5))?R:W; else if(d==5) c=abs(t-.5)<.17?R:Y;
        else if(d==6) c=t<.333?B:(t<.667?W:R); else if(d==7) c=abs(s-.5)<.17?W:B; else if(d==8) c=W; else if(d==9) c=s<.5?Y:B;
        else if(d==10) c=abs(t-.5)>.33?vec3(.03):Y; else c=(s+t<1.)?R:W;
        vec3 N=normalize(vN), V=normalize(cameraPosition-vW); float fa=dot(N,V)>0.?1.:-1.; float ndl=dot(N,uSunDir)*fa;
        vec3 lit=uAmb*1.15+uSunCol*uSunK*(max(ndl,0.)*.8+max(-ndl,0.)*.6+.12);
        vec3 col=c*lit*(1.+vF.w*1.1)+c*vF.w*.3; col*=.9+.1*sin(s*5.5-uTime*3.+vF.z);
        gl_FragColor=vec4(applyFog(col,vW),1.); }`
  });
  sigMesh = new T.InstancedMesh(g, m, n); sigMesh.frustumCulled = false; vicG.add(sigMesh);
  const b = new MB(); b.col(.05, .045, .04); b.cyl([sig.HX - 1.5, SH.deckAt(-17) + 1, sig.HZ + 2.2], [sig.HX, 46.2, sig.HZ], .03, .03, 4);
  vicG.add(new T.Mesh(b.build(), propMat));
}
const _m4 = new T.Matrix4();
function updateSignal(show) {
  const iF = sigMesh.geometry.attributes.iF; sigMesh.visible = show;
  if (!show) return;
  const e = ease(sig.p), n = (HOISTS[sig.cur] || []).length;
  sig.flags.forEach((f, j) => {
    if (f.h !== sig.cur || sig.p <= 0) { sigMesh.setMatrixAt(j, ZERO); return; }
    const y = lerp(SH.deckAt(-17) - 4, sig.TOP - f.k * 1.68, e), fr = (y - 12) / 34;
    _m4.makeTranslation(sig.HX - 1.5 * (1 - fr), y, sig.HZ + 2.2 * (1 - fr)); sigMesh.setMatrixAt(j, _m4);
    iF.setXYZW(j, f.d, f.h, f.h * 1.7 + f.k * .6, sig.hot);
  });
  sig.pos.set(sig.HX + 1.15, lerp(SH.deckAt(-17) - 4, sig.TOP, e) - (n - 1) * .84, sig.HZ);
  sigMesh.instanceMatrix.needsUpdate = true; iF.needsUpdate = true;
}
const fans = { n: 0, mesh: null, k: { value: 0 }, list: [] };
function initFans() {
  const NR = 22, NA2 = 12, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA2; j++) { pos.push(i / NR, 0, j / NA2 * 2 - 1); uv.push(i / NR, j / NA2 * 2 - 1); }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA2; j++) { const a = i * (NA2 + 1) + j, b = a + NA2 + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const N = 22, iFan = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); iFan.setUsage(T.DynamicDrawUsage); g.setAttribute('iFan', iFan);
  const m = new T.ShaderMaterial({
    uniforms: mkU({ uK: fans.k }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: G_COMMON + G_WAVE + `attribute vec4 iFan; varying vec2 vUv2; varying vec4 vF;
      void main(){ float r=position.x*iFan.x, a=position.z*iFan.y; vec3 p=vec3(cos(a)*r,0.,sin(a)*r);
        vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.); wp.y=waveD(wp.xz,uTime).x+.35; vUv2=uv; vF=iFan; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: G_COMMON + `varying vec2 vUv2; varying vec4 vF; uniform float uK;
      void main(){ float r=vUv2.x, a=abs(vUv2.y); float k=clamp(uK*1.35-vF.w*.35,0.,1.); if(r>k) discard;
        float body=pow(1.-r,.9)*smoothstep(1.,.86,a)*smoothstep(0.,.03,r);
        float ring=pow(.5+.5*sin(r*34.-uTime*2.2+vF.w*20.),6.);
        float edge=smoothstep(.86,.95,a)*(1.-smoothstep(.95,1.,a));
        float al=body*(.22+.5*ring)+edge*pow(1.-r,.5)*.9+smoothstep(k-.02,k,r)*.5*smoothstep(1.,.9,a);
        vec3 c=vF.z<.5?vec3(2.8,1.2,.3):vec3(.5,.85,1.5);
        gl_FragColor=vec4(c*al*uK*(vF.z<.5?.42:.7),1.); }`
  });
  fans.mesh = new T.InstancedMesh(g, m, N); fans.mesh.frustumCulled = false; fans.mesh.renderOrder = 4; fans.mesh.visible = false; sea.add(fans.mesh);
}
function placeFans() {
  // enemy broadsides bearing west on the heads of both columns; British broadsides pointing uselessly abeam
  const L = [], iFan = fans.mesh.geometry.attributes.iFan;
  for (const a of [10, 12, 14, 17, 19]) L.push({ s: ships[A0 + a], side: -1, r: 540, w: .5, c: 0 });
  for (const i of [VIC, 1, 2, RSOV, 13, 14]) for (const sd of [1, -1]) L.push({ s: ships[i], side: sd, r: 170, w: .46, c: 1 });
  L.forEach((f, j) => {
    const s = f.s, ang = s.h - f.side * Math.PI / 2;      // local +X of the fan points out of the ship's side
    _e.set(0, ang, 0); _q.setFromEuler(_e); _p.set(s.x, 0, s.z); _s.set(1, 1, 1); _m4.compose(_p, _q, _s);
    fans.mesh.setMatrixAt(j, _m4); iFan.setXYZW(j, f.r, f.w, f.c, (j * .37) % 1);
  });
  fans.mesh.count = L.length; fans.mesh.instanceMatrix.needsUpdate = true; iFan.needsUpdate = true;
}
const glyphs: Record<string, any> = {};
function initGlyphs() {
  const g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
  const iG = new T.InstancedBufferAttribute(new Float32Array(NS * 4), 4); iG.setUsage(T.DynamicDrawUsage); g.setAttribute('iG', iG);
  const m = new T.ShaderMaterial({
    uniforms: mkU({ uChartC: U.uChartC }), transparent: true, depthTest: false, depthWrite: false, extensions: { derivatives: true },
    vertexShader: `attribute vec4 iG; varying vec2 vP; varying vec4 vG; varying vec3 vW;
      void main(){ vP=vec2(position.x,position.z); vG=iG; vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `varying vec2 vP; varying vec4 vG; varying vec3 vW; uniform float uChart; uniform vec3 uChartC;
      void main(){ float x=vP.x, y=abs(vP.y);
        float w=x>0.?.34*(1.-pow(smoothstep(.1,.98,x),1.7)):.34*(1.-.3*smoothstep(-.55,-.98,x));
        float d=min(w-y,(x+.98)*.6); float aa=fwidth(d)+1e-4;
        float fill=smoothstep(0.,aa,d), edge=fill*(1.-smoothstep(.075,.075+aa,d));
        float masts=0.; for(int i=0;i<3;i++){ masts=max(masts,1.-smoothstep(.055,.055+aa,length(vec2(x-(-.52+.5*float(i)),vP.y)))); }
        vec3 ink=vG.x<.5?vec3(.05,.10,.30):vec3(.42,.07,.04);
        float a=mix(fill,max(edge,fill*.42),vG.z); vec3 c=mix(ink,vec3(.85,.75,.55),masts*(1.-vG.z)*.7);
        vec2 q=vW.xz-uChartC.xz; float lamp=exp(-dot(q,q)/(uChartC.y*uChartC.y));
        c*=(.2+.85*lamp)*mix(1.,.45,vG.w);
        gl_FragColor=vec4(c,a*vG.y*uChart*mix(1.,.5,vG.w)); }`
  });
  glyphs.mesh = new T.InstancedMesh(g, m, NS); glyphs.mesh.frustumCulled = false; glyphs.mesh.renderOrder = 6; sea.add(glyphs.mesh);
  glyphs.iG = iG; glyphs.size = 60; glyphs.ghost = 0; glyphs.dim = new Float32Array(NS);
}
function updateGlyphs() {
  const on = U.uChart.value > .02; glyphs.mesh.visible = on; if (!on) return;
  for (const s of ships) {
    _e.set(0, s.h, 0); _q.setFromEuler(_e); _p.set(s.x, 3, s.z); _s.set(glyphs.size * s.scale, 1, glyphs.size * s.scale); _m4.compose(_p, _q, _s);
    glyphs.mesh.setMatrixAt(s.i, _m4); glyphs.iG.setXYZW(s.i, s.brit ? 0 : 1, 1, s.brit ? glyphs.ghost : 0, glyphs.dim[s.i]);
  }
  glyphs.mesh.instanceMatrix.needsUpdate = true; glyphs.iG.needsUpdate = true;
}
const GY = -500, OY = -800, PORTS = 15, portX = i => -24.5 + i * 3.5;
const gunG = new T.Group(), orlG = new T.Group();
scene.add(gunG, orlG);
gunG.visible = orlG.visible = false;
const gd = { guns: null, recoil: new Float32Array(PORTS * 2), fired: new Float32Array(PORTS).fill(-99), stern: null, shafts: null };
const shaftMat = new T.ShaderMaterial({
  uniforms: mkU({ uK: { value: 1 } }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
  vertexShader: `attribute vec2 aUv; attribute vec4 aExt; varying vec2 vUv2; varying vec3 vW; varying vec4 vE; void main(){ vUv2=aUv; vE=aExt; vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
  fragmentShader: G_COMMON + `varying vec2 vUv2; varying vec3 vW; varying vec4 vE; uniform float uK;
    void main(){ float l=vUv2.y, s=abs(vUv2.x); float n=fbm2(vec2(vW.x*.9+uTime*.07,vW.y*1.7-uTime*.05+vW.z*.6));
      float a=smoothstep(1.,.25,s)*pow(1.-l,1.3)*smoothstep(0.,.06,l)*(.35+.9*n); gl_FragColor=vec4(vE.rgb*a*vE.a*uK,1.); }`
});
function initGunDeck() {
  const b = new MB(), W = 7, Hh = 2.3;
  b.m = TR(0, GY, 0);
  b.col(.2, .155, .1, 0, 1); b.box(0, -.1, 0, 66, .2, 15);
  b.col(.1, .08, .055, 0, 1); b.box(0, Hh + .2, 0, 66, .2, 15);
  b.col(.17, .13, .085); for (let x = -31.5; x <= 31.5; x += 1.75) b.box(x, Hh - .13, 0, .3, .3, 14.4);
  for (let x = -29; x <= 29; x += 5.25) b.cyl([x, 0, .9], [x, Hh, .9], .1, .1, 6);
  b.col(.4, .29, .13); for (const x of [17.5, .5, -16]) b.cyl([x, 0, 0], [x, Hh, 0], .6, .6, 10);
  for (const sd of [1, -1]) {
    b.col(.3, .26, .17); b.box(0, .31, sd * W, 66, .62, .5); b.box(0, 1.9, sd * W, 66, .86, .5);
    for (let i = 0; i <= PORTS; i++) { const xc = portX(i) - 1.75; b.box(xc, 1.04, sd * W, 2.5, .86, .5); }
    b.box(-30.2, 1.04, sd * W, 5.4, .86, .5); b.box(29.6, 1.04, sd * W, 4.6, .86, .5);
    b.col(.16, .12, .08); for (let i = 0; i <= PORTS; i++) b.box(portX(i) - 1.75, 1.1, sd * (W - .45), .34, 2.3, .4);   // hanging knees
    b.col(.8, .76, .64, sd > 0 ? 2.4 : 1.7); b.box(0, 1.2, sd * (W + 4), 80, 9, .1);                                     // the hazy day outside
  }
  b.col(.14, .1, .07); b.box(-32.5, 1.15, 0, .4, 2.5, 15); b.box(32.5, 1.15, 0, .4, 2.5, 15);
  // shot garlands, buckets, a lantern or two
  b.col(.03, .03, .035); for (let i = 0; i < PORTS; i += 1) for (let k = 0; k < 4; k++) b.box(portX(i) + 1.2 + k * .2, .1, -W + .7, .16, .16, .16);
  for (const x of [-21, -3.5, 14]) { b.col(.25, .18, .07); b.box(x, Hh - .55, .9, .2, .34, .2); b.col(1, .55, .18, 5, 3); b.box(x, Hh - .55, .9, .13, .22, .13); }
  b.m = null;
  gunG.add(new T.Mesh(b.build(), propMat));
  const c = new MB(); cannon(c, M4(), 1.05);
  gd.guns = new T.InstancedMesh(c.build(), propMat, PORTS * 2); gd.guns.frustumCulled = false; gunG.add(gd.guns);
  // crews
  const f1 = new MB(); figure(f1, M4(), { coat: [.3, .27, .2], legs: [.3, .28, .22], kneel: 1, hat: [.25, .2, .14] });
  const f2 = new MB(); figure(f2, M4(), { coat: [.27, .2, .14], legs: [.32, .3, .24], stride: 1, hat: [.4, .1, .08] });
  const k1 = new T.InstancedMesh(f1.build(), propMat, PORTS), k2 = new T.InstancedMesh(f2.build(), propMat, PORTS), rr = rng(9);
  for (let i = 0; i < PORTS; i++) { k1.setMatrixAt(i, i < 1 ? ZERO : TR(portX(i) + 1.0, GY, -4.5 + rr() * .4, Math.PI / 2 + rr() * .5, 0, 0, 1)); k2.setMatrixAt(i, i < 2 ? ZERO : TR(portX(i) - 1.05 - rr() * .3, GY, -3.9 + rr() * .5, Math.PI / 2 + (rr() - .5), 0, 0, .98 + rr() * .06)); }
  k1.frustumCulled = k2.frustumCulled = false; gunG.add(k1, k2);
  // shafts of daylight through the ports
  const s = new MB();
  for (const sd of [1, -1]) for (let i = 0; i < PORTS; i++) {
    const x = portX(i), z0 = sd * (W - .25), z1 = sd * (W - 5.2); s.ext = sd > 0 ? [1.5, 1.2, .8, .55] : [1.2, 1.05, .85, .3];
    let q = s.v(x - .5, GY + 1.47, z0, 0, 1, 0, -1, 0); s.v(x + .5, GY + 1.47, z0, 0, 1, 0, 1, 0); s.v(x - 1, GY + .5, z1, 0, 1, 0, -1, 1); s.v(x + 1, GY + .5, z1, 0, 1, 0, 1, 1); s.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
    q = s.v(x, GY + 1.5, z0, 1, 0, 0, -1, 0); s.v(x, GY + .6, z0, 1, 0, 0, 1, 0); s.v(x, GY + .95, z1, 1, 0, 0, -1, 1); s.v(x, GY - .1, z1, 1, 0, 0, 1, 1); s.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
  }
  gd.shafts = new T.Mesh(s.build(), shaftMat); gd.shafts.renderOrder = 15; gunG.add(gd.shafts);
  // the enemy flagship's stern sliding past the ports
  const e = new MB(); e.col(.5, .36, .13, .25); e.box(0, 3, 0, 15, 15, .4);
  e.col(.05, .045, .04); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) e.box(-5.1 + k * 1.7, -.5 + r * 2.6, .25, 1.15, 1.5, .1);
  e.col(.05, .045, .04); e.box(0, -4.2, .1, 15, 1.2, .5);
  gd.stern = new T.Mesh(e.build(), propMat); gunG.add(gd.stern);
}
function updateGuns() {
  for (let i = 0; i < PORTS * 2; i++) {
    const port = i < PORTS, k = port ? i : i - PORTS, z = port ? -4.75 + gd.recoil[i] : 4.75;
    gd.guns.setMatrixAt(i, TR(portX(k), GY, z, port ? Math.PI / 2 : -Math.PI / 2));
  }
  gd.guns.instanceMatrix.needsUpdate = true;
}
const orl = { lantern: null, ang: 0, vel: 0, pos: V3(-.2, OY + 1.78, -2.95) };
function initOrlop() {
  const b = new MB(); b.m = TR(0, OY, 0);
  b.col(.17, .13, .085, 0, 1); b.box(0, -.1, 0, 18, .2, 11);
  b.col(.09, .07, .05, 0, 1); b.box(0, 2.05, 0, 18, .2, 11);
  b.col(.15, .115, .075); for (let x = -8; x <= 8; x += 1.35) b.box(x, 1.82, 0, .3, .32, 10.6);
  b.col(.13, .1, .065); b.box(0, 1, -4.6, 18, 2.2, .5); b.box(0, 1, 5, 18, 2.2, .5); b.box(-8.6, 1, 0, .5, 2.2, 11); b.box(8.6, 1, 0, .5, 2.2, 11);
  for (let x = -7.4; x <= 8; x += 2.7) { b.m = TR(x, OY + 1.1, -4.2, 0, 0, .28); b.box(0, 0, 0, .4, 2.3, .5); }
  b.m = TR(0, OY, 0);
  b.col(.4, .28, .12); b.cyl([-5.2, 0, 1.2], [-5.2, 2, 1.2], .62, .62, 10);
  // pallet, sheet, pillow, head
  b.col(.2, .16, .11); b.box(-.7, .09, -3.2, 2.6, .18, 1.1);
  b.col(.56, .52, .44); b.m = TR(0, OY, 0);
  b.grid(10, 6, (s, t) => { const a = t * Math.PI, bump = .2 + .16 * Math.exp(-Math.pow((s - .25) * 4, 2)) + .1 * Math.exp(-Math.pow((s - .9) * 6, 2)) + s * .05; return [-1.85 + s * 1.95, .18 + Math.sin(a) * bump * (1 + .25 * s), -3.2 + Math.cos(a) * .42]; });
  b.col(.5, .47, .4); b.m = TR(.42, OY + .42, -3.2, 0, .45); b.box(0, 0, 0, .5, .2, .7);
  b.col(.5, .37, .28); b.m = TR(.36, OY + .62, -3.2, 0, .5); b.box(0, 0, 0, .22, .2, .2);
  // those who stayed with him
  figure(b, TR(.5, OY, -2.25, Math.PI / 2 + .2, -.25, 0, 1), { coat: [.04, .04, .05], kneel: 1, hat: [.3, .22, .15] });
  figure(b, TR(-.75, OY, -2.2, Math.PI / 2 - .15, -.3, 0, 1), { coat: [.3, .28, .24], kneel: 1, hat: [.3, .22, .15] });
  figure(b, TR(1.75, OY, -2.5, Math.PI * .75, -.22, 0, 1.06), { coat: [.035, .05, .13], legs: [.5, .48, .42], bicorne: 1 });
  // his coat, folded on a sea chest
  b.m = TR(-2.9, OY, -3.5, .2);
  b.col(.16, .11, .06); b.box(0, .28, 0, 1.2, .56, .6); b.col(.035, .05, .13); b.box(0, .62, 0, .8, .1, .5);
  b.col(1, .93, .7, 14, 2); for (const [dx, dz] of [[0, -.08], [-.09, 0], [.09, 0], [0, .08]]) b.box(.1 + dx, .685, dz, .05, .02, .05);
  b.m = TR(0, OY, 0); b.col(.15, .11, .07); b.box(4.6, .35, -3.6, 1.5, .7, .8); b.box(-5.6, .3, -2.6, 1.3, .6, .9);
  b.m = null;
  orlG.add(new T.Mesh(b.build(), propMat));
  const l = new MB(); l.col(.2, .15, .07); l.box(0, -.02, 0, .03, .5, .03); l.box(0, -.3, 0, .22, .04, .22); l.box(0, -.62, 0, .22, .04, .22);
  for (const [x, z] of [[.1, .1], [-.1, .1], [.1, -.1], [-.1, -.1]]) l.box(x, -.46, z, .025, .3, .025);
  l.col(1, .6, .2, 16); l.box(0, -.47, 0, .09, .16, .09);
  orl.lantern = new T.Mesh(l.build(), propMat); orl.lantern.position.copy(orl.pos); orlG.add(orl.lantern);
}
const MAP: Record<string, any> = { S: 400, lon0: -6.45, lat0: 36.15, a: 0, parts: [], mat: null, lmat: null };
const PRE = { on: false, t: 0 };
const mapPt = (lon: number, lat: number, out?: any) => (out || new T.Vector3()).set((lon - MAP.lon0) * .72 * MAP.S, 5, -(lat - MAP.lat0) * MAP.S);
function initMap() {
  const polys = [
    // the mainland, clockwise from the Baltic: North Sea, Channel, Biscay, Iberia, the Mediterranean, Italy, the Adriatic
    [[20, 54.4], [18.5, 54.75], [16.5, 54.5], [14.2, 53.9], [12.1, 54.1], [10.9, 54.35], [10, 54.5], [9.9, 55], [10.6, 56.5], [10.5, 57.7], [8.3, 57.1], [8.1, 55.6], [8.7, 54.9], [8.9, 53.9], [8, 53.6], [6.9, 53.4], [5, 53.25], [4.4, 52.2], [3.5, 51.4], [2.5, 51.05], [1.6, 50.9], [1.5, 50.2], [.2, 49.6], [-1.1, 49.35], [-1.3, 49.7], [-1.9, 49.7], [-1.6, 48.7], [-3, 48.85], [-4.75, 48.45], [-4.4, 47.8], [-2.8, 47.5], [-2.1, 47.1], [-1.2, 46.2], [-1.1, 45.5], [-1.3, 44.6], [-1.6, 43.4], [-3, 43.4], [-5.7, 43.6], [-8, 43.75], [-9.2, 43.1], [-8.8, 42.1], [-8.7, 41.1], [-9.4, 39.4], [-9.5, 38.7], [-8.8, 38.4], [-8.95, 37], [-7.4, 37.2], [-6.9, 37.2], [-6.35, 36.7], [-6.29, 36.53], [-6.03, 36.18], [-5.6, 36.02], [-5.35, 36.15], [-4.4, 36.7], [-2.2, 36.75], [-.7, 37.6], [.2, 38.75], [-.3, 39.5], [.9, 41], [3.2, 41.9], [3.1, 43], [4, 43.5], [5.4, 43.3], [6.9, 43.5], [8.8, 44.4], [10.2, 43.9], [10.5, 42.9], [12.2, 41.7], [14.2, 40.8], [15.6, 40.05], [16.1, 38.9], [15.7, 37.95], [16.5, 38.4], [17.1, 39.2], [16.6, 39.8], [17, 40.5], [18.5, 40.1], [18, 40.7], [16, 41.9], [14.7, 42.1], [13.6, 43.6], [12.3, 44.3], [12.3, 45.3], [13.7, 45.65], [13.6, 44.9], [15.2, 44.2], [17.4, 43], [19.4, 41.8], [20, 41.5]],
    // Great Britain
    [[-5.7, 50.05], [-4.3, 51.15], [-3, 51.3], [-3.2, 51.5], [-5.2, 51.7], [-4.2, 52.9], [-4.6, 53.3], [-3.1, 53.3], [-3, 54], [-3.5, 54.9], [-5.1, 54.8], [-4.8, 55.6], [-5.6, 56.3], [-6.2, 57.5], [-5, 58.6], [-3.1, 58.65], [-4, 57.6], [-1.8, 57.5], [-2.6, 56.3], [-1.6, 55.2], [-1.1, 54.6], [.1, 53.6], [.3, 52.9], [1.7, 52.7], [1.4, 51.8], [.7, 51.5], [1.4, 51.2], [.3, 50.75], [-1.1, 50.75], [-3.5, 50.3], [-5, 50]],
    // Ireland
    [[-6, 52.2], [-6, 53.4], [-5.6, 54.6], [-6.3, 55.2], [-7.3, 55.3], [-8.5, 54.5], [-10, 54.2], [-9.9, 53.4], [-9, 53.1], [-10.4, 52.1], [-9.7, 51.5], [-8.2, 51.8]],
    // North Africa
    [[-17, 21], [-16, 23.7], [-14.4, 26.2], [-12.9, 27.9], [-11.1, 28.8], [-9.8, 29.6], [-9.6, 30.5], [-9.8, 31.5], [-9.2, 32.6], [-7.6, 33.6], [-6.8, 34.05], [-6.2, 35.2], [-5.9, 35.8], [-5.3, 35.9], [-4.3, 35.2], [-2.9, 35.3], [-1, 35.7], [.1, 35.9], [1.3, 36.5], [3, 36.8], [5.1, 36.8], [7.8, 37], [9.9, 37.3], [11, 37.05], [10.5, 36.4], [10.6, 35.5], [10.1, 34.3], [11.1, 33.2], [13, 32.9], [15.3, 32.3], [20, 30.8], [20, 16], [-17, 16]],
    [[8.6, 42.4], [9.4, 43], [9.55, 42.1], [9.2, 41.4], [8.8, 41.6]],
    [[8.2, 40.9], [9.2, 41.25], [9.8, 40.5], [9.6, 39.2], [8.9, 38.9], [8.4, 39.3]],
    [[12.4, 37.9], [13.3, 38.2], [15.6, 38.3], [15.1, 36.7], [12.7, 37.6]],
    [[2.4, 39.6], [3.1, 39.95], [3.45, 39.7], [3, 39.3]]
  ];
  MAP.mat = new T.ShaderMaterial({
    uniforms: mkU({ uA: { value: 0 } }), transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec3 vW; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: G_COMMON + `varying vec3 vW; uniform vec3 uChartC; uniform float uA;
      void main(){ vec2 p=vW.xz; float n=fbm(p*.0016)*.6+fbm2(p*.02)*.4; vec3 col=mix(vec3(.29,.21,.12),vec3(.45,.35,.21),n);
        col*=1.-.1*smoothstep(.36,.5,abs(fract((p.x+p.y)*.011)-.5));
        vec2 c=p-uChartC.xz; float lamp=exp(-dot(c,c)/(uChartC.y*uChartC.y)); col*=(.16+.86*lamp)*vec3(1.08,.93,.72);
        gl_FragColor=vec4(col,uA*.92); }`
  });
  MAP.lmat = new T.LineBasicMaterial({ color: 0x150d06, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  for (const P of polys) {
    const sh = new T.Shape(); P.forEach(([lo, la], i) => { const x = (lo - MAP.lon0) * .72 * MAP.S, y = (la - MAP.lat0) * MAP.S; i ? sh.lineTo(x, y) : sh.moveTo(x, y); });
    const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, MAP.mat); m.position.y = 4; m.renderOrder = 5; m.frustumCulled = false; sea.add(m);
    const l = new T.LineLoop(new T.BufferGeometry().setFromPoints(P.map(([lo, la]) => mapPt(lo, la))), MAP.lmat); l.renderOrder = 5; l.frustumCulled = false; sea.add(l);
    MAP.parts.push(m, l);
  }
}
function updateMap(isMapScene: boolean) {
  if (PRE.on || isMapScene) MAP.k = Math.min(1, (MAP.k || 0) + .03); else MAP.k = Math.min(MAP.k || 0, smooth(12500, 19000, camera.position.y));
  MAP.a = MAP.k * U.uChart.value;
  const on = MAP.a > .01; for (const m of MAP.parts) m.visible = on;
  MAP.mat.uniforms.uA.value = MAP.a; MAP.lmat.opacity = MAP.a * .8;
}

export { GY, HCODE, MAP, MARKSMAN, NELSON, OY, PORTS, PRE, QD, fans, gd, glyphs, gunG, initDeck, initFans, initGlyphs, initGunDeck, initMap, initOrlop, initSignal, mapPt, marksmanMesh, musketMesh, nelsonDown, nelsonG, nelsonUp, orl, orlG, placeFans, portX, redG, sig, updateGlyphs, updateGuns, updateMap, updateSignal, vicG, wheelMesh };
