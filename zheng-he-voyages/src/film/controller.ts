/**
 * [INPUT]: 依赖 core/runtime、world/*、audio/navalAudio、film/choreography、film/hud 与 film/scenes。
 * [OUTPUT]: 提供世界标注初始化 initLabels、场景切换 beginScene/go/next/prevScene 并绑定指针、键盘、滑块与静音交互。
 * [POS]: film/ 交互控制层，连接用户输入、14 幕剧本推进与音频/相机控制。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, U, clamp } from "../core/runtime";
import { A0, CHEN, FU, shipPt, ships, updateFleet } from "../world/fleet";
import { PRE, QD, fans, mapPt, sig, vicG } from "../world/sets";
import { AU } from "../audio/navalAudio";
import { ENV, LAY, SCENES, ST, applyLayout, cloneEnv, cur, env, lay, mkLabel, planState, pose, poseFrom, setSet, snapFrom, vic, view } from "./choreography";
import { capState, drawPips, elClock, elSmall, readTime, setBeat, setCaption, setClock, setHint, setLoc, ticks } from "./hud";
import { IX, S10, S13, S3, S5, S6, S8, S9, S_CHART, S_DAWN, S_MAP } from "./scenes";

function initLabels() {
  const on = (sc: any, k?: number) => cur() === sc && ST.swapped && ST.k > (k || .6);
  const mapOn = (b: number) => ST.live && on(S_MAP, .3) && ST.t > 1.8 && ST.beat >= b;
  let L: Record<string, any>;

  // Act 0: Seamless Asia-Africa Sea Chart Labels
  L = mkLabel("Ming China", "ink big red", (p: any) => { if (!mapOn(0)) return false; mapPt(113.5, 29.5, p); }); L.ax = -50; L.ay = -50;
  L = mkLabel("Nanjing · Liujiagang", "ink pt l", (p: any) => { if (!mapOn(0)) return false; mapPt(121.3, 31.5, p); }); L.ax = -100; L.ay = -50; L.dx = -6;
  L = mkLabel("Champa", "ink pt", (p: any) => { if (!mapOn(0)) return false; mapPt(109.2, 13.8, p); }); L.ay = -50; L.dx = 6;
  L = mkLabel("Malacca", "ink pt", (p: any) => { if (!mapOn(0)) return false; mapPt(102.25, 2.19, p); }); L.ay = -50; L.dx = 6;
  L = mkLabel("Ceylon", "ink pt", (p: any) => { if (!mapOn(1)) return false; mapPt(80.5, 6.8, p); }); L.ay = 35; L.ax = -50;
  L = mkLabel("Calicut", "ink pt", (p: any) => { if (!mapOn(1)) return false; mapPt(75.78, 11.25, p); }); L.ay = -50; L.dx = 6;
  L = mkLabel("Hormuz", "ink pt", (p: any) => { if (!mapOn(1)) return false; mapPt(56.27, 27.06, p); }); L.ay = -50; L.dx = 6;
  L = mkLabel("Aden", "ink pt l", (p: any) => { if (!mapOn(1)) return false; mapPt(45.0, 12.8, p); }); L.ax = -100; L.ay = -50; L.dx = -4;
  L = mkLabel("Malindi · East Africa", "ink pt", (p: any) => { if (!mapOn(1)) return false; mapPt(40.12, -3.22, p); }); L.ay = -50; L.dx = 6;

  // Act 1: Dawn Fleet
  L = mkLabel("The Ming Treasure Armada", "", (p: any) => { if (!(on(S_DAWN, .95) && ST.beat === 0)) return false; const s = ships[2]; p.set(s.x, 78, s.z); }); L.ax = -50; L.ay = -100;

  // Act 2: Above the Fleet Chart
  L = mkLabel("<b>62</b>Large treasure ships (over 200 vessels in all)", "ink", (p: any) => { if (!on(S_CHART)) return false; p.set(160, 0, -520); }); L.ax = -50; L.ay = -100;
  L = mkLabel("<b>27,800</b>Officials, navigators, troops & artisans", "ink", (p: any) => { if (!on(S_CHART)) return false; p.set(-540, 0, 620); }); L.ax = -50; L.ay = 0;
  L = mkLabel("NE Monsoon &rarr;", "ink", (p: any) => { if (!on(S_CHART)) return false; p.set(-980, 0, -680); }); L.ax = -50;

  // Act 3: Scale & Formation Slider (Columbus 1492 vs Ming Armada)
  L = mkLabel("<b>3</b>Columbus’s squadron, 1492 (87 men)", "ink blue", (p: any) => { if (!(on(S3) && planState.s < .32)) return false; p.set(-105, 0, 245); }); L.ax = -50; L.ay = 0;
  L = mkLabel("Santa María · ~26m (ghost: ~70m Ming treasure ship)", "ink", (p: any) => { if (!(on(S3) && planState.s < .32)) return false; p.set(-90, 0, -25); }); L.ax = -50; L.ay = -100;
  L = mkLabel("Central Flagship · Multi-masted Baochuan", "ink red", (p: any) => { if (!(on(S3) && planState.s > .72)) return false; p.set(180, 0, -160); }); L.ax = -50; L.ay = -100;
  L = mkLabel("Escort warships & horse transports on flanks", "ink", (p: any) => { if (!(on(S3) && planState.s > .72)) return false; p.set(360, 0, -760); }); L.ax = -50; L.ay = -100;
  L = mkLabel("<b>24</b>Grain & freshwater supply ships", "ink", (p: any) => { if (!(on(S3) && planState.s > .72)) return false; p.set(-780, 0, 540); }); L.ax = -50; L.ay = 0;

  // Act 6: Palembang Strait Fire Counterstrike
  L = mkLabel("Chen Zuyi’s pirate fleet (17+ vessels)", "", (p: any) => { if (!(on(S6) && fans.k.value > .45 && !S6.burning)) return false; const s = ships[CHEN]; p.set(s.x, 58, s.z); }); L.ax = -50; L.ay = -100;
  L = mkLabel("Windward fire attack & bronze Wankouchong", "", (p: any) => { if (!(on(S6) && fans.k.value > .65 && !S6.burning)) return false; p.set(vic.x + 210, 18, vic.z + 40); }); L.ax = -50; L.ay = -100;

  // Act 7: 12-Finger Qianxingban Star-Board Code Readout
  L = mkLabel("", "code", (p: any, l: any) => {
    if (!(cur() === S5 && ST.k >= .95 && ((sig.hot > .02 && sig.cur < 12) || S5.ph === "fly" || S5.ph === "done") && S5.n > 0)) return false;
    if (l.html !== S5.code) { l.html = S5.code; l.el.innerHTML = S5.code; }
    p.copy(sig.pos).applyMatrix4(vicG.matrix); p.y += .35;
  }); L.ax = -50; L.ay = -100;

  // Act 8: Malacca Depot Orbit
  L = mkLabel("Zheng He’s Flagship", "", (p: any) => { if (!on(S8, .8)) return false; p.set(vic.x, 90, vic.z); }); L.ax = -50; L.ay = -100;
  L = mkLabel("Malacca fortified Guanchang depot", "", (p: any) => { if (!on(S8, .8)) return false; const s = ships[FU]; p.set(s.x, 75, s.z); }); L.ax = -50; L.ay = -100;
  L = mkLabel("Supply & horse ships awaiting the monsoon", "", (p: any) => { if (!on(S8, .8)) return false; const s = ships[A0 + 3]; p.set(s.x, 65, s.z); }); L.ax = -50; L.ay = -100;

  // Act 9: Calicut Stone Stele
  L = mkLabel("Calicut Stele (1407) · ‘100,000 li from China’", "", (p: any) => { if (!on(S9, .85)) return false; shipPt(vic, -13.2, QD + 3.4, -3.2, p); }); L.ax = -50; L.ay = -100;
}

function beginScene(sc: any, snap: boolean) {
  snapFrom(); lay.fn = LAY[sc.lay]; lay.arg = sc.arg; setSet(sc.set);
  if (snap) {
    const e = ENV[sc.env];
    U.uSwell.value = e.swell; U.uChop.value = e.chop; U.uChart.value = e.chart;
    applyLayout(0, 1); updateFleet(U.uTime.value);
  }
  ST.q.length = 0;
  if (sc.enter) sc.enter();
}

function go(i: number) {
  if (i < 0 || i >= SCENES.length || i === ST.i) return;
  const prev = SCENES[ST.i], sc = SCENES[i];
  if (prev && prev.leave) prev.leave();
  ST.prevScene = prev && ST.k >= 1 ? prev : null; ST.prevT = ST.t;
  ST.veil = !!sc.veil || !!(prev && prev.set !== sc.set) || !prev;
  poseFrom.p.copy(pose.p); poseFrom.q.copy(pose.q); poseFrom.fov = pose.fov; ST.envFrom = cloneEnv(env);
  ST.i = i; ST.t = 0; ST.k = 0; ST.trans = sc.trans || 3.4; ST.swapped = !ST.veil; ST.idle = 0; ST.q.length = 0; ST.beat = 0; ST.beatT = 0;
  if (sc.beats) {
    const d = sc.textAt != null ? sc.textAt : 1.4;
    setCaption(sc.beats[0].h, sc.beats[0].p, d * 1000);
    ST.autoAt = d + readTime(sc.beats[0]);
  } else {
    ++capState.tok; elSmall.classList.remove("on"); ST.autoAt = sc.auto || 12;
  }
  drawPips();
  if (!prev) { ST.k = PRE.on ? Math.min(1, .5 + PRE.t / 7) : .5; ST.swapped = true; ST.trans = 7; beginScene(sc, true); }
  else if (!ST.veil) beginScene(sc, false);
  if (AU.cut) AU.restore(2.5);
  AU.mix(sc.mix, ST.veil ? 1.6 : 1.2);
  setClock(sc.time, sc.year); setLoc(sc.loc); setHint(sc.hint || "");
  elClock.classList.toggle("year", !!sc.year);
  elClock.classList.toggle("stopped", i >= IX(S10) && !(sc === S13 && S13.stage === 2));
  elClock.style.opacity = sc === S13 && S13.stage < 2 ? .55 : 1;
  $("#ctl").classList.toggle("on", !!sc.slider);
  $("#sigctl").classList.toggle("on", sc === S5);
  $("#back").disabled = i === 0;
  [...ticks.children].forEach((b: Element, j: number) => {
    b.classList.toggle("cur", j === i);
    b.classList.toggle("done", j < i);
  });
}

function next() {
  const sc = cur(); if (!sc || !ST.swapped) return;
  if (sc.advance && sc.advance()) { ST.idle = 0; return; }
  if (sc.beats && ST.beat < sc.beats.length - 1) { setBeat(ST.beat + 1); return; }
  if (ST.i < SCENES.length - 1) go(ST.i + 1);
}

function prevScene() {
  const sc = cur(); if (!sc) return;
  if (sc.beats && ST.beat > 0 && !sc.noBeatBack && !(sc === S13 && S13.stage === 2)) setBeat(ST.beat - 1);
  else if (ST.i > 0) go(ST.i - 1);
}

const ptr: Record<string, any> = { id: null, sx: 0, sy: 0, lx: 0, ly: 0, st: 0, moved: false };
const isUI = (t: any) => !!(t.closest && t.closest("#nav,#ctl,#sigctl,#mute,#loader"));

addEventListener("pointerdown", (e) => {
  if (!ST.live || isUI(e.target)) return;
  ptr.id = e.pointerId; ptr.sx = ptr.lx = e.clientX; ptr.sy = ptr.ly = e.clientY;
  ptr.st = performance.now(); ptr.moved = false; view.down = true; ST.idle = 0;
});

addEventListener("pointermove", (e) => {
  if (ptr.id !== e.pointerId) return;
  const dx = e.clientX - ptr.lx, dy = e.clientY - ptr.ly;
  ptr.lx = e.clientX; ptr.ly = e.clientY; ST.idle = 0;
  if (Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 9) ptr.moved = true;
  const sc = cur();
  if (sc && sc.orbit) view.orbit -= dx * .0045;
  else {
    view.yawT = clamp((view.yawT || 0) - dx * .0012, -.22, .22);
    view.pitchT = clamp((view.pitchT || 0) - dy * .0009, -.12, .12);
  }
});

const endPtr = (e: PointerEvent) => {
  if (ptr.id !== e.pointerId) return;
  ptr.id = null; view.down = false; view.yawT = 0; view.pitchT = 0; ST.idle = 0;
  if (e.type === "pointercancel") return;
  const dx = e.clientX - ptr.sx, dy = e.clientY - ptr.sy, dur = performance.now() - ptr.st, sc = cur();
  if (!ptr.moved && dur < 700) {
    ST.cueDone = true;
    if (!(sc.tap && sc.tap(e.clientX, e.clientY))) next();
  } else if (!sc.orbit && Math.abs(dx) > 54 && Math.abs(dx) > 1.5 * Math.abs(dy) && dur < 900) {
    dx < 0 ? next() : prevScene();
  }
};
addEventListener("pointerup", endPtr);
addEventListener("pointercancel", endPtr);

addEventListener("keydown", (e) => {
  if (!ST.live) {
    if ((e.key === "Enter" || e.key === " ") && !$("#begin").disabled && document.activeElement !== $("#begin")) {
      e.preventDefault(); $("#begin").click();
    }
    return;
  }
  if ((e.target === $("#plan") || e.target === $("#hoist")) && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
  if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
    if ((e.target as HTMLElement).tagName === "BUTTON" && e.key !== "ArrowRight") return;
    e.preventDefault(); ST.cueDone = true; next();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault(); prevScene();
  } else if (e.key === "m" || e.key === "M") {
    $("#mute").click();
  }
  ST.idle = 0;
});

$("#back").addEventListener("click", prevScene);
$("#mute").addEventListener("click", () => { AU.mute(!AU.muted); $("#mute").classList.toggle("off", AU.muted); });
$("#plan").addEventListener("input", (e: any) => { planState.s = e.target.value / 1000; S3.drag = true; ST.idle = 0; setHint(""); });
{
  const hs = $("#hoist");
  hs.addEventListener("input", (e: any) => { S5.setCount(+e.target.value, true); ST.idle = 0; });
  hs.addEventListener("pointerdown", () => { S5.drag = true; });
  for (const ev of ["pointerup", "pointercancel", "change", "blur"]) hs.addEventListener(ev, () => { S5.drag = false; });
}
addEventListener("contextmenu", (e) => { if (ST.live) e.preventDefault(); });
document.addEventListener("visibilitychange", () => AU.suspend(document.hidden));

export { beginScene, go, initLabels, next, prevScene };
