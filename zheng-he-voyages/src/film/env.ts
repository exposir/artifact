/**
 * [INPUT]: 依赖 core/types 的 EnvPreset 与 Vec3Tuple，依赖 core/math 的 sat。
 * [OUTPUT]: 提供 ENV_PRESETS、cloneEnv 与 lerpEnv 九套电影级高对比东方海天光影预设。
 * [POS]: film/ 环境调色单源，供 controller 逐幕平滑过渡并同步渲染器与船体着色器。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { EnvPreset, Vec3Tuple } from "../core/types";
import { sat } from "../core/math";

const v3 = (x: number, y: number, z: number): Vec3Tuple => [x, y, z];

export const ENV_PRESETS: Record<string, EnvPreset> = {
  chart: {
    skyZenith: v3(0.03, 0.025, 0.02),
    skyHorizon: v3(0.28, 0.21, 0.12),
    sunDir: v3(-0.25, 0.85, 0.45),
    sunCol: v3(1.0, 0.82, 0.48),
    sunGlow: 0.4,
    ambCol: v3(0.45, 0.36, 0.24),
    fogCol: v3(0.14, 0.1, 0.06),
    fogDensity: 0.00025,
    waterDeep: v3(0.02, 0.07, 0.07),
    waterShallow: v3(0.08, 0.18, 0.15),
    waterScatter: v3(0.24, 0.18, 0.09),
    swell: 0.15,
    chop: 0.08,
    foam: 0.02,
    cloud: 0.1,
    stars: 0.0,
    lightning: 0,
    lanternGlow: 0.45,
    chartMode: 1,
    exposure: 1.05,
    bloomStrength: 0.42,
    bloomThreshold: 0.82,
    vignette: 0.46,
    grain: 0.14,
    rain: 0,
    wind: v3(0.3, 0, -0.2),
  },
  dawn: {
    skyZenith: v3(0.06, 0.09, 0.21),
    skyHorizon: v3(0.95, 0.42, 0.16),
    sunDir: v3(0.52, 0.14, -0.84),
    sunCol: v3(1.0, 0.62, 0.24),
    sunGlow: 1.15,
    ambCol: v3(0.28, 0.22, 0.24),
    fogCol: v3(0.55, 0.29, 0.17),
    fogDensity: 0.00048,
    waterDeep: v3(0.012, 0.035, 0.065),
    waterShallow: v3(0.045, 0.11, 0.14),
    waterScatter: v3(0.75, 0.34, 0.12),
    swell: 0.82,
    chop: 0.42,
    foam: 0.28,
    cloud: 0.56,
    stars: 0.0,
    lightning: 0,
    lanternGlow: 0.65,
    chartMode: 0,
    exposure: 1.02,
    bloomStrength: 0.48,
    bloomThreshold: 0.85,
    vignette: 0.38,
    grain: 0.08,
    rain: 0,
    wind: v3(0.82, 0.05, -0.56),
  },
  southSea: {
    skyZenith: v3(0.03, 0.14, 0.32),
    skyHorizon: v3(0.38, 0.66, 0.72),
    sunDir: v3(0.36, 0.34, -0.86),
    sunCol: v3(1.0, 0.88, 0.62),
    sunGlow: 1.1,
    ambCol: v3(0.22, 0.36, 0.42),
    fogCol: v3(0.28, 0.52, 0.58),
    fogDensity: 0.00032,
    waterDeep: v3(0.006, 0.075, 0.12),
    waterShallow: v3(0.025, 0.28, 0.27),
    waterScatter: v3(0.04, 0.52, 0.44),
    swell: 1.05,
    chop: 0.65,
    foam: 0.52,
    cloud: 0.48,
    stars: 0,
    lightning: 0,
    lanternGlow: 0.25,
    chartMode: 0,
    exposure: 1.04,
    bloomStrength: 0.36,
    bloomThreshold: 0.9,
    vignette: 0.28,
    grain: 0.06,
    rain: 0,
    wind: v3(0.75, 0.05, 0.65),
  },
  starNight: {
    skyZenith: v3(0.004, 0.009, 0.032),
    skyHorizon: v3(0.018, 0.045, 0.105),
    sunDir: v3(0.18, 0.28, -0.94),
    sunCol: v3(0.45, 0.62, 1.0),
    sunGlow: 0.26,
    ambCol: v3(0.08, 0.12, 0.2),
    fogCol: v3(0.012, 0.032, 0.068),
    fogDensity: 0.00042,
    waterDeep: v3(0.003, 0.012, 0.034),
    waterShallow: v3(0.012, 0.045, 0.088),
    waterScatter: v3(0.04, 0.14, 0.28),
    swell: 0.72,
    chop: 0.35,
    foam: 0.14,
    cloud: 0.14,
    stars: 1.0,
    lightning: 0,
    lanternGlow: 0.82,
    chartMode: 0,
    exposure: 1.08,
    bloomStrength: 0.52,
    bloomThreshold: 0.78,
    vignette: 0.48,
    grain: 0.1,
    rain: 0,
    wind: v3(0.45, 0, -0.4),
  },
  malacca: {
    skyZenith: v3(0.035, 0.045, 0.11),
    skyHorizon: v3(0.58, 0.28, 0.14),
    sunDir: v3(-0.62, 0.12, -0.77),
    sunCol: v3(1.0, 0.58, 0.25),
    sunGlow: 0.85,
    ambCol: v3(0.24, 0.17, 0.14),
    fogCol: v3(0.32, 0.16, 0.1),
    fogDensity: 0.00045,
    waterDeep: v3(0.01, 0.028, 0.045),
    waterShallow: v3(0.045, 0.08, 0.075),
    waterScatter: v3(0.45, 0.22, 0.08),
    swell: 0.45,
    chop: 0.24,
    foam: 0.16,
    cloud: 0.44,
    stars: 0.25,
    lightning: 0,
    lanternGlow: 0.92,
    chartMode: 0,
    exposure: 1.05,
    bloomStrength: 0.5,
    bloomThreshold: 0.82,
    vignette: 0.42,
    grain: 0.09,
    rain: 0,
    wind: v3(0.35, 0, -0.25),
  },
  calicut: {
    skyZenith: v3(0.055, 0.12, 0.26),
    skyHorizon: v3(0.92, 0.52, 0.22),
    sunDir: v3(-0.72, 0.18, -0.66),
    sunCol: v3(1.0, 0.72, 0.34),
    sunGlow: 1.15,
    ambCol: v3(0.3, 0.24, 0.19),
    fogCol: v3(0.52, 0.32, 0.18),
    fogDensity: 0.0004,
    waterDeep: v3(0.012, 0.045, 0.075),
    waterShallow: v3(0.055, 0.15, 0.15),
    waterScatter: v3(0.55, 0.34, 0.14),
    swell: 0.78,
    chop: 0.42,
    foam: 0.3,
    cloud: 0.52,
    stars: 0.05,
    lightning: 0,
    lanternGlow: 0.62,
    chartMode: 0,
    exposure: 1.04,
    bloomStrength: 0.46,
    bloomThreshold: 0.84,
    vignette: 0.36,
    grain: 0.07,
    rain: 0,
    wind: v3(-0.55, 0, -0.4),
  },
  monsoon: {
    skyZenith: v3(0.014, 0.022, 0.036),
    skyHorizon: v3(0.08, 0.11, 0.14),
    sunDir: v3(-0.25, 0.22, -0.94),
    sunCol: v3(0.52, 0.62, 0.74),
    sunGlow: 0.22,
    ambCol: v3(0.1, 0.13, 0.17),
    fogCol: v3(0.05, 0.075, 0.1),
    fogDensity: 0.00072,
    waterDeep: v3(0.005, 0.018, 0.028),
    waterShallow: v3(0.022, 0.065, 0.075),
    waterScatter: v3(0.06, 0.16, 0.18),
    swell: 1.95,
    chop: 1.45,
    foam: 0.92,
    cloud: 0.92,
    stars: 0,
    lightning: 0.85,
    lanternGlow: 0.9,
    chartMode: 0,
    exposure: 1.0,
    bloomStrength: 0.45,
    bloomThreshold: 0.8,
    vignette: 0.54,
    grain: 0.14,
    rain: 1.0,
    wind: v3(-1.8, -0.35, -1.2),
  },
  africa: {
    skyZenith: v3(0.08, 0.1, 0.24),
    skyHorizon: v3(0.98, 0.48, 0.22),
    sunDir: v3(-0.78, 0.13, -0.61),
    sunCol: v3(1.0, 0.64, 0.26),
    sunGlow: 1.25,
    ambCol: v3(0.32, 0.24, 0.2),
    fogCol: v3(0.58, 0.3, 0.18),
    fogDensity: 0.00038,
    waterDeep: v3(0.016, 0.036, 0.062),
    waterShallow: v3(0.06, 0.13, 0.13),
    waterScatter: v3(0.82, 0.36, 0.14),
    swell: 0.88,
    chop: 0.46,
    foam: 0.32,
    cloud: 0.58,
    stars: 0.08,
    lightning: 0,
    lanternGlow: 0.68,
    chartMode: 0,
    exposure: 1.05,
    bloomStrength: 0.48,
    bloomThreshold: 0.84,
    vignette: 0.38,
    grain: 0.08,
    rain: 0,
    wind: v3(-0.6, 0, 0.35),
  },
  epilogue: {
    skyZenith: v3(0.003, 0.007, 0.022),
    skyHorizon: v3(0.02, 0.048, 0.095),
    sunDir: v3(0.12, 0.22, -0.96),
    sunCol: v3(0.75, 0.65, 0.48),
    sunGlow: 0.35,
    ambCol: v3(0.07, 0.1, 0.16),
    fogCol: v3(0.01, 0.026, 0.052),
    fogDensity: 0.00048,
    waterDeep: v3(0.003, 0.01, 0.026),
    waterShallow: v3(0.01, 0.038, 0.072),
    waterScatter: v3(0.05, 0.12, 0.22),
    swell: 0.55,
    chop: 0.22,
    foam: 0.12,
    cloud: 0.16,
    stars: 1.0,
    lightning: 0,
    lanternGlow: 0.88,
    chartMode: 0,
    exposure: 1.06,
    bloomStrength: 0.5,
    bloomThreshold: 0.8,
    vignette: 0.54,
    grain: 0.1,
    rain: 0,
    wind: v3(0.3, 0, -0.25),
  },
};

export function cloneEnv(source: EnvPreset): EnvPreset {
  return {
    ...source,
    skyZenith: [...source.skyZenith] as Vec3Tuple,
    skyHorizon: [...source.skyHorizon] as Vec3Tuple,
    sunDir: [...source.sunDir] as Vec3Tuple,
    sunCol: [...source.sunCol] as Vec3Tuple,
    ambCol: [...source.ambCol] as Vec3Tuple,
    fogCol: [...source.fogCol] as Vec3Tuple,
    waterDeep: [...source.waterDeep] as Vec3Tuple,
    waterShallow: [...source.waterShallow] as Vec3Tuple,
    waterScatter: [...source.waterScatter] as Vec3Tuple,
    wind: [...source.wind] as Vec3Tuple,
  };
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, k: number, out: Vec3Tuple): void {
  out[0] = a[0] + (b[0] - a[0]) * k;
  out[1] = a[1] + (b[1] - a[1]) * k;
  out[2] = a[2] + (b[2] - a[2]) * k;
}

export function lerpEnv(a: EnvPreset, b: EnvPreset, t: number, out: EnvPreset): EnvPreset {
  const k = sat(t);
  lerpVec3(a.skyZenith, b.skyZenith, k, out.skyZenith);
  lerpVec3(a.skyHorizon, b.skyHorizon, k, out.skyHorizon);
  lerpVec3(a.sunDir, b.sunDir, k, out.sunDir);
  lerpVec3(a.sunCol, b.sunCol, k, out.sunCol);
  lerpVec3(a.ambCol, b.ambCol, k, out.ambCol);
  lerpVec3(a.fogCol, b.fogCol, k, out.fogCol);
  lerpVec3(a.waterDeep, b.waterDeep, k, out.waterDeep);
  lerpVec3(a.waterShallow, b.waterShallow, k, out.waterShallow);
  lerpVec3(a.waterScatter, b.waterScatter, k, out.waterScatter);
  lerpVec3(a.wind, b.wind, k, out.wind);
  out.sunGlow = a.sunGlow + (b.sunGlow - a.sunGlow) * k;
  out.fogDensity = a.fogDensity + (b.fogDensity - a.fogDensity) * k;
  out.swell = a.swell + (b.swell - a.swell) * k;
  out.chop = a.chop + (b.chop - a.chop) * k;
  out.foam = a.foam + (b.foam - a.foam) * k;
  out.cloud = a.cloud + (b.cloud - a.cloud) * k;
  out.stars = a.stars + (b.stars - a.stars) * k;
  out.lightning = a.lightning + (b.lightning - a.lightning) * k;
  out.lanternGlow = a.lanternGlow + (b.lanternGlow - a.lanternGlow) * k;
  out.chartMode = a.chartMode + (b.chartMode - a.chartMode) * k;
  out.exposure = a.exposure + (b.exposure - a.exposure) * k;
  out.bloomStrength = a.bloomStrength + (b.bloomStrength - a.bloomStrength) * k;
  out.bloomThreshold = a.bloomThreshold + (b.bloomThreshold - a.bloomThreshold) * k;
  out.vignette = a.vignette + (b.vignette - a.vignette) * k;
  out.grain = a.grain + (b.grain - a.grain) * k;
  out.rain = a.rain + (b.rain - a.rain) * k;
  return out;
}
