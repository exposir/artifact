/**
 * [INPUT]: 依赖 core/runtime 的 $/clamp 与 film/choreography 的 ST/cur。
 * [OUTPUT]: 提供字幕、船钟、进度点、提示条与继续提示的 DOM 句柄及更新函数（setCaption/setBeat/setHint/setLoc/setClock/tickClock/cueState）。
 * [POS]: film/ 字幕与 HUD 层，管理电影式低位字幕、船钟走时与交互提示状态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, clamp, ease, lerp } from "../core/runtime";
import { ST, cur } from "./choreography";

const elLine = $('#line'), elSmall = $('#small'), elHint = $('#hint'), elLoc = $('#loc'), elClock = $('#clock'), elPips = $('#pips');
const capState = { tok: 0 };
function showLine(text) {
  elLine.classList.remove('out');
  elLine.innerHTML = text.split(' ').map((w, i, a) => `<span class="w" style="transition-delay:${(i * .09).toFixed(2)}s">${w}${i < a.length - 1 ? ' ' : ''}</span>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => elLine.querySelectorAll('.w').forEach(e => e.classList.add('on'))));
}
function setCaption(h?: any, p?: any, delay?: number) {
  const tok = ++capState.tok; elLine.classList.add('out'); elSmall.classList.remove('on');
  setTimeout(() => {
    if (tok !== capState.tok) return; elSmall.textContent = '';
    if (h) showLine(h); else elLine.innerHTML = '';
    if (p) setTimeout(() => { if (tok !== capState.tok) return; elSmall.textContent = p; elSmall.classList.add('on'); }, h ? h.split(' ').length * 90 + 550 : 0);
  }, delay == null ? 520 : Math.max(delay, 0));
}
const wordsIn = s => s ? s.split(/\s+/).length : 0;
const readTime = b => clamp((wordsIn(b.h) + wordsIn(b.p)) * .3 + 4.5, 7.5, 24);
function drawPips() { const sc = cur(), n = sc && sc.beats ? sc.beats.length : 0; elPips.innerHTML = n > 1 ? sc.beats.map((_, i) => `<i class="${i === ST.beat ? 'on' : ''}"></i>`).join('') : ''; }
function setBeat(b: number, delay?: number, quiet?: boolean) {
  const sc = cur(), bt = sc.beats[b]; ST.beat = b; ST.beatT = ST.t;
  setCaption(bt.h, bt.p, delay); ST.autoAt = ST.t + (delay == null ? .52 : delay / 1000) + readTime(bt); drawPips();
  if (!quiet && sc.onBeat) sc.onBeat(b);
}
function setHint(t) { if (elHint._t === t) return; elHint._t = t; if (t) elHint.textContent = t; elHint.classList.toggle('on', !!t); }
function setLoc(t) { if (elLoc._t === t) return; elLoc._t = t; elLoc.style.opacity = 0; setTimeout(() => { elLoc.textContent = t; elLoc.style.opacity = t ? 1 : 0; }, 500); }
const clock: Record<string, any> = { cur: 360, from: 360, to: 360, k: 1, live: false, year: false };
function setClock(str) { const [h, m] = str.split(':').map(Number); clock.from = clock.cur; clock.to = h * 60 + m; clock.k = clock.from === clock.to ? 1 : 0; }
function setClockLive(v) { clock.live = v; elClock.classList.toggle('live', v); if (v) { elClock.classList.remove('stopped'); const d = new Date(); clock.from = clock.cur; clock.to = d.getHours() * 60 + d.getMinutes(); if (clock.to < clock.from) clock.to += 1440; clock.k = 0; } }
function tickClock(dt) {
  if (clock.k < 1) { clock.k = Math.min(1, clock.k + dt / (clock.live ? 4 : 2.2)); clock.cur = lerp(clock.from, clock.to, ease(clock.k)); }
  else if (clock.live) { const d = new Date(); clock.cur = d.getHours() * 60 + d.getMinutes(); }
  const c = Math.round(clock.cur) % 1440; let h = String(Math.floor(c / 60)).padStart(2, '0'), m = String(c % 60).padStart(2, '0');
  if (clock.year) { h = '18'; m = '05'; }
  if (clock._h !== h) { clock._h = h; $('#hh').textContent = h; } if (clock._m !== m) { clock._m = m; $('#mm').textContent = m; }
}
const ticks = $('#ticks');
const elCue = $('#cue');
elCue.textContent = matchMedia('(pointer: coarse)').matches ? 'Tap to continue' : 'Click or press space to continue';
const cueState = { on: false };

export { capState, clock, cueState, drawPips, elClock, elCue, elLine, elSmall, readTime, setBeat, setCaption, setClock, setClockLive, setHint, setLoc, tickClock, ticks };
