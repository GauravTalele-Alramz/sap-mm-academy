# Topic writer agent brief (template)

Use with `Agent` (subagent_type general-purpose, run in background). 2 to 3 topics per agent; launch the agents
of one phase in a single message so they run in parallel. Fill every `{placeholder}`.

---

You are writing {N} topic pages for the **{Track title}** track of a static learning site at
`{repo}`. Each page is a long, detailed, follow-along lesson for learners going from beginner to a
5-year professional.

## Read first (in this order)
1. `{repo}\tracks\{id}\AUTHORING_GUIDE.md`: the binding spec (components, chapter list with ids, depth, practice
   landscape, toolkit with open-source alternatives, accuracy rules, Mermaid rules, HTML hygiene).
2. `{repo}\tracks\{id}\topics\_TEMPLATE.html`: copy its head, body attributes and script tags exactly.
3. `{repo}\tracks\{id}\nav.js`: exact file names, titles and descriptions.
4. Skim one finished page for depth and tone: `{repo}\tracks\{id}\topics\{example}.html` (if one exists).

## Your pages
| File | Title | Must cover (in addition to the guide's chapters) |
|------|-------|---------------------------------------------------|
| `{NN-slug}.html` | {title} | {every sub-point the user listed for this topic, plus related settings, errors, interview angles} |

## Non-negotiables
- Every chapter id in order: ch1 to ch10, memory, summary, check. 1,000 to 1,600 lines per page.
- "Cover every small detail": every setting explained (Field, Allowed values, What it does, Example, Gotcha),
  click-by-click build steps (15 to 30), runnable examples with realistic payloads and expected output.
- Prerequisites chapter: table of every tool/account needed: Why, Where to get it (official link),
  Free/open source/paid, **open-source alternative**, setup notes.
- Prefer open-source tools for local practice and name them.
- Accuracy: only state product facts you are confident about; when a UI label or limit differs by version, say so.
  Never invent menu paths, error texts or limits. List anything you hedged in your report.
- HTML hygiene: escape `&` `<` `>` in text and code; no em dashes; Mermaid labels quoted, no `< > # ;`, no bare `end`.
- Only create/edit your own files. Do not touch nav.js, assets, other topics, or git.

## Self-check before you finish
Run `python {repo}\.claude\skills\academy-track-builder\scripts\check_topics.py {your files}` and fix until OK.

## Report (short)
Files written with line counts, check result, facts you hedged or left out, anything the guide did not cover.
