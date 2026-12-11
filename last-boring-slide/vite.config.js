/**
 * [INPUT]: 依赖 Vite、node:path 与 node:url 定位仓库内的双入口 HTML。
 * [OUTPUT]: 提供英文 index.html 与中文 zh.html 的 Vite 开发及构建配置。
 * [POS]: last-boring-slide 的构建入口配置；同时服务 1:1 英文版与全中文版。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        zh: resolve(__dirname, "zh.html")
      }
    }
  }
});
