/**
 * [INPUT]: 依赖 ui 的 mountUI 与注入的 Deck 工厂、场景表、转场表和音频工厂。
 * [OUTPUT]: 提供 C3 与语义别名 bootstrap；完成 Deck 启动、预热、地址栏定位与 UI 挂载。
 * [POS]: engine 的浏览器启动入口。main 调用它连接 Deck 内核、场景与界面。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { R3 } from "./ui";
import type { BootstrapOptions, DeckAPI } from "./types";

async function C3({ createDeck: i, transitions: t, scenes: e, makeAudio: n, headless: o }: BootstrapOptions): Promise<DeckAPI | undefined> {
  let s = new URLSearchParams(location.search),
    a = document.getElementById("stage") as HTMLCanvasElement,
    r;
  try {
    r = await i({ canvas: a, scenes: e, transitions: t, headless: o, qs: s, makeAudio: n });
  } catch (u) {
    console.error(u);
    let f = document.createElement("div");
    ((f.className = "help"),
      (f.textContent =
        "This presentation needs WebGL 2. Open it in a current Chrome, Edge, Safari or Firefox on a computer."),
      document.getElementById("ui").append(f));
    return;
  }
  if (((window.__deck = r), !o && !s.has("quick"))) {
    let u = document.createElement("div");
    ((u.className = "load"),
      (u.innerHTML = "<p>Opening presentation</p><div><i></i></div>"),
      document.getElementById("ui").append(u));
    let f = u.querySelector("i") as HTMLElement;
    (await new Promise((h) => requestAnimationFrame(h)),
      await r.warmAll((h) => {
        f.style.width = Math.round(h * 100) + "%";
      }),
      u.remove());
  }
  let l = /^#([a-z]+)(?:-(\d+))?$/.exec(location.hash || ""),
    c = l && e.some((u) => u.id === l[1]) ? l[1] : e[0].id;
  return (await r.start(c, l && l[2] ? +l[2] - 1 : 0), o || R3(r, e), (window.ready = !0), r);
}

export { C3, C3 as bootstrap };
