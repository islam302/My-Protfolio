# Writing an article

One Markdown file per article and language: `<slug>.en.md` or `<slug>.ar.md`.

```
---
title: How much does a custom business system cost?
description: 120 to 160 characters, unique, shown in search results.
lang: en
slug: custom-system-cost
published: 2026-12-27
topic: Business software
summary: The direct answer in one or two sentences.
---
```

| Field | Rules |
|---|---|
| `title`, `description` | Required. The description is unique and 120 to 160 characters. |
| `lang` | Required: `en` or `ar`. |
| `slug` | Required: latin words joined by `-`, also for Arabic articles. |
| `published` | Required: `YYYY-MM-DD`. A future date keeps the article off the site until a build on or after that day. |
| `topic`, `summary` | Required. The summary is shown under the title and on cards. |
| `updated` | Only after a real change to the content. |
| `key` | The same value in the `ar` and `en` files links the two versions. |
| `service` | `web`, `mobile`, `ai`, `ecommerce`, `arabic` or `design`: pre-fills the brief form. |
| `projects`, `related` | Case-study slugs, and article slugs in the same language, comma separated. |
| `seoTitle` | Only when `title` is too long for a search result. |
| `draft` | `true`: never built. |

Body: `##` and `###` headings, paragraphs, lists, `>` quotes, tables, fenced code, `![alt](/images/x.webp)`.
Raw HTML is not supported.

- Write only what happened in a real project or what a linked source says. No invented numbers, clients or results.
- Internal links start and end with `/`. Link to at least one case study or service page.
- Preview drafts: `ARTICLES_PREVIEW=1 npm run dev -w @portfolio/web`.
- Before publishing: `npm run build && npm run check`.
