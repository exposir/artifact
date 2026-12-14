module: zheng-he-voyages/
level: L2
parent: ../AGENTS.md
members:
  index.html: 中文主入口宿主页面（data-lang=zh），声明 WebGL 画布、纪年更钟、电影低位字幕与开场幕布
  en.html: 英文独立入口页面（data-lang=en），共享同一套 src/main.ts
  package.json: 依赖与门禁脚本清单（three@0.187.0、typescript、vite、check、pack）
  tsconfig.json: TypeScript 编译配置（ES2022 + bundler 解析 + noEmit）
  vite.config.js: Vite 双入口（index.html + en.html）构建配置
  README.md: 项目架构说明、14 幕剧目与本地启动命令
  public/: 静态封面缩略图目录（thumb.jpg）
  scripts/: 门禁校验（check-gates.mjs）、双语单文件离线打包（pack-single.mjs）与原生 4K 视频离线合成脚本（render-4k-video.mjs）
  src/: 全量 TypeScript + GLSL 源码（core、world、audio、film、i18n）
  tests/: 16 节点确定性视觉截图巡检与中英双语零漏译审计脚本（visual-audit.mjs）
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
