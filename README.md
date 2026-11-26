# Shantanu Phadke · personal site

The existing portfolio plus Markdown articles, built with Eleventy and hosted on GitHub Pages.

## Local preview

Use Node.js 22 or newer.

```sh
npm ci
npm start
```

Open http://localhost:8080. Edit the homepage in `index.html`; shared styling is in
`assets/css/site.css`, and the shared navigation is in `_includes/nav.njk`.
The generated `_site/` directory is disposable; do not edit or commit it.

## Write an article

1. Copy `posts/first-article.md` to `posts/your-article-slug.md`.
2. Set its title, publication date, description, and optional topic.
3. Write the body in Markdown. Use `##` for section headings; the template supplies the article title.
4. Keep `draft: true` while working. Set `draft: false` to include it in the local preview and published build.
5. Run `npm start` and open `/writing/your-article-slug/` to review it.
6. Run `npm test` and `npm run build`, then commit and push to `master` to publish after the one-time Pages setup below.

```yaml
---
title: "What belongs in an agent runtime?"
date: 2026-09-20
description: "A short summary shown on the homepage, archive, and article page."
topic: "AgentVM"
draft: true
---
```

The filename determines the permanent URL: `posts/agent-runtime.md` becomes
`/writing/agent-runtime/`. Avoid renaming a published file without adding a redirect.
Use an explicit `date` for publication order. The archive sorts newest first, and the
homepage shows the newest three articles automatically. Future dates do not schedule
publication: `draft: false` publishes at the next deployment regardless of date.

Drafts are excluded from generated pages and listings, including local preview. To
preview one, temporarily set `draft: false` and restore it before committing if it
isn't ready. Drafts committed to a public repository remain visible in repository
source; keep private drafts outside the repository.

Put images in `assets/images/` and use paths such as:

```md
![A description of the diagram](/assets/images/agent-runtime.png)
```

For captions, use HTML `<figure>`, `<img>`, and `<figcaption>` elements in Markdown.
Code fences, tables, block quotes, lists, and inline links are supported. Article
Markdown is not processed as a template, so template-like code examples render literally.

## GitHub Pages setup (once)

This repository previously published the root of `master` directly. This version
requires a build: opening or publishing the source HTML directly is no longer sufficient.

When these changes are ready to go live:

1. In the repository's **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
2. Push these changes to `master` (or run the **Deploy site to GitHub Pages** workflow manually if already pushed).
3. Confirm the workflow succeeds and verify the homepage and `/writing/` on the custom domain.

The workflow installs locked dependencies, runs publishing checks, builds `_site/`,
and deploys that output. It preserves `CNAME`, the profile photo, and the résumé.
The canonical domain is configured in `_data/site.json`; keep it consistent with `CNAME`.

## Checks

`npm test` builds an isolated copy with temporary article fixtures and verifies draft
exclusion, publication order, the three-article homepage limit, article rendering,
metadata, and static assets. It does not add sample articles to your site.
`npm run build` always cleans old output so an unpublished article cannot remain in a
subsequent production build.
