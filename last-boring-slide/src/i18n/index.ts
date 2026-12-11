/**
 * [INPUT]: 依赖 URLSearchParams、document.documentElement.dataset.lang 与 zh-text 精确词典。
 * [OUTPUT]: 提供 getLang、isZh、tx、txDate 四个中英文文本边界函数。
 * [POS]: i18n 的唯一语言判定与文本翻译入口；engine、shared、scenes 与 DOM UI 共同依赖。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { ZH_TEXT } from "./zh-text";

export type Lang = "en" | "zh";

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function getLang(): Lang {
  let query = new URLSearchParams(location.search).get("lang");
  return query === "zh" || document.documentElement.dataset.lang === "zh" ? "zh" : "en";
}

export function isZh(): boolean {
  return getLang() === "zh";
}

function translateQuantity(value: string, unit: string): string {
  let units: Record<string, string> = {
    hour: "小时",
    hours: "小时",
    minute: "分钟",
    minutes: "分钟",
    second: "秒",
    seconds: "秒",
    cm: "厘米",
    m: "米",
    km: "公里",
  };
  return `${value} ${units[unit.toLowerCase()] || unit}`;
}

export function tx(raw: string): string {
  if (getLang() !== "zh") return raw;
  if (Object.prototype.hasOwnProperty.call(ZH_TEXT, raw)) return ZH_TEXT[raw];

  let bullet = /^([\u2022•]\s+)(.*)$/.exec(raw);
  if (bullet) return `${bullet[1]}${tx(bullet[2])}`;

  let modelDuration = /^(.+?),\s*([\d,.]+)\s+(minutes?|hours?)$/.exec(raw);
  if (modelDuration) {
    return `${modelDuration[1]}，${translateQuantity(modelDuration[2], modelDuration[3])}`;
  }

  let quantity = /^([\d,.]+)\s+(hours?|minutes?|seconds?|cm|m|km)$/i.exec(raw);
  if (quantity) return translateQuantity(quantity[1], quantity[2]);

  return raw;
}

export function txDate(d: Date): string {
  if (getLang() === "en") return `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}`;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}
