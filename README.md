# Kong-Htop

[![Hugo 0.101.0+](https://img.shields.io/badge/Hugo-0.101.0+-179BD7?style=flat&logo=hugo)](https://gohugo.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**English** | [简体中文](./README.cn.md) | [日本語](./README.ja.md)

> Kong-Htop is a clean, glassmorphism-inspired Hugo theme for personal blogs. It is built on the [Poison](https://github.com/lukeorth/poison) theme and adds reading-focused layouts, local search, article enhancements, multilingual UI text, and an interactive spider desktop pet.

![20261216154222](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261216154222.png)

> **Desktop pet source:** the spider desktop pet integrated in this theme comes from [Araneae](https://jaaasonho.github.io/Araneae/). Thanks to the original author. Kong-Htop adds page-level controls, theme styling, configuration switches, and optional feeding rewards around that source.

## Why Kong-Htop

- **Static and self-contained as a site:** content is written in Markdown, Hugo generates `public/`, and no database or backend service is required.
- **Reading first:** sidebar navigation, card-based home page, year-grouped post lists, table of contents, related posts, and a calm light/dark visual style.
- **Rich interaction without leaving the page:** local JSON search, interactive tag visualizations, random posts, post heatmap, browser-local favorites, floating menu, and back-to-top.
- **Writing enhancements out of the box:** on-demand local KaTeX assets, lazy-loaded Markdown images, code copy buttons, tabs, Mermaid and PlantUML shortcodes, and YouTube / Bilibili embeds.
- **A theme that can be tuned down:** the spider pet, rewards, heatmap, related posts, busuanzi statistics, and table of contents can all be configured or disabled.

## Requirements

- Hugo **0.101.0 or newer**
- Git (only needed if you install the theme as a submodule or clone it)
- No npm or frontend build toolchain is required

KaTeX, Fuse.js, fonts, and the spider's Three.js module are all stored locally in the theme. Video embeds and optional statistics load from their own providers.

## Quick start

### Option A: One-click GitHub Template (recommended — zero local setup)

Use the official starter template repository [**kong-htop-starter**](https://github.com/yezihack/kong-htop-starter) (powered by Hugo Modules + GitHub Actions):

1. Open [yezihack/kong-htop-starter](https://github.com/yezihack/kong-htop-starter) and click **Use this template → Create a new repository**.
2. In your new repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Edit `hugo.toml` and write posts under `content/posts/` — every push automatically builds and publishes your blog to GitHub Pages.

### Option B: Download the complete starter site ZIP

Every [GitHub Release](https://github.com/yezihack/kong-htop/releases) automatically publishes two ready-to-download ZIP packages (along with `SHA256SUMS.txt`):

| Package | Contents | Best for |
| --- | --- | --- |
| `kong-htop-site-<version>.zip` | Complete Hugo website with the theme pre-installed in `themes/kong-htop/`, configured `hugo.toml`, search page, and sample posts | Starting a new blog locally right away (no Git required) |
| `kong-htop-theme-<version>.zip` | Standalone `kong-htop/` theme folder | Adding or updating the theme in an existing Hugo site without Git |

1. Download `kong-htop-site-<version>.zip` from [GitHub Releases](https://github.com/yezihack/kong-htop/releases) and extract it.
2. Start the local preview server:

```bash
cd kong-htop-site
hugo server
```

3. Open <http://localhost:1313>.
4. Edit `hugo.toml` (`baseURL`, `title`, `author`, `brand`, `description`) and replace the sample posts under `content/posts/`.

### Option C: Install the theme into a Hugo site

If you already have a Hugo site, start at step 2.

#### 1. Create a site

```bash
hugo new site myblog
cd myblog
git init
```

#### 2. Install the theme

With Hugo Modules (requires Go, easy one-command upgrades):

```bash
hugo mod init github.com/<your-name>/<your-repo>
```

Add to `hugo.toml`:

```toml
[module]
  [[module.imports]]
    path = "github.com/yezihack/kong-htop"
```

Or with Git submodule:

```bash
git submodule add https://github.com/yezihack/kong-htop.git themes/kong-htop
```

Or clone directly:

```bash
git clone https://github.com/yezihack/kong-htop.git themes/kong-htop
```

Or download `kong-htop-theme-<version>.zip` from [GitHub Releases](https://github.com/yezihack/kong-htop/releases) and extract the `kong-htop/` folder into `themes/kong-htop/`.

#### 3. Copy the example configuration and search page

```bash
cp themes/kong-htop/exampleSite/hugo.toml ./hugo.toml
mkdir -p content/search
cp themes/kong-htop/content/search/_index.md content/search/_index.md
```

Edit `hugo.toml` at least as follows:

```toml
baseURL = "https://your-domain.com/"
title = "Your Blog"
theme = "kong-htop"

[params]
  author = "Your Name"
  brand = "Your Blog"
  description = "A short description of your blog"
```

Important: the copied example file contains `theme = "../.."`, which only works inside `exampleSite/`. In your own site it must be `theme = "kong-htop"`.

#### 4. Create a post and preview

```bash
hugo new posts/hello-world.md
hugo server
```

Open <http://localhost:1313>.

## Features

### Pages and navigation

- Sidebar with brand image, menu, social links, and optional RSS icon
- Home page with post cards and pagination
- Post lists grouped by year with collapsible sections
- Category, tag, and series taxonomies; interactive tag visualization views on the tag terms page
- Random post discovery and build-time related posts
- Table of contents, floating menu, back-to-top, and post heatmap
- Favorites stored in the visitor's browser via `localStorage`
- Built-in Simplified Chinese, English, and Japanese UI text; the example site also includes posts in seven languages

### Writing and content

Front matter example:

```yaml
---
title: "My first post"
date: 2024-01-15
description: "A short summary"
tags: ["Hugo", "blog"]
categories: ["Notes"]
series: ["Getting started"]
draft: false
---
```

KaTeX math:

```markdown
Inline: $E = mc^2$

Block:

$$
\int_{a}^{b} f(x) \, dx
$$
```

Videos can be placed anywhere in the post body:

```markdown
{{< youtube "https://www.youtube.com/watch?v=aqz-KE-bpKQ" >}}
{{< bilibili "https://www.bilibili.com/video/BV1xx411c7mD" >}}
```

Video shortcodes accept a full URL, a bare ID, or named parameters such as `id`, `start`, `page`, `title`, and `autoplay`. Full URLs must be quoted. `b23.tv` short links are not supported. Videos stay paused unless `autoplay=true` is set.

Tabs, Mermaid diagrams, and PlantUML diagrams are also available as shortcodes; see `layouts/shortcodes/`.

## Configuration highlights

The complete, commented configuration is [`exampleSite/hugo.toml`](exampleSite/hugo.toml). Common options:

| Option | Default in example | Purpose |
| --- | --- | --- |
| `dark_mode` | `true` | Start the site in dark mode |
| `mainSections` | `["posts"]` | Sections counted by the post heatmap |
| `rss_icon` / `rss_section` | `true` / `"posts"` | RSS link in the sidebar |
| `related_enable` | `true` | Show related posts after the article |
| `related_count` | `5` | Maximum related posts; score is shared tags × 2 + shared categories × 1 |
| `heatmap_enable` | `true` | Show the post heatmap on the `/posts/` list page |
| `busuanzi_enable` | `false` | Enable Busuanzi visitor statistics |
| `hideToc` | unset | Set to `true` to disable the table-of-contents script |
| `menu` | flat `{Name, URL}` list | Sidebar navigation |
| `brand`, `brand_image`, `description`, `favicon` | see example | Site identity and metadata |

### Araneae spider desktop pet

Enabled by default. The spider patrols the page; a click makes it walk to the pointer and follow it, and it resumes patrol after the pointer has been idle for 8 seconds. Visitors can hide or show it with the button above the floating menu; the choice is stored in `localStorage` under `kong-htop-spider-enabled`. When hidden, the Three.js module is not loaded.

```toml
[params]
  spider_enable = true            # false removes the pet and its toggle
  spider_size = 0.5               # 0.35 - 2.1
  spider_speed = 1.25             # 0.35 - 3
  spider_follow_idle_timeout = 8  # seconds before resuming patrol
```

Feeding rewards are enabled by default: during active browsing, a food item drops every 60 seconds; the spider spins silk or chases to eat it and increments the count. At 3 / 8 / 15 feeds the spider changes appearance only. The HUD panel can be collapsed into a compact floating pill (saved in `localStorage` under `kong-htop.spider.hud.collapsed`), and feeding progress is stored under `kong-htop.spider.reward.v1`.

```toml
[params]
  spider_reward_enable = true
  spider_reward_interval = 60
```

Source and credit: [Araneae](https://jaaasonho.github.io/Araneae/).

## Search

The example configuration outputs a JSON index from the home page, and `content/search/_index.md` enables the search page. Search is powered by locally hosted Fuse.js, loaded only on that page.

## Deployment

```bash
hugo --minify
```

Deploy the generated `public/` directory to GitHub Pages, Netlify, Vercel, or any static web server.

## Documentation

- [Getting started](GETTING_STARTED.md)
- [Documentation index](docs/README.md)
- [Configuration reference](docs/CONFIGURATION.md)
- [Features & writing guide](docs/FEATURES.md)
- [Project structure & customization](docs/STRUCTURE.md)
- [Example site configuration](exampleSite/hugo.toml)

## Credits and license

- Original theme: [Poison](https://github.com/lukeorth/poison) by Luke Orth
- Design inspiration: [Hyde](https://github.com/mdo/hyde)
- Desktop pet source: [Araneae](https://jaaasonho.github.io/Araneae/)
- Math rendering: [KaTeX](https://katex.org/)
- 3D pet rendering: [Three.js](https://threejs.org/)
- Hugo community

Released under the [MIT License](LICENSE).
