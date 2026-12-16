# Changelog

All notable changes to the Kong-Htop theme are documented in this file.

## [1.5.2] - 2026-12-16

### Fixes
- Guard `resources.Get` in `layouts/partials/head/meta.html` against external `http(s)://` URLs to prevent Hugo build failures on Windows
- Remove overly broad `ignoreFiles = ["(^|/)_temp(/|$)"]` from `exampleSite/hugo*.toml` that ignored content files under GitHub Actions `${RUNNER_TEMP}`
- Align `exampleSite/content/posts/welcome.md` front matter to use `featuredImage`

## [1.5.1] - 2026-12-16

### Features
- Add `go.mod` to support installing and updating Kong-Htop as a Hugo Module (`github.com/yezihack/kong-htop`)
- Add official one-click GitHub Template starter repository (`yezihack/kong-htop-starter`) with automated GitHub Pages deployment
- Add automated GitHub Actions release workflow (`.github/workflows/release-packages.yml`) producing standalone theme and ready-to-use starter site ZIP packages
- Add Japanese README (`README.ja.md`) and rebuild `docs/` into concise, accurate reference guides

### Fixes & Compatibility
- Fix Hugo 0.140+ / 0.152+ compatibility: scope `.Paginate` to `.IsSection` only in `meta.html`, keep `og:type="article"` on `.IsPage`, fix Go timestamp layout, support `.Site.Config.Services.Disqus.Shortname` alongside legacy `.Site.DisqusShortname`, migrate `.Site.Author` to `params.author`, and update `exampleSite` to `[pagination] pagerSize = 10`
- Fix subpath deployment URLs for fonts, copy icons, favicon, brand image, search index, and search shortcut

### Chores & Packaging
- Shrink release source archive from ~9.0 MB to ~1.8 MB: untrack generated `exampleSite/public/`, remove duplicate/unused KaTeX files, drop legacy `.ttf`/`.woff` fonts in favor of `.woff2`, clean unused `tag-globe.js` / `back_to_top.html` / `favicon.html` and dead CSS, fix `.gitignore`, and add `.gitattributes` `export-ignore`

## [1.5.0] - 2026-12-16

### Features
- Add collapsible floating pill mode for the spider reward HUD with `localStorage` persistence and multilingual labels (`zh` / `en` / `ja`)
- Upgrade spider silk feeding animation to turn posterior spinnerets toward prey, spin silk, reel prey in, and pivot head to eat
- Upgrade `/tags/` page with interactive visualization views (constellation graph, editorial lexicon, and weighted treemap)
- Host Fuse.js locally in the theme for offline-safe search and add a Markdown image render hook with `loading="lazy" decoding="async"`

### Performance
- Load KaTeX CSS and JS on demand only on pages containing math formulas and fix relative KaTeX font paths
- Defer Three.js spider module loading until `window.load` + idle time, replace dynamic timestamp query strings with static versions, and lower WebGL pixel ratio, shadow map, and procedural texture sizes
- Enable Hugo `partialCached` for `spider.html`, `i18n-js.html`, and `head/css.html`

### Fixes
- Fix back-to-top scrolling across both `.content.container` and `window`
- Strip embedded images and empty links from rendered Table of Contents HTML
- Prevent clicks on the spider reward HUD from interrupting long-range chases and remove `featuredImage` output from post header info

## [1.4.0] - 2026-12-14

### Features
- Add spider feeding reward system (timed mosquito drops, pending queue, distance-based feeding behaviors, and growth milestones)
- Enhance tag cloud visuals and post reading experience

## [1.3.0] - 2026-12-14

### Features
- Integrate interactive Araneae 3D spider desktop pet with toggle control and configuration options
- Add build-time related posts section after the post body (scored by shared tags × 2 and categories × 1, configurable via `related_enable` / `related_count`)
- Refine article UI, favorites drawer, heatmap, and multilingual UI text (`zh` / `en` / `ja`)

## [1.2.0] - 2026-12-04

### Features
- Add `youtube` and `bilibili` responsive video embed shortcodes (paused by default)
- Refine page layouts and `.gitignore` rules

## [1.1.0] - 2026-12-04

### Features
- Replace standalone back-to-top button with floating navigation menu
- Improve local JSON search, TOC synchronization, sidebar layout, light mode styling, and multilingual example content

## [1.0.0] - 2025-11-25

### Added
- Initial release of Kong-Htop (built on [Poison](https://github.com/lukeorth/poison) with Hyde inspiration, MIT License)
- Glassmorphism visual design with light/dark theme toggle
- Local JSON search, year-grouped post timeline, random post, table of contents, KaTeX math, tabs, Mermaid/PlantUML shortcodes, code copy buttons, and optional Busuanzi statistics (`busuanzi_enable`, disabled by default)
