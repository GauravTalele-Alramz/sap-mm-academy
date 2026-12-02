# SAP CPI Academy: Authoring Guide for Topic Pages

You are writing **topic pages** for a static training website that takes a **complete beginner** to the competence of an **SAP Cloud Integration (CPI) consultant with 5+ years of real project experience**.

The learner explicitly asked for: **every small detail**, an **easy-to-follow, click-by-click guide**, and **examples everywhere**. Write for someone who has never opened the Integration Suite, then keep going until a senior consultant would learn something too.

## Files
This track lives in `tracks/sap-cpi/` of a multi-skill platform. Paths are relative to the repo root.
- Template (component showcase, copy its head/body skeleton exactly): `tracks/sap-cpi/topics/_TEMPLATE.html`.
- Shared styles: `assets/style.css`. Do NOT edit shared files (`assets/*`) or `tracks/sap-cpi/nav.js`.
- Topic list: `tracks/sap-cpi/nav.js`. Topic number, file name, title and phase MUST match your entry there.
- Output: `tracks/sap-cpi/topics/<file from nav.js>`, one complete standalone HTML file per topic.
- `<body data-root="../../../" data-track="sap-cpi" data-topic="<exact file name>">`.
- Scripts at the end of body, exactly: `<script src="../nav.js"></script>` then `<script src="../../../assets/app.js"></script>`.
- Sidebar, right-hand index, access gate, "mark complete" button and prev/next pager are injected by app.js. Never hand-write them. No inline `<script>`, no extra CSS files. Small inline `style=""` only if truly needed.

## Available components (all styled already)
Callouts: `<div class="callout info|tip|warn|interview|s4|danger"><span class="c-title">Title</span>…</div>`
(use `s4` for "Neo vs Cloud Foundry / release differences").
Tables: `<table><thead>…</thead><tbody>…</tbody></table>` (auto-wrapped for scrolling).
Steps: `<ol class="steps"><li><strong>Short step title</strong> Details…</li></ol>` (numbered circles).
Cards: `<div class="card-grid"><div class="card"><h4>…</h4><p>…</p></div></div>`.
Data cards: `<div class="data-grid"><div class="data-card"><div class="k">Key</div><div class="v">Value</div></div></div>`.
Path / menu navigation: `<span class="path">Integration Suite → Design → Integrations and APIs → Create</span>`.
Badges: `<span class="badge mandatory|optional|config|enduser|md|auth|org">…</span>`.
Inline code: `<code>${header.OrderID}</code>`; UI field or button names in **bold**.
Q&amp;A: `<details class="qa"><summary>Q1. …?</summary><div class="answer"><p>…</p></div></details>`.
Exercise: `<div class="exercise"><span class="c-title">🛠 Hands-on exercise</span>…</div>`.
Memory: `<div class="memory"><div class="mnemonic">…</div><p>…</p><div class="flow-line"><span>A</span><i>→</i><span>B</span></div></div>`.
Summary: `<div class="summary-sheet"><div class="ss-head"><span>Title — 3-minute revision</span><span>Topic N</span></div><table>…</table></div>`.
Diagrams: `<div class="diagram"><pre class="mermaid">…</pre><div class="diagram-caption">…</div></div>`.
**Code blocks (new, use for every payload, script, expression set, XSD, XSLT, SQL, URL, cURL):**
```html
<div class="code"><div class="code-head"><span>Groovy · script/SetOrderHeaders.groovy</span></div><pre><code>…escaped code…</code></pre></div>
```
Inside `<code>` escape `&` as `&amp;`, `<` as `&lt;`, `>` as `&gt;`. Keep indentation. A Copy button is added automatically.

## Required page structure (in this order; section ids exactly as shown)
Each section: `<section class="chapter" id="…">` with `<h2><span class="ch-num">Chapter N</span>Title</h2>` (for the last three use the `ch-num` text shown).

| id | Heading | Must contain |
|---|---|---|
| (hero) | `<header class="topic-hero">` | `hero-kicker` "Topic N · Phase X", h1 title, one-sentence description, `hero-chips` with 4 to 8 key artifacts/terms (e.g. Content Modifier, XPath, ${header}) |
| ch1 | Concept &amp; Mental Model | What it is in plain words, WHY it exists (the business/technical problem), a real-world analogy (`callout info` "In simple words"), where it sits in an iFlow or landscape (Mermaid), terminology table explaining EVERY term used later, one concrete ABC Manufacturing example |
| ch2 | Prerequisites, Software &amp; Setup | (1) **Software &amp; accounts you need** table: Tool/account · Why you need it here · Where to get it (official URL as a link, `target="_blank" rel="noopener"`) · Free / open source / paid · **Open-source alternative** (with official link, or "none: SAP service") · Setup notes. Prefer open-source tools wherever they can do the job, and always name the open-source alternative next to freemium or commercial tools. Use only official sources (see Toolkit list below). (2) Required roles/role collections and tenant capabilities. (3) Knowledge prerequisites linking earlier topics (`<a href="NN-file.html">Topic N</a>`). (4) Sample files you will use (show them in ch4/ch6 as code blocks). (5) Checklist table with `badge mandatory`/`badge optional`. Be honest when something is not available in the BTP trial and give the alternative (BTP free tier, SAP Business Accelerator Hub sandbox, public test services, a local tool) |
| ch3 | How It Works: Every Setting Explained | Runtime behaviour under the hood (Camel exchange, what is created/changed, streaming/memory implications). Then a **complete configuration reference table** for the step(s)/adapter(s) of the topic: Tab · Field (exact UI label) · Allowed values · What it does · Example value · Gotcha. Cover EVERY field/option on each tab, not only the common ones. Add a Mermaid diagram of the internal flow. `callout s4` for release/Neo vs Cloud Foundry differences |
| ch4 | Step-by-Step Build Guide | A click-by-click lab the beginner can follow without guessing: `<ol class="steps">` with UI navigation (`span.path`), exact names to type, values to enter, which tab, what to select, Save, Deploy, where to watch deployment status. After important steps add "What you should see" (`callout tip`). Include: iFlow design as a Mermaid flowchart, the full input payload, every expression/XPath/script used (code blocks), and the full expected output payload. Typical size 15 to 30 steps |
| ch5 | Code, Expressions &amp; Variations | Every expression, XPath, Camel Simple, Groovy, XSLT, JSON/XML snippet relevant to the topic with line-by-line explanation (table or list under each code block). Then 3 to 5 **variations** of the lab (e.g. "same thing with JSON input", "dynamic value from header", "with namespaces") each with code. If the topic has no code (e.g. Topic 1, 4) use this chapter for worked examples/comparisons instead and keep the heading "Worked Examples &amp; Variations" |
| ch6 | Real-World Scenario (ABC Manufacturing) | Business requirement → integration design (Mermaid sequence or flow) → configuration decisions with reasons → build summary → test data in → result out → how it is monitored in production. Use the practice landscape below |
| ch7 | Testing, Monitoring &amp; Validation | How to test (Postman request with method, URL pattern, headers, auth, body; simulation; trace), what to check in Monitor (message status, MPL steps, attachments, trace), expected results table (Test case · Input · Expected result · How to verify) with 5+ cases including negative ones |
| ch8 | Errors &amp; Troubleshooting | 5 to 7 realistic problems. For each a table: Symptom / error text (only exact text you are confident about; otherwise describe the symptom) · Where you see it · Root cause · Fix (click path) · Prevention. Plus a Mermaid troubleshooting decision tree |
| ch9 | In the Trenches: 5-Year Nuance | What tutorials skip: edge cases, performance and memory traps, limits, design trade-offs, anti-patterns, naming/versioning conventions, transport and operations impact. Include a "Do / Don't" table (6+ rows) and 2 to 3 "war stories" (`callout warn`) written as anonymised real-project lessons |
| ch10 | Interview &amp; Assessment | `details.qa` items: 5 beginner, 5 scenario-based, 3 troubleshooting, 2 design/architecture questions, 1 whiteboard case. Answers hidden in `.answer`, complete and precise |
| memory | Memory Techniques | Mnemonic (`.mnemonic`), one-line trick, real-life analogy, a process sequence (`.flow-line`), and a table of the key artifacts/settings to memorise |
| summary | One-Page Summary | `.summary-sheet` table rows: Concept · Why it exists · Key settings · Expressions/code to remember · Typical errors · Performance tip · Security tip · Interview one-liner · Memory trick · Senior tip |
| check | Check Your Understanding &amp; Hands-On Project | 5 questions (answers hidden in `details.qa`), then a `.exercise` box: a **mini-project** with goal, input file, requirements list, acceptance criteria, stretch goal, and a hidden solution outline (`details.qa` with summary "Show solution outline") |

`ch-num` text: ch1 to ch10 → `Chapter 1` … `Chapter 10`; memory → `Memory Techniques`; summary → `Revision Sheet`; check → `Practice`.

Depth: a typical page is **1,000 to 1,600 lines of HTML**. Thorough but crisp: no filler, no repetition, every paragraph teaches something. Use tables, steps, code and Mermaid generously.

## Practice landscape (use consistently in every topic)
| Object | Value |
|---|---|
| Company | ABC Manufacturing Pvt. Ltd. (India). Same company as the SAP MM track |
| BTP | Global account "ABC Global"; directory "ABC Integration"; subaccounts `abc-dev` (Europe Frankfurt, cf-eu10), `abc-qa`, `abc-prod`. Trial users: their own trial subaccount |
| Tenant URLs (pattern only) | Design: `https://<tenant>.integrationsuite.cfapps.eu10.hana.ondemand.com`; runtime endpoints: `https://<tenant>.it-cpi0XX-rt.cfapps.eu10.hana.ondemand.com/http/...` (say the exact host is shown in your own tenant) |
| Package / naming | Package `ABC_Order_Integration`; iFlow naming `ABC_<Source>_to_<Target>_<Object>` e.g. `ABC_S4_to_SFTP_SalesOrder`; script collection `ABC_Common_Scripts`; value mapping `ABC_VM_Material`; credentials `ABC_S4_USER`, `ABC_GMAIL_SMTP` |
| Systems | S/4HANA `S4D` client 100 (on-premise, reached via Cloud Connector, location ID `ABC_PUNE`, virtual host `s4d-virtual:44300`); Salesforce CRM; warehouse partner SFTP `sftp.abc-warehouse.example.com` (folder `/inbound/orders`); Gmail SMTP for alerts; SAP Event Mesh namespace `abc/orders/em`, queue `abc/orders/em/created`, topic `abc/orders/em/order/created/v1` (local practice brokers such as Solace or Artemis use `abc/orders/created`); public practice OData: Northwind `https://services.odata.org/V2/Northwind/Northwind.svc/` |
| Business data | Sales orders `4500000101`–`4500000110`, customer `500000` XYZ Retail Ltd., materials `RAW001` Steel Sheet, `PACK01` Carton Box, `FG100` Steel Cabinet; countries IN, NZ, US, DE; currency INR |
| Sample payload (reuse and extend) | `<Orders><Order><OrderID>4500000101</OrderID><Customer>500000</Customer><Country>IN</Country><Item><Material>FG100</Material><Quantity>2</Quantity><Price>15000</Price></Item></Order>…</Orders>` |
| Alert mailbox | `integration-support@abc-manufacturing.example.com` |

Use only example.com-style domains for anything that is not a real public service.

## Toolkit: official sources only (use these links in ch2)
**Policy:** prefer open-source tools for everything that runs on the learner's machine. SAP cloud services (BTP, Integration Suite, Cloud Connector, Event Mesh, API Management, cTMS) have no open-source substitute; say so, and where useful point to an open-source way to practise the *concept* locally (e.g. Apache Camel for EIP patterns, WireMock for mock back ends).

| Tool / account | Official source | License / cost | Open-source alternative | Notes |
|---|---|---|---|---|
| SAP BTP trial account | https://www.sap.com/products/technology-platform/trial.html | Free trial (SAP service) | None: SAP service | Enable Integration Suite via the trial "Boosters" |
| SAP BTP free tier / enterprise | https://www.sap.com/products/technology-platform/pricing.html | Free tier / paid | None: SAP service | Some services/plans differ from trial; check availability |
| SAP Business Accelerator Hub (API sandbox, API keys) | https://api.sap.com | Free with SAP account | WireMock (https://wiremock.org) to mock an API locally | S/4HANA Cloud sandbox APIs for practice |
| SAP Help Portal: Cloud Integration | https://help.sap.com/docs/cloud-integration | Free | – | Primary reference for every step and adapter |
| SAP Cloud Connector + JDK | https://tools.hana.ondemand.com/#cloud | Free download (SAP software) | None for Cloud Connector itself; JDK: SapMachine is open source (https://sapmachine.io) | Windows/Linux/macOS (portable) |
| API client | Postman https://www.postman.com/downloads/ (freemium) | Freemium | **Bruno** (https://www.usebruno.com) or **Hoppscotch** (https://hoppscotch.io), both open source; also `curl` (https://curl.se) | Show requests so they work in any client; give a `curl` line for every call |
| Code editor | Visual Studio Code https://code.visualstudio.com | Free (Microsoft build) | **VSCodium** (https://vscodium.com), fully open-source build | XML, Groovy, XSLT extensions |
| Apache Groovy (local script testing) | https://groovy-lang.org/download.html | Open source | – | CPI runs Groovy in its own runtime; mock the Message class locally |
| XSLT / XPath testing | – | – | **Saxon-HE** (https://www.saxonica.com/download/java.xml), **xmllint** from libxml2 (https://gitlab.gnome.org/GNOME/libxml2) | Test mappings locally before deploying |
| Apache Camel (learn the engine CPI is built on) | https://camel.apache.org | Open source | – | Optional: run EIP patterns locally to understand CPI steps |
| Git | https://git-scm.com | Open source | – | Version scripts, XSLT and mappings |
| Text editor (Windows) | Notepad++ https://notepad-plus-plus.org | Open source | – | Optional |
| SFTP clients | WinSCP https://winscp.net, FileZilla https://filezilla-project.org | Open source | – | Inspect files written by CPI |
| SFTP test server | – | – | **SFTPGo** (https://github.com/drakkan/sftpgo) or OpenSSH server (https://www.openssh.com) | Expose to CPI only through Cloud Connector, never open to the internet |
| Certificates and keys | KeyStore Explorer https://keystore-explorer.org | Open source | **OpenSSL** (https://www.openssl.org), GnuPG for PGP (https://gnupg.org) | Keystores, CSRs, PGP key pairs |
| Mail (Mail adapter lab) | Gmail app passwords https://myaccount.google.com/apppasswords | Free account | **Mailpit** (https://mailpit.axllent.org) as a local test SMTP/IMAP server, reachable only via Cloud Connector | Gmail needs 2-step verification |
| Message broker (AMQP lab) | SAP Event Mesh / Advanced Event Mesh (SAP service) | Paid / plan-dependent | **Apache ActiveMQ Artemis** (https://activemq.apache.org/components/artemis/) or **RabbitMQ** (https://www.rabbitmq.com) with AMQP 1.0 | CPI's AMQP adapter speaks AMQP 1.0; check SAP Help for supported brokers and connectivity |
| Database (JDBC lab) | SAP HANA Cloud (in BTP trial/free tier) | Free tier / paid | PostgreSQL (https://www.postgresql.org) for SQL practice; check SAP Help for the databases the JDBC adapter supports | HANA Cloud is the main lab target |
| Mock back end / REST API | – | – | **WireMock** (https://wiremock.org), **json-server** (https://github.com/typicode/json-server) | Simulate receivers and error responses (HTTP 500, timeouts) |
| Northwind public OData | https://services.odata.org | Free public service | – | Read-only practice service |
| SAP Cloud Appliance Library (full S/4HANA) | https://cal.sap.com | Paid (hyperscaler costs) | None | Optional |
| SAP for Me (S-user, SAP GUI, notes) | https://me.sap.com | Customer/partner S-user | None | Optional |

If a topic needs something not on this list, use only the vendor's official site, say so, and look for an open-source alternative.

## Accuracy rules (critical)
- Never invent UI labels, adapter parameters, Camel headers, API classes/methods, limits or error texts. If you are not certain of an exact label or number, describe it generically and add "(label may differ by release; check SAP Help)". Prefer correctness over completeness.
- Well-known facts you can rely on: Integration Suite on Cloud Foundry (Neo is legacy); Design / Monitor / Discover / Settings areas; package → integration flow artifacts; Integration Process, Local Integration Process, Exception Subprocess; Start/End/Error End/Escalation End events; Content Modifier tabs Message Header, Exchange Property, Message Body; Camel Simple `${header.X}`, `${property.X}`, `${in.body}`, `${date:now:yyyy-MM-dd}`, `${camelId}`; Groovy entry `def Message processData(Message message)` with `import com.sap.gateway.ip.core.customdev.util.Message`; `messageLogFactory.getMessageLog(message)` and `addAttachmentAsString`; `ITApiFactory` with `SecureStoreService` for credentials; adapters HTTPS (sender), HTTP, SOAP, OData, IDoc, RFC, SFTP, FTP, Mail, AMQP, JMS, ProcessDirect, JDBC, Open Connectors, SuccessFactors, Ariba, Kafka; security material types User Credentials, OAuth2 Client Credentials, Secure Parameter, PGP keys, Keystore; log levels including Trace (trace expires automatically after a short period); role collections such as PI_Administrator, PI_Integration_Developer, PI_Business_Expert (state when names differ in newer setups using the Integration Suite booster).
- State release/plan differences honestly (trial vs enterprise, capabilities that need activation, features added in newer releases).
- Simple English. WHY before HOW. Explain each new term the first time it appears.
- Do not use em dashes in prose; use colons, commas or parentheses.

## Mermaid rules (Mermaid v10.9; broken diagrams look terrible)
- Diagram source inside `<div class="diagram"><pre class="mermaid">` starting at column 0.
- Wrap labels containing spaces or punctuation in double quotes: `A["Content Modifier: set headers"]`. Never use raw `<`, `>`, `&`, `#`, `;` or a double quote inside a label (write "less than", "and").
- Never use the bare word `end` in lowercase as a node id or label word, except to close a `subgraph`.
- Prefer `flowchart LR` / `flowchart TD` / `sequenceDiagram`. Max 15 nodes. No HTML in labels.

## HTML hygiene
- Valid HTML5; escape `&` and `<` in text. Every table has `<thead>` and `<tbody>`.
- External links: `target="_blank" rel="noopener"`.
- Links to other topics: relative `NN-file.html`.
