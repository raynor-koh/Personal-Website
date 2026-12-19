# Publishing an article

Create `src/content/blog/my-article.mdx`. The filename sets the public URL, here `/blog/my-article/`. Start with a draft.

```mdx
---
title: "Article title"
description: "A short summary for the writing list and RSS feed."
publishedAt: 2026-01-01
tags: [Web, Astro]
draft: true
---

Start with the question the article answers.

## First section

Add the article body here.
```

Replace the example date and text. Set `draft: false` when ready to publish. Drafts have no public route. The date controls sorting, not scheduling. To preview a published article locally, switch the flag locally and restore it before committing if the article is unfinished.

Published articles supply the Topics filter on the Writing page through their "tags" field. Use consistent spelling and capitalization across articles.

## Optional fields

| Field | Example | Effect |
| --- | --- | --- |
| `updatedAt` | `2026-01-08` | Displays a revision date when the day changes |
| `cover` | `../../assets/personal-website.svg` | Supplies a local image for writing lists |
| `showDescription` | `true` | Adds the summary above the article body |
| `project` | `personal-website` | Links to the project with that filename and adds a return link on its page |

Use second-level headings for sections. Three or more generate a contents list. Use fenced code blocks with a language name for highlighting and copying. A Markdown blockquote creates a callout. Use `<figure>` and `<figcaption>` with descriptive image alt text for illustrations.

For an optional demo, import the component below after the frontmatter. Supply a static explanation and an optional local video from `public/`. Place any interactive component inside the demo. Include captions for spoken content.

```mdx
import Demo from "../../components/blog/Demo.astro";

<Demo
  title="Filter demonstration"
  explanation="Choosing a category hides projects outside that category."
  video="/videos/filter.mp4"
  captions="/videos/filter.vtt"
/>
```

Run `bun run check`, `bun test` and `bun run build`. Verify the article and `/rss.xml` before publishing.
