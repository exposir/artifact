/**
 * [INPUT]: 依赖 three、engine/math 的 Ct/bt 与 i18n 的 tx。
 * [OUTPUT]: 提供矩形面板 Qs、灰度转换 Nr 与编辑菜单 Tb。
 * [POS]: 10-aim 的二维界面层。中文模式翻译编辑、撤销、剪切、复制、粘贴与全选。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, bt } from "../../engine/math";
import { tx } from "../../i18n";

var BR =
    "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uRect; uniform float uPad,uRot; out vec2 vP; void main(){ vec2 h=uRect.zw*.5+uPad; vP=position.xy*2.*h; float s=sin(uRot),c=cos(uRot); gl_Position=projectionMatrix*vec4(uRect.xy+uRect.zw*.5+vec2(vP.x*c-vP.y*s,vP.x*s+vP.y*c),0.,1.); }",
  OR = `precision highp float; in vec2 vP; out vec4 o; uniform vec4 uRect; uniform vec3 uC,uB; uniform float uA,uRad,uSh,uPx,uBw; float sd(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ float d=sd(vP,uRect.zw*.5,uRad); float f=smoothstep(uPx*.6,-uPx*.6,d); float b=uBw>0.?smoothstep(uPx*.6,-uPx*.6,abs(d+uBw*.5)-uBw*.5):0.; float s=0.; if(uSh>0.){ float ds=sd(vP-vec2(0.,uSh*.35),uRect.zw*.5,uRad+2.); s=.42*exp(-max(ds,0.)/uSh*2.2)*(1.-f); } vec3 c=mix(uC,uB,b); float a=max(f,0.); o=vec4(c*a,a+s)*uA; }`,
  Qs = class {
    declare m: THREE.RawShaderMaterial;
    declare mesh: THREE.Mesh;
    constructor({ c: t = [1, 1, 1], b: e = [0, 0, 0], rad: n = 0, sh: o = 0, bw: s = 0, order: a = 5 } = {}) {
      ((this.m = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: BR,
        fragmentShader: OR,
        transparent: !0,
        depthTest: !1,
        depthWrite: !1,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: {
          uRect: { value: new THREE.Vector4() },
          uC: { value: new THREE.Vector3(...t) },
          uB: { value: new THREE.Vector3(...e) },
          uA: { value: 1 },
          uRad: { value: n },
          uSh: { value: o },
          uPad: { value: o ? o * 3 : 3 },
          uPx: { value: 1 },
          uBw: { value: s },
          uRot: { value: 0 },
        },
      })),
        (this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.m)),
        (this.mesh.frustumCulled = !1),
        (this.mesh.renderOrder = a));
    }
    set(t, e, n, o, s = 0) {
      return ((this.m.uniforms.uRot.value = s), this.m.uniforms.uRect.value.set(t, e, n, o), this);
    }
    alpha(t) {
      return ((this.m.uniforms.uA.value = t), (this.mesh.visible = t > 0.003), this);
    }
    px(t) {
      return ((this.m.uniforms.uPx.value = t), this);
    }
  },
  Nr = (i) => [i / 255, i / 255, i / 255];
function Tb(i, t) {
  let c = new Qs({ c: Nr(222), b: Nr(160), bw: 1.5, rad: 0, sh: 0, order: 30 }),
    u = new Qs({ c: Nr(242), b: Nr(160), bw: 1.5, sh: 34, order: 29 }),
    f = new Qs({ c: Nr(198), order: 31 }),
    h = new Qs({ c: Nr(204), order: 32 }),
    d = new Qs({ c: Nr(205), order: 32 }),
    p = (b, y, S) => {
      let M = i.text(tx(b), { x: 702, y, size: 50, font: "arial", valign: "middle", color: S });
      return ((M.mesh.renderOrder = 40), M);
    },
    x = p("Edit", 145 + 84 / 2 + 1, "#1a1a1a");
  x.x = 684;
  let m = ["Undo", "Cut", "Copy", "Paste", "Select All"].map((b, y) =>
    p(b, 241 + 90 * (y + 0.5) + 1, y === 0 ? "#959595" : "#1a1a1a"),
  );
  t.add(u, c, f, d, h, x, ...m);
  let g = [c, u, f, h, d];
  return (
    x.animate(),
    m.forEach((b) => b.animate()),
    {
      update(b, y, S, M, w, E) {
        let T = b > 0.002;
        for (let C of g) C.alpha(T ? 1 : 0).px(E);
        if (((x.mesh.visible = T), m.forEach((C) => (C.mesh.visible = T)), !T)) return;
        let _ = Ct(b / 0.18),
          R = bt.out3(Ct((b - 0.22) / 0.5)),
          L = M * 7 * Math.sin(w * 34),
          k = Math.max(2, 84 + 474 * R);
        (c.alpha(bt.out3(_)).set(650, 145, 620, 84),
          u.alpha(bt.out3(_)).set(650, 145, 620, k),
          f.alpha(Ct((b - 0.1) / 0.15)).set(656, 151, 152, 72),
          d.alpha(R > 0.4 ? 1 : 0).set(670, 601 - 0.5, 580, 2),
          R * 462 < 372 && d.alpha(0),
          (x.alpha = bt.out3(_)),
          (x.mesh.visible = x.alpha > 0.01));
        let P = 145 + k;
        (m.forEach((C, A) => {
          let N = 241 + 90 * A + 70.2;
          ((C.alpha = Ct((P - N) / 12)),
            (C.mesh.visible = C.alpha > 0.01),
            (C.mesh.position.x = C.x + (A === 0 ? L : 0)));
        }),
          h.alpha(S).set(655 + (Math.round(y) === 0 ? L : 0), 241 + 90 * Math.round(y), 610, 90));
      },
      box: { x: 650, y: 145, w: 620, h: 558 },
    }
  );
}

export { BR, OR, Qs, Nr, Tb };
