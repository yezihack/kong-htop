# Kong-Htop

[![Hugo 0.101.0+](https://img.shields.io/badge/Hugo-0.101.0+-179BD7?style=flat&logo=hugo)](https://gohugo.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](./README.md) | **简体中文** | [日本語](./README.ja.md)

> Kong-Htop 是一个简洁、带毛玻璃质感的 Hugo 博客主题，基于 [Poison](https://github.com/lukeorth/poison) 主题深度定制，提供以阅读为中心的页面布局、本地搜索、文章增强、多语言界面文案，以及可交互的蜘蛛桌宠。

![20261216154222](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261216154222.png)

> **桌宠来源：**本主题引入的蜘蛛桌宠来自 [Araneae](https://jaaasonho.github.io/Araneae/)，在此感谢原作者。Kong-Htop 在该来源基础上做了页面层集成、主题样式适配、开关配置和可选的投喂奖励。

## 突出特点

- **纯静态博客：**用 Markdown 写文章，Hugo 生成 `public/`，不需要数据库或后端服务。
- **阅读优先：**侧栏导航、卡片式首页、按年份分组的文章列表、文章目录、推荐阅读，以及克制的深浅色视觉风格。
- **交互丰富但可关闭：**本地 JSON 搜索、交互式标签可视化页面、随机文章、文章热力图、浏览器本地收藏、悬浮菜单、返回顶部。
- **写作增强开箱即用：**按需加载的本地 KaTeX 资源、Markdown 图片懒加载、代码一键复制、标签页、Mermaid / PlantUML 图表，以及 YouTube / Bilibili 视频嵌入。
- **可按需收敛：**蜘蛛桌宠、投喂奖励、热力图、推荐阅读、不蒜子统计、文章目录都可以配置或关闭。

## 运行环境

- Hugo **0.101.0 或更高版本**
- Git（使用子模块或克隆安装时需要）
- 不需要 npm 或前端构建工具链

KaTeX、Fuse.js、字体和桌宠所需的 Three.js 模块均随主题本地提供；视频嵌入和可选统计脚本由各自服务商提供。

## 快速安装

### 方式一：GitHub 模板仓库一键建站（推荐，免本地环境）

使用官方配套模板仓库 [**kong-htop-starter**](https://github.com/yezihack/kong-htop-starter)（基于 Hugo Module + GitHub Actions 自动部署）：

1. 打开 [yezihack/kong-htop-starter](https://github.com/yezihack/kong-htop-starter)，点击右上角 **Use this template → Create a new repository** 复制到自己的仓库。
2. 进入新仓库的 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 直接修改 `hugo.toml` 并在 `content/posts/` 下写文章，每次提交会自动构建并发布到 GitHub Pages。

### 方式二：下载完整网站压缩包（本地开箱即用）

每次发布 [GitHub Releases](https://github.com/yezihack/kong-htop/releases) 时，工作流会自动构建并上传两个开箱即用的压缩包（同时附带 `SHA256SUMS.txt` 校验文件）：

| 压缩包 | 包含内容 | 适用场景 |
| --- | --- | --- |
| `kong-htop-site-<版本号>.zip` | 完整 Hugo 网站目录（已预装 `themes/kong-htop/`、已改好 `theme = "kong-htop"` 的配置、搜索页与示例文章） | 新建博客，本地解压直接运行（无需 Git） |
| `kong-htop-theme-<版本号>.zip` | 独立的 `kong-htop/` 主题文件夹 | 已有 Hugo 站点，直接解压放入 `themes/` 目录使用 |

1. 前往 [GitHub Releases](https://github.com/yezihack/kong-htop/releases) 下载 `kong-htop-site-<版本号>.zip` 并解压。
2. 进入目录并启动本地预览：

```bash
cd kong-htop-site
hugo server
```

3. 浏览器打开 <http://localhost:1313> 即可看到完整站点效果。
4. 按需编辑 `hugo.toml`（修改 `baseURL`、`title`、`author`、`brand`、`description` 等），并替换 `content/posts/` 中的示例文章即可开始写作。

### 方式三：在已有 Hugo 站点中单独安装主题

如果你已经有 Hugo 站点，可以从第 2 步开始。

#### 1. 创建站点

```bash
hugo new site myblog
cd myblog
git init
```

#### 2. 安装主题

使用 Hugo Module（需安装 Go，支持一键升级）：

```bash
hugo mod init github.com/<你的用户名>/<你的仓库名>
```

在 `hugo.toml` 中加入：

```toml
[module]
  [[module.imports]]
    path = "github.com/yezihack/kong-htop"
```

或使用 Git 子模块：

```bash
git submodule add https://github.com/yezihack/kong-htop.git themes/kong-htop

# 如果需要更新
git submodule update --remote
```

也可以直接克隆：

```bash
git clone https://github.com/yezihack/kong-htop.git themes/kong-htop
```

或者从 [GitHub Releases](https://github.com/yezihack/kong-htop/releases) 下载主题包 `kong-htop-theme-<版本号>.zip`，解压后将 `kong-htop/` 文件夹放入站点的 `themes/kong-htop/` 目录。

#### 3. 复制示例配置和搜索页

```bash
cp themes/kong-htop/exampleSite/hugo.toml ./hugo.toml
mkdir -p content/search
cp themes/kong-htop/content/search/_index.md content/search/_index.md
```

至少修改 `hugo.toml` 中的这些内容：

```toml
baseURL = "https://your-domain.com/"
title = "我的博客"
theme = "kong-htop"

[params]
  author = "你的名字"
  brand = "我的博客"
  description = "博客简介"
```

注意：复制过来的示例配置里写的是 `theme = "../.."`，它只在主题的 `exampleSite/` 目录内有效；放到自己的站点时必须改成 `theme = "kong-htop"`。

#### 4. 创建文章并预览

```bash
hugo new posts/hello-world.md
hugo server
```

打开 <http://localhost:1313> 查看效果。

## 功能介绍

### 页面与导航

- 侧栏：品牌名 / 头像、菜单、社交链接、可选 RSS 图标
- 首页：文章卡片与分页
- 列表页：按年份分组、可折叠
- 分类、标签、系列页面；标签页提供交互式标签可视化视图
- 随机文章与构建期计算的推荐阅读
- 文章目录、悬浮菜单、返回顶部、文章热力图
- 访客浏览器本地收藏（`localStorage`）
- 内置简体中文、English、日本語界面文案；示例站点还包含 7 种语言的文章

### 写作与内容

文章前置元数据示例：

```yaml
---
title: "我的第一篇文章"
date: 2024-01-15
description: "简短摘要"
tags: ["Hugo", "博客"]
categories: ["笔记"]
series: ["入门"]
draft: false
---
```

KaTeX 数学公式：

```markdown
行内公式：$E = mc^2$

块级公式：

$$
\int_{a}^{b} f(x) \, dx
$$
```

在文章正文任意位置插入视频：

```markdown
{{< youtube "https://www.youtube.com/watch?v=aqz-KE-bpKQ" >}}
{{< bilibili "https://www.bilibili.com/video/BV1xx411c7mD" >}}
```

视频 shortcode 支持完整链接、裸 ID，以及 `id`、`start`、`page`、`title`、`autoplay` 等命名参数。完整链接必须加引号；不支持 `b23.tv` 短链；不写 `autoplay=true` 时视频默认暂停，由读者主动播放。

主题还提供标签页、Mermaid 图表和 PlantUML 图表 shortcode，详见 `layouts/shortcodes/`。

## 常用配置

完整带注释的配置见 [`exampleSite/hugo.toml`](exampleSite/hugo.toml)。常用选项如下：

| 配置 | 示例默认值 | 说明 |
| --- | --- | --- |
| `dark_mode` | `true` | 默认进入深色模式 |
| `mainSections` | `["posts"]` | 文章贡献热力图统计的分区 |
| `rss_icon` / `rss_section` | `true` / `"posts"` | 侧栏 RSS 图标 |
| `related_enable` | `true` | 文章末尾显示推荐阅读 |
| `related_count` | `5` | 推荐篇数上限；共享标签 × 2 + 共享分类 × 1 |
| `heatmap_enable` | `true` | 在 `/posts/` 列表页显示文章热力图 |
| `busuanzi_enable` | `false` | 启用不蒜子访问统计 |
| `hideToc` | 未设置 | 设为 `true` 可关闭文章目录脚本 |
| `menu` | 扁平 `{Name, URL}` 数组 | 侧栏菜单 |
| `brand`、`brand_image`、`description`、`favicon` | 见示例配置 | 站点身份与元数据 |

### Araneae 蜘蛛桌宠

默认开启。蜘蛛会在页面上自由巡逻；单击页面后走向鼠标并跟随，鼠标静止 8 秒后恢复巡逻。访客可以点击悬浮菜单上方的按钮隐藏 / 显示蜘蛛，选择保存在 `localStorage` 键 `kong-htop-spider-enabled` 中；隐藏时不会加载 Three.js 模块。

```toml
[params]
  spider_enable = true            # 设为 false 会移除桌宠及开关
  spider_size = 0.5               # 身体大小 0.35 ~ 2.1
  spider_speed = 1.25             # 爬行速度 0.35 ~ 3
  spider_follow_idle_timeout = 8  # 跟随状态下鼠标静止多少秒恢复巡逻
```

投喂奖励默认开启：活跃浏览每满 60 秒掉落一份食物，蜘蛛会吐丝拉回或主动追捕进食并累计次数；达到 3 / 8 / 15 次时只改变外观。HUD 面板支持折叠为胶囊态（状态保存在 `localStorage` 键 `kong-htop.spider.hud.collapsed`），喂食进度保存在 `kong-htop.spider.reward.v1` 中。

```toml
[params]
  spider_reward_enable = true
  spider_reward_interval = 60
```

来源与致谢：[Araneae](https://jaaasonho.github.io/Araneae/)。

## 搜索

示例配置会从首页输出 JSON 索引，`content/search/_index.md` 启用搜索页。搜索使用主题内置的本地 Fuse.js，仅在该页面按需加载。

## 部署

```bash
hugo --minify
```

将生成的 `public/` 目录部署到 GitHub Pages、Netlify、Vercel 或任意静态站点服务器。

## 文档

- [快速入门](GETTING_STARTED.md)
- [文档索引](docs/README.md)
- [配置参考](docs/CONFIGURATION.md)
- [功能与写作指南](docs/FEATURES.md)
- [项目结构与定制](docs/STRUCTURE.md)
- [示例站点配置](exampleSite/hugo.toml)

## 致谢与许可证

- 原始主题：[Poison](https://github.com/lukeorth/poison)，作者 Luke Orth
- 设计灵感：[Hyde](https://github.com/mdo/hyde)
- 桌宠来源：[Araneae](https://jaaasonho.github.io/Araneae/)
- 数学公式渲染：[KaTeX](https://katex.org/)
- 3D 桌宠渲染：[Three.js](https://threejs.org/)
- Hugo 社区：[Hugo](https://gohugo.io/)

本项目使用 [MIT 许可证](LICENSE)。
