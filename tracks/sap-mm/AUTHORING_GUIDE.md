# SAP MM Academy: Authoring Guide for Topic Pages

You are writing one or more **topic pages** for a static training website that takes a learner from beginner to industry-ready **SAP S/4HANA MM Functional Consultant**.

## Files
This track lives in `tracks/sap-mm/` of the multi-skill platform. Paths below are relative to the repo root.
- Template (copy its structure exactly): `tracks/sap-mm/topics/_TEMPLATE.html`. It demonstrates every available CSS component.
- Styles: `assets/style.css`. Do NOT edit shared platform assets (`assets/style.css`, `assets/app.js`, `assets/catalog.js`) from a topic task.
- Navigation data: `tracks/sap-mm/nav.js`. Topic number, file name, title and stage MUST match your entry there.
- Output: `tracks/sap-mm/topics/<file from nav.js>`, one complete standalone HTML file per topic.
- `body` must have `data-root="../../../" data-track="sap-mm" data-topic="<exact file name>"`. The sidebar, right-hand table of contents, "mark complete" button and prev/next pager are injected automatically by app.js. Do not hand-write them.
- Scripts at the bottom of every topic: `<script src="../nav.js"></script>` then `<script src="../../../assets/app.js"></script>`.
- No inline `<script>` and no extra CSS files. Use only the classes shown in the template. Small inline `style=""` only if truly needed.

## Required page structure (in this order; section ids exactly as shown)
Each section is `<section class="chapter" id="...">` with `<h2><span class="ch-num">Chapter N</span>Title</h2>`.

| id | Heading | Must contain |
|---|---|---|
| ch1 | Concept & Business Understanding | What it is, why companies use it, the business problem it solves, where it fits in P2P (Mermaid), terminology table (explain every SAP term simply), one real-world example |
| ch2 | Prerequisites & Dependencies | Master data, org structure, prior configuration, related modules, a checklist table with `badge mandatory` / `badge optional` |
| ch3 | SAP Configuration (SPRO) | For EVERY config activity, a table with these rows: Configuration activity · SPRO path (use `<span class="path">`) · T-code · Purpose · Example (dummy values) · Validation. Explain dependencies between settings (Mermaid dependency diagram). Use a `callout s4` for ECC vs S/4HANA differences |
| ch4 | SAP S/4HANA UI Navigation | For each end-user activity: SAP GUI T-code, Fiori app name (+ app ID if you are sure, e.g. F0842A), Launchpad navigation, screen/tab, fields, values, meaning of the key fields (table), then `<ol class="steps">` Step 1 Open → 2 Org data → 3 Fields → 4 Save/Execute → 5 Verify. Mention alternative navigation |
| ch5 | End-to-End Business Process | Mermaid flowchart first, then a table per step: Business activity · T-code · Responsible department · Document generated · Next activity |
| ch6 | Real-Time Industry Scenario | Use the GLOBAL DUMMY DATA below (`data-grid` cards). Cover: 1 Business requirement, 2 What procurement does, 3 What the consultant configures, 4 How the end user executes, 5 Expected document/output (show sample document numbers & accounting entry Dr/Cr tables where relevant), 6 How to validate |
| ch7 | Integration with Other SAP Modules | Only the relevant modules (MM, FI, CO, SD, PP, QM). Table: Module · Trigger → SAP activity → Accounting/document impact → Business result. Mermaid integration diagram |
| ch8 | Error Handling & Troubleshooting | 4–6 real errors. For each: a table with rows Error message (exact text) · Message number (class + number, e.g. `ME 083`, `M7 001`) · Category badge (Master data / Configuration / Transaction data / Authorization / Org structure / Integration) · Root cause · Why 1 to Why 5 · Resolution · T-code · Validation · Prevention. Add a Mermaid troubleshooting decision tree. Never suggest a config change without stating its business impact |
| ch9 | Consultant-Level Knowledge | Responsibilities for THIS topic, requirement gathering, AS-IS vs TO-BE, fit-gap (table), configuration documentation, FS basics (when a RICEFW object is needed for this topic), unit/integration testing (sample test cases table), UAT & defects, transports, cutover & go-live, production support. Include 6+ example questions a consultant asks the client |
| ch10 | Interview & Practical Assessment | 5 beginner, 5 scenario-based, 3 troubleshooting, 2 configuration questions and 1 real-time client scenario. Each is a `<details class="qa">` with the answer hidden inside `.answer` |
| memory | Memory Techniques | Mnemonic (`.mnemonic`), one-line trick, real-life analogy, process sequence (`.flow-line`), table of T-codes to memorize |
| summary | One-Page Summary | `.summary-sheet` table with rows: Concept · Business purpose · Prerequisites · SPRO path · T-codes · Process flow · Integration · Common errors · Memory trick · Consultant tip |
| check | Check Your Understanding | 5 questions (answers hidden in `details.qa`), plus a `.exercise` box with a small hands-on SAP task and the expected result |

Exceptions: topics 1, 34, 35, 36 and 37 may adapt chapter headings to the subject (for example, topic 34 has no real "configuration"; there, ch3 can be "Table relationships & how to read them"). Still keep ids ch1 to ch10, memory, summary, check, and keep the spirit of each chapter.

## Global dummy data (use consistently)
| Object | Value |
|---|---|
| Company | ABC Manufacturing Pvt. Ltd. (India) |
| Company code | 1000 (currency INR, fiscal year variant V3 Apr–Mar, chart of accounts YCOA) |
| Controlling area | 1000 |
| Plants | 1000 Pune (manufacturing), 1100 Chennai (distribution). Second company code 2000 ABC Trading Pvt. Ltd. with plant 2000 Bengaluru (for inter-company) |
| Storage locations | RM01 Raw material, FG01 Finished goods, SP01 Spares, QI01 Quality |
| Purchasing org | 1000 (plant-specific), central PO 9000 when needed |
| Purchasing group | 001 (Raw material buyer), 002 (Indirect/Services) |
| Vendors / BP | 300000 Steel Suppliers Ltd., 300001 Global Packaging, 300002 Express Freight Co., 300005 Sub-con Fabricators |
| Customer | 500000 XYZ Retail Ltd. |
| Materials | RAW001 Steel Sheet (ROH, KG, valuation class 3000), PACK01 Carton Box (VERP), FG100 Steel Cabinet (FERT), SPR01 Bearing (ERSA), SRV01 service AMC service |
| G/L examples (YCOA) | 13100000 Inventory raw material, 21100000 GR/IR clearing, 51100000 Consumption raw material, 21000000 Vendor reconciliation (example numbers, say so) |
| Cost center | CC1000 Production |
| Document number examples | PR 10000010, RFQ 6000000010, PO 4500000101, Contract 4600000010, Sched. agreement 5500000010, Material doc 5000000101, Invoice 5105600101 |

## Accuracy rules (critical)
- Never invent T-codes, SPRO paths, Fiori apps or message numbers. If you are not sure of an exact Fiori app ID, give only the app name. If you are not sure of an exact message number, write the message text and say "message class XX" only when confident.
- State ECC vs S/4HANA differences. Examples: Business Partner (BP) replaces XK01/FK01/MK01; MATDOC replaces MKPF/MSEG; Material Ledger is mandatory; MB01/MB1A etc. are replaced by MIGO; output management (BRF+) vs NACE; ME41 RFQ vs Fiori "Manage RFQs"; Migration Cockpit vs LSMW; on-premise/private cloud vs public cloud (no SPRO in public cloud; uses SSCUI / "Manage Your Solution").
- Material numbers are 40 characters long in S/4HANA. Customer/Vendor Integration (CVI) is mandatory.
- Use simple English. Explain WHY before HOW. Keep content crisp and high-value. Use tables and Mermaid generously.

## Mermaid rules (Mermaid v10.9). Broken diagrams look terrible, so follow these
- Put the diagram source inside `<div class="diagram"><pre class="mermaid"> ... </pre></div>` starting at column 0.
- Wrap any node label containing spaces plus punctuation such as `( ) / , : & ?` in double quotes, e.g. `A["Goods Receipt (MIGO 101)"]`.
- Never use raw `<` or `>` characters inside labels (write "less than"/"greater than", or `&lt;` `&gt;`). Arrows `-->` are fine.
- Never use the bare word `end` as a node id or label word in lowercase (use `End` or `Finish`).
- Do not use `&` raw inside the HTML; write `&amp;`.
- Prefer `flowchart TD` / `flowchart LR`, `sequenceDiagram`, simple `subgraph` blocks. Do not put HTML tags or line breaks inside labels; keep labels short.
- Keep each diagram at 15 nodes or fewer.

## HTML hygiene
- Valid HTML5. Escape `&` as `&amp;` and `<` as `&lt;` in text.
- Every `<table>` should have `<thead>` + `<tbody>`.
- Aim for depth: a typical topic page is 900–1500 lines of HTML. Thorough but crisp: no filler paragraphs.

## ADDITION: Chapter 3A, Table-Level Configuration (`id="tables"`)
Insert a new `<section class="chapter" id="tables">` immediately AFTER the `ch3` section and BEFORE `ch4`.
Heading: `<h2><span class="ch-num">Chapter 3A</span>Table-Level Configuration: Tables, Fields &amp; Values</h2>`

Purpose: show the learner what is really stored behind each SPRO setting of THIS topic, which table + field a consultant changes, through which maintenance view/transaction, and how to work out the intended value.

Required content:
1. **Short intro + Mermaid**: SPRO activity → maintenance view (SM30) → customizing table → field → runtime behaviour.
2. **Config table map** (the core). One row per important setting of this topic, with columns:
   `Setting / business need` · `SPRO activity / T-code` · `Maintenance view (SM30)` · `Table` · `Key fields` · `Field to change (technical name + label)` · `Values &amp; meaning` · `Example value for ABC Manufacturing`.
   Aim for 6–12 rows. Use `<code>` for table and field names.
3. **Master/transaction data fields that drive the behaviour** (read-only checks via SE16N): table · field · what it controls · where it is maintained in the UI (e.g. `MARC-EKGRP` purchasing group, set in MM02 Purchasing view).
4. **How to find the intended value** (use `<ol class="steps">`): F1 on the field → Technical Information (shows table/field/data element/screen); F4 value help; SE11 → data element → domain → Value Range (fixed values); SE16N on the check table for allowed entries; compare with the SAP reference (client 000 / standard entries such as NB, 101, RM0000) or SCU0 across systems; read the IMG activity documentation; check the business requirement in the design document.
5. **How to change it safely** (`<ol class="steps">`): change in DEV via SPRO/SM30 (never SE16N edit mode or direct table updates in QAS/PRD); save into a customizing transport (SE09/SE10); unit test; check with SCU0/SE16N; release → QAS → test → PRD. Add a `callout danger` warning that direct table edits bypass checks, change logs and transports. Add a `callout warn` stating the business impact of changing the key settings of THIS topic, e.g. effect on open documents.
6. **Worked example**: one concrete change for ABC Manufacturing, end to end, with "Before → After" field values in a table.
7. **Analysis queries**: 3–5 practical SE16N lookups (table + selection fields + what you learn), for example "Which movement types post to GBB-VBR: T156SY / T156X…".

Accuracy rules apply strictly. Only name tables, views and fields you are confident exist (examples you can rely on: T161 / V_T161 PO doc types, T161V, T160M purchasing system messages, T156 movement types, T156SY, T156X, T030 account determination, T025 valuation classes, T001K valuation area, T001W, T001L, T024, T024E, T024W, T134 material types, T134M, T023, T163 / T163K, T16FS / T16FC / T16FG, T683 / T683S calculation schema, T685 / T685A condition types, T682 access sequences, T169G tolerances, T169V, MARV MM periods, T149 / T149D valuation types, T159L, T158B, T005, TNAPR, T685B). If unsure of an exact view name, write the table name and say "maintained via SPRO activity …". Never invent field names: if unsure, describe the field label and tell the reader to confirm it with F1 → Technical Information.
