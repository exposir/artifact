/**
 * [INPUT]: 依赖 core/types 的 Lang 契约，读取 location.search 与 documentElement.dataset.lang。
 * [OUTPUT]: 提供 getLang、pick 与 Lang 类型转出。
 * [POS]: i18n/ 的双语判定单源，供 film/ 全部画面文字与控制文案选择语言。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { Lang } from "../core/types";

export type { Lang };

export function getLang(): Lang {
  const query =
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("lang");
  if (query === "en") return "en";
  if (query === "zh") return "zh";
  const dataLang =
    typeof document === "undefined" ? undefined : document.documentElement.dataset.lang;
  return dataLang === "en" ? "en" : "zh";
}

export function pick(zh: string, en: string, lang: Lang = getLang()): string {
  return lang === "en" ? en : zh;
}
