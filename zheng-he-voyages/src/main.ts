/**
 * [INPUT]: 依赖 styles.css、core/runtime、world/fleet、audio/pentatonicAudio、film/controller 与 i18n。
 * [OUTPUT]: 无导出；初始化 WebGPU 渲染底座、62 艘大明宝船舰队、五声音景与 12 幕电影控制器。
 * [POS]: zheng-he-voyages 应用唯一入口，由 index.html 与 en.html 加载。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import "./styles.css";
import { createRenderSystem } from "./core/runtime";
import { createWorldSystem } from "./world/fleet";
import { createAudioSystem } from "./audio/pentatonicAudio";
import { createFilmController } from "./film/controller";
import { getLang, pick } from "./i18n";

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

async function boot(): Promise<void> {
  document.body.classList.add("curtain-open");
  const lang = getLang();
  const canvas = document.getElementById("stage") as HTMLCanvasElement;
  const curtain = document.getElementById("curtain") as HTMLDivElement;
  const progBar = document.getElementById("prog-bar") as HTMLDivElement;
  const stepName = document.getElementById("step-name") as HTMLSpanElement;
  const stepPct = document.getElementById("step-pct") as HTMLSpanElement;
  const beginBtn = document.getElementById("begin-btn") as HTMLButtonElement;
  const noteEl = document.getElementById("curtain-note") as HTMLDivElement;

  const setProgress = (pct: number, zh: string, en: string) => {
    progBar.style.width = `${pct}%`;
    stepPct.textContent = `${pct}%`;
    stepName.textContent = pick(zh, en, lang);
  };

  if (!("gpu" in navigator)) {
    setProgress(0, "当前浏览器未开启 WebGPU", "WebGPU is not available in this browser");
    const box = document.createElement("div");
    box.className = "gpu-error";
    box.textContent = pick(
      "本作品采用原生 WebGPU + Compute Shader 管线呈现，请使用最新版 Chrome、Edge、Safari（macOS / iOS）或 Firefox 桌面端打开。",
      "This interactive film uses native WebGPU and Compute Shaders. Please open it in a modern Chrome, Edge, Safari, or Firefox browser.",
      lang,
    );
    noteEl.replaceWith(box);
    return;
  }

  try {
    setProgress(18, "初始化 WebGPU 与 AgX 电影管线", "Initializing WebGPU & AgX pipeline");
    await nextFrame();
    const render = await createRenderSystem(canvas);

    setProgress(48, "建造六十二艘大明宝船与亚非古海图", "Building sixty-two Ming treasure ships & silk chart");
    await nextFrame();
    const world = createWorldSystem(render.scene, render.seaGroup);

    setProgress(74, "调律宫商角徵羽五声音景", "Tuning procedural pentatonic audio");
    await nextFrame();
    const audio = createAudioSystem();

    setProgress(92, "编排十二幕运镜与牵星导航", "Staging twelve cinematic acts");
    await nextFrame();
    const controller = createFilmController(render, world, audio, lang);
    controller.start();
    await nextFrame();

    const engineTag = render.isWebGPU ? "WebGPU" : "WebGL2";
    setProgress(
      100,
      `就绪（${engineTag} · 建议开启声音体验五声古乐）`,
      `Ready (${engineTag} · Best experienced with sound on)`,
    );
    beginBtn.disabled = false;

    const launch = () => {
      if (curtain.classList.contains("gone")) return;
      audio.init();
      audio.gong(0.95);
      curtain.classList.add("gone");
      document.body.classList.remove("curtain-open");
      controller.go(0);
      window.setTimeout(() => {
        curtain.hidden = true;
      }, 1900);
    };

    beginBtn.addEventListener("click", launch);
    window.addEventListener(
      "keydown",
      (e) => {
        if (!curtain.hidden && !beginBtn.disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          launch();
        }
      },
      { once: false },
    );

    // Allow automated inspection via ?autoplay=1 or ?act=N
    const qs = new URLSearchParams(location.search);
    const actParam = qs.get("act");
    if (actParam !== null) {
      curtain.hidden = true;
      curtain.classList.add("gone");
      document.body.classList.remove("curtain-open");
      controller.go(Math.max(0, Number(actParam) || 0));
    }
  } catch (err) {
    console.error(err);
    setProgress(0, "WebGPU 场景启动失败", "Failed to start WebGPU scene");
    const box = document.createElement("div");
    box.className = "gpu-error";
    box.textContent = String(err instanceof Error ? err.message : err);
    noteEl.replaceWith(box);
  }
}

void boot();
