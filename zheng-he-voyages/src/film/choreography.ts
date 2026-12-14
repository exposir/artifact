/**
 * [INPUT]: 依赖 core/*、world/* 与 audio/navalAudio 提供的场景对象、宝船舰队与环境接口。
 * [OUTPUT]: 提供光照预设 ENV、五军飞雁舰队编队 LAY、运镜函数（look/lookShip/chartCam/mapCam）、全局状态 ST/SCENES/view/lay 与世界标注投影。
 * [POS]: film/ 编排与状态底座，统一调度六十二艘船队队形插值、海图针路渐变、大气光影切换与摄像机姿态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type * as THREE from "three";
import { $, REDUCED, T, U, V3, camera, ease, lerp, sat, setLamp } from "../core/runtime";
import { P, Post, sea } from "../core/environment";
import { A0, BAO, CHEN, FU, NB, PIR_BURN, shipPt, ships } from "../world/fleet";
import { MAP, gunG, mapPt, orlG } from "../world/sets";
import { E, nrm } from "../audio/navalAudio";
import { tx } from "../i18n";

const ENV: Record<string, any> = {
  dawn: E({}),
  chart: E({ chart: 1, fog: .000016, exp: 1.05, bloom: .1, vig: 1.02, sat: 1, grain: .058 }),
  noon: E({ sun: nrm(.32, .45, .83), sunCol: [1.88, 1.50, 1.04], zen: [.14, .27, .42], hor: [.58, .57, .50], amb: [.27, .29, .33], fog: .00048, glow: 1.05, swell: 1.05, chop: .42, fill: .92, lamp: 0, cloud: .40, water: [.022, .085, .092], exp: .93, bloom: .11, vig: .5, sat: .98, wind: [2.4, 0, .8] }),
  hold: E({ sunCol: [0, 0, 0], zen: [.03, .023, .016], hor: [.042, .032, .022], amb: [.034, .026, .019], fog: .028, scat: .28, sunK: 0, glow: 0, exp: 1.22, bloom: .22, thr: .9, vig: .76, sat: 1, lamp: .75, grain: .068, wind: [0, 0, .18] }),
  strait: E({ sun: nrm(-.62, .22, .75), sunCol: [.34, .40, .58], zen: [.018, .028, .052], hor: [.07, .082, .12], amb: [.055, .065, .09], fog: .0009, glow: .4, swell: .85, chop: .38, fill: .72, lamp: 1.85, cloud: .46, stars: .45, water: [.02, .04, .06], exp: 1.18, bloom: .24, vig: .68, sat: .96, wind: [3.2, 0, 1.1] }),
  star: E({ sun: nrm(-.35, .58, -.5), sunCol: [.16, .22, .36], zen: [.006, .011, .03], hor: [.028, .046, .088], amb: [.036, .048, .078], fog: .00055, glow: .35, swell: .62, chop: .26, fill: .52, lamp: 1.65, cloud: .14, stars: 1, water: [.018, .038, .068], exp: 1.32, bloom: .28, thr: .82, vig: .66, sat: 1, wind: [1.1, 0, .35] }),
  malacca: E({ sun: nrm(-.91, .085, .40), sunCol: [1.95, .74, .28], zen: [.09, .10, .20], hor: [.52, .29, .19], amb: [.15, .13, .15], fog: .00042, glow: 2.1, swell: .72, chop: .28, fill: .16, lamp: 2.1, cloud: .52, water: [.028, .045, .062], exp: 1.04, bloom: .24, vig: .62, sat: 1.05, wind: [1.2, 0, .4] }),
  calicut: E({ sun: nrm(.28, .52, .81), sunCol: [1.9, 1.52, 1.05], zen: [.15, .28, .44], hor: [.58, .56, .48], amb: [.28, .29, .32], fog: .0005, glow: 1, swell: .76, chop: .26, fill: .20, lamp: .2, cloud: .38, water: [.025, .082, .088], exp: .92, bloom: .11, vig: .52, sat: .98, wind: [1.0, 0, .35] }),
  africa: E({ sun: nrm(-.94, .065, .33), sunCol: [2.05, .64, .22], zen: [.11, .09, .18], hor: [.56, .26, .16], amb: [.16, .12, .13], fog: .00046, glow: 2.25, swell: 1.25, chop: .5, fill: .82, lamp: 1.55, cloud: .55, water: [.03, .042, .058], exp: 1.02, bloom: .22, vig: .64, sat: 1.06, wind: [2.8, 0, .9] }),
  storm: E({ sun: nrm(-.93, .2, .36), sunCol: [.03, .04, .06], zen: [.012, .016, .024], hor: [.034, .044, .06], amb: [.03, .04, .055], fog: .0024, glow: 0, swell: 3.5, chop: 2.3, fill: .88, lamp: 1.5, cloud: .97, water: [.02, .035, .05], exp: 1.3, bloom: .22, vig: .75, sat: .85, foam: .78, rain: 1, grain: .08, wind: [14, 0, 5] }),
  orlop: E({ sunCol: [0, 0, 0], zen: [.014, .011, .008], hor: [.02, .015, .01], amb: [.016, .013, .010], fog: .028, scat: .22, sunK: 0, glow: 0, exp: 1.15, bloom: .25, thr: .88, vig: .92, sat: 1.04, lamp: 1.2, grain: .072, wind: [0, 0, 0] }),
  black: null,
  night: E({ sun: nrm(-.35, .6, -.5), sunCol: [.2, .26, .4], zen: [.006, .01, .028], hor: [.03, .045, .085], amb: [.032, .042, .068], fog: .00068, glow: .5, swell: .68, chop: .32, fill: .48, lamp: 2.3, cloud: .16, stars: 1, water: [.02, .04, .07], exp: 1.35, bloom: .3, thr: .8, vig: .7, sat: 1, wind: [.8, 0, .25] })
};
ENV.black = Object.assign({}, ENV.storm, { fade: 1, rain: 0 });
const env = Object.assign({}, ENV.dawn, { fade: 1 });
let chartLampR = 2800;

function lerpEnv(a: Record<string, any>, b: Record<string, any>, k: number, o: Record<string, any>) {
  for (const key in b) {
    const x = a[key], y = b[key];
    if (Array.isArray(y)) {
      if (!o[key] || o[key] === x || o[key] === y) o[key] = [0, 0, 0];
      for (let i = 0; i < y.length; i++) o[key][i] = lerp(x[i], y[i], k);
    } else o[key] = lerp(x, y, k);
  }
  return o;
}

function applyEnv(e: Record<string, any>) {
  const l = Math.hypot(e.sun[0], e.sun[1], e.sun[2]) || 1;
  U.uSunDir.value.set(e.sun[0] / l, e.sun[1] / l, e.sun[2] / l);
  U.uSunCol.value.fromArray(e.sunCol); U.uSkyZen.value.fromArray(e.zen); U.uSkyHor.value.fromArray(e.hor); U.uAmb.value.fromArray(e.amb);
  U.uFogDen.value = e.fog / (1 + Math.pow(Math.max(camera.position.y, 0) / 480, 2));
  U.uSunGlow.value = e.glow; U.uSwell.value = e.swell; U.uChop.value = e.chop; U.uFill.value = e.fill;
  U.uLamp.value = e.lamp; U.uCloud.value = e.cloud; U.uStars.value = e.stars;
  U.uWater.value.fromArray(e.water); U.uScat.value = e.scat; U.uSunK.value = e.sunK; U.uFoam.value = e.foam;
  U.uChart.value = e.chart; U.uChartC.value.y = chartLampR; P.wind.fromArray(e.wind);
  const u = Post.u;
  u.uExp.value = e.exp; u.uBloom.value = e.bloom; u.uVig.value = e.vig; u.uSat.value = e.sat;
  u.uCon.value = e.con; u.uTint.value.fromArray(e.tint); u.uGrain.value = e.grain; u.uRain.value = e.rain;
  Post.pre.uniforms.thr.value = e.thr;
}

const LX = 320;
const hf = (n: number) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const PACE = 2.1;
const planState = { s: 0 };

function std(i: number, o: Record<string, any>) {
  const s = ships[i];
  o.dmg = 0; o.m0 = o.m1 = o.m2 = 1; o.burn = 0; o.vis = 1; o.heel = 0;
  o.scale = s.baseScale; o.nation = s.baseNation;
  return o;
}

// Five-Division "Flying Geese" Ming Armada coordinate generator (五军飞雁巨阵)
function mingArmadaSlot(i: number, o: Record<string, any>, t: number, speed = PACE) {
  if (i === BAO) { o.x = -60 + speed * t; o.z = -20; o.h = 0; return o; }
  if (i === FU) { o.x = 145 + speed * t; o.z = 155; o.h = .02; return o; }
  if (i < 9) {
    // Central 9-masted Treasure Ship echelon extending both ahead and astern of Flagship BAO
    const k = i - 1, side = k % 2 ? 1 : -1, row = k >> 1;
    o.x = 340 - row * 180 + (hf(i) - .5) * 28 + speed * t;
    o.z = -10 + side * (130 + row * 85) + (hf(i + 7) - .5) * 24;
    o.h = (hf(i + 13) - .5) * .06;
    return o;
  }
  if (i < 24) {
    // Vanguard & Left/Right Flank Horse & Troop Divisions
    const k = i - 9, side = k % 2 ? 1 : -1, row = k >> 1;
    o.x = 640 - row * 185 + (hf(i) - .5) * 38 + speed * t;
    o.z = side * (260 + (row % 3) * 155) + (hf(i + 5) - .5) * 35;
    o.h = (hf(i + 19) - .5) * .08;
    return o;
  }
  if (i < NB) {
    // Rear Grain & Freshwater Tanker Columns
    const k = i - 24, col = (k % 4) - 1.5, row = (k / 4) | 0;
    o.x = -460 - row * 190 + (hf(i) - .5) * 36 + speed * t;
    o.z = col * 240 + (hf(i + 11) - .5) * 36;
    o.h = (hf(i + 23) - .5) * .07;
    return o;
  }
  // Outer patrol screen junks (A0..A0+14 = 15 ships, so 47 + 15 = exact 62 Ming hulls; extra 2 pirate slots hidden outside Palembang)
  const a = i - A0;
  if (a >= 15) { o.vis = 0; o.x = -9000; o.z = 0; return o; }
  const side = a % 2 ? 1 : -1, row = a >> 1;
  o.nation = 1;
  o.x = 560 - row * 260 + speed * t;
  o.z = side * (860 + (row % 2) * 150);
  o.h = (hf(i + 31) - .5) * .09;
  return o;
}

const LAY: Record<string, any> = {
  dawn(i: number, o: Record<string, any>, t: number) {
    std(i, o);
    return mingArmadaSlot(i, o, t, 1.3);
  },
  plan(i: number, o: Record<string, any>, _t: number) {
    std(i, o);
    const s = ease(planState.s);
    if (i >= A0 && i < A0 + 3) {
      // Columbus's 3 tiny 1492 ships positioned right beside Zheng He's ghosted Flagship for direct scale contrast
      const k = i - A0;
      const cx = -30 - k * 78, cz = 185 + (k === 1 ? 38 : k === 2 ? -24 : 0);
      mingArmadaSlot(i, o, 0, 0);
      o.x = lerp(cx, o.x, s);
      o.z = lerp(cz, o.z, s);
      o.h = 0;
      o.scale = lerp(k === 0 ? .32 : k === 1 ? .26 : .22, ships[i].baseScale, s);
      o.nation = s < .55 ? 3 : 1;
      return o;
    }
    mingArmadaSlot(i, o, 0, 0);
    if (i === BAO) {
      o.x = lerp(-90, -60, s);
      o.z = lerp(55, -20, s);
      o.vis = 1;
    } else {
      o.x = lerp(o.x * .65 - 240, o.x, s);
      o.z = lerp(o.z * .75, o.z, s);
      o.vis = s > .14 ? 1 : 0;
    }
    return o;
  },
  cruise(i: number, o: Record<string, any>, t: number, adv?: number) {
    std(i, o);
    mingArmadaSlot(i, o, t + (adv || 0) * .2, 2.5);
    return o;
  },
  strait(i: number, o: Record<string, any>, t: number, late?: number) {
    std(i, o);
    if (i >= A0) {
      // Chen Zuyi's 17 pirate warships at Palembang Strait (Ming Shilu: 10 burned, 7 captured)
      const a = i - A0, row = (a / 6) | 0, col = (a % 6) - 2.5;
      o.nation = 2; o.vis = 1;
      o.x = LX + 330 + row * 135 + (hf(a + 3) - .5) * 52 - t * .5;
      o.z = col * 138 + (hf(a + 9) - .5) * 42;
      o.h = Math.PI + (hf(a + 17) - .5) * .45;
      if (late) {
        o.dmg = a < 10 ? .55 + hf(a) * .25 : .25;
        if (a < 10) { o.burn = 1; o.m1 = .24; o.m2 = .35; } // exact 10 burned, 7 captured!
      }
      return o;
    }
    mingArmadaSlot(i, o, t, 1.5);
    o.x -= 140;
    return o;
  },
  anchor(i: number, o: Record<string, any>, t: number) {
    std(i, o);
    if (i === BAO) { o.x = 0; o.z = 0; o.h = .16 + Math.sin(t * .05) * .02; return o; }
    if (i < NB) {
      const ring = i < 9 ? 1 : i < 25 ? 2 : 3;
      const idx = ring === 1 ? i - 1 : ring === 2 ? i - 9 : i - 25;
      const cnt = ring === 1 ? 8 : ring === 2 ? 16 : 22;
      const ang = (idx / cnt) * Math.PI * 2 + ring * .42;
      const rad = ring === 1 ? 260 : ring === 2 ? 540 : 860;
      o.x = Math.cos(ang) * rad + (hf(i) - .5) * 48;
      o.z = Math.sin(ang) * rad * .78 + (hf(i + 8) - .5) * 44;
      o.h = .18 + (hf(i + 15) - .5) * .24 + Math.sin(t * .04 + i) * .02;
      return o;
    }
    const a = i - A0, ang = (a / 15) * Math.PI * 2 + .2;
    o.nation = 2;
    o.x = Math.cos(ang) * 390 + (hf(i) - .5) * 40;
    o.z = Math.sin(ang) * 310 + (hf(i + 4) - .5) * 40;
    o.h = .22 + (hf(i + 9) - .5) * .5;
    return o;
  },
  calicut(i: number, o: Record<string, any>, t: number) {
    std(i, o);
    if (i === BAO) { o.x = 0; o.z = 0; o.h = .12; return o; }
    if (i === CHEN) { o.nation = 2; o.scale = .58; o.x = 24; o.z = 42; o.h = .16 + Math.sin(t * .08) * .02; return o; }
    return LAY.anchor(i, o, t);
  },
  storm(i: number, o: Record<string, any>, t: number) {
    std(i, o);
    mingArmadaSlot(i, o, t, 1.8);
    o.heel = .085;
    o.h += (hf(i + 41) - .5) * .22;
    return o;
  },
  end(i: number, o: Record<string, any>, _t: number) {
    std(i, o);
    o.x = 0; o.z = 0; o.h = 0; o.vis = i === BAO ? 1 : 0;
    if (i !== BAO) o.x = 9000 + i * 100;
    return o;
  }
};

const lay: { from: Record<string, any>[]; to: Record<string, any>; fn: any; arg: number } = {
  from: ships.map((s) => ({ x: 0, z: 0, h: 0, dmg: 0, m0: 1, m1: 1, m2: 1, burn: 0, vis: 1, heel: 0, scale: s.baseScale, nation: s.baseNation })),
  to: {},
  fn: LAY.dawn,
  arg: 0
};

function snapFrom() {
  ships.forEach((s, i) => {
    const f = lay.from[i];
    f.x = s.x; f.z = s.z; f.h = s.h; f.dmg = s.dmg;
    f.m0 = s.masts[0]; f.m1 = s.masts[1]; f.m2 = s.masts[2];
    f.burn = s.burn; f.vis = s.vis; f.heel = s.heel || 0;
    f.scale = s.curScale != null ? s.curScale : s.scale;
    f.nation = s.nation;
  });
}

function applyLayout(t: number, k: number) {
  const o = lay.to;
  for (const s of ships) {
    lay.fn(s.i, o, t, lay.arg);
    const f = lay.from[s.i];
    if (k >= 1) {
      s.x = o.x; s.z = o.z; s.h = o.h; s.dmg = o.dmg;
      s.masts[0] = o.m0; s.masts[1] = o.m1; s.masts[2] = o.m2;
      s.burn = o.burn; s.vis = o.vis; s.heel = o.heel || 0;
      s.curScale = o.scale; s.nation = o.nation;
    } else {
      let dh = o.h - f.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      s.x = lerp(f.x, o.x, k); s.z = lerp(f.z, o.z, k); s.h = f.h + dh * k;
      s.dmg = lerp(f.dmg, o.dmg, k);
      s.masts[0] = lerp(f.m0, o.m0, k); s.masts[1] = lerp(f.m1, o.m1, k); s.masts[2] = lerp(f.m2, o.m2, k);
      s.burn = lerp(f.burn, o.burn, k); s.heel = lerp(f.heel, o.heel || 0, k);
      s.curScale = lerp(f.scale, o.scale, k);
      s.vis = k > .5 ? o.vis : f.vis;
      s.nation = k > .5 ? o.nation : f.nation;
    }
    s.gvis = s.vis;
    if (U.uChart.value > .55) s.vis = 0;
  }
}

const pose = { p: V3(0, 20, 0), q: new T.Quaternion(), fov: 45 };
const poseFrom = { p: V3(), q: new T.Quaternion(), fov: 45 };
const poseTo = { p: V3(), q: new T.Quaternion(), fov: 45 };
const _lm = new T.Matrix4(), _up = V3(0, 1, 0), _t1 = V3(), _t2 = V3(), _t3 = V3();

function look(P: any, px: number, py: number, pz: number, tx2: number, ty: number, tz: number, fov?: number, up?: THREE.Vector3) {
  P.p.set(px, py, pz); _lm.lookAt(P.p, _t1.set(tx2, ty, tz), up || _up); P.q.setFromRotationMatrix(_lm); P.fov = fov || 45; return P;
}
const aspect = () => innerWidth / innerHeight;
const FV = (p: number, l: number) => { const a = aspect(); return a < .8 ? p : a > 1.4 ? l : lerp(p, l, (a - .8) / .6); };
const view: Record<string, any> = { yaw: 0, pitch: 0, shake: 0, orbit: .24, orbitV: 0, down: false };
function addShake(a: number) { view.shake = Math.min(1.6, view.shake + a * (REDUCED ? .15 : 1)); }

const labels: any[] = [];
function mkLabel(html: string, cls: string, fn: any): Record<string, any> {
  const el = document.createElement("div");
  el.className = "wl " + (cls || "");
  el.innerHTML = tx(html);
  $("#labels").appendChild(el);
  const L: Record<string, any> = { el, fn, p: V3(), on: false, ax: 0, ay: 0 };
  labels.push(L);
  return L;
}

function updateLabels() {
  const w = innerWidth, h = innerHeight;
  for (const L of labels) {
    const show = L.fn(L.p, L) !== false; let vis = show;
    if (show) {
      _t3.copy(L.p).project(camera);
      if (_t3.z > 1 || _t3.z < -1) vis = false;
      else {
        const x = (_t3.x * .5 + .5) * w, y = (-_t3.y * .5 + .5) * h;
        L.el.style.transform = `translate(${(x + (L.dx || 0)).toFixed(1)}px,${y.toFixed(1)}px) translate(${L.ax}%,${L.ay}%)`;
      }
    }
    if (vis !== L.on) { L.on = vis; L.el.style.opacity = vis ? 1 : 0; }
  }
}

for (const k in env) if (Array.isArray(env[k])) env[k] = env[k].slice();
const cloneEnv = (e: Record<string, any>): Record<string, any> => {
  const o: Record<string, any> = {};
  for (const k in e) o[k] = Array.isArray(e[k]) ? e[k].slice() : e[k];
  return o;
};

const ST: Record<string, any> = {
  i: -1, t: 0, k: 1, trans: 3, veil: false, swapped: true,
  envFrom: cloneEnv(env), prevT: 0, idle: 0, autoAt: 9, q: [], live: false, beat: 0, beatT: 0
};
const after = (sec: number, fn: () => void) => ST.q.push({ t: ST.t + sec, fn });
const SCENES: any[] = [];
const cur = () => SCENES[ST.i];
const vic = ships[BAO], red = ships[CHEN];
const NORTH = V3(0, 0, -1);

function lookShip(P: any, s: any, lx: number, ly: number, lz: number, tx2: number, ty: number, tz: number, fov: number) {
  shipPt(s, lx, ly, lz, _t2); shipPt(s, tx2, ty, tz, _t3);
  return look(P, _t2.x, _t2.y, _t2.z, _t3.x, _t3.y, _t3.z, fov);
}

function chartCam(P: any, t: number) {
  const f = 30, tan = Math.tan(f * Math.PI / 360), a = aspect();
  const s = planState.s;
  const spanW = lerp(920, 3250, s), spanH = lerp(680, 2450, s);
  const alt = Math.max(spanH / 2, spanW / 2 / Math.max(a, .65)) / tan;
  const cx = lerp(-100, -60, s) + Math.sin(t * .05) * 16;
  const cz = lerp(215, 290, s) + (a < 1 ? 90 : 0);
  look(P, cx, alt, cz, cx, 0, cz, f, NORTH);
  U.uChartC.value.x = cx + 40; U.uChartC.value.z = cz - lerp(190, 280, s);
  chartLampR = alt * tan * (a < 1 ? 1.1 : 1.55);
}

const W1 = V3(), W2 = V3();
function mapCam(P: any, t: number) {
  const f = 30, tan = Math.tan(f * Math.PI / 360), a = aspect(), k = sat((a - .8) / .6);
  // Pan gently westward across the South China Sea & Indian Ocean toward East Africa as the opening act unfolds
  const drift = sat(t / 22);
  const clon = lerp(96, 80, drift), clat = lerp(7.5, 9.2, k);
  const spanLon = lerp(64, 84, k);
  const alt = (spanLon * .96 * MAP.S / 2 / Math.max(a, .72)) / tan * (1 - (REDUCED ? 0 : .07) * Math.exp(-U.uTime.value / 7));
  mapPt(clon, clat, W1);
  look(P, W1.x + Math.sin(t * .04) * 35, alt, W1.z, W1.x + Math.sin(t * .04) * 35, 0, W1.z, f, NORTH);
  mapPt(lerp(98, 78, drift), 15.5, W2);
  U.uChartC.value.x = W2.x; U.uChartC.value.z = W2.z;
  chartLampR = alt * tan * lerp(1.05, 1.45, k);
}

function setSet(n: string) {
  sea.visible = n === "sea"; gunG.visible = n === "gun"; orlG.visible = n === "orl";
  if (n !== ST.set) P.clear();
  ST.set = n; setLamp(0, -9999, 0, 0, 0, 0, 1);
}

export {
  ENV, FV, LAY, LX, SCENES, ST, W1, W2, _t1,
  addShake, after, applyEnv, applyLayout, aspect, chartCam, cloneEnv, cur, env, lay, lerpEnv,
  look, lookShip, mapCam, mkLabel, planState, pose, poseFrom, poseTo, red, setSet, snapFrom, updateLabels, vic, view
};
