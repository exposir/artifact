import type { Deck } from "./deck";

export function mountUI(deck: Deck): {
  setProgress(p: number): void;
  hideLoader(): void;
} {
  const root = document.getElementById("ui")!;

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  };

  // Loading curtain
  const load = el("div", "load");
  const loadP = el("p");
  loadP.textContent = "Opening presentation";
  const loadTrack = el("div");
  const loadBar = el("i");
  loadTrack.appendChild(loadBar);
  load.append(loadP, loadTrack);
  root.appendChild(load);

  // Speaker notes drawer (N)
  const notes = el("div", "notes");
  notes.hidden = true;
  const notesBody = el("p");
  const notesMeta = el("div", "meta");
  notes.append(notesBody, notesMeta);
  root.appendChild(notes);

  // 13-slide Overview grid (O)
  const over = el("div", "over");
  over.hidden = true;
  const overBtns: HTMLButtonElement[] = [];
  deck.scenes.forEach((sc, idx) => {
    const btn = el("button");
    const th = el("div", "th");
    const label = el("span");
    label.textContent = sc.title;
    btn.append(th, label);
    btn.addEventListener("click", () => {
      over.hidden = true;
      deck.audio.unlock();
      void deck.jumpIndex(idx, 0, false);
    });
    over.appendChild(btn);
    overBtns.push(btn);
  });
  root.appendChild(over);

  // Help panel (?)
  const help = el("div", "help");
  help.hidden = true;
  const shortcuts: Array<[string, string]> = [
    ["→ / Space / Click", "Next beat"],
    ["← / Right-click", "Previous beat"],
    ["A", "Autoplay"],
    ["O", "Overview (13 slides)"],
    ["N", "Speaker notes"],
    ["F", "Fullscreen"],
    ["M", "Mute audio"],
    ["?", "Toggle help"]
  ];
  for (const [k, v] of shortcuts) {
    const b = el("b");
    b.textContent = k;
    const s = el("span");
    s.textContent = v;
    help.append(b, s);
  }
  root.appendChild(help);

  // Toast notifications
  const toast = el("div", "toast");
  toast.hidden = true;
  root.appendChild(toast);
  let toastTimer: number | undefined;
  function showToast(msg: string): void {
    toast.textContent = msg;
    toast.hidden = false;
    toast.style.opacity = "1";
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.style.opacity = "0";
      window.setTimeout(() => (toast.hidden = true), 360);
    }, 1500);
  }

  function syncInfo(): void {
    const info = deck.info();
    notesBody.textContent = info.note;
    notesMeta.innerHTML = `${info.title}<br>${info.index + 1} / ${deck.scenes.length} · ${info.beat + 1} / ${info.beats}`;
    overBtns.forEach((btn, idx) => {
      btn.setAttribute("aria-current", idx === info.index ? "true" : "false");
    });
    const hash = "#" + info.scene + (info.beat > 0 ? `-${info.beat + 1}` : "");
    if (location.hash !== hash) {
      try {
        history.replaceState(null, "", hash);
      } catch {}
    }
  }

  async function populateOverviewThumbs(): Promise<void> {
    for (let i = 0; i < deck.scenes.length; i++) {
      const th = overBtns[i].querySelector(".th") as HTMLDivElement;
      if (th.style.backgroundImage) continue;
      const url = await deck.renderThumbnail(i);
      th.style.backgroundImage = `url(${url})`;
    }
  }

  deck.on("move", syncInfo);
  deck.on("autoplay", () => showToast(deck.info().autoplay ? "Autoplay on" : "Autoplay off"));
  deck.on("mute", () => showToast(deck.info().muted ? "Audio muted" : "Audio on"));

  window.addEventListener("hashchange", () => {
    const m = /^#([a-z0-9]+)(?:-(\d+))?$/i.exec(location.hash);
    if (!m) return;
    const beat = m[2] ? Math.max(0, Number(m[2]) - 1) : 0;
    const cur = deck.info();
    if (cur.scene !== m[1] || cur.beat !== beat) {
      void deck.jump(m[1], beat);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    deck.audio.unlock();
    const key = e.key;

    if (!over.hidden && key !== "Escape" && key !== "o" && key !== "O") return;

    if (key === "ArrowRight" || key === " " || key === "Enter" || key === "PageDown") {
      e.preventDefault();
      deck.next();
    } else if (key === "ArrowLeft" || key === "Backspace" || key === "PageUp") {
      e.preventDefault();
      deck.back();
    } else if (key === "o" || key === "O") {
      over.hidden = !over.hidden;
      if (!over.hidden) void populateOverviewThumbs();
    } else if (key === "n" || key === "N") {
      notes.hidden = !notes.hidden;
    } else if (key === "a" || key === "A") {
      deck.toggleAutoplay();
    } else if (key === "m" || key === "M") {
      deck.toggleMute();
    } else if (key === "f" || key === "F") {
      if (document.fullscreenElement) {
        void document.exitFullscreen();
      } else {
        void document.documentElement.requestFullscreen?.();
      }
    } else if (key === "?" || key === "h" || key === "H") {
      help.hidden = !help.hidden;
    } else if (key === "Escape") {
      over.hidden = true;
      help.hidden = true;
      notes.hidden = true;
    }
  });

  // Auto-hide cursor when idle
  let idleTimer: number | undefined;
  const resetIdle = () => {
    document.body.classList.remove("idle");
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (over.hidden && help.hidden) document.body.classList.add("idle");
    }, 3000);
  };
  window.addEventListener("pointermove", resetIdle);
  resetIdle();

  return {
    setProgress(p: number) {
      loadBar.style.width = `${Math.round(Math.min(1, Math.max(0, p)) * 100)}%`;
    },
    hideLoader() {
      loadBar.style.width = "100%";
      load.style.opacity = "0";
      window.setTimeout(() => {
        load.hidden = true;
      }, 280);
    }
  };
}
