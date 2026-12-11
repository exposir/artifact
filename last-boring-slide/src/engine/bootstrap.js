import { R3 } from "./ui.js";

async function C3({ createDeck: i, transitions: t, scenes: e, makeAudio: n, headless: o }) {
  let s = new URLSearchParams(location.search),
    a = document.getElementById("stage"),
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
    let f = u.querySelector("i");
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

export { C3 };
