/**
 * [INPUT]: 依赖 i18n/zh-text.ts 的中文映射表与浏览器 location/document 语言标记。
 * [OUTPUT]: 提供 getLang、isZh、tx、txEpilogue 与 ZH_HOIST_WORDS。
 * [POS]: i18n/ 统一双语调度入口；英文默认路径零改动，中文模式集中翻译全部字幕、地标与 UI。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { ZH_HOIST_WORDS, ZH_MAP, zhEpilogue } from "./zh-text";

export function getLang(): "en" | "zh" {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "zh" || q === "zh-CN") return "zh";
    if (q === "en") return "en";
    if (document.documentElement.dataset.lang === "zh") return "zh";
  } catch {}
  return "en";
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
  return `HMS Victory still exists. She is kept at Portsmouth in England and, ${years} years later, is still officially a ship of the Royal Navy.`;
}

export { ZH_HOIST_WORDS };
