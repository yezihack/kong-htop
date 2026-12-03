# Documentation Guide

## 📚 Documentation Structure

The Kong-Htop theme documentation has been reorganized for better clarity and ease of use.

### Root Directory (Quick Access)

**For Most Users - Start Here:**

- **[README.md](../README.md)** - Main documentation (English)
  - Quick start guide
  - Basic configuration
  - Common use cases
  - ~200 lines, easy to read

- **[README.cn.md](../README.cn.md)** - 中文文档
  - 快速开始指南
  - 基础配置
  - 常见用例
  - 约200行，易于阅读

- **[GETTING_STARTED.md](../GETTING_STARTED.md)** - 5-minute quick start for beginners
  - Install, configure, first post, preview
  - Common settings and troubleshooting

- **[CHANGELOG.md](../CHANGELOG.md)** - Version history and updates

- **[LICENSE](../LICENSE)** - GPL-3.0 license

### docs/ Directory (Advanced Topics)

**For Advanced Users and Developers:**

- **[README.md](README.md)** - Documentation index
- **[EXAMPLE_SITE.md](EXAMPLE_SITE.md)** - Detailed example site explanation
- **[MULTILINGUAL_POSTS.md](MULTILINGUAL_POSTS.md)** - Multilingual content setup
- **[SEARCH_PAGE_FIX.md](SEARCH_PAGE_FIX.md)** - Search implementation details
- **[LINKS_UPDATE.md](LINKS_UPDATE.md)** - Link management guidelines
- **[STRUCTURE.md](STRUCTURE.md)** - Complete file structure reference

### exampleSite/ Directory

**Live Example:**

- **[hugo.toml](../exampleSite/hugo.toml)** - Complete configuration example
- **[content/](../exampleSite/content/)** - Example content in 7 languages
- **Run** `hugo server` in this directory to see the theme in action

## 🎯 Documentation Philosophy

### Root README: Focus on Essentials

**What's Included:**
- ✅ Quick start (5 minutes to first site)
- ✅ Basic configuration
- ✅ Common customizations
- ✅ Essential features

**What's Excluded:**
- ❌ Deep technical details
- ❌ File structure internals
- ❌ Troubleshooting edge cases
- ❌ Advanced customization

### docs/: Technical Deep Dives

**What's Included:**
- ✅ Complete file structure
- ✅ Implementation details
- ✅ Troubleshooting guides
- ✅ Advanced features

**Who Needs This:**
- Theme developers
- Advanced customizers
- Contributors
- Troubleshooters

## 📖 Reading Guide

### For New Users

1. Read [Main README](../README.md)
2. Try the Quick Start
3. Preview the [Example Site](../exampleSite/)
4. Done! ✅

### For Customization

1. Read [Main README](../README.md)
2. Check [hugo.toml](../exampleSite/hugo.toml) for options
3. Modify your site's config
4. Test locally
5. Deploy

### For Advanced Topics

1. Read specific docs in `docs/`
2. Refer to [STRUCTURE.md](STRUCTURE.md) for file locations
3. Check [Example Site](EXAMPLE_SITE.md) for implementation details
4. See [Multilingual Posts](MULTILINGUAL_POSTS.md) for i18n

### For Troubleshooting

1. Check [SEARCH_PAGE_FIX.md](SEARCH_PAGE_FIX.md) for search issues
2. Review [LINKS_UPDATE.md](LINKS_UPDATE.md) for link problems
3. See [EXAMPLE_SITE.md](EXAMPLE_SITE.md) for configuration help
4. Open an [issue](https://github.com/yezihack/kong-htop/issues) if stuck

## 🔄 Documentation Updates

### October 28, 2025 - Major Reorganization

**Changes:**
- ✅ Simplified main README (from 400+ to ~200 lines)
- ✅ Created `docs/` directory for technical docs
- ✅ Moved 5 technical documents to `docs/`
- ✅ Added clear navigation in all docs
- ✅ Improved Chinese documentation
- ✅ Better structure for new users

**Goals:**
- Faster onboarding for new users
- Clearer separation of basic vs advanced topics
- Better discoverability of technical details
- Maintained comprehensive documentation

## 🤝 Contributing to Docs

### Adding New Documentation

1. **Basic topics** → Update main README
2. **Technical topics** → Add to `docs/`
3. **Examples** → Add to `exampleSite/`
4. **Changelog** → Update CHANGELOG.md

### Documentation Standards

- **Be concise** - Get to the point quickly
- **Use examples** - Show, don't just tell
- **Add navigation** - Link to related docs
- **Test instructions** - Verify commands work
- **Keep updated** - Update with theme changes

## 📞 Getting Help

### Documentation Issues

If you find:
- Missing information
- Unclear explanations
- Broken links
- Outdated content

Please [open an issue](https://github.com/yezihack/kong-htop/issues) with the label `documentation`.

---

**Documentation Version**: 2.0.0  
**Last Updated**: 2025-10-28  
**Maintainer**: Yezihack


