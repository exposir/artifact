module: zheng-he-voyages/
level: L2
parent: ../AGENTS.md
members:
  index.html: 中文主入口宿主页面，声明 WebGPU 画布与大明宝船朱砂印开场幕布
  en.html: 英文入口宿主页面（data-lang=en），共享同一套 src/main.ts
  package.json: 依赖与脚本清单（three@0.187.0、typescript、vite、check、pack）
  tsconfig.json: TypeScript 编译配置（ES2022 + bundler 解析 + noEmit）
  vite.config.js: Vite 双入口（index.html + en.html）构建配置
  README.md: 作品简介、WebGPU 技术架构与本地启动说明
  public/: 静态封面缩略图目录
  scripts/: 门禁校验脚本（check-gates.mjs）与单文件离线打包脚本（pack-single.mjs）
  src/: 全量 TypeScript + WebGPU/TSL 源码（core、world、audio、film、i18n）
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
