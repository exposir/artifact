/**
 * [INPUT]: 依赖 portal、fold、wash、flaps、slam、daybreak、line 与 tear 模块的默认实现。
 * [OUTPUT]: 提供九个转场原符号 Xb、Yb、$b、Zb、tw、iw、sw、aw、lw 以及 portalIn、portalOut、fold、wash、flaps、slam、daybreak、line、tear 语义别名。
 * [POS]: transitions 的聚合入口，保持旧符号与说明性别名同时可用。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
export { Xb, Xb as portalIn } from "./portal";
export { Yb, Yb as portalOut } from "./portal";
export { $b, $b as fold } from "./fold";
export { Zb, Zb as wash } from "./wash";
export { tw, tw as flaps } from "./flaps";
export { iw, iw as slam } from "./slam";
export { sw, sw as daybreak } from "./daybreak";
export { aw, aw as line } from "./line";
export { lw, lw as tear } from "./tear";
