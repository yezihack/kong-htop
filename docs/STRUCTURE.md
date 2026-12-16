# 项目结构与定制

## 目录总览

```text
kong-htop/
├── archetypes/             # hugo new 默认文章模板
├── assets/                 # 由 Hugo Pipes 合并、压缩并加指纹的资源
│   ├── css/
│   │   ├── poole.css / hyde.css / poison.css / custom.css
│   │   ├── fonts.css / codeblock.css / tabs.css
│   │   ├── favorites.css / floating-menu.css / related-posts.css
│   │   ├── tags-prototype.css       # /tags/ 页专用样式
│   │   └── lib/katex.css            # KaTeX 样式（按需加载）
│   └── js/
│       ├── light_dark.js / tabs.js / toc.js / codeblock.js
│       ├── back_to_top.js / global_search_shortcut.js / random-post.js
│       ├── year-collapse.js / category-index.js / heatmap.js / favorites.js
│       ├── search.js / katex.js / plantuml-encoder.js / tags-prototype.js
│       └── lib/                     # fuse.min.js、katex.js、auto-render.js、mermaid.js、plantuml-encoder.js
├── content/
│   └── search/_index.md    # 搜索页内容模板（复制到用户站点使用）
├── data/i18n/              # 前端动态文案词典（zh / en / ja）
├── i18n/                   # Hugo 模板构建期翻译（zh / en / ja）
├── layouts/
│   ├── _default/           # baseof、single、list、index.json、图片/链接 render hooks
│   ├── index.html          # 首页卡片流
│   ├── 404.html            # 404 页面
│   ├── posts/list.html     # 年份折叠时间线 + 热力图
│   ├── categories/         # 分类聚合与列表
│   ├── tags/               # 交互式标签聚合与列表
│   ├── search/list.html    # 本地搜索页
│   ├── about/ & projects/  # 可选自定义布局模板
│   ├── partials/           # head/*、post/*、sidebar/*、spider、heatmap、floating-menu、i18n-js 等
│   └── shortcodes/         # youtube、bilibili、tabs、tab、mermaid、plantuml
├── static/
│   ├── fonts/              # 主题 WOFF2 字体（Fira Sans / PT Sans / Abril Fatface）
│   ├── icons/              # 代码复制按钮 SVG 图标
│   ├── katex/fonts/        # KaTeX 数学 WOFF2 字体
│   └── spider/             # 蜘蛛桌宠脚本与本地 three.module.js
├── exampleSite/            # 可运行的示例站点（不含构建产物 public/）
├── docs/                   # 技术文档、ADR 与 Agent 协作说明
├── images/                 # 主题预览图（仅保留在 Git，不打入 Release 归档）
├── theme.toml              # Hugo 主题元数据
└── LICENSE                 # MIT 许可证
```

## 资源加载策略

| 资源 | 加载方式 | 说明 |
| --- | --- | --- |
| 核心 CSS / JS | `resources.Concat \| minify \| fingerprint` | 在 [stylesheets.html](../layouts/partials/head/stylesheets.html) 和 [scripts.html](../layouts/partials/head/scripts.html) 打包为单一 bundle |
| KaTeX | 按需加载 | 仅当页面设置 `math: true` 或正文含 `$` / `$$` 时加载 |
| Fuse.js + `search.js` | 仅搜索页加载 | 仅 `Type == "search"` 时引入 |
| `tags-prototype.{css,js}` | 仅标签聚合页加载 | 在 [layouts/tags/terms.html](../layouts/tags/terms.html) 内联引入 |
| 蜘蛛桌宠 Three.js | 空闲延迟加载 | 页面 `load` 后空闲加载；用户隐藏桌宠时不请求 |
| 局部模板缓存 | `partialCached` | `spider.html`、`i18n-js.html`、`head/css.html` 按语言缓存 |

## 覆盖与定制主题

不要直接修改 `themes/kong-htop/` 内部文件，利用 Hugo 的同名路径覆盖机制在你的站点根目录放置对应文件即可：

```text
my-blog/
├── assets/css/custom.css             # 覆盖主题自定义样式
├── layouts/partials/post/comments.html  # 替换评论系统模板
├── layouts/shortcodes/...            # 扩展或覆盖短代码
└── themes/kong-htop/
```

## Release 打包说明

- [.gitignore](../.gitignore) 全局忽略 `public/`、`resources/`、`.hugo_build.lock` 与 `_temp/`。
- [.gitattributes](../.gitattributes) 通过 `export-ignore` 将仓库截图（`/images`）、内部文档（`/docs`）、工作流（`/.github`）和 Agent 配置（`/CLAUDE.md`、`/CONTEXT.md`）排除在 GitHub 自动生成的源码归档之外，同时保留 `exampleSite/` 配置示例。
- [.github/workflows/release-packages.yml](../.github/workflows/release-packages.yml) 在推送 `v*` 标签、发布 GitHub Release 或手动触发（`workflow_dispatch`）时，自动打包并校验以下产物，上传至 Actions Artifacts 与对应 GitHub Release：
  - `kong-htop-theme-<version>.zip`：干净的独立 `kong-htop/` 主题目录，可直接解压至 `themes/kong-htop/`。
  - `kong-htop-site-<version>.zip`：完整的开箱即用 Hugo 站点目录 `kong-htop-site/`（内置 `themes/kong-htop/`、已将 `hugo.toml` / `hugo-en.toml` 中的 `theme` 改为 `"kong-htop"`、附带搜索页、示例内容与快速启动说明，并经 `hugo --minify` 实测通过）。
  - `SHA256SUMS.txt`：两个压缩包的 SHA-256 校验和。
