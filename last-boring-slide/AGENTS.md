module: last-boring-slide/
level: L2
parent: ../AGENTS.md
members:
  index.html: Vite 宿主页面，声明 #stage 画布与 #ui 挂载点并加载 src/main.ts
  zh.html: 中文宿主页面，声明 zh-CN/data-lang=zh 并加载同一 src/main.ts
  package.json: 依赖与脚本清单（three@0.187.0、typescript、vite、check 与 test:visual）
  tsconfig.json: TypeScript 编译器配置（ES2022 + bundler 解析 + noEmit）
  vite.config.js: Vite 双入口构建、静态资源基址与 ES2022 配置
  README.md: 项目结构、快捷键与视觉回归测试说明
  public/: 解包静态资源（fonts/ 9 个字体与 assets/ 14 张贴图）
  scripts/: 门禁脚本（check-gates.mjs）与单文件自包含打包脚本（pack-single.mjs）
  src/: 全量 TypeScript 应用源码（engine、audio、shared、scenes、transitions）
  tests/: 17 项 1:1 自动化像素回归测试（visual-diff.mjs）
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
