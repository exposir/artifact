/**
 * [INPUT]: 浏览器 AudioBuffer、Map、setTimeout 与 performance 原生能力。
 * [OUTPUT]: D3：按优先级渐进生成并缓存 AudioBuffer 的调度器。
 * [POS]: audio 的加载与缓存层；engine 与 voices 通过 bank.get/need/run 访问声音。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

export function D3(i, { now: t = () => performance.now() } = {}) {
  let e = new Map(),
    n = [],
    o = null,
    s = 0,
    a = Object.keys(i).sort((d, p) => (i[d].prio ?? 5) - (i[p].prio ?? 5)),
    r = (d) => {
      let p = new AudioBuffer({ length: d.ch[0].length, numberOfChannels: d.ch.length, sampleRate: d.sr });
      return (d.ch.forEach((x, v) => p.copyToChannel(x, v)), p);
    },
    l = (d) => {
      try {
        let p = i[d].make();
        p && typeof p.next == "function" ? (o = { n: d, it: p }) : (e.set(d, p ? r(p) : null), (o = null));
      } catch {
        (e.set(d, null), (o = null));
      }
    },
    c = () => {
      try {
        let d = o.it.next();
        d.done && (e.set(o.n, r(d.value)), (o = null));
      } catch {
        (e.set(o.n, null), (o = null));
      }
    },
    u = () => {
      for (; n.length;) {
        let d = n.pop();
        if (!e.has(d) && i[d]) return d;
      }
      for (; a.length;) {
        let d = a.shift();
        if (!e.has(d)) return d;
      }
      return null;
    },
    f = (d) => {
      let p = t();
      do
        if (o) c();
        else {
          let x = u();
          if (!x) return !1;
          l(x);
        }
      while (t() - p < d);
      return !0;
    };
  return {
    get: (d) => e.get(d) || null,
    has: (d) => !!e.get(d),
    need(d) {
      !e.has(d) && i[d] && !(o && o.n === d) && !n.includes(d) && n.push(d);
    },
    sync(d) {
      if (e.has(d) || !i[d]) return e.get(d) || null;
      let p = o;
      if (p && p.n === d) {
        for (; o;) c();
        return e.get(d);
      }
      for (o = null, l(d); o;) c();
      return ((o = p), e.get(d) || null);
    },
    all() {
      for (; f(1e9););
    },
    run(d = 16, p = 3) {
      if (s) return;
      let x = () => {
        s = f(n.length ? p * 2 : p) ? setTimeout(x, d) : 0;
      };
      s = setTimeout(x, 250);
    },
    stats: () => ({ done: e.size, left: a.length }),
  };
}
