/**
 * [INPUT]: 依赖 core/runtime、world/*、audio/navalAudio、film/choreography、film/hud 与 film/scenes。
 * [OUTPUT]: 提供世界标注初始化 initLabels、场景切换 beginScene/go/next/prevScene 并绑定指针、键盘、滑块与静音交互。
 * [POS]: film/ 交互控制层，连接用户输入、剧本推进与音频/相机控制。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, U, clamp } from "../core/runtime";
import { A0, RSOV, shipPt, ships, updateFleet } from "../world/fleet";
import { PRE, fans, mapPt, sig, vicG } from "../world/sets";
import { AU } from "../audio/navalAudio";
import { ENV, LAY, LX, ST, applyLayout, cloneEnv, cur, env, lay, mkLabel, planState, pose, poseFrom, setSet, snapFrom, vic, view, SCENES } from "./choreography";
import { capState, clock, drawPips, elClock, elSmall, readTime, setBeat, setCaption, setClock, setHint, setLoc, ticks } from "./hud";
import { IX, S11, S13, S3, S5, S8, S9, S_CATCH, S_CHART, S_DAWN, S_MAP } from "./scenes";

function initLabels() {
  const on = (sc: any, k?: number) => cur() === sc && ST.swapped && ST.k > (k || .6);
  const at = (lon, lat) => p => mapPt(lon, lat, p);
  const mapOn = b => ST.live && on(S_MAP, .3) && ST.t > 2.4 && ST.beat >= b;
  let L;
  L = mkLabel('Britain', 'ink big blue', p => { if (!mapOn(0)) return false; mapPt(-1.4, 52.2, p); }); L.ax = -50; L.ay = -50;
  L = mkLabel('France', 'ink big red', p => { if (!mapOn(0)) return false; mapPt(2.4, 46.9, p); }); L.ax = -50; L.ay = -50;
  L = mkLabel('Spain', 'ink big red', p => { if (!mapOn(1)) return false; mapPt(-3.7, 40.3, p); }); L.ax = -50; L.ay = -50;
  L = mkLabel('Cádiz', 'ink pt l', p => { if (!mapOn(1)) return false; mapPt(-6.29, 36.53, p); }); L.ax = -100; L.ay = -50; L.dx = 4;
  L = mkLabel('Cape Trafalgar', 'ink pt', p => { if (!mapOn(2)) return false; mapPt(-6.03, 36.18, p); }); L.ay = -50; L.dx = -4;
  L = mkLabel('The French and Spanish fleet', '', p => { if (!(on(S_DAWN, .97) && ST.beat === 0)) return false; const s = ships[A0 + 22]; p.set(s.x, 120, s.z); }); L.ax = -50; L.ay = -100;
  L = mkLabel('<b>33</b>French and Spanish', 'ink', p => { if (!(on(S_CHART) || (on(S3, .99) && planState.s < .05))) return false; p.set(LX - 50, 0, -1300); }); L.ax = -100; L.ay = -50;
  L = mkLabel('<b>27</b>British', 'ink', p => { if (!on(S_CHART)) return false; p.set(-1040, 0, -690); }); L.ax = -50; L.ay = -100;
  L = mkLabel('About five miles', 'ink', p => { if (!on(S_CHART)) return false; p.set(LX - 50, 0, 620); }); L.ax = -100; L.ay = -50;
  L = mkLabel('Wind &rarr;', 'ink', p => { if (!on(S_CHART)) return false; p.set(-1250, 0, -1500); }); L.ax = -50;
  L = mkLabel('Side by side, gun against gun', 'ink', p => { if (!(on(S3) && planState.s < .12)) return false; p.set(LX - 250, 0, 1560); }); L.ax = -50;
  L = mkLabel('<b>10</b>Left behind', 'ink', p => { if (!(on(S3) && planState.s > .85)) return false; p.set(LX + 230, 0, -1960); }); L.ax = -50; L.ay = -100;
  L = mkLabel('Two British columns', 'ink', p => { if (!(on(S3) && planState.s > .85)) return false; p.set(LX - 520, 0, -90); }); L.ax = -50; L.ay = -50;
  L = mkLabel('Where the enemy’s guns can reach', '', p => { if (!(on(S_CATCH) && fans.k.value > .5)) return false; const s = ships[A0 + 12]; p.set(s.x - 200, 3, s.z - 60); }); L.ax = -50;
  L = mkLabel('Victory: no guns point forward', '', p => { if (!(on(S_CATCH) && fans.k.value > .8)) return false; shipPt(vic, 44, 16, 0, p); }); L.ax = -50; L.ay = -100;
  L = mkLabel('', 'code', (p, l) => { if (!(cur() === S5 && ST.k >= 1 && ((sig.hot > .02 && sig.cur < 12) || (sig.cur >= 12 && S5.ph === 'fly')))) return false; if (l.html !== S5.code) { l.html = S5.code; l.el.innerHTML = S5.code; } p.copy(sig.pos).applyMatrix4(vicG.matrix); p.y -= 4.2; }); L.ax = -50;
  L = mkLabel('Sailing away from the fight', '', p => { if (!on(S8, .8)) return false; const s = ships[A0 + 4]; p.set(s.x, 80, s.z); }); L.ax = -50; L.ay = -100;
  L = mkLabel('Victory', '', p => { if (!on(S8, .8)) return false; p.set(vic.x, 90, vic.z); }); L.ax = -50; L.ay = -100;
  L = mkLabel('Second British column', '', p => { if (!on(S8, .8)) return false; const s = ships[RSOV]; p.set(s.x, 90, s.z); }); L.ax = -50; L.ay = -100;
}
function beginScene(sc, snap) {
  snapFrom(); lay.fn = LAY[sc.lay]; lay.arg = sc.arg; setSet(sc.set);
  if (snap) { const e = ENV[sc.env]; U.uSwell.value = e.swell; U.uChop.value = e.chop; U.uChart.value = e.chart; applyLayout(0, 1); updateFleet(U.uTime.value); }
  ST.q.length = 0; if (sc.enter) sc.enter();
}
function go(i) {
  if (i < 0 || i >= SCENES.length || i === ST.i) return;
  const prev = SCENES[ST.i], sc = SCENES[i];
  if (prev && prev.leave) prev.leave();
  ST.prevScene = prev && ST.k >= 1 ? prev : null; ST.prevT = ST.t;
  ST.veil = !!sc.veil || !!(prev && prev.set !== sc.set) || !prev;
  poseFrom.p.copy(pose.p); poseFrom.q.copy(pose.q); poseFrom.fov = pose.fov; ST.envFrom = cloneEnv(env);
  ST.i = i; ST.t = 0; ST.k = 0; ST.trans = sc.trans || 3.4; ST.swapped = !ST.veil; ST.idle = 0; ST.q.length = 0; ST.beat = 0; ST.beatT = 0;
  if (sc.beats) { const d = sc.textAt != null ? sc.textAt : 1.4; setCaption(sc.beats[0].h, sc.beats[0].p, d * 1000); ST.autoAt = d + readTime(sc.beats[0]); }
  else { ++capState.tok; elSmall.classList.remove('on'); ST.autoAt = sc.auto || 12; }
  drawPips();
  if (!prev) { ST.k = PRE.on ? Math.min(1, .5 + PRE.t / 7) : .5; ST.swapped = true; ST.trans = 7; beginScene(sc, true); }
  else if (!ST.veil) beginScene(sc, false);
  if (AU.cut && sc !== S9) AU.restore(2.5);
  AU.mix(sc.mix, ST.veil ? 1.6 : 1.2);
  setClock(sc.time); setLoc(sc.loc); setHint(sc.hint || '');
  clock.year = !!sc.year; elClock.classList.toggle('year', !!sc.year);
  elClock.classList.toggle('stopped', i >= IX(S11)); elClock.style.opacity = sc === S13 ? .55 : 1;
  $('#ctl').classList.toggle('on', !!sc.slider); $('#sigctl').classList.toggle('on', sc === S5); $('#back').disabled = i === 0;
  [...ticks.children].forEach((b, j) => { b.classList.toggle('cur', j === i); b.classList.toggle('done', j < i); });
}
function next() {
  const sc = cur(); if (!sc || !ST.swapped) return;
  if (sc.advance && sc.advance()) { ST.idle = 0; return; }
  if (sc.beats && ST.beat < sc.beats.length - 1) { setBeat(ST.beat + 1); return; }
  if (ST.i < SCENES.length - 1) go(ST.i + 1);
}
function prevScene() { const sc = cur(); if (!sc) return; if (sc.beats && ST.beat > 0 && !sc.noBeatBack && !(sc === S13 && S13.stage === 2)) setBeat(ST.beat - 1); else if (ST.i > 0) go(ST.i - 1); }
const ptr: Record<string, any> = { id: null, sx: 0, sy: 0, lx: 0, st: 0, moved: false };
const isUI = t => !!(t.closest && t.closest('#nav,#ctl,#sigctl,#mute,#loader'));
addEventListener('pointerdown', e => { if (!ST.live || isUI(e.target)) return; ptr.id = e.pointerId; ptr.sx = ptr.lx = e.clientX; ptr.sy = ptr.ly = e.clientY; ptr.st = performance.now(); ptr.moved = false; view.down = true; ST.idle = 0; });
addEventListener('pointermove', e => {
  if (ptr.id !== e.pointerId) return; const dx = e.clientX - ptr.lx, dy = e.clientY - ptr.ly; ptr.lx = e.clientX; ptr.ly = e.clientY; ST.idle = 0;
  if (Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 9) ptr.moved = true;
  const sc = cur();
  if (sc && sc.orbit) { view.orbit -= dx * .0045; }
  else { view.yawT = clamp((view.yawT || 0) - dx * .0012, -.22, .22); view.pitchT = clamp((view.pitchT || 0) - dy * .0009, -.12, .12); }
});
const endPtr = e => {
  if (ptr.id !== e.pointerId) return; ptr.id = null; view.down = false; view.yawT = 0; view.pitchT = 0; ST.idle = 0;
  if (e.type === 'pointercancel') return;
  const dx = e.clientX - ptr.sx, dy = e.clientY - ptr.sy, dur = performance.now() - ptr.st, sc = cur();
  if (!ptr.moved && dur < 700) { ST.cueDone = true; if (!(sc.tap && sc.tap(e.clientX, e.clientY))) next(); }
  else if (!sc.orbit && Math.abs(dx) > 54 && Math.abs(dx) > 1.5 * Math.abs(dy) && dur < 900) { dx < 0 ? next() : prevScene(); }
};
addEventListener('pointerup', endPtr);
addEventListener('pointercancel', endPtr);
addEventListener('keydown', e => {
  if (!ST.live) { if ((e.key === 'Enter' || e.key === ' ') && !$('#begin').disabled && document.activeElement !== $('#begin')) { e.preventDefault(); $('#begin').click(); } return; }
  if ((e.target === $('#plan') || e.target === $('#hoist')) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { if ((e.target as HTMLElement).tagName === 'BUTTON' && e.key !== 'ArrowRight') return; e.preventDefault(); ST.cueDone = true; next(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prevScene(); }
  else if (e.key === 'm' || e.key === 'M') $('#mute').click();
  ST.idle = 0;
});
$('#back').addEventListener('click', prevScene);
$('#mute').addEventListener('click', () => { AU.mute(!AU.muted); $('#mute').classList.toggle('off', AU.muted); });
$('#plan').addEventListener('input', e => { planState.s = e.target.value / 1000; S3.drag = true; ST.idle = 0; setHint(''); });
{ const hs = $('#hoist'); hs.addEventListener('input', e => { S5.setCount(+e.target.value, true); ST.idle = 0; }); hs.addEventListener('pointerdown', () => { S5.drag = true; }); for (const ev of ['pointerup', 'pointercancel', 'change', 'blur']) hs.addEventListener(ev, () => { S5.drag = false; }); }
addEventListener('contextmenu', e => { if (ST.live) e.preventDefault(); });
document.addEventListener('visibilitychange', () => AU.suspend(document.hidden));

export { beginScene, go, initLabels, next };
