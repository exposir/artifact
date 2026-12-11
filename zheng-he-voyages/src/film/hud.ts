/**
 * [INPUT]: 依赖 core/types 的 SceneDef、SliderConfig、Lang，依赖 i18n 的 pick，依赖 scenes 的 SCENE_TITLES。
 * [OUTPUT]: 提供 createHud 与 Hud 接口，包含年号纪年仪、字幕、标注、滑块和双语控制条。
 * [POS]: film/ 的 DOM 呈现层，只消费控制器状态，不持有场景时间与三维逻辑。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { Lang, SceneDef, SliderConfig } from "../core/types";
import { pick } from "../i18n";
import { SCENE_TITLES } from "./scenes";

export interface HudCallbacks {
  onNext(): void;
  onPrevious(): void;
  onToggleAuto(): void;
  onToggleMute(): void;
  onFullscreen(): void;
  onGo(index: number): void;
  onSlider(id: SliderConfig["id"], value: number): void;
}

export interface Hud {
  readonly root: HTMLElement;
  setScene(scene: SceneDef, lang: Lang): void;
  setBeat(
    zhHeading: string,
    zhBody: string,
    enHeading: string,
    enBody: string,
    lang: Lang,
    reveal: number,
  ): void;
  setHint(text: string | null): void;
  setSlider(config: SliderConfig | null, value: number, lang: Lang): void;
  setAuto(on: boolean, lang: Lang): void;
  setMuted(muted: boolean, lang: Lang): void;
  setFade(value: number): void;
  setFlash(value: number): void;
  setLabel(id: string, cls: string, html: string, x: number, y: number, visible: boolean): void;
  clearLabels(): void;
  setProgress(index: number): void;
  destroy(): void;
}

const STYLE_ID = "voyage-hud-style";

const CSS = `
.voyage-hud {
  --vh-gold: #d8b86a;
  --vh-gold-soft: rgba(216, 184, 106, .54);
  --vh-ink: #07100f;
  --vh-paper: #f2e7c9;
  position: fixed;
  inset: 0;
  z-index: 40;
  color: var(--vh-paper);
  pointer-events: none;
  font-family: "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif;
  text-shadow: 0 1px 18px rgba(0, 0, 0, .74);
}
.voyage-hud::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(2, 8, 8, .62), transparent 18%, transparent 73%, rgba(2, 8, 8, .74)),
    radial-gradient(circle at 50% 42%, transparent 42%, rgba(0, 0, 0, .36) 100%);
  opacity: .72;
}
.vh-top {
  position: absolute;
  top: clamp(18px, 3.2vw, 42px);
  left: clamp(20px, 4vw, 58px);
  display: flex;
  align-items: center;
  gap: 17px;
  letter-spacing: .08em;
}
.vh-seal {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border: 1px solid var(--vh-gold-soft);
  color: var(--vh-gold);
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  font-size: 22px;
  background: rgba(84, 26, 17, .34);
  box-shadow: inset 0 0 18px rgba(216, 184, 106, .12);
}
.vh-era {
  color: var(--vh-gold);
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  font-size: clamp(16px, 1.55vw, 22px);
  letter-spacing: .16em;
  white-space: nowrap;
}
.vh-loc {
  margin-top: 4px;
  color: rgba(242, 231, 201, .68);
  font-size: clamp(9px, .82vw, 12px);
  letter-spacing: .2em;
  text-transform: uppercase;
}
.vh-title {
  position: absolute;
  top: clamp(22px, 3.6vw, 48px);
  right: clamp(22px, 4vw, 60px);
  color: rgba(242, 231, 201, .56);
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  font-size: clamp(12px, 1.18vw, 17px);
  letter-spacing: .26em;
  text-align: right;
}
.vh-title::after {
  content: "";
  display: block;
  width: 86px;
  height: 1px;
  margin: 9px 0 0 auto;
  background: linear-gradient(90deg, transparent, var(--vh-gold-soft));
}
.vh-labels {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.vh-label {
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  transform-origin: 0 50%;
  transition: opacity .22s ease;
  will-change: transform;
}
.vh-label.on { opacity: 1; }
.vh-label b,
.vh-label span {
  display: block;
  width: max-content;
  white-space: nowrap;
}
.vh-label b {
  color: var(--vh-gold);
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: .12em;
}
.vh-label span {
  margin-top: 3px;
  color: rgba(242, 231, 201, .6);
  font-size: 8px;
  letter-spacing: .16em;
}
.vh-label::before {
  content: "";
  position: absolute;
  left: -9px;
  top: 6px;
  width: 4px;
  height: 4px;
  border: 1px solid var(--vh-gold);
  transform: rotate(45deg);
}
.vh-label.ship b,
.vh-label.instrument b { font-size: 12px; }
.vh-beat {
  position: absolute;
  left: 50%;
  bottom: clamp(84px, 11vh, 128px);
  width: min(790px, calc(100vw - 48px));
  transform: translateX(-50%);
  text-align: center;
}
.vh-beat h2 {
  margin: 0 0 10px;
  color: var(--vh-gold);
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  font-size: clamp(19px, 2.3vw, 31px);
  font-weight: 400;
  letter-spacing: .2em;
}
.vh-beat p {
  min-height: 2.9em;
  margin: 0;
  color: rgba(247, 239, 216, .92);
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  font-size: clamp(14px, 1.45vw, 19px);
  line-height: 1.85;
  letter-spacing: .08em;
}
.vh-beat.typing p::after {
  content: "";
  display: inline-block;
  width: 1px;
  height: .9em;
  margin-left: 4px;
  background: var(--vh-gold-soft);
  animation: vh-caret .76s steps(2) infinite;
}
@keyframes vh-caret { 50% { opacity: 0; } }
.vh-hint {
  position: absolute;
  left: 50%;
  bottom: clamp(63px, 8vh, 92px);
  transform: translateX(-50%);
  color: rgba(216, 184, 106, .72);
  font-size: clamp(9px, .8vw, 11px);
  letter-spacing: .16em;
  white-space: nowrap;
  opacity: 0;
  transition: opacity .25s ease;
}
.vh-hint.on { opacity: 1; }
.vh-slider {
  position: absolute;
  left: 50%;
  bottom: clamp(224px, 27vh, 286px);
  width: min(470px, calc(100vw - 68px));
  transform: translateX(-50%);
  pointer-events: auto;
  opacity: 0;
  visibility: hidden;
  transition: opacity .25s ease, visibility .25s;
}
.vh-slider.on { opacity: 1; visibility: visible; }
.vh-slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: rgba(242, 231, 201, .68);
  font-size: 10px;
  letter-spacing: .12em;
}
.vh-slider output {
  min-width: 72px;
  color: var(--vh-gold);
  text-align: center;
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  font-size: 13px;
}
.vh-slider input {
  width: 100%;
  height: 20px;
  margin-top: 7px;
  appearance: none;
  background: transparent;
  cursor: ew-resize;
}
.vh-slider input::-webkit-slider-runnable-track {
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--vh-gold-soft), transparent);
}
.vh-slider input::-webkit-slider-thumb {
  width: 13px;
  height: 13px;
  margin-top: -6px;
  appearance: none;
  border: 1px solid var(--vh-gold);
  border-radius: 50%;
  background: #17120c;
  box-shadow: 0 0 16px rgba(216, 184, 106, .64);
}
.vh-slider input::-moz-range-track { height: 1px; background: var(--vh-gold-soft); }
.vh-slider input::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border: 1px solid var(--vh-gold);
  border-radius: 50%;
  background: #17120c;
}
.vh-dots {
  position: absolute;
  left: 50%;
  bottom: 50px;
  display: flex;
  gap: 8px;
  transform: translateX(-50%);
  pointer-events: auto;
}
.vh-dot {
  width: 14px;
  height: 22px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.vh-dot::before {
  content: "";
  display: block;
  width: 3px;
  height: 3px;
  margin: 9px auto;
  border: 1px solid rgba(216, 184, 106, .42);
  transform: rotate(45deg);
  transition: background .2s ease, transform .2s ease;
}
.vh-dot.on::before {
  background: var(--vh-gold);
  transform: rotate(45deg) scale(1.5);
}
.vh-controls {
  position: absolute;
  right: clamp(20px, 3.4vw, 48px);
  bottom: clamp(20px, 3.4vw, 42px);
  display: flex;
  gap: 7px;
  pointer-events: auto;
}
.vh-controls button {
  min-width: 42px;
  padding: 7px 9px;
  border: 1px solid rgba(216, 184, 106, .28);
  background: rgba(5, 14, 13, .38);
  color: rgba(242, 231, 201, .72);
  font: inherit;
  font-size: 9px;
  letter-spacing: .12em;
  cursor: pointer;
  backdrop-filter: blur(8px);
}
.vh-controls button:hover,
.vh-controls button:focus-visible {
  border-color: var(--vh-gold-soft);
  color: var(--vh-gold);
  outline: none;
}
.vh-fade,
.vh-flash {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.vh-fade { background: #030807; opacity: 0; }
.vh-flash {
  background: radial-gradient(circle at 50% 28%, rgba(232, 241, 255, .96), rgba(126, 165, 215, .34) 34%, transparent 69%);
  opacity: 0;
  mix-blend-mode: screen;
}
@media (max-width: 720px) {
  .vh-top { top: 16px; left: 16px; gap: 11px; }
  .vh-seal { width: 36px; height: 36px; font-size: 18px; }
  .vh-title { top: 18px; right: 16px; font-size: 10px; }
  .vh-beat { bottom: 92px; width: calc(100vw - 30px); }
  .vh-beat h2 { font-size: 18px; }
  .vh-beat p { font-size: 13px; line-height: 1.72; }
  .vh-slider { bottom: 166px; width: calc(100vw - 44px); }
  .vh-dots { bottom: 52px; gap: 2px; }
  .vh-controls { right: 12px; bottom: 14px; gap: 3px; }
  .vh-controls button { min-width: 34px; padding: 6px; font-size: 8px; }
  .vh-hint { bottom: 67px; font-size: 8px; letter-spacing: .08em; }
}
`;

const ensureStyle = (): void => {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
};

const button = (label: string, className: string): HTMLButtonElement => {
  const element = document.createElement("button");
  element.type = "button";
  element.className = className;
  element.textContent = label;
  return element;
};

const reveal = (text: string, lang: Lang, elapsed: number): { text: string; done: boolean } => {
  if (lang === "zh") {
    const chars = Array.from(text);
    const count = Math.min(chars.length, Math.max(0, Math.floor(elapsed / 0.035)));
    return { text: chars.slice(0, count).join(""), done: count >= chars.length };
  }
  const words = text.split(/\s+/).filter(Boolean);
  const count = Math.min(words.length, Math.max(0, Math.floor(elapsed / 0.085)));
  return { text: words.slice(0, count).join(" "), done: count >= words.length };
};

export function createHud(_lang: Lang, callbacks: HudCallbacks): Hud {
  ensureStyle();

  const root = document.createElement("div");
  root.className = "voyage-hud";
  root.setAttribute("aria-label", "Voyage interface");
  root.innerHTML = `
    <div class="vh-top">
      <span class="vh-seal">鄭</span>
      <div><div class="vh-era"></div><div class="vh-loc"></div></div>
    </div>
    <div class="vh-title"></div>
    <div class="vh-labels"></div>
    <div class="vh-slider">
      <div class="vh-slider-head"><span class="vh-left"></span><output></output><span class="vh-right"></span></div>
      <input type="range" />
    </div>
    <div class="vh-beat" aria-live="polite"><h2></h2><p></p></div>
    <div class="vh-hint"></div>
    <nav class="vh-dots" aria-label="Scenes"></nav>
    <div class="vh-controls"></div>
    <div class="vh-fade"></div>
    <div class="vh-flash"></div>
  `;
  document.body.appendChild(root);

  const era = root.querySelector(".vh-era") as HTMLElement;
  const loc = root.querySelector(".vh-loc") as HTMLElement;
  const title = root.querySelector(".vh-title") as HTMLElement;
  const labels = root.querySelector(".vh-labels") as HTMLElement;
  const beat = root.querySelector(".vh-beat") as HTMLElement;
  const beatHeading = root.querySelector(".vh-beat h2") as HTMLElement;
  const beatBody = root.querySelector(".vh-beat p") as HTMLElement;
  const hint = root.querySelector(".vh-hint") as HTMLElement;
  const slider = root.querySelector(".vh-slider") as HTMLElement;
  const sliderLeft = root.querySelector(".vh-left") as HTMLElement;
  const sliderRight = root.querySelector(".vh-right") as HTMLElement;
  const sliderOutput = root.querySelector(".vh-slider output") as HTMLOutputElement;
  const sliderInput = root.querySelector(".vh-slider input") as HTMLInputElement;
  const dots = root.querySelector(".vh-dots") as HTMLElement;
  const controls = root.querySelector(".vh-controls") as HTMLElement;
  const fade = root.querySelector(".vh-fade") as HTMLElement;
  const flash = root.querySelector(".vh-flash") as HTMLElement;

  const previous = button("", "vh-prev");
  const auto = button("", "vh-auto");
  const mute = button("", "vh-mute");
  const next = button("", "vh-next");
  const fullscreen = button("", "vh-fullscreen");
  controls.append(previous, auto, mute, next, fullscreen);

  const dotButtons: HTMLButtonElement[] = [];
  for (let i = 0; i < 12; i++) {
    const dot = button("", "vh-dot");
    dot.setAttribute("aria-label", String(i + 1));
    dot.addEventListener("click", () => callbacks.onGo(i));
    dots.appendChild(dot);
    dotButtons.push(dot);
  }

  let currentLang: Lang = _lang;
  let autoOn = true;
  let muted = false;
  let labelEls = new Map<string, HTMLElement>();

  const labelText = (zh: string, en: string): string => pick(zh, en, currentLang);

  const applyControls = (): void => {
    previous.textContent = labelText("上一幕", "PREV");
    next.textContent = labelText("下一幕", "NEXT");
    auto.textContent = autoOn ? labelText("暂停", "PAUSE") : labelText("自动", "AUTO");
    mute.textContent = muted ? labelText("开声", "SOUND") : labelText("静音", "MUTE");
    fullscreen.textContent = labelText("全屏", "FULL");
    previous.title = labelText("上一幕", "Previous scene");
    next.title = labelText("下一幕", "Next scene");
  };
  applyControls();

  previous.addEventListener("click", callbacks.onPrevious);
  next.addEventListener("click", callbacks.onNext);
  auto.addEventListener("click", callbacks.onToggleAuto);
  mute.addEventListener("click", callbacks.onToggleMute);
  fullscreen.addEventListener("click", callbacks.onFullscreen);
  sliderInput.addEventListener("input", () => {
    callbacks.onSlider(sliderInput.dataset.id as SliderConfig["id"], Number(sliderInput.value));
  });

  return {
    root,
    setScene(scene, lang) {
      currentLang = lang;
      const titlePair = SCENE_TITLES[scene.id];
      era.textContent = `${scene.era} · ${scene.year}`;
      loc.textContent = pick(scene.loc, scene.locEn, lang);
      title.textContent = titlePair ? pick(titlePair.zh, titlePair.en, lang) : scene.id;
      applyControls();
    },
    setBeat(zhHeading, zhBody, enHeading, enBody, lang, elapsed) {
      currentLang = lang;
      const body = pick(zhBody, enBody, lang);
      const shown = reveal(body, lang, elapsed);
      beatHeading.textContent = pick(zhHeading, enHeading, lang);
      beatBody.textContent = shown.text;
      beat.classList.toggle("typing", !shown.done);
    },
    setHint(text) {
      hint.textContent = text ?? "";
      hint.classList.toggle("on", Boolean(text));
    },
    setSlider(config, value, lang) {
      currentLang = lang;
      slider.classList.toggle("on", Boolean(config));
      if (!config) return;
      sliderInput.dataset.id = config.id;
      sliderInput.min = String(config.min);
      sliderInput.max = String(config.max);
      sliderInput.step = config.id === "formation" ? "0.01" : "1";
      sliderInput.value = String(value);
      sliderLeft.textContent = pick(config.leftLabel, config.leftLabelEn, lang);
      sliderRight.textContent = pick(config.rightLabel, config.rightLabelEn, lang);
      sliderOutput.value =
        config.id === "formation"
          ? `${Math.round(value * 100)}%`
          : `${Math.round(value)} ${pick(config.unit ?? "指", "fingers", lang)}`;
      applyControls();
    },
    setAuto(on, lang) {
      autoOn = on;
      currentLang = lang;
      applyControls();
    },
    setMuted(isMuted, lang) {
      muted = isMuted;
      currentLang = lang;
      applyControls();
    },
    setFade(value) {
      fade.style.opacity = String(Math.max(0, Math.min(1, value)));
    },
    setFlash(value) {
      flash.style.opacity = String(Math.max(0, Math.min(1, value)));
    },
    setLabel(id, cls, html, x, y, visible) {
      let element = labelEls.get(id);
      if (!element) {
        element = document.createElement("div");
        element.className = `vh-label ${cls}`;
        labels.appendChild(element);
        labelEls.set(id, element);
      }
      if (element.dataset.html !== html) {
        element.innerHTML = html;
        element.dataset.html = html;
      }
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      element.classList.toggle("on", visible);
    },
    clearLabels() {
      labelEls.forEach((element) => element.classList.remove("on"));
    },
    setProgress(index) {
      dotButtons.forEach((dot, i) => dot.classList.toggle("on", i === index));
    },
    destroy() {
      root.remove();
      if (!document.querySelector(".voyage-hud")) {
        document.getElementById(STYLE_ID)?.remove();
      }
      labelEls.clear();
    },
  };
}
