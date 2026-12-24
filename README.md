# LinkerX 介绍与使用文档

在 `info/` 目录使用 Node.js 和 npm 运行以下命令。

```sh
npm ci
npm run docs:dev
```

使用 `npm run docs:build` 构建，静态站点输出到 `docs/.vitepress/dist/`。部署时将该目录的内容放在站点根路径。

- 首页入口在 `docs/index.md`，布局、背景和交互示例数据分别在 `docs/.vitepress/theme/Home.vue`、`Waves.vue` 和 `Panel.vue`。
- `docs/.vitepress/theme/features.ts` 定义首页 9 个核心功能卡片，卡片 ID 对应 `docs/features/` 下的文件名；`Panel.vue` 保持精简 7 项演示菜单。
- `docs/getting-started.md` 说明安装和首次转发流程，`docs/guide.md` 按任务链接各篇说明，`docs/troubleshooting.md` 包含常见故障排查与应急重置命令。
- `docs/panel/`、`docs/agent/`、`docs/features/` 分别存放控制面板、节点和功能配置文档；左侧导航、SEO 元数据、Sitemap 和中文搜索配置在 `docs/.vitepress/config.ts` 维护。
- `docs/public/` 存放静态资源（`CNAME`、`robots.txt`、`linkerx.svg`、`og-cover.png`）。
