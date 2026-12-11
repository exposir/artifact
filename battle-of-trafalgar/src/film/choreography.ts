/**
 * [INPUT]: 依赖 core/*、world/* 与 audio/navalAudio 提供的场景对象、舰队与环境接口。
 * [OUTPUT]: 提供光照预设 ENV、舰队战术编队 LAY、运镜函数（look/lookShip/chartCam/mapCam）、全局状态 ST/SCENES/view/lay 与世界标注。
 * [POS]: film/ 编排与状态底座，统一调度舰队队形插值、环境氛围渐变与摄像机姿态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, REDUCED, T, U, V3, camera, ease, lerp, sat, setLamp } from "../core/runtime";
import { P, Post, sea } from "../core/environment";
import { A0, ACH, BUC, RED, RSOV, VIC, shipPt, ships } from "../world/fleet";
import { MAP, gunG, mapPt, orlG } from "../world/sets";
import { E, nrm } from "../audio/navalAudio";
import { tx } from "../i18n";

const ENV = {
  dawn: E({}),
  chart: E({ chart: 1, fog: .00002, exp: 1.05, bloom: .1, vig: 1.05, sat: 1, grain: .06 }),
  noon: E({ sun: nrm(.3, .42, .86), sunCol: [1.9, 1.5, 1.02], zen: [.17, .27, .42], hor: [.6, .57, .5], amb: [.27, .29, .33], fog: .00058, glow: 1, swell: .95, chop: .32, fill: .2, lamp: 0, cloud: .42, water: [.03, .075, .095], exp: .92, bloom: .1, vig: .5, sat: .95, wind: [1.2, 0, .4] }),
  flags: E({ sun: nrm(.3, .42, .86), sunCol: [1.9, 1.5, 1.02], zen: [.15, .25, .42], hor: [.6, .57, .5], amb: [.27, .29, .33], fog: .0006, glow: 1, swell: .95, chop: .32, fill: .34, lamp: 0, cloud: .5, water: [.03, .075, .095], exp: .9, bloom: .1, vig: .55, sat: 1.05, wind: [1.2, 0, .4] }),
  fire: E({ sun: nrm(.3, .4, .86), sunCol: [1.7, 1.25, .8], zen: [.16, .23, .34], hor: [.52, .47, .4], amb: [.24, .25, .27], fog: .0011, glow: 1, swell: .95, chop: .35, fill: .22, lamp: 0, cloud: .5, water: [.03, .07, .085], exp: .92, bloom: .16, vig: .6, sat: .92, wind: [1.2, 0, .4] }),
  gun: E({ sunCol: [0, 0, 0], zen: [.03, .024, .017], hor: [.04, .031, .022], amb: [.03, .024, .018], fog: .034, scat: .3, sunK: 0, glow: 0, exp: 1.2, bloom: .2, thr: .9, vig: .75, sat: 1, lamp: .7, grain: .07, wind: [0, 0, .25] }),
  melee: E({ sun: nrm(.3, .42, .86), sunCol: [1.8, 1.35, .9], zen: [.16, .24, .36], hor: [.5, .46, .4], amb: [.25, .26, .28], fog: .00022, glow: 1, swell: .95, chop: .35, fill: .25, lamp: 0, cloud: .5, water: [.03, .07, .09], exp: .9, bloom: .16, vig: .7, sat: .92, wind: [1.5, 0, .5] }),
  close: E({ sun: nrm(.25, .5, .83), sunCol: [1.5, 1.1, .7], zen: [.2, .22, .26], hor: [.42, .38, .33], amb: [.25, .24, .23], fog: .0045, glow: .6, swell: .9, chop: .3, fill: .2, lamp: 0, cloud: .7, water: [.03, .06, .07], exp: .95, bloom: .15, vig: .7, sat: .9, wind: [.8, 0, .3] }),
  orlop: E({ sunCol: [0, 0, 0], zen: [.014, .011, .008], hor: [.02, .015, .01], amb: [.013, .011, .009], fog: .03, scat: .22, sunK: 0, glow: 0, exp: 1.1, bloom: .24, thr: .9, vig: .95, sat: 1.05, lamp: 1, grain: .075, wind: [0, 0, 0] }),
  dusk: E({ sun: nrm(-.93, .075, .36), sunCol: [1.9, .68, .24], zen: [.09, .1, .19], hor: [.5, .28, .19], amb: [.14, .12, .14], fog: .0005, glow: 2.1, swell: 1.6, chop: .7, fill: .3, lamp: 1.3, cloud: .58, water: [.03, .04, .06], exp: 1, bloom: .2, vig: .65, sat: 1.05, wind: [3, 0, 1] }),
  storm: E({ sun: nrm(-.93, .2, .36), sunCol: [.03, .04, .06], zen: [.012, .016, .024], hor: [.034, .044, .06], amb: [.03, .04, .055], fog: .0026, glow: 0, swell: 3.5, chop: 2.3, fill: .9, lamp: 1.5, cloud: .97, water: [.02, .035, .05], exp: 1.3, bloom: .22, vig: .75, sat: .85, foam: .75, rain: 1, grain: .08, wind: [14, 0, 5] }),
  black: null,
  night: E({ sun: nrm(-.35, .6, -.5), sunCol: [.2, .26, .4], zen: [.006, .01, .028], hor: [.03, .045, .085], amb: [.03, .04, .065], fog: .0007, glow: .5, swell: .7, chop: .35, fill: .15, lamp: 2.2, cloud: .18, stars: 1, water: [.02, .04, .07], exp: 1.35, bloom: .3, thr: .8, vig: .7, sat: 1, wind: [.6, 0, .2] })
};
ENV.black = Object.assign({}, ENV.storm, { fade: 1, rain: 0 });
const env = Object.assign({}, ENV.dawn, { fade: 1 });
let chartLampR = 2600;
function lerpEnv(a, b, k, o) { for (const key in b) { const x = a[key], y = b[key]; if (Array.isArray(y)) { if (!o[key] || o[key] === x || o[key] === y) o[key] = [0, 0, 0]; for (let i = 0; i < y.length; i++) o[key][i] = lerp(x[i], y[i], k); } else o[key] = lerp(x, y, k); } return o; }
function applyEnv(e) {
  const l = Math.hypot(e.sun[0], e.sun[1], e.sun[2]) || 1;
  U.uSunDir.value.set(e.sun[0] / l, e.sun[1] / l, e.sun[2] / l); U.uSunCol.value.fromArray(e.sunCol); U.uSkyZen.value.fromArray(e.zen); U.uSkyHor.value.fromArray(e.hor); U.uAmb.value.fromArray(e.amb);
  U.uFogDen.value = e.fog / (1 + Math.pow(Math.max(camera.position.y, 0) / 450, 2)); U.uSunGlow.value = e.glow; U.uSwell.value = e.swell; U.uChop.value = e.chop; U.uFill.value = e.fill; U.uLamp.value = e.lamp; U.uCloud.value = e.cloud; U.uStars.value = e.stars;
  U.uWater.value.fromArray(e.water); U.uScat.value = e.scat; U.uSunK.value = e.sunK; U.uFoam.value = e.foam; U.uChart.value = e.chart; U.uChartC.value.y = chartLampR; P.wind.fromArray(e.wind);
  const u = Post.u; u.uExp.value = e.exp; u.uBloom.value = e.bloom; u.uVig.value = e.vig; u.uSat.value = e.sat; u.uCon.value = e.con; u.uTint.value.fromArray(e.tint); u.uGrain.value = e.grain; u.uRain.value = e.rain; Post.pre.uniforms.thr.value = e.thr;
}
const LX = 600, hf = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const lineX = z => LX + 150 * (1 - Math.pow(z / 1900, 2));
function alliedLine(a, o) { const z = -1900 + a * 118.75; o.x = lineX(z) + (hf(a) - .5) * 110 + (a % 5 === 3 ? 85 : 0); o.z = z + (hf(a + 50) - .5) * 40; o.h = Math.PI / 2 + (hf(a + 90) - .5) * .2; return o; }
const PACE = 1.5;
const colOf = i => i < RSOV ? { k: i, lead: -535 } : { k: i - RSOV, lead: 297 };
const std = (o) => { o.dmg = 0; o.m0 = o.m1 = o.m2 = 1; o.burn = 0; o.vis = 1; return o; };
const planState = { s: 0 };
const tmpA: Record<string, any> = {};
function meleeBase(i, o, t, late) {
  std(o);
  if (i >= A0) {
    const a = i - A0; alliedLine(a, o);
    if (a <= 9) { o.x += 30; o.z += -430 - (9 - a) * 22 - PACE * t - (late ? 4200 : 0); o.h = Math.PI / 2 + (a > 4 ? .3 * (a - 4) / 5 : 0); if (late) o.vis = 0; }
    else { o.x += 55 + hf(a + 7) * 170; o.z += (hf(a + 3) - .5) * 90; o.h = Math.PI / 2 + (hf(a + 11) - .5) * 1.3; o.dmg = .3 + hf(a + 4) * .3; if (hf(a + 21) < .35) o.m2 = .25; }
    if (i === BUC) { o.x = LX + 150; o.z = -612; o.h = Math.PI / 2 - .2; o.dmg = .55; o.m2 = .2; }
    if (i === RED) { const c = Math.cos(.42), s = Math.sin(.42); o.x = LX + 215 + c * 2.6 + s * 15.2; o.z = -520 - s * 2.6 + c * 15.2; o.h = .42; o.dmg = .45; }
    return o;
  }
  if (i === VIC) { o.x = LX + 215; o.z = -520; o.h = .42; o.dmg = .4; o.m2 = .62; return o; }
  if (i === 1) { const c = Math.cos(.42), s = Math.sin(.42); o.x = LX + 215 + s * 31; o.z = -520 + c * 31; o.h = .42; o.dmg = .3; return o; }
  let a; const c = colOf(i);
  if (i < RSOV) { a = 10 + (c.k * 5) % 7; if (a === 12 || a === 11) a = 14; } else a = c.k === 0 ? 18 : 18 + c.k;
  const e = meleeAllied(a, t), sd = i % 2 ? 1 : -1;
  o.h = e.h + (hf(i) - .5) * .5; o.x = e.x + Math.sin(e.h) * 34 * sd + (hf(i + 5) - .5) * 30; o.z = e.z + Math.cos(e.h) * 34 * sd + (hf(i + 9) - .5) * 30; o.dmg = .2 + hf(i + 2) * .25;
  return o;
}
function meleeAllied(a, t) { const o = tmpA; alliedLine(a, o); o.x += 55 + hf(a + 7) * 170; o.z += (hf(a + 3) - .5) * 90; o.h = Math.PI / 2 + (hf(a + 11) - .5) * 1.3; return o; }
const LAY = {
  dawn(i, o, t) {
    std(o);
    if (i >= A0) { alliedLine(i - A0, o); o.z -= PACE * .5 * t; return o; }
    const c = colOf(i), lx = i < RSOV ? -700 : -660;
    o.x = lx - c.k * 62 - hf(i) * 24 + PACE * t; o.z = c.lead + (c.k ? (c.k % 2 ? 50 : -46) + (hf(i + 3) - .5) * 46 : 0); o.h = (hf(i + 8) - .5) * .16; return o;
  },
  plan(i, o, t) {
    std(o);
    if (i >= A0) { alliedLine(i - A0, o); return o; }
    const c = colOf(i), s = ease(planState.s);
    const zr = -1500 + i * 112, xr = lineX(zr) - 175 + (hf(i) - .5) * 26;
    const xn = LX + (i < RSOV ? 235 : 250) - c.k * 98, zn = c.lead + (hf(i + 3) - .5) * 34;
    o.x = lerp(xr, xn, s); o.z = lerp(zr, zn, s); o.h = lerp(Math.PI / 2, (hf(i + 8) - .5) * .1, s); return o;
  },
  approach(i, o, t, adv) {
    std(o);
    if (i >= A0) { alliedLine(i - A0, o); o.z -= PACE * .4 * t; return o; }
    const c = colOf(i); o.x = (i < RSOV ? 170 : 300) + (adv || 0) - c.k * 100 - hf(i) * 22 + PACE * t; o.z = c.lead + (c.k ? (hf(i + 3) - .5) * 52 : 0); o.h = (hf(i + 8) - .5) * .1; return o;
  },
  fire(i, o, t) {
    std(o);
    if (i >= A0) { alliedLine(i - A0, o); o.z -= PACE * .4 * t; return o; }
    const c = colOf(i); o.x = (i < RSOV ? 440 : LX + 170) - c.k * 95 - hf(i) * 20 + PACE * t; o.z = c.lead + (c.k ? (hf(i + 3) - .5) * 48 : 0); o.h = (hf(i + 8) - .5) * .1;
    if (i === VIC) o.dmg = sat(t / 10) * .34; else if (c.k < 2) o.dmg = .2;
    return o;
  },
  melee(i, o, t) { return meleeBase(i, o, t, false); },
  dusk(i, o, t) {
    meleeBase(i, o, 0, true);
    o.x += (hf(i + 31) - .5) * 260; o.z += (hf(i + 37) - .5) * 200; o.h += (hf(i + 41) - .5) * 1.4 + Math.sin(t * .05 + i) * .03; o.dmg = Math.min(.75, o.dmg + .25);
    if (i >= A0) { const a = i - A0; if (a >= 10) { o.m0 = hf(a * 3 + 1) < .62 ? hf(a + 61) * .3 : 1; o.m1 = hf(a * 3 + 2) < .7 ? hf(a + 62) * .3 : 1; o.m2 = hf(a * 3 + 3) < .7 ? hf(a + 63) * .25 : 1; } }
    else { if (hf(i + 70) < .3) o.m2 = .3; if (hf(i + 71) < .2) o.m0 = .35; }
    if (i === VIC) { o.x = LX + 150; o.z = -260; o.h = 2.5; o.m0 = 1; o.m1 = 1; o.m2 = .35; o.dmg = .6; }
    if (i === RED) { o.x = LX + 40; o.z = -180; o.h = 1.1; o.m0 = .3; o.m1 = .08; o.m2 = .1; }
    if (i === RSOV) { o.m0 = .3; o.m1 = .12; o.m2 = 1; } if (i === 13) { o.m0 = .1; o.m1 = .06; o.m2 = .08; }
    if (i === ACH) { o.x = LX + 20; o.z = 250; o.h = .7; o.m0 = .25; o.m1 = .1; o.m2 = .05; o.burn = 1; o.dmg = .75; }
    return o;
  },
  end(i, o, t) { std(o); o.x = 0; o.z = 0; o.h = 0; o.vis = i === VIC ? 1 : 0; if (i !== VIC) { o.x = 9000 + i * 100; } return o; }
};
const lay: { from: Record<string, any>[]; to: Record<string, any>; fn: any; arg: number } = { from: ships.map(() => ({})), to: {}, fn: LAY.dawn, arg: 0 };
function snapFrom() { ships.forEach((s, i) => { const f = lay.from[i]; f.x = s.x; f.z = s.z; f.h = s.h; f.dmg = s.dmg; f.m0 = s.masts[0]; f.m1 = s.masts[1]; f.m2 = s.masts[2]; f.burn = s.burn; f.vis = s.vis; }); }
function applyLayout(t, k) {
  const o = lay.to;
  for (const s of ships) {
    lay.fn(s.i, o, t, lay.arg); const f = lay.from[s.i];
    if (k >= 1) { s.x = o.x; s.z = o.z; s.h = o.h; s.dmg = o.dmg; s.masts[0] = o.m0; s.masts[1] = o.m1; s.masts[2] = o.m2; s.burn = o.burn; s.vis = o.vis; }
    else { let dh = o.h - f.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); s.x = lerp(f.x, o.x, k); s.z = lerp(f.z, o.z, k); s.h = f.h + dh * k; s.dmg = lerp(f.dmg, o.dmg, k); s.masts[0] = lerp(f.m0, o.m0, k); s.masts[1] = lerp(f.m1, o.m1, k); s.masts[2] = lerp(f.m2, o.m2, k); s.burn = lerp(f.burn, o.burn, k); s.vis = k > .5 ? o.vis : f.vis; }
    if (U.uChart.value > .55) s.vis = 0;
  }
}
const pose = { p: V3(0, 20, 0), q: new T.Quaternion(), fov: 45 }, poseFrom = { p: V3(), q: new T.Quaternion(), fov: 45 }, poseTo = { p: V3(), q: new T.Quaternion(), fov: 45 };
const _lm = new T.Matrix4(), _up = V3(0, 1, 0), _t1 = V3(), _t2 = V3(), _t3 = V3();
function look(P: any, px: number, py: number, pz: number, tx: number, ty: number, tz: number, fov?: number, up?: any) { P.p.set(px, py, pz); _lm.lookAt(P.p, _t1.set(tx, ty, tz), up || _up); P.q.setFromRotationMatrix(_lm); P.fov = fov; return P; }
const aspect = () => innerWidth / innerHeight;
const FV = (p, l) => { const a = aspect(); return a < .8 ? p : a > 1.4 ? l : lerp(p, l, (a - .8) / .6); };
const view: Record<string, any> = { yaw: 0, pitch: 0, shake: 0, orbit: .18, orbitV: 0, down: false };
function addShake(a) { view.shake = Math.min(1.6, view.shake + a * (REDUCED ? .15 : 1)); }
const labels = [];
function mkLabel(html: string, cls: string, fn: any): Record<string, any> { const el = document.createElement('div'); el.className = 'wl ' + (cls || ''); el.innerHTML = tx(html); $('#labels').appendChild(el); const L: Record<string, any> = { el, fn, p: V3(), on: false, ax: 0, ay: 0 }; labels.push(L); return L; }
function updateLabels() {
  const w = innerWidth, h = innerHeight;
  for (const L of labels) {
    const show = L.fn(L.p, L) !== false; let vis = show;
    if (show) { _t3.copy(L.p).project(camera); if (_t3.z > 1 || _t3.z < -1) vis = false; else { const x = (_t3.x * .5 + .5) * w, y = (-_t3.y * .5 + .5) * h; L.el.style.transform = `translate(${(x + (L.dx || 0)).toFixed(1)}px,${y.toFixed(1)}px) translate(${L.ax}%,${L.ay}%)`; } }
    if (vis !== L.on) { L.on = vis; L.el.style.opacity = vis ? 1 : 0; }
  }
}
for (const k in env) if (Array.isArray(env[k])) env[k] = env[k].slice();
const cloneEnv = (e: Record<string, any>): Record<string, any> => { const o: Record<string, any> = {}; for (const k in e) o[k] = Array.isArray(e[k]) ? e[k].slice() : e[k]; return o; };
const ST: Record<string, any> = { i: -1, t: 0, k: 1, trans: 3, veil: false, swapped: true, envFrom: cloneEnv(env), prevT: 0, idle: 0, autoAt: 9, q: [], live: false, beat: 0, beatT: 0 };
const after = (sec, fn) => ST.q.push({ t: ST.t + sec, fn });
const cur = () => SCENES[ST.i];
const vic = ships[VIC], red = ships[RED];
const NORTH = V3(0, 0, -1);
function lookShip(P, s, lx, ly, lz, tx, ty, tz, fov) { shipPt(s, lx, ly, lz, _t2); shipPt(s, tx, ty, tz, _t3); return look(P, _t2.x, _t2.y, _t2.z, _t3.x, _t3.y, _t3.z, fov); }
function chartCam(P, t) {
  const f = 30, tan = Math.tan(f * Math.PI / 360), a = aspect(), alt = Math.max(4900 / 2, 2500 / 2 / a) / tan, cx = a < 1 ? -215 : -150, cz = a < 1 ? 330 : 120;
  look(P, cx + Math.sin(t * .05) * 25, alt, cz, cx + Math.sin(t * .05) * 25, 0, cz, f, NORTH);
  U.uChartC.value.x = cx + 80; U.uChartC.value.z = cz - 260; chartLampR = alt * tan * (a < 1 ? 1.05 : 1.5);
}
function mapCam(P, t) {
  const f = 30, tan = Math.tan(f * Math.PI / 360), a = aspect(), k = sat((a - .8) / .6), hp = 15.4 / Math.min(a, .8);
  const hv = lerp(hp, 28, k), clat = lerp(36 + .12 * hp, 41.6, k), clon = lerp(-1, Math.min(-6.5, 19.6 - 28 * a / 1.44), k), alt = hv * MAP.S / 2 / tan * (1 - (REDUCED ? 0 : .09) * Math.exp(-U.uTime.value / 7));
  mapPt(clon, clat, W1); look(P, W1.x + Math.sin(t * .04) * 40, alt, W1.z, W1.x + Math.sin(t * .04) * 40, 0, W1.z, f, NORTH);
  mapPt(lerp(-2, -1, k), lerp(41, 43, k), W2); U.uChartC.value.x = W2.x; U.uChartC.value.z = W2.z; chartLampR = alt * tan * lerp(.95, 1.25, k);
}
function setSet(n) { sea.visible = n === 'sea'; gunG.visible = n === 'gun'; orlG.visible = n === 'orl'; if (n !== ST.set) P.clear(); ST.set = n; setLamp(0, -9999, 0, 0, 0, 0, 1); }
const W1 = V3(), W2 = V3(), W3 = V3();

const SCENES: any[] = [];

export { SCENES, ENV, FV, LAY, LX, ST, W1, W2, _t1, addShake, after, applyEnv, applyLayout, aspect, chartCam, cloneEnv, cur, env, lay, lerpEnv, look, lookShip, mapCam, mkLabel, planState, pose, poseFrom, poseTo, red, setSet, snapFrom, updateLabels, vic, view };
