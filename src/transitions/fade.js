var P3 = {
  dur: 0.7,
  create(i) {
    let t = i.gfx.pass(
      "uniform sampler2D tA,tB; uniform float p; void main(){ o=mix(texture(tA,vUv),texture(tB,vUv),smoothstep(0.,1.,p)); }",
      { tA: null, tB: null, p: 0 },
    );
    return {
      render({ A: e, B: n, p: o, out: s }) {
        ((t.u.tA.value = e.texture), (t.u.tB.value = n.texture), (t.u.p.value = o), t.render(s));
      },
    };
  },
};

export { P3 };
