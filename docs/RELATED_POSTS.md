# 推荐阅读（Related Posts）

文章正文结束后，主题会根据当前文章的标签与分类，推荐同一分区内的其他文章。计算在 Hugo 构建期完成，不产生运行时请求，也不需要 API 密钥。

## 配置

在站点 `hugo.toml` 的 `[params]` 中：

```toml
# 是否显示推荐阅读，默认 true
related_enable = true

# 最多推荐几篇，默认 5
related_count = 5
```

设为 `related_enable = false` 可完全关闭；关闭后模板不输出任何标记，不需要删除 partial。

## 推荐规则

- 共享一个标签记 **2 分**，共享一个分类记 **1 分**
- 按总分降序排列，同分按发布日期降序
- 只比较同一 section（通常是 `posts`）内的文章，并排除当前文章
- 取前 `related_count` 篇

命中不足时不做额外补数：共享分类的文章本来就参与打分（1 分），会自然排在仅共享标签的文章之后。若既没有共享标签也没有共享分类，整个区块不渲染，正文后直接是系列 / 上一篇下一篇导航。

## 列表与落点

推荐阅读是**紧凑编号清单**，每行显示序号、标题、发布日期与命中的元数据徽章：

- 蓝色徽章：与当前文章共享的**标签**
- 灰色徽章：与当前文章共享的**分类**（若同名标签已显示，不重复输出分类徽章）
- 悬浮或键盘聚焦时整行亮起，右侧出现 ↗

区块位于正文 `.Content` 之后、`post/navigation.html` 之前；原有的系列导航与上一篇下一篇完全保留。导航自带的 `<hr>` 会被 CSS 隐藏，避免两条分隔线叠在一起。

当推荐区块出现时，`.post:has(.related)` 会把导航压薄为两栏细线轨道，并加上「继续阅读」小标题：推荐是清单、上下篇是轨道，共用同一套线条与强调色但形状不同。没有推荐区块的文章保持原导航样式不变。

## 文件清单

| 文件 | 作用 |
|------|------|
| `layouts/partials/post/related.html` | 构建期打分与标记输出 |
| `layouts/_default/single.html` | 在正文后插入推荐区块 |
| `assets/css/related-posts.css` | 编号清单样式与导航节奏（使用主题 CSS 变量） |
| `layouts/partials/head/stylesheets.html` | 将样式加入 CSS bundle |
| `exampleSite/hugo.toml` | 示例配置开关与数量 |

## 权衡

"相关"指共享元数据，而非语义相似度；因此标签质量直接决定推荐质量。选择构建期计算是为了保持静态主题零外部依赖。完整取舍见 [ADR 0002](adr/0002-related-posts-at-build-time.md)，领域术语见 [CONTEXT.md](../CONTEXT.md)。

## 验证

```bash
hugo --source exampleSite --destination /tmp/kong-htop-related-build
```

构建后检查任意文章页是否包含 `class="related"`，以及无共享标签/分类的文章是否没有该区块。
