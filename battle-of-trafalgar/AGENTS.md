module: battle-of-trafalgar/
level: L2
parent: ../AGENTS.md
members:
  index.html: 英文默认 Vite 宿主页面，声明画布与 HUD DOM 并加载 src/main.ts
  zh.html: 全中文独立入口页面（data-lang=zh），加载同一套 src/main.ts
  package.json: 依赖与门禁脚本清单（three@0.128.0、typescript、vite、check）
  tsconfig.json: TypeScript 编译配置（ES2022 + bundler 解析 + noEmit）
  vite.config.js: Vite 构建与相对资源基址配置
  README.md: 项目架构说明与本地启动命令
  public/: 静态缩略图资产（thumb.jpg）
  scripts/: 门禁脚本（check-gates.mjs）与中英双语单文件打包脚本（pack-single.mjs）
  src/: 全量 TypeScript 应用源码（core、world、audio、film）
  tests/: 15 项 1:1 确定性像素回归与 14 幕中文巡检脚本（visual-diff.mjs）
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
