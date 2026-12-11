import "./styles.css";
import { Deck } from "./engine/deck";
import { mountUI } from "./engine/ui";
import { scenes } from "./scenes";
import { transitions } from "./transitions";

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById("stage") as HTMLCanvasElement;
  const deck = new Deck({ canvas, scenes, transitions });
  const ui = mountUI(deck);

  ui.setProgress(0.35);

  const m = /^#([a-z0-9]+)(?:-(\d+))?$/i.exec(location.hash || "");
  const initialScene = m && scenes.some((s) => s.id === m[1]) ? m[1] : scenes[0].id;
  const initialBeat = m && m[2] ? Math.max(0, Number(m[2]) - 1) : 0;

  ui.setProgress(0.7);
  await deck.start(initialScene, initialBeat);
  ui.hideLoader();
  canvas.focus();
}

void bootstrap();
