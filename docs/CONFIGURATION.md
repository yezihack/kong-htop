# 配置参考

完整可运行的示例配置见 [`exampleSite/hugo.toml`](../exampleSite/hugo.toml)（中文默认）和 [`exampleSite/hugo-en.toml`](../exampleSite/hugo-en.toml)（英文默认）。将示例配置复制到你自己的站点根目录后，**必须**把 `theme = "../.."` 改为 `theme = "kong-htop"`。

## 1. 站点基础与输出

```toml
baseURL = "https://your-domain.com/"
languageCode = "zh-CN"
defaultContentLanguage = "zh"
title = "我的博客"
theme = "kong-htop"
pluralizelisttitles = false

[pagination]
  pagerSize = 10

[taxonomies]
  series = "series"
  tags = "tags"
  categories = "categories"

[outputs]
  home = ["HTML", "RSS", "JSON"]   # JSON 用于本地搜索与随机文章
  section = ["HTML"]
  page = ["HTML"]
```

## 2. 核心参数 `[params]`

| 参数 | 默认值 / 示例 | 说明 |
| --- | --- | --- |
| `author` | `"你的名字"` | 页脚版权与页面作者信息（留空时回退至 `brand` / `title`） |
| `brand` | `"我的博客"` | 侧边栏与首页显示的品牌名称 |
| `brand_image` | `"/images/logo.png"` | 侧边栏头像路径；留空时仅显示文字 |
| `description` | `""` | 侧边栏简介与首页 `<meta name="description">` |
| `favicon` | `"/favicon.png"` | 浏览器标签页图标及结构化数据发布者图标 |
| `og_image` | `""` | 默认社交分享图（通过 Hugo `resources.Get` 从 `assets/` 读取） |
| `dark_mode` | `false` | `true` 时默认进入深色主题（访客手动切换后记录在 `localStorage.theme`） |
| `layoutReverse` | `false` | `true` 时反转侧边栏与正文位置 |
| `front_page_content` | `["posts"]` | 首页文章卡片列表包含的分区 |
| `mainSections` | `["posts"]` | 热力图统计使用的文章分区 |
| `hideToc` | `false` | `true` 时不加载文章目录脚本 |
| `heatmap_enable` | `true` | 是否在 `/posts/` 列表页显示文章贡献热力图 |
| `related_enable` | `true` | 是否在文章正文后显示推荐阅读 |
| `related_count` | `5` | 推荐阅读最多显示篇数 |
| `rss_icon` | `false` | `true` 时在侧边栏显示 RSS 图标 |
| `rss_section` | `"posts"` | RSS 链接分区，最终路径为 `/<rss_section>/index.xml` |

## 3. 侧边栏菜单与社交链接

侧边栏菜单使用扁平 `{Name, URL}` 数组（按模板 [menu.html](../layouts/partials/sidebar/menu.html) 渲染，不包含子菜单）：

```toml
[params]
  menu = [
    { Name = "主页", URL = "/" },
    { Name = "列表", URL = "/posts/" },
    { Name = "分类", URL = "/categories/" },
    { Name = "标签", URL = "/tags/" },
    { Name = "关于", URL = "/about/" },
  ]
```

支持的社交链接字段（填写即显示，不填自动隐藏）：

`github_url`、`gitlab_url`、`twitter_url`、`linkedin_url`、`instagram_url`、`facebook_url`、`youtube_url`、`telegram_url`、`discord_url`、`mastodon_url`、`matrix_url`、`flickr_url`、`tryhackme_url`、`xmpp_url`、`email_url`（如 `"mailto:you@example.com"`）。

## 4. 蜘蛛桌宠陪伴

默认启用；`spider_enable = false` 会完全移除桌宠、脚本与悬浮开关。

```toml
[params]
  spider_enable = true            # 启用蜘蛛桌宠
  spider_size = 0.5               # 体型比例（0.35 ~ 2.1）
  spider_speed = 1.25             # 爬行速度（0.35 ~ 3）
  spider_follow_idle_timeout = 8  # 点击跟随结束后恢复巡逻的静置秒数
  spider_reward_enable = true     # 启用蚊子掉落与投喂成长
  spider_reward_interval = 60     # 活跃浏览每满多少秒掉落一只蚊子
```

## 5. 配色自定义

在 `[params]` 中可分别覆写侧栏、浅色模式与深色模式的 CSS 变量（完整默认值见 [css.html](../layouts/partials/head/css.html)）：

- **侧边栏**：`sidebar_bg_color`、`sidebar_img_border_color`、`sidebar_p_color`、`sidebar_h1_color`、`sidebar_a_color`、`sidebar_socials_color`、`moon_sun_color`、`moon_sun_background_color`
- **浅色模式**：`text_color`、`content_bg_color`、`post_title_color`、`list_color`、`link_color`、`date_color`、`table_border_color`、`table_stripe_color`、`code_color`、`code_background_color`
- **深色模式**：上述键名加 `_dark` 后缀（如 `text_color_dark`、`content_bg_color_dark`、`link_color_dark` 等）

## 6. 访问统计与分析（默认全部关闭）

```toml
[params]
  # 不蒜子访问统计（侧栏总 PV/UV + 文章页阅读量，外部脚本来自 busuanzi.ibruce.info）
  busuanzi_enable = false

  # 百度统计
  # baidu_analytics = "你的百度统计ID"

  # Plausible Analytics
  # plausible = true
  # plausible_domain = "your-domain.com"
  # plausible_script = "https://plausible.io/js/script.js"
```

Google Analytics 使用 Hugo 内置模板（仅生产构建生效），可在站点配置中按 Hugo 官方方式设置 `googleAnalytics` / `[services.googleAnalytics]`。

## 7. 评论系统（可选）

主题在文章底部支持 **Remark42** 或 **Disqus**（优先 Remark42，详见 [comments.html](../layouts/partials/post/comments.html)）：

```toml
# 选项 A：Remark42
[params]
  remark42 = true
  remark42_host = "https://comments.your-domain.com"
  remark42_site_id = "your-site-id"

# 选项 B：Disqus（Hugo 0.120+ 推荐写法；旧版可使用顶层 disqusShortname）
# [services.disqus]
#   shortname = "your-disqus-shortname"
```

## 8. 多语言界面机制

主题内置 **简体中文 (`zh`)**、**English (`en`)**、**日本語 (`ja`)** 三套界面文案，由两部分协同工作：

1. **构建期模板翻译**：`i18n/{zh,en,ja}.toml`，供 Hugo 模板 `T "..."` 调用。
2. **浏览器语言自动适配**：`data/i18n/{zh,en,ja}.toml` 由 [i18n-js.html](../layouts/partials/i18n-js.html) 注入前端，按访客浏览器 `navigator.languages` 自动切换界面文案，无需为不同界面语言复制文章。

在 `hugo.toml` 中通过 `[languages.zh]`、`[languages.en]`、`[languages.ja]` 控制要生成的语言版本，并由 `defaultContentLanguage` 决定根路径默认语言。

## 9. 本地预览示例站点

```bash
cd exampleSite
hugo server
```

示例站点包含多篇不同语言的示例文章与完整配置演示，构建产物（`public/`）已被 `.gitignore` 忽略，不会进入版本库。
