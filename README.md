# Skills Academy

A static, multi-skill self-study learning platform. Each **skill** is a self-contained **track** with its own roadmap, staged topics and per-skill progress, and every track shares one design system and one engine.

A pure static website: no build step, no server and no Python or Node. Open `index.html` by double-clicking it, or publish the folder as-is to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, IIS).

## Structure

```
index.html                  Platform home: skill catalog with progress for each skill
assets/
  catalog.js                The list of skills shown on the home page and in its sidebar
  app.js                    Shared engine: sidebar, search, TOC, progress, theme, pager, Mermaid
  style.css                 Shared design system (every component used by topic pages)
tracks/
  sap-mm/                   Skill: SAP S/4HANA MM (37 topics)
    index.html              Track home and learning roadmap
    nav.js                  Track metadata + ordered stages/topics (drives sidebar & prev/next)
    access.js               The skill's 6-digit access code (stored as a salted hash, JSON object)
    AUTHORING_GUIDE.md      Content rules specific to this skill
    topics/                 One HTML page per topic (+ _TEMPLATE.html)
  _starter/                 Copy this to start a new skill
tools/set-code.html         Browser page that generates a skill's access.js (set or rotate a code)
```

## Add a new skill

1. Copy `tracks/_starter` to `tracks/<id>`, for example `tracks/python`. The `<id>` is a short, lowercase folder name.
2. Replace `TRACK-ID` with `<id>` in `nav.js`, `index.html` and `topics/_TEMPLATE.html`, and fill in the `{{…}}` placeholders.
3. List the stages and topics in `tracks/<id>/nav.js`. The order there is the learning order.
4. Create each topic in `tracks/<id>/topics/` from `_TEMPLATE.html`. Its `<body>` needs
   `data-root="../../../" data-track="<id>" data-topic="<file name>"`.
5. Register the skill in `assets/catalog.js` (title, category, logo, description). Use `status: "soon"` to show it greyed out before it is ready.
6. Set its access code: open `tools/set-code.html` in a browser, enter the skill id (and a code, or leave it empty for a random one), then save the result as `tracks/<id>/access.js`. A skill without `access.js` cannot be opened.
7. Optionally add `tracks/<id>/AUTHORING_GUIDE.md` with skill-specific content rules (see the SAP MM one as a model).

The sidebar, table of contents, "mark complete" button, progress bar and prev/next pager are all injected by `assets/app.js`. Do not hand-write them.

## Access codes

Every skill's pages (its roadmap and all topics) stay hidden behind a 6-digit code screen until the right code is entered.

- **Where the code lives:** `tracks/<id>/access.js`, one file per skill. It holds a JSON object with a salted PBKDF2-SHA256 hash, not the code itself, so opening the file does not reveal the code. It is a `.js` file rather than `.json` because browsers refuse to read `.json` files when the site is opened from disk.
- **To change a code:** open `tools/set-code.html`, generate the file and replace `tracks/<id>/access.js`. The tool shows the code once; keep it somewhere safe, because it cannot be recovered from the file.
- **No caching:** the unlock is never remembered. Nothing goes into localStorage, sessionStorage, cookies or the HTTP cache, so the code is asked again on every page load, including reload and back/forward. `access.js` is loaded with a cache-busting query each time and removed from memory after it is read, and every page carries no-cache meta tags.
- **Hosting:** if your static host lets you set headers, add `Cache-Control: no-store` as well. Meta tags alone are not honoured by every browser.
- **Limits:** this is a client-side gate on a static site. Anyone who reads the raw HTML files can see the content, and a 6-digit code can be brute-forced offline from the hash. It keeps casual visitors out. To truly protect content, put the site behind server-side authentication (for example Cloudflare Access, Netlify password protection, or a small backend that serves pages only after verifying the code).

## Progress storage

Progress is stored per skill in the browser's `localStorage` under `academy-done-<id>`. Progress saved by the earlier single-course SAP MM site (`sapmm-done`) is migrated automatically.
