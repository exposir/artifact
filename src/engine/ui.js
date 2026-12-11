function R3(i, t) {
  let e = document.getElementById("ui"),
    n = (y, S = "") => {
      let M = document.createElement("div");
      return ((M.className = y), (M.innerHTML = S), M);
    },
    o = null,
    s = null,
    a = null,
    r = 0,
    l = null,
    c = () => {
      if (!r) return "0:00";
      let y = Math.floor((performance.now() - r) / 1e3);
      return Math.floor(y / 60) + ":" + String(y % 60).padStart(2, "0");
    },
    u = (y) => {
      let S = n("toast", y);
      (e.append(S), setTimeout(() => (S.style.opacity = 0), 1300), setTimeout(() => S.remove(), 1800));
    };
  function f() {
    let y = i.info(),
      S = t[y.index],
      M = `${c()}<br>${y.index + 1} / ${t.length} \xB7 ${y.beat + 1} / ${S.beats.length}`;
    if (
      (o && ((o.querySelector("p").textContent = y.notes), (o.querySelector(".meta").innerHTML = M)),
      l && !l.closed)
    ) {
      let w = l.document;
      ((w.getElementById("n").textContent = y.notes),
        (w.getElementById("m").innerHTML = M),
        (w.getElementById("s").textContent = S.title));
    }
  }
  function h() {
    let y = i.info();
    try {
      history.replaceState(null, "", "#" + y.scene + (y.beat ? "-" + (y.beat + 1) : ""));
    } catch {}
  }
  (i.on("move", () => {
    (r || (r = performance.now()), f(), h());
  }),
    setInterval(f, 1e3));
  let d = () => {
      o ? (o.remove(), (o = null)) : ((o = n("notes", '<p></p><div class="meta"></div>')), e.append(o), f());
    },
    p = () => {
      if (s) {
        (s.remove(), (s = null));
        return;
      }
      ((s = n("over")),
        t.forEach((y, S) => {
          let M = document.createElement("button");
          ((M.innerHTML = `<div class="th"></div><span>${y.title}</span>`),
            (M.querySelector(".th").style.backgroundImage = `url(${i.ctx.asset("thumb-" + y.id + ".jpg")})`),
            M.setAttribute("aria-current", i.info().index === S),
            (M.onclick = () => {
              (p(), i.jump(y.id));
            }),
            s.append(M));
        }),
        e.append(s),
        s.querySelector("[aria-current=true]")?.focus());
    },
    x = () => {
      if (a) {
        (a.remove(), (a = null));
        return;
      }
      ((a = n(
        "help",
        [
          ["Next", "\u2192 or space or click"],
          ["Back", "\u2190"],
          ["Full screen", "F"],
          ["Play by itself", "A"],
          ["Sound on or off", "M"],
          ["Speaker notes", "N"],
          ["Notes in a second window", "P"],
          ["All slides", "O"],
          ["Black screen", "."],
        ]
          .map(([y, S]) => `<b>${y}</b><span>${S}</span>`)
          .join(""),
      )),
        e.append(a));
    },
    v = () => {
      try {
        if (((l = open("", "lbs-notes", "width=900,height=600")), !l)) throw 0;
        ((l.document.title = "Speaker notes"),
          (l.document.body.innerHTML =
            '<style>body{margin:0;background:#101218;color:#f2f4f8;font:28px/1.45 system-ui;padding:40px;display:grid;gap:24px}#n{white-space:pre-line}#m,#s{color:#a4abb8;font-size:20px;font-variant-numeric:tabular-nums}</style><div id="s"></div><div id="n"></div><div id="m"></div>'),
          (l.document.onkeydown = m),
          f());
      } catch {
        o || d();
      }
    };
  function m(y) {
    if (y.metaKey || y.ctrlKey || y.altKey) return;
    let S = y.key;
    (i.audio.unlock(),
      !(s && S !== "Escape" && S !== "o" && S !== "O") &&
        (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(S)
          ? (y.preventDefault(), y.repeat || i.advance())
          : ["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(S)
            ? (y.preventDefault(), y.repeat || i.back())
            : S === "Home"
              ? i.jump(0)
              : S === "End"
                ? i.jump(t.length - 1)
                : S === "f" || S === "F"
                  ? document.fullscreenElement
                    ? document.exitFullscreen()
                    : document.documentElement.requestFullscreen().catch(() => {})
                  : S === "a" || S === "A"
                    ? (i.setAuto(!i.auto), u(i.auto ? "Playing by itself" : "Manual"))
                    : S === "m" || S === "M"
                      ? (i.mute(), u(i.muted ? "Sound off" : "Sound on"))
                      : S === "n" || S === "N"
                        ? d()
                        : S === "p" || S === "P"
                          ? v()
                          : S === "o" || S === "O"
                            ? p()
                            : S === "?" || S === "h" || S === "H"
                              ? x()
                              : S === "." || S === "b" || S === "B"
                                ? i.toggleBlack()
                                : S === "Escape" && (s && p(), a && x())));
  }
  addEventListener("keydown", m);
  let g,
    b = () => {
      (document.body.classList.remove("idle"),
        clearTimeout(g),
        (g = setTimeout(() => document.body.classList.add("idle"), 2200)));
    };
  (addEventListener("pointermove", b),
    b(),
    addEventListener("hashchange", () => {
      let y = /^#([a-z]+)(?:-(\d+))?$/.exec(location.hash);
      if (y) {
        let S = i.info();
        (y[1] !== S.scene || (y[2] ? +y[2] - 1 : 0) !== S.beat) && i.jump(y[1], y[2] ? +y[2] - 1 : 0);
      }
    }));
}

export { R3 };
