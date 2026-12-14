# 1. Kong-Htop

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![Hugo](https://img.shields.io/badge/Hugo-0.101.0+-179BD7?style=flat&logo=hugo)](https://gohugo.io)

**[English](./README.md) | [简体中文](./README.cn.md)**

> 一个优雅现代的 Hugo 主题，采用毛玻璃设计，基于 Poison 主题深度定制。

![Kong-Htop Theme](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20251022154715.png)

## 1.1. ✨ 特性

- 🎨 **毛玻璃设计** - 现代化的玻璃质感 UI 风格
- 🌓 **深色模式** - 自动切换主题，深度适配
- 📱 **完全响应式** - 完美支持桌面、平板、手机
- 🔍 **本地搜索** - 快速全文搜索，基于 JSON
- 🏷️ **标签云** - 动态标签可视化，悬停效果
- 📝 **时间线视图** - 按年份组织文章
- 🎲 **随机文章** - 随机发现内容
- 💡 **推荐阅读** - 文章末尾按标签与分类相似度推荐
- ⚡ **高性能** - GPU 加速动画，优化的 CSS
- 📖 **KaTeX 支持** - 精美的数学公式
- 💬 **代码增强** - 一键复制，行号显示
- 🎬 **视频嵌入** - 在文章任意位置插入 YouTube / Bilibili 视频
- 🔘 **悬浮菜单** - 常驻快捷导航与返回顶部按钮

## 1.2. 🚀 快速开始

### 1.2.1. 创建站点

```sh
hugo new site myblog.cc
```

### 1.2.2. 安装主题

```bash
# 作为 Git 子模块添加（推荐）
git submodule add https://github.com/yezihack/kong-htop.git myblog.cc/themes/kong-htop

# 或直接克隆
git clone https://github.com/yezihack/kong-htop.git myblog.cc/themes/kong-htop
```

### 1.2.3. 配置

复制示例配置：

```bash
cp myblog.cc/themes/kong-htop/exampleSite/hugo.toml ./
```

编辑 `hugo.toml`，填写您的站点信息：

```toml
baseURL = 'https://your-domain.com/'
title = "您的博客"
theme = "kong-htop"

[Author]
name = "您的名字"

[params]
    brand = "您的博客"
    description = "博客描述"
```

### 1.2.4. 创建内容

```bash
# 创建第一篇文章
hugo new posts/hello-world.md

# 创建关于页面
hugo new about/_index.md
```

### 1.2.5. 预览

```bash
hugo server
```

访问 `http://localhost:1313` 🎉

## 1.3. 📝 撰写文章

创建文章：

```bash
hugo new posts/my-post.md
```

前置元数据示例：

```yaml
---
title: "文章标题"
date: 2024-01-15
description: "简短描述"
tags: ["标签1", "标签2"]
categories: ["分类"]
---

您的内容...
```

### 1.3.1. 插入视频（3 步搞定）

播放器可以放在文章的任何位置——段落之间、列表里、标签页里都可以。视频默认不会自动播放，需要读者自己点播放；作者可以用 `autoplay=true` 主动开启（见下方「视频嵌入」）。

1. 打开视频页面，复制浏览器地址栏里的完整链接。
2. 在文章的 `.md` 文件里，想让视频出现的位置写一行：

   ```markdown
   {{< youtube "https://www.youtube.com/watch?v=aqz-KE-bpKQ" >}}
   ```

   B 站视频只需把 `youtube` 换成 `bilibili`：

   ```markdown
   {{< bilibili "https://www.bilibili.com/video/BV1xx411c7mD" >}}
   ```

3. 保存文件，运行 `hugo server`，页面上就会出现播放器。

已经知道视频 ID？可以不用复制完整链接（不用加引号）：

```markdown
{{< youtube gXT0iZQCYUw >}}
{{< bilibili BV1gj1WzUEVG >}}
```

新手常踩的坑：
- 完整链接必须用英文双引号包起来；写成 `{{< youtube https://... >}}` 会导致构建失败。
- 要加 `start` / `page` 参数时，视频要写成 `id="..."`，不能和位置参数混用。
- 不支持 `b23.tv` 短链，请先打开短链再复制展开后的完整地址。

## 1.4. 🎨 自定义

### 1.4.1. 颜色

编辑 `hugo.toml`：

```toml
[params]
    # 浅色模式
    link_color = "#268bd2"
    text_color = "#222"
    
    # 深色模式
    link_color_dark = "#268bd2"
    text_color_dark = "#eee"
```

### 1.4.2. 菜单

```toml
[params]
    menu = [
        {Name = "首页", URL = "/", HasChildren = false},
        {Name = "文章", URL = "/posts/", Pre = "最新", HasChildren = true, Limit = 5},
        {Name = "关于", URL = "/about/", HasChildren = false},
    ]
```

### 1.4.3. 社交链接

```toml
[params]
    github_url = "https://github.com/username"
    twitter_url = "https://twitter.com/handle"
```

### 1.4.4. 访客统计（可选）

启用不蒜子访客统计（默认关闭）：

```toml
[params]
    busuanzi_enable = true  # 启用页面访问量和访客数统计
```

### 1.4.5. 蜘蛛桌宠（默认开启）

页面上会出现一只 3D 蜘蛛：默认自由巡逻；单击页面空白处它会走向鼠标位置并持续跟随，鼠标静止 8 秒后恢复自由巡逻。

访问者可以点击页面右下角（悬浮菜单上方）的蜘蛛图标按钮自行隐藏/显示蜘蛛，选择会保存在浏览器本地（`localStorage` 键 `kong-htop-spider-enabled`），跨页面生效。隐藏时不会加载 Three.js 模块，也不占用渲染资源。

```toml
[params]
    spider_enable = false            # 站点级关闭：移除蜘蛛及开关，不向访问者提供该按钮
    spider_size = 0.5                # 身体大小（0.35 ~ 2.1），默认 0.5
    spider_speed = 1.25              # 爬行速度（0.35 ~ 3），默认 1.25
    spider_follow_idle_timeout = 8   # 跟随状态下鼠标静止多少秒恢复巡逻，默认 8
```

### 1.4.6. 浏览奖励（蜘蛛喂食）

默认开启。访问者活跃浏览（页面可见且有交互）每满 60 秒，页面会掉落一只食物（🪲）；点击食物，蜘蛛爬过去吃掉并累计投喂次数。累计 3/8/15 次后蜘蛛依次进化为「成蛛 / 亮壳 / 金纹」——仅改变配色与眼睛光效等外观，**不影响步态与物理**。

时长在后台标签页暂停；访问者隐藏蜘蛛时长仍继续累计，下次显示时补发食物。奖励进度存于浏览器 `localStorage`（键 `kong-htop.spider.reward.v1`），跨会话保留。

```toml
[params]
    spider_reward_enable = false     # 关闭奖励
    spider_reward_interval = 60      # 每多少秒掉落一份食物，默认 60
```

## 1.5. 📁 项目结构

```
your-site/
├── content/
│   ├── posts/          # 博客文章
│   └── about/          # 关于页面
├── static/
│   └── images/         # 图片
├── themes/
│   └── kong-htop/      # 本主题
└── hugo.toml           # 配置文件
```

## 1.6. 🌍 多语言支持

示例站点包含 7 种语言的文章：

- 🇬🇧 英语, 🇨🇳 中文, 🇯🇵 日语, 🇰🇷 韩语
- 🇩🇪 德语, 🇫🇷 法语, 🇪🇸 西班牙语

查看 `exampleSite/content/posts/` 获取示例。

## 1.7. 🔧 高级功能

### 1.7.1. 搜索功能

搜索自动启用。只需创建：

```markdown
---
title: "搜索"
slug: "search"
outputs: ["html", "json"]
---
```

保存为 `content/search/_index.md`。

### 1.7.2. 数学公式

使用 KaTeX 渲染数学公式:

```markdown
行内: $E = mc^2$

块级:
$$
\int_{a}^{b} f(x) dx
$$
```

### 1.7.3. 代码块

语法高亮带复制按钮：

````markdown
```go
package main

func main() {
    println("你好！")
}
```
````

### 1.7.4. 视频嵌入

新手请先看上面「撰写文章 → 插入视频」的 3 步教程。这里是用法速查表：

| 想做的事 | 在文章里写 |
| --- | --- |
| 插入 YouTube 视频 | `{{< youtube "完整视频链接" >}}` |
| 插入 B 站视频 | `{{< bilibili "完整视频链接" >}}` |
| 只用视频 ID | `{{< youtube aqz-KE-bpKQ >}}` / `{{< bilibili av170001 >}}` |
| 从 30 秒开始播放 | `{{< youtube id="视频ID" start=30 >}}` |
| 播放 B 站第 2 P | `{{< bilibili id="视频ID" page=2 >}}` |
| 允许自动播放（默认关闭） | `{{< youtube id="视频ID" autoplay=true >}}` |

可选参数：`title`（播放器标题）、`start`（YouTube 起始秒数）、`page`（B 站分 P）、`autoplay`（写 `true` 或 `1` 才允许自动播放；不写则视频保持暂停，直到读者点击播放）。使用命名参数时，视频必须用 `id=` 或 `url=` 传入，不要与位置参数混用。

## 1.8. 🚢 部署

构建站点：

```bash
hugo --minify
```

将 `public/` 文件夹部署到：
- **GitHub Pages**
- **Netlify**
- **Vercel**
- **您的服务器**

## 1.9. 📖 文档

- 📚 [示例站点](exampleSite/) - 实时演示配置
- 🌐 [多语言文章](exampleSite/content/posts/) - 7 种语言示例
- ⚙️ [完整配置](exampleSite/hugo.toml) - 所有可用选项
- 💡 [推荐阅读](docs/RELATED_POSTS.md) - 相似度规则与配置

## 1.10. 🤝 贡献

欢迎提交问题和拉取请求！

## 1.11. 📄 许可证

GPL-3.0 许可证。基于 [Poison](https://github.com/lukeorth/poison) 主题。

## 1.12. 🙏 致谢

- [Poison 主题](https://github.com/lukeorth/poison) 作者 Luke Orth
- [Hyde](https://github.com/mdo/hyde) 设计灵感
- Hugo 社区

## 1.13. 💬 支持

- 📖 [Hugo 文档](https://gohugo.io/documentation/)
- 🐛 [GitHub Issues](https://github.com/yezihack/kong-htop/issues)
- 💡 [讨论区](https://github.com/yezihack/kong-htop/discussions)

---

**创建者**: [Yezihack](https://github.com/yezihack)  
**版本**: 1.0.0
