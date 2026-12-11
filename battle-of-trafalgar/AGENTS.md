module: battle-of-trafalgar/
level: L2
parent: ../AGENTS.md
members:
  index.html: Vite 宿主页面，声明画布、电影字幕/船钟/交互控件 DOM 并加载 src/main.ts
  package.json: 依赖与门禁脚本清单（three@0.128.0、typescript、vite、check）
  tsconfig.json: TypeScript 编译配置（ES2022 + bundler 解析 + noEmit）
  vite.config.js: Vite 构建与相对资源基址配置
  README.md: 项目架构说明与本地启动命令
  public/: 静态缩略图资产（thumb.jpg）
  scripts/: 门禁校验脚本（check-gates.mjs）
  src/: 全量 TypeScript 应用源码（core、world、audio、film）
  tests/: 视觉回归验证脚本目录
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
