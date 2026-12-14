/**
 * [INPUT]: 依赖 i18n/zh-text.ts 的校勘中文映射表与浏览器 location/document 语言标记。
 * [OUTPUT]: 提供 getLang、isZh、tx、txEpilogue、ZH_HOIST_CLAUSES、ZH_STAR_PORTS 与 EN_STAR_PORTS。
 * [POS]: i18n/ 统一双语调度入口；支持中文主站 index.html 与英文站 en.html 共享同一套 14 幕史实纪录片引擎。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { EN_STAR_PORTS, ZH_HOIST_CLAUSES, ZH_MAP, ZH_STAR_PORTS, zhEpilogue } from "./zh-text";

export function getLang(): "en" | "zh" {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "zh" || q === "zh-CN") return "zh";
    if (q === "en") return "en";
    if (document.documentElement.dataset.lang === "en") return "en";
    if (document.documentElement.dataset.lang === "zh") return "zh";
  } catch {}
  return "zh";
}

export function isZh(): boolean {
  return getLang() === "zh";
}

export function tx(raw: string): string {
  if (!isZh() || !raw) return raw;
  if (raw in ZH_MAP) return ZH_MAP[raw];
  return raw;
}

export function txEpilogue(years: number): string {
  if (isZh()) return zhEpilogue(years);
  return `The flooded slipway basins of Nanjing’s Ming Treasure Shipyard at Zhongbaocun still lie beside the Yangtze today—${years} years after the 1405 edict, their compass needle-routes and star altitudes preserved in the Wubei Zhi and the Changle stone stele.`;
}

export { EN_STAR_PORTS, ZH_HOIST_CLAUSES, ZH_STAR_PORTS };
