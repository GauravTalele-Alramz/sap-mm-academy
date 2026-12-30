---
name: academy-track-builder
description: Build or extend a learning track (skill) in this Skills Academy static site - scaffold tracks/<id>/, write an authoring guide, generate detailed topic pages with parallel writer agents, validate HTML and Mermaid, set the per-skill access code, register it in the catalog, and produce downloadable resources (handbook Markdown+PDF, chapter-compilation PDFs, starter packs, API collections, cheat sheets). Use whenever the user asks to add a new skill/course/track, add or rewrite topics, create resources/downloads/handbooks/PDFs for a track, or check that track pages render correctly.
---

# Academy Track Builder

Repo: a **pure static** multi-skill learning site (no build step, no server; works by double-clicking `index.html` and on any static host). Learners must never need Python or Node. Python/Playwright are allowed only as *authoring-time* tools run by you (scripts in this skill folder or the session scratchpad), never shipped as site requirements.

## Architecture (read before changing anything)

| Piece | Path | Notes |
|---|---|---|
| Catalog of skills | `assets/catalog.js` | `window.ACADEMY.tracks[]`: `id, title, category, logo, color, level, desc, status ("live"/"soon")` |
| Shared engine | `assets/app.js` | Sidebar drawer, right index drawer, access gate, progress, pager, Mermaid, resources list, code-copy buttons. Configured by `<body data-root data-track data-topic>` |
| Shared styles | `assets/style.css` | All components (callouts, steps, tables, cards, `.code` blocks, memory, summary-sheet, exercise, qa) |
| Track folder | `tracks/<id>/` | `nav.js`, `index.html`, `access.js`, `AUTHORING_GUIDE.md`, `topics/`, `resources/` |
| Track metadata | `tracks/<id>/nav.js` | `window.ACADEMY_TRACKS[id] = { id, title, subtitle, logo, color, resources: [], stages: [{stage, cls, blurb, topics: [{n, file, title, desc, out}]}] }` |
| Access code | `tracks/<id>/access.js` | `window.ACADEMY_ACCESS[id] = {algorithm:"PBKDF2-SHA256", iterations, salt, hash, updated}`; loaded by `<script>` (not fetch, so file:// works); unlock is never stored anywhere |
| Starter skeleton | `tracks/_starter/` | Copy for a new track; replace `TRACK-ID` |
| Code tool (browser) | `tools/set-code.html` | Static page that generates `access.js` |

Topic pages: `<body data-root="../../../" data-track="<id>" data-topic="<file>">`, scripts at the end: `../nav.js` then `../../../assets/app.js`. Chapters are `<section class="chapter" id="...">` with `<h2><span class="ch-num">Chapter N</span>Title</h2>`; app.js builds the sidebar sub-list and right index from them. Never hand-write sidebar, index, pager or gate.

Best existing models: `tracks/sap-cpi/AUTHORING_GUIDE.md` (technical skill with toolkit + open-source alternatives) and `tracks/sap-mm/AUTHORING_GUIDE.md` (functional SAP module). For an incident handbook (scenarios instead of lessons, low text) use `tracks/kubernetes/AUTHORING_GUIDE.md`.

## User preferences (always apply)
- Every small detail, click-by-click labs, examples everywhere, memory tricks; never drop an important concept to save space.
- Prerequisites chapter lists software/accounts with **official download links** and an **open-source alternative** column.
- Accuracy over completeness: never invent UI labels, T-codes, limits, error texts; hedge ("label may differ by release").
- No em dashes in prose. Simple English. WHY before HOW.
- Access is never cached. Commit/push only when asked; the user works directly on `master`.

## Workflow

### 1. Scope and syllabus (get approval first)
Read the user's scope (lecture list, screenshot). Fold duplicates, add the gaps a 5-year practitioner needs, and propose phases (Foundations / Production / Mastery or Beginner / Intermediate / Advanced / Consultant) with numbered topics. Wait for approval unless the user already said "go".

### 2. Scaffold the track
1. `tracks/<id>/nav.js` with all topics (file names `NN-slug.html`), `resources: []`.
2. `tracks/<id>/AUTHORING_GUIDE.md`: copy the closest model guide and adapt: chapter table (ids `ch1..ch10, memory, summary, check`), practice dataset (reuse ABC Manufacturing for SAP tracks), toolkit table with open-source alternatives, accuracy rules, Mermaid rules, HTML hygiene.
3. `tracks/<id>/topics/_TEMPLATE.html` from an existing track template (`sed` the track id and title).
4. `tracks/<id>/index.html`: hero + stats, how-to cards, big-picture Mermaid, roadmap table + `<div id="stageBlocks">` (inline renderer reading `ACADEMY_TRACKS[id]`), `<section id="resources"><div id="trackResources"></div></section>`, toolkit table, structure table, practice landscape. Include the no-cache meta tags.
5. Access code: `python scripts/new_access_code.py <repo> <id> [code]` (prints the code; tell the user once, it cannot be recovered).
6. Register in `assets/catalog.js`.

### 3. Write topics with parallel writer agents
- 2 to 3 topics per `general-purpose` agent, launched in one message, `run_in_background: true`.
- Brief = read the guide, the template, nav.js and skim one finished page for depth; list exact files and per-topic must-cover points; demand a self-check and a report of hedged facts. See `references/writer-prompt.md`.
- Launch a first wave, **review one finished page** (structure, accuracy, depth), fix the guide if needed, then launch the remaining waves.

### 4. Validate (always, before reporting done)
- `python scripts/check_topics.py tracks/<id>/topics/[0-9]*.html` : HTML nesting, chapter ids/order, Mermaid label hazards, raw `&`, em dashes. Tracks with extra chapters (sap-mm has `tables` after ch3) pass `--ids ch1,ch2,ch3,tables,ch4,...`.
- `python scripts/render_check.py <repo> <id> <code>` : opens every page in headless Chrome over file://, unlocks the gate, reports page errors, Mermaid render errors and horizontal scroll. Use `--only <prefixes>` to run several shards in parallel.
- Look at 2 to 3 screenshots yourself.

### 5. Resources (Resources section of the track)
Add entries to `nav.js` `resources` (`title, desc, file, type, size, pages, updated`); files live in `tracks/<id>/resources/`. Downloads work on hosts; on file:// browsers open PDFs instead (expected).
- **Handbook (MD + PDF):** writer agents produce one `NN.md` section per topic following `references/handbook-spec.md`; you write `00-overview.md` and appendices; then `python scripts/build_handbook.py <sections_dir> <out.md> --title "..." --pdf <out.pdf>` (validates Mermaid, anchors, prints A4 page count; keep under the user's page budget).
- **Chapter compilation PDF** (e.g. one chapter id from every topic): `python scripts/build_chapter_pdf.py <repo> <id> <section_id> <out.pdf> --title "..."`.
- **Whole track as one PDF:** same script with section id `all` (`--portrait` for code-heavy pages); contents list every chapter and page links work inside the PDF.
- Starter packs (ZIP of payloads/scripts), API collections (Bruno folder + Postman v2.1 JSON with variables, never real secrets), cheat sheets (Markdown → PDF via `build_handbook.py`).

### 6. Ship
Update README if structure changed, `git add -A`, commit with the session's attribution line, push to `origin master` only when the user asks.

## Gotchas learned the hard way
- Mermaid: quote labels with punctuation; no `< > # ; &` or double quotes inside labels; no bare lowercase `end` except closing `subgraph`; render **after** fonts load (`document.fonts.load(...)`) or labels get truncated in PDFs; tall TD diagrams need a larger `max-height` in print CSS.
- Wide 8-column tables print best in A4 landscape.
- `python -I` hides user site-packages (Playwright not found); run authoring scripts without `-I`. Set `PYTHONIOENCODING=utf-8` on Windows.
- Git Bash heredocs with nested quotes break: write the script to a file, then run it.
- Gate CSS hides `body[data-track]:not(.unlocked) > :not(.gate)`; `init()` runs only after unlock, so Mermaid renders visibly.
- `align-self: flex-start` on the sticky `.toc` shrinks the fixed mobile drawer: override with `align-self: stretch; height: 100dvh`.
- The `download` attribute is ignored on file:// pages; that is expected.
