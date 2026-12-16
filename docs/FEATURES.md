# 功能与写作指南

本文档说明 Kong-Htop 的文章写作增强、站内功能及其工作原理。相关术语定义见 [CONTEXT.md](../CONTEXT.md)。

## 1. 文章 Front Matter

```yaml
---
title: "文章标题"
date: 2026-01-15
description: "文章摘要（用于 SEO 描述）"
tags: ["Hugo", "博客"]
categories: ["教程"]
series: ["入门指南"]
featuredImage: "/images/cover.png"   # 首页文章卡片右侧封面图
math: false                          # 通常自动检测；特殊公式可手动设为 true
draft: false
---
```

- `featuredImage`：仅用于首页卡片封面展示（[index.html](../layouts/index.html)），文章详情页标题区不重复渲染。
- `image`：可选，用于社交分享 `og:image`（读取页面 Bundle 资源或 `assets/`）。
- Markdown 正文中的图片通过 [render-image.html](../layouts/_default/_markup/render-image.html) 自动添加 `loading="lazy" decoding="async"`。

## 2. 本地全文搜索与随机文章

搜索和侧栏「随机文章」均基于 Hugo 构建期生成的 `/index.json`，使用本地内置的 `Fuse.js`（[fuse.min.js](../assets/js/lib/fuse.min.js)），仅在搜索页按需加载。

启用条件（缺一不可）：

1. `hugo.toml` 中首页输出包含 `JSON`：
   ```toml
   [outputs]
     home = ["HTML", "RSS", "JSON"]
   ```
2. 站点中存在 `content/search/_index.md`（可直接从主题复制 `themes/kong-htop/content/search/_index.md`）。

搜索页快捷键：全局按 `Ctrl+K` 或 `/` 可快速跳转并聚焦搜索框。若访问 `/search/` 出现 404，优先检查上述两项是否配置到位。

## 3. 推荐阅读（Related Posts）

文章正文结束后，主题在 Hugo 构建期自动计算同分区内的相关文章，零运行时请求、无需外部 API（设计取舍见 [ADR 0002](adr/0002-related-posts-at-build-time.md)）。

- **配置**：`related_enable = true`（默认）、`related_count = 5`（默认）。设为 `false` 时模板不输出任何标记。
- **打分规则**：共享 1 个标签记 **2 分**，共享 1 个分类记 **1 分**；按总分降序排列，同分按发布日期降序；仅比较同一 section 内的文章并排除当前文章。
- **渲染细节**：无任何标签或分类交集时整块隐藏；命中项以紧凑编号清单展示在正文之后、系列与上下篇导航之前，蓝色徽章表示共享标签、灰色徽章表示共享分类。

## 4. 交互式标签页、热力图与本地收藏

- **交互式标签页 (`/tags/`)**：由 [terms.html](../layouts/tags/terms.html)、[tags-prototype.css](../assets/css/tags-prototype.css) 与 [tags-prototype.js](../assets/js/tags-prototype.js) 驱动，支持多种标签可视化视图；无 JS 时自动降级为平面标签云。
- **文章贡献热力图 (`/posts/`)**：位于文章归档列表底部（[list.html](../layouts/posts/list.html)），按年统计 `mainSections` 内文章发布频次，可通过 `heatmap_enable = false` 关闭。
- **文章收藏**：文章目录下方提供收藏按钮与收藏列表抽屉，数据保存在访客浏览器 `localStorage` 中，不依赖后端。
- **目录与返回顶部**：文章右侧目录会自动剔除标题中嵌入的图片和空链接；目录下方与右下角悬浮菜单均提供平滑返回顶部。

## 5. 数学公式（KaTeX）

KaTeX 样式、脚本与 `.woff2` 字体全部内置在主题中，**按需加载**：仅当文章 front matter 设置 `math: true` 或正文包含 `$...$` / `$$...$$` 时才会引入 KaTeX 资源（[stylesheets.html](../layouts/partials/head/stylesheets.html)、[scripts.html](../layouts/partials/head/scripts.html)）。

```markdown
行内公式：$E = mc^2$

块级公式：

$$
\int_{a}^{b} f(x)\,dx
$$
```

## 6. 写作短代码（Shortcodes）

### 视频嵌入（YouTube / Bilibili）

可在文章正文任意位置插入 16:9 响应式播放器，默认不自动播放（设计决策见 [ADR 0001](adr/0001-video-embed-via-shortcodes.md)）：

```markdown
{{< youtube "https://www.youtube.com/watch?v=aqz-KE-bpKQ" >}}
{{< youtube id="aqz-KE-bpKQ" start="30" title="演示视频" >}}

{{< bilibili "https://www.bilibili.com/video/BV1xx411c7mD" >}}
{{< bilibili id="BV1xx411c7mD" page="2" autoplay="false" >}}
```

- 完整 URL 必须加引号；也支持裸视频 ID（YouTube 11 位 ID、Bilibili `BV...` / `av...`）。
- 不支持 `b23.tv` 短链（构建期无法解析跳转）。
- 仅传入 `autoplay="true"` 或 `autoplay="1"` 时才允许自动播放。

### 标签页（Tabs）

```markdown
{{< tabs tabTotal="2" >}}
{{< tab tabName="macOS" >}}
`brew install hugo`
{{< /tab >}}
{{< tab tabName="Windows" >}}
`winget install Hugo.Hugo.Extended`
{{< /tab >}}
{{< /tabs >}}
```

### Mermaid 与 PlantUML 图表

```markdown
{{< mermaid >}}
graph LR
  A[Markdown] --> B[Hugo] --> C[Static Site]
{{< /mermaid >}}

{{< plantuml id="demo" >}}
Alice -> Bob: Hello
{{< /plantuml >}}
```

> 注：PlantUML 短代码会将编码后的图表文本请求 `plantuml.com` 渲染为图片；Mermaid 脚本为本地按需加载。

## 7. 蜘蛛桌宠陪伴（Araneae）

基于 [Araneae](https://jaaasonho.github.io/Araneae/) 集成，使用本地 `Three.js` 模块（在 `window.load` 空闲后延迟加载；若访客点击悬浮开关隐藏桌宠，则不加载 Three.js）。

- **巡逻与跟随**：默认自由巡逻，点击页面任意非控件处后走向点击点并跟随，鼠标静止达到 `spider_follow_idle_timeout` 秒后恢复巡逻。
- **蚊子掉落与投喂**：活跃浏览每隔 `spider_reward_interval` 秒生成一只蚊子加入待吃队列，也可点击 HUD 手动投喂；按距离分档采用面前进食、原地吐丝进食或远距追捕进食，累计进食达 3 / 8 / 15 次时触发外观变化。
- **状态持久化**：显隐状态保存在 `localStorage["kong-htop-spider-enabled"]`，HUD 折叠状态保存在 `localStorage["kong-htop.spider.hud.collapsed"]`，喂食进度保存在 `localStorage["kong-htop.spider.reward.v1"]`。
