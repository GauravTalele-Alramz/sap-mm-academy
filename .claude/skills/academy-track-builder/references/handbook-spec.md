# Handbook writer spec (one Markdown section per topic)

Copy this into `<scratchpad>/handbook/SPEC.md`, fill the `{placeholders}`, and point each writer agent at it.
Proven on the SAP MM Process Handbook (37 topics, 97 A4 pages).

## Goal
A crisp, renderable Markdown handbook with the knowledge a **{target level, e.g. 5-year consultant}** must have.
Whole book (all topics + overview + appendices) must stay **under {page budget, e.g. 100} A4 pages**, so each
topic section is **about 2 to 2.5 pages: 700 to 1000 words plus ONE Mermaid diagram** (two only if truly needed).
Dense, zero filler. Readers are working professionals and interview candidates.

## Source of truth (accuracy is critical)
Each topic exists as a detailed HTML page: `{repo}\tracks\{track}\topics\NN-*.html`.
- Base EVERYTHING on that page. Do not add names, codes, menu paths, tables, fields, APIs or error numbers that are
  not in the page. If unsure, leave it out and report it.
- Do not read pages whole. Read sections as text:
  `sed -n '/id="ch5"/,/<\/section>/p' FILE | sed 's/<[^>]*>//g' | grep -v '^\s*$'`
  Useful sections: hero, `ch1` (concept/terms), `ch3` (settings), `ch4` (steps), `ch6` (scenario = example source),
  `ch8` (errors), `memory`, `summary`.
- Reuse the page's own mnemonic (section `memory`); improve only if weak, keep it accurate.
- Use the track's practice data consistently: {paste the practice landscape from AUTHORING_GUIDE.md}.

## Exact section format

```
## {N}. {Topic title}

> **In one line:** {one sentence a senior would say to a client}

**Why it matters:** {2 to 3 sentences}

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
(4 to 8 rows. MANDATORY, the most important part. Never drop an important concept to save space; cut prose instead.)

### Process flow
```mermaid
flowchart LR
  ...
```
*{one-line caption}*

### Steps and {tools / T-codes}
| # | Step | Who | {Tool / T-code} | {Alt UI / app} | Result |
(4 to 8 rows; "-" when the source has nothing)

### Configuration that drives it
| Setting | Where | What it controls |
(3 to 6 rows; decisive settings only)

### Example: {practice company}
{numbered mini-scenario with concrete values, 4 to 7 lines; small code/payload snippet if the topic is technical}

### Memory trick
**{MNEMONIC}**: {what each letter stands for}. {optional one-line analogy}

### What a 5-year {role} knows
- {4 to 6 bullets: design decisions, gotchas, version differences, production errors, integration impacts}

**Key {tables / objects / APIs}:** `...` (only those named in the source)
```

## Mermaid rules (v10; a broken diagram ruins the PDF)
- `flowchart LR|TD` or `sequenceDiagram`. Max 12 nodes. Codes inside labels help: `B["Create PO - ME21N"]`.
- Quote every label with spaces or punctuation. Never `<`, `>`, `#`, `;` or a double quote inside a label. No HTML, no `<br>`.
- Never the bare word `end` as id or label word (use `Finish`); `end` only closes a `subgraph`.
- Ids: A, B, C1. Edge labels: `-->|"text"|`.

## Style
Simple direct English, short sentences, tables over paragraphs, code-format codes/fields/expressions,
no emojis, **no em dashes** (use colons, commas, parentheses).

## Output
One file per topic: `{scratchpad}\handbook\NN.md` (two-digit), containing only that section, starting `## N. Title`.
Do not modify the repository. Reply with files written, word count each, and facts dropped as unclear.

## After the writers
- Write `00-overview.md` (learning map diagram, use TD not LR for many nodes) and `9X-*.md` appendices yourself
  (glossary, code index, memory tricks: or pass `--memory-index`).
- `python scripts/build_handbook.py <dir> <out.md> --title "..." --subtitle "..." --intro "..." --pdf <out.pdf> --memory-index`
- Fix every Mermaid error and broken anchor it prints; if over the page budget, trim prose, not concepts.
- Copy MD + PDF to `tracks/<id>/resources/`, add both to `nav.js` resources with size and page count.
