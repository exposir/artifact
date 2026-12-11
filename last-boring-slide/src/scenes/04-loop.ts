/**
 * [INPUT]: 依赖同目录 index 的场景装配导出。
 * [OUTPUT]: 提供 n5 与语义别名 sceneLoop。
 * [POS]: sceneLoop 的极简公共入口，保持既有场景导入路径。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

export { n5, n5 as sceneLoop } from "./04-loop/index";
