/**
 * [INPUT]: 依赖同目录 index 的场景装配导出。
 * [OUTPUT]: 提供 Ky 与语义别名 sceneBoat。
 * [POS]: sceneBoat 的极简公共入口，保持既有场景导入路径。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

export { Ky, Ky as sceneBoat } from "./03-boat/index";
export { Qf } from "./03-boat/meshes";
