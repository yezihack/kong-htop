# Kong-Htop

[![Hugo](https://img.shields.io/badge/Hugo-0.101.0+-179BD7?style=flat&logo=hugo)](https://gohugo.io)

**[English](./README.md) | [简体中文](./README.cn.md)**

> An elegant and modern Hugo theme featuring glassmorphism design, based on Poison theme.

![screenshot.png](https://raw.githubusercontent.com/yezihack/kong-htop/main/images/screenshot.png)

## ✨ Features

- 🎨 **Glassmorphism Design** - Modern frosted glass UI style
- 🌓 **Dark Mode** - Automatic theme switching with deep adaptation
- 📱 **Fully Responsive** - Perfect on desktop, tablet, and mobile
- 🔍 **Local Search** - Fast full-text search powered by JSON
- 🏷️ **Tag Cloud** - Dynamic tag visualization with hover effects
- 📝 **Timeline View** - Posts organized by year
- 🎲 **Random Posts** - Discover content randomly
- ⚡ **High Performance** - GPU-accelerated animations, optimized CSS
- 📖 **KaTeX Support** - Beautiful math formulas
- 💬 **Code Enhancements** - One-click copy, line numbers
- 🎬 **Video Embeds** - Embed YouTube and Bilibili videos anywhere in a post
- 🔘 **Floating Menu** - Always-available quick navigation and back-to-top button

## 🚀 Quick Start

### 1.2.1. Create site

```sh
hugo new site myblog.cc
```

### 1. Install Theme

```bash
# Add as Git submodule (recommended)
git submodule add https://github.com/yezihack/kong-htop.git themes/kong-htop

# Or clone directly
git clone https://github.com/yezihack/kong-htop.git themes/kong-htop
```

### 2. Configure

Copy the example configuration:

```bash
cp themes/kong-htop/exampleSite/hugo.toml ./
```

Edit `hugo.toml` with your site information:

```toml
baseURL = 'https://your-domain.com/'
title = "Your Blog"
theme = "kong-htop"

[Author]
name = "Your Name"

[params]
    brand = "Your Blog"
    description = "Your blog description"
```

### 3. Create Content

```bash
# Create your first post
hugo new posts/hello-world.md

# Create about page
hugo new about/_index.md
```

### 4. Preview

```bash
hugo server
```

Visit `http://localhost:1313` 🎉

## 📝 Writing Posts

Create posts with:

```bash
hugo new posts/my-post.md
```

Front matter example:

```yaml
---
title: "Post Title"
date: 2024-01-15
description: "Brief description"
tags: ["tag1", "tag2"]
categories: ["category"]
---

Your content here...
```

### Insert a video (3 easy steps)

A player can go anywhere in the article — between paragraphs, in a list, or inside a tab.

1. Copy the full video URL from your browser's address bar.
2. In the article's `.md` file, write one line where the video should appear:

   ```markdown
   {{< youtube "https://www.youtube.com/watch?v=gXT0iZQCYUw" >}}
   ```

   For Bilibili, just change `youtube` to `bilibili`:

   ```markdown
   {{< bilibili "https://www.bilibili.com/video/BV1gj1WzUEVG" >}}
   ```

3. Save the file, run `hugo server`, and the player appears on the page.

Already know the video ID? Skip the URL entirely (no quotes needed):

```markdown
{{< youtube gXT0iZQCYUw >}}
{{< bilibili BV1gj1WzUEVG >}}
```

Common mistakes:
- A full URL must be wrapped in double quotes. Writing `{{< youtube https://... >}}` without quotes breaks the build.
- When using `start` or `page`, pass the video as `id="..."` — Hugo does not allow mixing positional and named parameters.
- `b23.tv` short links are not supported. Open the short link first and copy the expanded URL.

## 🎨 Customization

### Colors

Edit `hugo.toml`:

```toml
[params]
    # Light mode
    link_color = "#268bd2"
    text_color = "#222"
    
    # Dark mode
    link_color_dark = "#268bd2"
    text_color_dark = "#eee"
```

### Menu

```toml
[params]
    menu = [
        {Name = "Home", URL = "/", HasChildren = false},
        {Name = "Posts", URL = "/posts/", Pre = "Recent", HasChildren = true, Limit = 5},
        {Name = "About", URL = "/about/", HasChildren = false},
    ]
```

### Social Links

```toml
[params]
    github_url = "https://github.com/username"
    twitter_url = "https://twitter.com/handle"
```

### Visitor Statistics (Optional)

Enable Busuanzi visitor counting (disabled by default):

```toml
[params]
    busuanzi_enable = true  # Enable page views and visitor statistics
```

## 📁 Project Structure

```
your-site/
├── content/
│   ├── posts/          # Blog posts
│   └── about/          # About page
├── static/
│   └── images/         # Images
├── themes/
│   └── kong-htop/      # This theme
└── hugo.toml           # Configuration
```

## 🌍 Multilingual Support

The example site includes posts in 7 languages:

- 🇬🇧 English, 🇨🇳 Chinese, 🇯🇵 Japanese, 🇰🇷 Korean
- 🇩🇪 German, 🇫🇷 French, 🇪🇸 Spanish

See `exampleSite/content/posts/` for examples.

## 🔧 Advanced Features

### Search Function

Search is automatically enabled. Just create:

```markdown
---
title: "Search"
slug: "search"
outputs: ["html", "json"]
---
```

Save as `content/search/_index.md`.

### Math Formulas

Use KaTeX for math:

```markdown
Inline: $E = mc^2$

Block:
$$
\int_{a}^{b} f(x) dx
$$
```

### Code Blocks

Syntax highlighting with copy button:

````markdown
```go
package main

func main() {
    println("Hello!")
}
```
````

### Video Embeds

See **Insert a video** in the Writing Posts section above for the 3-step walkthrough. Quick reference:

| Goal | Write in the article |
| --- | --- |
| YouTube video | `{{< youtube "full video URL" >}}` |
| Bilibili video | `{{< bilibili "full video URL" >}}` |
| Use a bare ID | `{{< youtube aqz-KE-bpKQ >}}` / `{{< bilibili av170001 >}}` |
| Start at 30 seconds | `{{< youtube id="VIDEO_ID" start=30 >}}` |
| Bilibili part 2 | `{{< bilibili id="VIDEO_ID" page=2 >}}` |

Optional parameters: `title` (player title), `start` (YouTube seconds), `page` (Bilibili part). With named parameters, pass the video as `id=` or `url=` — never mix positional and named parameters.

## 🚢 Deployment

Build your site:

```bash
hugo --minify
```

Deploy the `public/` folder to:
- **GitHub Pages**
- **Netlify**
- **Vercel**
- **Your own server**

## 📖 Documentation

- 📚 [Example Site](exampleSite/) - Live demo configuration
- 🌐 [Multilingual Posts](exampleSite/content/posts/) - 7 language examples
- ⚙️ [Full Configuration](exampleSite/hugo.toml) - All available options

## 🤝 Contributing

Issues and pull requests are welcome!

## 📄 License

MIT License. Based on [Poison](https://github.com/lukeorth/poison) theme.

## 🙏 Credits

- [Poison Theme](https://github.com/lukeorth/poison) by Luke Orth
- [Hyde](https://github.com/mdo/hyde) design inspiration
- Hugo community

## 💬 Support

- 📖 [Hugo Documentation](https://gohugo.io/documentation/)
- 🐛 [GitHub Issues](https://github.com/yezihack/kong-htop/issues)
- 💡 [Discussions](https://github.com/yezihack/kong-htop/discussions)

---

**Created by**: [Yezihack](https://github.com/yezihack)  
**Version**: 1.0.0
