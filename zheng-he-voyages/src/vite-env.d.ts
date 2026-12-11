/**
 * [INPUT]: 依赖 vite/client 全局静态资源类型声明。
 * [OUTPUT]: 提供 .css、.wgsl?raw 等静态资源导入的 TypeScript 环境类型支持。
 * [POS]: src/ 根级环境类型声明文件，由 tsconfig.json 自动收录。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
/// <reference types="vite/client" />
