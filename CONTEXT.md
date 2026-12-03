# Kong-Htop 博客主题

Kong-Htop 是一个用于撰写与展示博客文章的 Hugo 主题。本词汇表记录与文章内容呈现有关的领域语言，不包含实现细节。

## Language

**文章正文（Post body）**：
文章的 Markdown 内容区域，可包含段落、列表、引用与标签页；区别于 front matter 与列表卡片。
_Avoid_: 内容区、文章页

**视频嵌入（Video embed）**：
在文章正文中呈现的、播放源来自站外视频平台的视频播放器。
_Avoid_: 视频代码、视频链接

**站外视频平台（Video platform）**：
提供可被嵌入的播放器的第三方站点；本主题的关注范围是 YouTube 与 Bilibili。
_Avoid_: 视频网站、媒体平台

## Relationships

- 一个**文章正文**可包含零个或多个**视频嵌入**
- 每个**视频嵌入**位于一个**文章正文**中，并引用一个**站外视频平台**上的视频

## Example dialogue

> **开发者**："作者能不能在 front matter 里放一个视频，让列表卡片也显示播放器？"
> **领域专家**："不能。**视频嵌入**只属于**文章正文**；front matter 和列表卡片不在这个范围内。"

## Flagged ambiguities

- "任意地方"最初未定义。已明确为**文章正文**的任意位置，不扩展到 front matter、首页或侧栏。
