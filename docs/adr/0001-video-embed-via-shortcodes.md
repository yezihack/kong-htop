# Video embeds use theme-owned shortcodes

To let authors place YouTube and Bilibili players anywhere in a post's Markdown body, the theme adds `youtube` and `bilibili` shortcodes that emit a responsive 16:9 iframe. We rejected pasting raw `<iframe>` embed code because it requires every consumer site to enable goldmark `unsafe`, which the theme cannot enforce, and it hands markup and failure handling to the platform. We also rejected bare-URL auto-embedding because silently rewriting ordinary links into players is surprising and hard to control. The cost is that authors must learn one shortcode syntax instead of copying platform embed code.

## Considered options

- **Raw embed HTML** — needs `[markup.goldmark.renderer] unsafe = true` on every site; no theme control over styling or invalid input.
- **URL auto-link** — zero syntax for authors, but risks turning ordinary links into players and needs render hooks or content rewriting.
- **Theme shortcodes** (chosen) — explicit, no site config changes, responsive wrapper and clear error placeholders stay in the theme.

## Playback policy

Players do not start on their own. Both shortcodes emit `autoplay=0` in the player URL and leave the `autoplay` permission out of the iframe `allow` list, so a post's videos stay idle until the reader presses play. This also avoids surprising media start when navigating between articles. Authors who explicitly want autoplay pass `autoplay=true` (or `autoplay=1`) to the shortcode; that flips the URL parameter and restores the permission.
