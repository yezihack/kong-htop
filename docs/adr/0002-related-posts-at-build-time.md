# Related posts are scored at build time from tags and categories

To show **Related posts** after a reader finishes a **Post body**, the theme computes recommendations inside the Hugo template: a candidate Post scores 2 points per shared tag and 1 point for a shared category, results sort by score descending with date as the tie-breaker, and the first `related_count` entries are rendered. When similarity matches fall short, Posts from the same category fill the remaining slots; when neither source has a match, the whole block is omitted rather than showing an empty heading. We chose this so a static theme stays free of runtime services, API keys and extra requests — the same discipline already used for the series navigation and previous/next links.

## Considered options

- **LLM or embedding API** — can understand semantics beyond metadata, but a static theme would need a client-side request with an exposed key or a build step with credentials. That adds cost, failure modes and a dependency this project does not have.
- **Client-side scoring from `index.json`** — the search index already carries tags and categories, but it would duplicate data loading, shift a pure presentation concern to the browser, and make recommendations unavailable until JavaScript runs.
- **Build-time template scoring** (chosen) — deterministic, zero runtime cost, consistent with how the theme renders the rest of the post page. The trade-off is that "related" means shared metadata, not semantic similarity, so authors must tag Posts meaningfully.

## Presentation and configuration

Category fallback items are visually distinguished with a neutral category badge, so a reader can tell them apart from tag-based matches. `related_enable` defaults to true to make the feature visible out of the box; sites that dislike metadata-driven recommendations can switch it off without removing template code. Related posts sit between the post body and the series/previous-next navigation, and never replace that navigation.
