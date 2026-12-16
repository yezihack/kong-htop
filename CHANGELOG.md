# Changelog

All notable changes to Kong-Htop theme will be documented in this file.

## 1.5.0 - 2026-12-16

### Features
- Add collapsible floating pill mode for the spider reward HUD with `localStorage` persistence and multilingual labels (zh/en/ja)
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

### Documentation
- Sync English and Chinese README documentation and rebuild `exampleSite` configuration, assets, and public output

## [Unreleased]

### Added
- 💡 Related posts after the article body, scored by shared tags (x2) and categories (x1), with `related_enable` / `related_count` config
- 📖 Related posts documentation, ADR and domain glossary terms

### Improved
- 💡 Related posts now use a compact numbered list with hover affordance, tighter spacing, and a coordinated thin-line prev/next rail

## [1.0.1] - 2025-10-28

### Changed
- 🔧 Busuanzi visitor statistics now optional via `busuanzi_enable` config (disabled by default)
- 📝 Simplified documentation structure with technical docs moved to `docs/` directory
- 🌍 Updated all UI text to English for better international support

### Improved
- 📚 Main README reduced from 400+ to ~200 lines for faster onboarding
- 📖 Added comprehensive documentation navigation guide
- 🎯 Clearer separation of basic and advanced topics

## [1.0.0] - 2025-10-28

### Added
- ✨ Modern glassmorphism design style
- 🌓 Full dark mode support with automatic switching
- 📱 Fully responsive design (mobile, tablet, desktop)
- 🔍 Local search functionality with JSON-based indexing
- 🏷️ Dynamic tag cloud with hover effects
- 📝 Timeline view for posts grouped by year
- 🎲 Random post feature
- 📚 Auto-generated table of contents
- ⚡ GPU-accelerated animations
- 📖 KaTeX support for math formulas
- 💬 Enhanced code blocks with one-click copy
- 🌍 Multilingual example content (7 languages)

### Features
- Custom color schemes for light and dark modes
- Flexible menu configuration
- Social media integration
- RSS feed support
- SEO optimized
- Performance optimized CSS (2800+ lines)
- Customizable sidebar
- Category and tag pages
- Series support for articles
- Article statistics

### Documentation
- 📚 Comprehensive README in English and Chinese
- 🚀 Quick start guide
- 📝 Example site with full configuration
- 🌐 Multilingual post examples
- 🔧 Technical documentation in `docs/` directory

### Based On
- Poison theme by Luke Orth
- Hyde design inspiration

---

## Version Notes

**Version**: 1.0.0  
**Release Date**: 2025-10-28  
**License**: GPL-3.0  
**Minimum Hugo Version**: 0.101.0+

## Links

- [Repository](https://github.com/yezihack/kong-htop)
- [Documentation](README.md)
- [Example Site](exampleSite/)
- [Issues](https://github.com/yezihack/kong-htop/issues)
