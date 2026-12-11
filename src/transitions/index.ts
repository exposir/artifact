import * as THREE from "three";
import { GLSL_COLOR } from "../engine/gfx";
import { easeInOutCubic, lerp, smoothstep, solveQuadToUnitUV } from "../engine/math";
import type { PortalQuad, TransitionDef } from "../engine/types";

const FULL_QUAD: PortalQuad = [
  [0, 1],
  [1, 1],
  [1, 0],
  [0, 0]
];

function lerpQuad(a: PortalQuad, b: PortalQuad, t: number): PortalQuad {
  return [
    [lerp(a[0][0], b[0][0], t), lerp(a[0][1], b[0][1], t)],
    [lerp(a[1][0], b[1][0], t), lerp(a[1][1], b[1][1], t)],
    [lerp(a[2][0], b[2][0], t), lerp(a[2][1], b[2][1], t)],
    [lerp(a[3][0], b[3][0], t), lerp(a[3][1], b[3][1], t)]
  ];
}

const PORTAL_FRAG =
  GLSL_COLOR +
  `uniform sampler2D tA, tB;
uniform mat3 uH;
uniform float uMix, uFrame;
void main() {
  vec4 bg = texture(tB, vUv);
  vec3 h = uH * vec3(vUv, 1.0);
  vec2 uv = h.xy / max(abs(h.z), 1e-5);
  bool inside = h.z > 0.0 && uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0;
  if (!inside) {
    o = bg;
    return;
  }
  vec4 fg = texture(tA, uv);
  vec2 edge = min(uv, 1.0 - uv);
  float aa = smoothstep(0.0, 0.004, min(edge.x, edge.y));
  float alpha = aa * uMix;
  // Subtle edge sheen on the portal plane
  float rim = (1.0 - smoothstep(0.0, 0.015, min(edge.x, edge.y))) * uFrame * 0.25;
  o = vec4(mix(bg.rgb, fg.rgb + rim, alpha), 1.0);
}`;

/** 1. Smooth crossfade */
const fade: TransitionDef = {
  dur: 0.75,
  create({ gfx }) {
    const pass = gfx.pass(
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        o = mix(texture(tA, vUv), texture(tB, vUv), smoothstep(0.0, 1.0, p));
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 2. Portal-in: previous slide shrinks/projects via homography into target scene's 3D portal quad */
const portalIn: TransitionDef = {
  dur: 2.2,
  create({ gfx }) {
    const pass = gfx.pass(PORTAL_FRAG, {
      tA: null,
      tB: null,
      uH: new THREE.Matrix3(),
      uMix: 1,
      uFrame: 0
    });
    return {
      render({ A, B, p, out, to, sb }) {
        if (p <= 0) return gfx.copy(A, out);
        if (p >= 1) return gfx.copy(B, out);
        const targetQuad = to.portal?.(sb) ?? [
          [0.24, 0.78],
          [0.76, 0.74],
          [0.78, 0.2],
          [0.22, 0.22]
        ];
        const k = easeInOutCubic(p);
        const q = lerpQuad(FULL_QUAD, targetQuad, k);
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.uH.value.copy(solveQuadToUnitUV(q));
        pass.u.uMix.value = 1 - smoothstep(0.75, 1.0, p);
        pass.u.uFrame.value = Math.sin(Math.PI * p);
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 3. Portal-out: expands from source scene's 3D portal quad into fullscreen destination */
const portalOut: TransitionDef = {
  dur: 2.0,
  create({ gfx }) {
    const pass = gfx.pass(PORTAL_FRAG, {
      tA: null,
      tB: null,
      uH: new THREE.Matrix3(),
      uMix: 1,
      uFrame: 0
    });
    return {
      render({ A, B, p, out, from, sa }) {
        if (p <= 0) return gfx.copy(A, out);
        if (p >= 1) return gfx.copy(B, out);
        const startQuad = from.portal?.(sa) ?? [
          [0.32, 0.72],
          [0.68, 0.72],
          [0.68, 0.28],
          [0.32, 0.28]
        ];
        const k = easeInOutCubic(p);
        const q = lerpQuad(startQuad, FULL_QUAD, k);
        pass.u.tA.value = B.texture;
        pass.u.tB.value = A.texture;
        pass.u.uH.value.copy(solveQuadToUnitUV(q));
        pass.u.uMix.value = smoothstep(0.0, 0.25, p);
        pass.u.uFrame.value = Math.sin(Math.PI * p);
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 4. 3D Origami paper fold transition */
const fold: TransitionDef = {
  dur: 1.8,
  create({ gfx }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        float k = smoothstep(0.0, 1.0, p);
        float crease = mix(1.05, -0.05, k);
        float d = (vUv.x - crease);
        if (d < 0.0) {
          // Left side already revealed B with soft cast shadow from folding flap
          float sh = exp(d * 7.5) * 0.45 * sin(k * 3.14159);
          vec3 b = texture(tB, vUv).rgb * (1.0 - sh);
          o = vec4(b, 1.0);
        } else {
          // Folding sheet with subtle perspective foreshortening & paper sheen
          float curl = clamp(d / max(0.18, 1.0 - crease), 0.0, 1.0);
          vec2 uvA = vec2(mix(vUv.x, 1.0, k * 0.15), vUv.y + sin(curl * 3.14159) * 0.025 * sin(k * 3.14159));
          vec3 a = texture(tA, clamp(uvA, 0.0, 1.0)).rgb;
          float highlight = exp(-d * 18.0) * 0.22 * sin(k * 3.14159);
          o = vec4(a + highlight, 1.0);
        }
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 5. Liquid wave wash transition */
const wash: TransitionDef = {
  dur: 2.0,
  create({ gfx }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        float wave = vUv.y + 0.08 * sin(vUv.x * 9.0 + p * 6.0) + 0.05 * fbm(vec2(vUv.x * 6.0, p * 3.0));
        float front = mix(-0.2, 1.25, smoothstep(0.0, 1.0, p));
        float mask = smoothstep(front - 0.12, front + 0.04, wave);
        vec2 refractOff = vec2(sin(vUv.y * 24.0 + p * 8.0), cos(vUv.x * 18.0)) * 0.015 * (1.0 - abs(mask * 2.0 - 1.0));
        vec3 a = texture(tA, clamp(vUv + refractOff, 0.0, 1.0)).rgb;
        vec3 b = texture(tB, clamp(vUv - refractOff, 0.0, 1.0)).rgb;
        float foam = exp(-pow((wave - front) * 18.0, 2.0)) * 0.35 * sin(p * 3.14159);
        o = vec4(mix(b, a, mask) + foam, 1.0);
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 6. Split-flap departure board tile grid flip */
const flaps: TransitionDef = {
  dur: 1.7,
  create({ gfx }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        vec2 grid = vec2(12.0, 7.0);
        vec2 cell = floor(vUv * grid);
        vec2 f = fract(vUv * grid);
        float delay = (cell.x / grid.x) * 0.35 + (1.0 - cell.y / grid.y) * 0.25 + hash12(cell) * 0.15;
        float lp = clamp((p - delay * 0.55) / 0.45, 0.0, 1.0);
        float ang = lp * 3.14159265;
        float c = cos(ang);
        float scaleY = max(0.04, abs(c));
        float fy = (f.y - 0.5) / scaleY + 0.5;
        if (fy < 0.0 || fy > 1.0) {
          o = vec4(0.05, 0.06, 0.08, 1.0);
          return;
        }
        vec2 sampleUv = (cell + vec2(f.x, fy)) / grid;
        vec3 col = lp < 0.5 ? texture(tA, sampleUv).rgb : texture(tB, sampleUv).rgb;
        float shade = 0.55 + 0.45 * abs(c);
        // Split-flap horizontal seam
        float seam = smoothstep(0.0, 0.03, abs(f.y - 0.5));
        o = vec4(col * shade * mix(0.65, 1.0, seam), 1.0);
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 7. Perspective slam with shockwave ring & impact shake */
const slam: TransitionDef = {
  dur: 1.4,
  create({ gfx }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        float impact = smoothstep(0.0, 0.42, p);
        float post = smoothstep(0.42, 1.0, p);
        float shakeAmp = exp(-max(0.0, p - 0.42) * 14.0) * step(0.42, p) * 0.014;
        vec2 shake = vec2(sin(p * 170.0), cos(p * 130.0)) * shakeAmp;
        vec2 uv = vUv + shake;
        if (p < 0.42) {
          float zoom = mix(1.0, 0.86, impact * impact);
          vec2 zuv = (uv - 0.5) / zoom + 0.5;
          vec3 a = texture(tA, clamp(zuv, 0.0, 1.0)).rgb;
          o = vec4(a * (1.0 - 0.25 * impact), 1.0);
        } else {
          float zoom = mix(1.16, 1.0, smoothstep(0.0, 0.5, post));
          vec2 zuv = (uv - 0.5) / zoom + 0.5;
          vec3 b = texture(tB, clamp(zuv, 0.0, 1.0)).rgb;
          float r = length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0));
          float ring = exp(-pow((r - post * 1.15) * 18.0, 2.0)) * (1.0 - post) * 0.35;
          o = vec4(b + ring, 1.0);
        }
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 8. Daybreak exposure bloom sunrise reveal */
const daybreak: TransitionDef = {
  dur: 2.2,
  create({ gfx }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        float flash = exp(-pow((p - 0.48) * 5.2, 2.0));
        vec3 a = texture(tA, vUv).rgb;
        vec3 b = texture(tB, vUv).rgb;
        vec3 base = mix(a, b, smoothstep(0.32, 0.65, p));
        vec3 dawn = vec3(1.0, 0.92, 0.78) * flash * 1.35;
        float glow = exp(-length((vUv - vec2(0.5, 0.35)) * vec2(1.4, 2.0)) * 2.4) * flash;
        o = vec4(clamp(base + dawn * (0.45 + glow), 0.0, 1.0), 1.0);
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 9. Horizontal scanline squeeze & expansion */
const line: TransitionDef = {
  dur: 1.6,
  create({ gfx }) {
    const pass = gfx.pass(
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        float halfP = p < 0.5 ? p * 2.0 : (p - 0.5) * 2.0;
        float squeeze = p < 0.5 ? mix(1.0, 0.008, smoothstep(0.0, 1.0, halfP)) : mix(0.008, 1.0, smoothstep(0.0, 1.0, halfP));
        float y = (vUv.y - 0.5) / max(squeeze, 0.004) + 0.5;
        if (y < 0.0 || y > 1.0) {
          float lineGlow = exp(-abs(vUv.y - 0.5) * 220.0) * (1.0 - squeeze);
          o = vec4(vec3(0.05, 0.06, 0.08) + vec3(0.95, 0.96, 1.0) * lineGlow, 1.0);
          return;
        }
        vec3 col = p < 0.5 ? texture(tA, vec2(vUv.x, y)).rgb : texture(tB, vec2(vUv.x, y)).rgb;
        float boost = 1.0 + (1.0 - squeeze) * 0.8;
        o = vec4(clamp(col * boost, 0.0, 1.0), 1.0);
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

/** 10. Paper-rip tear transition with soft cast shadow */
const tear: TransitionDef = {
  dur: 1.9,
  create({ gfx }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tA, tB;
      uniform float p;
      void main() {
        float k = smoothstep(0.0, 1.0, p);
        float jag = 0.022 * (fbm(vec2(vUv.y * 18.0, 3.1)) - 0.5) + 0.008 * sin(vUv.y * 95.0);
        float splitX = 0.5 + jag;
        float gap = pow(k, 1.6) * 0.65;
        float side = vUv.x < splitX ? -1.0 : 1.0;
        vec2 shifted = vUv - vec2(side * gap, -pow(k, 2.0) * 0.08 * (side > 0.0 ? 1.0 : 0.6));
        float edgeDist = abs(vUv.x - splitX) - gap;
        vec3 b = texture(tB, vUv).rgb;
        if (edgeDist < 0.0) {
          // Soft drop shadow cast onto B near the torn paper edges
          float sh = exp(edgeDist * 28.0) * 0.45 * (1.0 - k * 0.6);
          o = vec4(b * (1.0 - sh), 1.0);
        } else {
          vec3 a = texture(tA, clamp(shifted, 0.0, 1.0)).rgb;
          // Crisp fibrous white paper tear margin
          float fiber = 1.0 - smoothstep(0.0, 0.011, edgeDist);
          vec3 paper = vec3(0.95, 0.93, 0.90);
          o = vec4(mix(a, paper, fiber * 0.85), 1.0);
        }
      }`,
      { tA: null, tB: null, p: 0 }
    );
    return {
      render({ A, B, p, out }) {
        pass.u.tA.value = A.texture;
        pass.u.tB.value = B.texture;
        pass.u.p.value = p;
        pass.render(out);
      },
      dispose: () => pass.dispose()
    };
  }
};

export const transitions: Record<string, TransitionDef> = {
  fade,
  "portal-in": portalIn,
  "portal-out": portalOut,
  fold,
  wash,
  flaps,
  slam,
  daybreak,
  line,
  tear
};
