/**
 * [INPUT]: 依赖 core/runtime 的 $/clamp/ease/lerp、i18n 的双语翻译与 film/choreography 的 ST/cur。
 * [OUTPUT]: 提供电影式低位字幕、纪年/更钟、节拍点、地点铭牌与继续提示的 DOM 句柄及更新函数（setCaption/setBeat/setHint/setLoc/setClock/tickClock/cueState）。
 * [POS]: film/ 字幕与 HUD 层，复刻特拉法尔加海战的左下角电影字幕排版、渐显模糊动效与左上角纪年船钟。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, clamp, ease, lerp } from "../core/runtime";
import { isZh, tx } from "../i18n";
import { ST, cur } from "./choreography";

const elLine = $("#line"), elSmall = $("#small"), elHint = $("#hint"), elLoc = $("#loc"), elClock = $("#clock"), elPips = $("#pips");
const capState = { tok: 0 };

function showLine(text: string) {
  const txt = tx(text);
  elLine.classList.remove("out");
  if (isZh()) {
    const chars = Array.from(txt);
    elLine.innerHTML = chars.map((ch, i) => `<span class="w" style="transition-delay:${(i * .032).toFixed(2)}s">${ch}</span>`).join("");
  } else {
    elLine.innerHTML = txt.split(" ").map((w, i, a) => `<span class="w" style="transition-delay:${(i * .085).toFixed(2)}s">${w}${i < a.length - 1 ? " " : ""}</span>`).join("");
  }
  requestAnimationFrame(() => requestAnimationFrame(() => elLine.querySelectorAll(".w").forEach((e: Element) => e.classList.add("on"))));
}

function setCaption(h?: any, p?: any, delay?: number) {
  const tok = ++capState.tok;
  elLine.classList.add("out");
  elSmall.classList.remove("on");
  elSmall.classList.add("out");
  const th = h ? tx(h) : "";
  const tp = p ? tx(p) : "";
  setTimeout(() => {
    if (tok !== capState.tok) return;
    elSmall.textContent = tp;
    if (th) showLine(th); else elLine.innerHTML = "";
    const subDelay = th ? (isZh() ? Array.from(th).length * 32 + 460 : th.split(" ").length * 85 + 520) : 0;
    if (tp) {
      setTimeout(() => {
        if (tok !== capState.tok) return;
        elSmall.classList.remove("out");
        requestAnimationFrame(() => {
          if (tok !== capState.tok) return;
          elSmall.classList.add("on");
        });
      }, subDelay);
    }
  }, delay == null ? 520 : Math.max(delay, 0));
}

const wordsIn = (s: string) => {
  if (!s) return 0;
  const t = tx(s);
  return isZh() ? Math.ceil(t.length / 3.2) : t.split(/\s+/).length;
};
const readTime = (b: any) => clamp((wordsIn(b.h) + wordsIn(b.p)) * .3 + 4.5, 7.5, 24);

function drawPips() {
  const sc = cur(), n = sc && sc.beats ? sc.beats.length : 0;
  elPips.innerHTML = n > 1 ? sc.beats.map((_: any, i: number) => `<i class="${i === ST.beat ? "on" : ""}"></i>`).join("") : "";
}

function setBeat(b: number, delay?: number, quiet?: boolean) {
  const sc = cur(), bt = sc.beats[b];
  ST.beat = b; ST.beatT = ST.t;
  setCaption(bt.h, bt.p, delay);
  ST.autoAt = ST.t + (delay == null ? .52 : delay / 1000) + readTime(bt);
  drawPips();
  if (!quiet && sc.onBeat) sc.onBeat(b);
}

function setHint(t: string) {
  const s = tx(t);
  if (elHint._t === s) return;
  elHint._t = s;
  if (s) elHint.textContent = s;
  elHint.classList.toggle("on", !!s);
}

function setLoc(t: string) {
  const s = tx(t);
  if (elLoc._t === s) return;
  elLoc._t = s;
  elLoc.style.opacity = 0;
  setTimeout(() => { elLoc.textContent = s; elLoc.style.opacity = s ? 1 : 0; }, 500);
}

const clock: Record<string, any> = { cur: 330, from: 330, to: 330, k: 1, live: false, year: "1405" };
function setClock(str: string, yearStr?: string) {
  clock.year = yearStr || "";
  if (yearStr) return;
  const [h, m] = str.split(":").map(Number);
  clock.from = clock.cur; clock.to = h * 60 + m; clock.k = clock.from === clock.to ? 1 : 0;
}

function setClockLive(v: boolean) {
  clock.live = v;
  if (v) clock.year = "";
  elClock.classList.toggle("live", v);
  elClock.classList.toggle("year", !v && !!clock.year);
  if (v) {
    elClock.classList.remove("stopped");
    const d = new Date();
    clock.from = clock.cur; clock.to = d.getHours() * 60 + d.getMinutes();
    if (clock.to < clock.from) clock.to += 1440;
    clock.k = 0;
  }
}

function tickClock(dt: number) {
  if (clock.k < 1) {
    clock.k = Math.min(1, clock.k + dt / (clock.live ? 4 : 2.2));
    clock.cur = lerp(clock.from, clock.to, ease(clock.k));
  } else if (clock.live) {
    const d = new Date(); clock.cur = d.getHours() * 60 + d.getMinutes();
  }
  const c = Math.round(clock.cur) % 1440;
  let h = String(Math.floor(c / 60)).padStart(2, "0"), m = String(c % 60).padStart(2, "0");
  if (clock.year && !clock.live) {
    h = clock.year.slice(0, 2);
    m = clock.year.slice(2, 4);
  }
  if (clock._h !== h) { clock._h = h; $("#hh").textContent = h; }
  if (clock._m !== m) { clock._m = m; $("#mm").textContent = m; }
}

const ticks = $("#ticks");
const elCue = $("#cue");
elCue.textContent = tx(matchMedia("(pointer: coarse)").matches ? "Tap to continue" : "Click or press space to continue");
const cueState = { on: false };

export { capState, clock, cueState, drawPips, elClock, elCue, elLine, elSmall, readTime, setBeat, setCaption, setClock, setClockLive, setHint, setLoc, tickClock, ticks };
