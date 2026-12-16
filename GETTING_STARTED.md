# Kong-Htop 快速入门

> 5 分钟从零搭建并运行一个基于 Kong-Htop 的 Hugo 博客。详细配置见 [docs/CONFIGURATION.md](docs/CONFIGURATION.md)，功能说明见 [docs/FEATURES.md](docs/FEATURES.md)。

## 前置要求

- **Hugo 0.101.0+**（无需 Node.js / npm）
- **Git**（使用子模块或克隆方式安装主题时）

## 0. 最快方式：直接下载完整站点包（可选）

如果不想手动初始化站点和复制配置，可以直接到 [GitHub Releases](https://github.com/yezihack/kong-htop/releases) 下载 `kong-htop-site-<版本号>.zip`（已内置 `themes/kong-htop/`、改好 `theme = "kong-htop"` 的配置、搜索页与示例文章），解压后直接运行：

```bash
cd kong-htop-site
hugo server
```

然后打开 <http://localhost:1313>，按需修改 `hugo.toml` 并替换 `content/posts/` 下的示例文章即可（跳过下方第 1、2 步）。

## 1. 创建站点并安装主题

```bash
hugo new site my-blog
cd my-blog
git init

# 推荐：以 Git 子模块安装主题
git submodule add https://github.com/yezihack/kong-htop.git themes/kong-htop
```

如果不使用子模块，也可以直接克隆，或到 [GitHub Releases](https://github.com/yezihack/kong-htop/releases) 下载主题包 `kong-htop-theme-<版本号>.zip` 解压到 `themes/kong-htop/`：

```bash
git clone https://github.com/yezihack/kong-htop.git themes/kong-htop
```

## 2. 复制配置与搜索页

```bash
cp themes/kong-htop/exampleSite/hugo.toml ./hugo.toml
mkdir -p content/search
cp themes/kong-htop/content/search/_index.md content/search/_index.md
```

> **必须修改 `theme` 字段**：示例配置中的 `theme = "../.."` 仅在 `exampleSite/` 目录内有效，放到自己站点后必须改为 `theme = "kong-htop"`。

打开 `hugo.toml`，至少修改以下基础信息：

```toml
baseURL = "https://your-domain.com/"
languageCode = "zh-CN"
title = "我的博客"
theme = "kong-htop"

[params]
  author = "你的名字"
  brand = "我的博客"
  description = "博客简介"
  dark_mode = true
  menu = [
    { Name = "主页", URL = "/" },
    { Name = "列表", URL = "/posts/" },
    { Name = "分类", URL = "/categories/" },
    { Name = "标签", URL = "/tags/" },
    { Name = "关于", URL = "/about/" },
  ]
```

## 3. 创建第一篇文章与关于页

```bash
hugo new posts/hello-world.md
hugo new about/_index.md
```

编辑 `content/posts/hello-world.md`：

```markdown
---
title: "我的第一篇文章"
date: 2026-01-15
description: "文章简短摘要"
tags: ["Hugo", "博客"]
categories: ["随笔"]
featuredImage: "/images/cover.png"   # 可选：首页卡片封面图
draft: false
---

这部分会在首页卡片摘要中展示。

<!-- more -->

这里是完整正文，支持 KaTeX 公式（`$E = mc^2$`）、代码块一键复制，以及 `youtube` / `bilibili` / `tabs` / `mermaid` / `plantuml` 短代码。
```

## 4. 本地预览

```bash
hugo server -D
```

浏览器访问 <http://localhost:1313> 预览效果（`-D` 会同时显示 `draft: true` 的草稿）。

## 5. 按需开关常用功能

在 `hugo.toml` 的 `[params]` 中可随时收敛不需要的功能：

```toml
[params]
  spider_enable = false          # 关闭蜘蛛桌宠
  heatmap_enable = false         # 关闭 /posts/ 页文章热力图
  related_enable = false         # 关闭文章末尾推荐阅读
  busuanzi_enable = true         # 开启不蒜子访问统计（默认关闭）
  hideToc = true                 # 关闭右侧文章目录脚本
```

## 6. 构建与部署

```bash
hugo --minify
```

将生成的 `public/` 目录部署到 GitHub Pages、Cloudflare Pages、Netlify、Vercel 或任意静态文件服务器即可。

## 常见问题

- **访问 `/search/` 返回 404**：确认站点中已创建 `content/search/_index.md`，且 `hugo.toml` 的 `[outputs]` 中包含 `home = ["HTML", "RSS", "JSON"]`。
- **主题样式未生效**：检查 `hugo.toml` 是否已把 `theme = "../.."` 改为 `theme = "kong-htop"`，并尝试执行 `hugo server --cleanDestinationDir`。
- **文章没有出现在列表**：检查文章 front matter 中 `draft` 是否为 `false`，且发布日期 `date` 未晚于当前时间。

## 下一步

- [完整文档（中文）](README.cn.md) / [README (English)](README.md) / [README（日本語）](README.ja.md)
- [配置参考](docs/CONFIGURATION.md)
- [功能与写作指南](docs/FEATURES.md)
- [项目结构与定制](docs/STRUCTURE.md)
