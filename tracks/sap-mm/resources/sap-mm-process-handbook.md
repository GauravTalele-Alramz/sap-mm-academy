# SAP S/4HANA MM Process Handbook

**Processes, T-codes, key concepts and memory tricks every 5-year MM consultant should know.**

*SAP MM Academy · Edition December 2026 · 37 topics · examples use the ABC Manufacturing Pvt. Ltd. training company*

> **How to use this handbook.** Each topic is a stand-alone, 2-page revision sheet with the same layout: one-line summary, key concepts, process diagram, steps with T-codes, the configuration behind it, a worked example, a memory trick and what experienced consultants know. Diagrams use Mermaid and render on GitHub, GitLab, VS Code and most Markdown viewers.
>
> Values, G/L accounts and document numbers are training examples. Menu paths and Fiori app names can differ by S/4HANA release and deployment; confirm in your system. SAP, S/4HANA and Fiori are trademarks of SAP SE; this handbook is not affiliated with SAP.

---

## Contents

- [Part 0. The Big Picture](#part-0-the-big-picture)
- **Beginner: foundations**
  - [1. S/4HANA & Fiori Navigation Basics](#1-s4hana--fiori-navigation-basics)
  - [2. Enterprise Structure](#2-enterprise-structure)
  - [3. Procure-to-Pay (P2P) Cycle](#3-procure-to-pay-p2p-cycle)
  - [4. Material Master Data](#4-material-master-data)
  - [5. Vendor Master (Business Partner)](#5-vendor-master-business-partner)
- **Intermediate: purchasing, planning, stock and invoice**
  - [6. Info Record, Source List and Quota Arrangement](#6-info-record-source-list-and-quota-arrangement)
  - [7. Purchase Requisition](#7-purchase-requisition)
  - [8. RFQ and Quotation](#8-rfq-and-quotation)
  - [9. Purchase Order](#9-purchase-order)
  - [10. Outline Agreements (Contracts and Scheduling Agreements)](#10-outline-agreements-contracts-and-scheduling-agreements)
  - [11. Release Strategy Procedure](#11-release-strategy-procedure)
  - [12. MRP / Consumption-Based Planning](#12-mrp--consumption-based-planning)
  - [13. Automatic PO Creation](#13-automatic-po-creation)
  - [14. Output Determination](#14-output-determination)
  - [15. Scales in Conditions](#15-scales-in-conditions)
  - [16. Pricing Procedure (Calculation Schema)](#16-pricing-procedure-calculation-schema)
  - [17. Material Valuation and Price Control](#17-material-valuation-and-price-control)
  - [18. Inventory Management and Goods Movements](#18-inventory-management-and-goods-movements)
  - [19. Physical Inventory](#19-physical-inventory)
  - [20. Logistics Invoice Verification](#20-logistics-invoice-verification)
  - [21. Stock Transfer and Stock Transport Orders](#21-stock-transfer-and-stock-transport-orders)
- **Advanced: special procurement and MM-FI**
  - [22. Subcontracting](#22-subcontracting)
  - [23. Vendor Consignment](#23-vendor-consignment)
  - [24. Pipeline Procurement](#24-pipeline-procurement)
  - [25. Service Procurement](#25-service-procurement)
  - [26. Third-Party Process (MM-SD)](#26-third-party-process-mm-sd)
  - [27. Split Valuation](#27-split-valuation)
  - [28. Return Purchase Order](#28-return-purchase-order)
  - [29. Account Determination (MM-FI)](#29-account-determination-mm-fi)
  - [30. Reservation and Scrapping](#30-reservation-and-scrapping)
  - [31. Freight Charges in PO](#31-freight-charges-in-po)
  - [32. Batch Management](#32-batch-management)
  - [33. Period-End Closing and MM Reports](#33-period-end-closing-and-mm-reports)
- **Consultant toolkit**
  - [34. Important SAP MM Tables](#34-important-sap-mm-tables)
  - [35. Bulk Configuration and Mass Maintenance](#35-bulk-configuration-and-mass-maintenance)
  - [36. LSMW and Data Migration](#36-lsmw-and-data-migration)
  - [37. Consultant Playbook](#37-consultant-playbook)
- [Appendix A. Movement types every consultant knows by heart](#appendix-a-movement-types-every-consultant-knows-by-heart)
- [Appendix B. Account determination keys (OBYC)](#appendix-b-account-determination-keys-obyc)
- [Appendix C. T-code index by topic](#appendix-c-t-code-index-by-topic)
- [Appendix D. All memory tricks on one page](#appendix-d-all-memory-tricks-on-one-page)

---

## Part 0. The Big Picture

> **In one line:** MM buys, stores and values material; every MM step creates a document, and every valuated step also creates an accounting entry.

### 0.1 The practice company used in every example

| Object | Value | Object | Value |
|---|---|---|---|
| Company code | `1000` ABC Manufacturing Pvt. Ltd. (INR, YCOA) | Inter-company | CC `2000` ABC Trading, plant `2000` Bengaluru |
| Plants | `1000` Pune (manufacturing), `1100` Chennai (distribution) | Storage locations | `RM01` raw, `FG01` finished, `SP01` spares, `QI01` quality |
| Purchasing org / groups | `1000` (central `9000`) / `001` raw material, `002` indirect | Vendors | `300000` Steel Suppliers, `300001` Global Packaging, `300002` Express Freight, `300005` Sub-con Fabricators |
| Materials | `RAW001` steel sheet (ROH, KG, val. class `3000`), `PACK01`, `FG100`, `SPR01`, `SRV01` | G/L (examples) | `13100000` inventory RM, `21100000` GR/IR, `51100000` consumption RM |
| Documents | PR `10000010`, PO `4500000101`, material doc `5000000101`, invoice `5105600101` | Cost center | `CC1000` production |

All values are training values. Menu paths and Fiori app names can differ slightly by S/4HANA release and deployment.

### 0.2 Procure-to-Pay: the backbone of MM

```mermaid
flowchart LR
  A["Requirement - MD01N / ME51N"] --> B["Source - ME41 ME47 ME49 / info record"]
  B --> C["Purchase order - ME21N"]
  C --> D["Release - ME29N / ME28"]
  D --> E["Output to vendor - ME9F"]
  E --> F["Goods receipt - MIGO 101"]
  F --> G["Invoice - MIRO"]
  G --> H["Payment - F110 (FI)"]
  F -.->|"Dr BSX / Cr WRX"| FI[("Financial Accounting")]
  G -.->|"Dr WRX / Cr Vendor"| FI
```
*Every MM topic either configures, feeds or varies this one flow.*

| Step | T-code | Document created | Accounting entry |
|---|---|---|---|
| Plan or request | `MD01N`, `ME51N` | Purchase requisition `10000010` | None |
| Find a source | `ME41` → `ME47` → `ME49`, `ME11`, `ME01` | RFQ / quotation, info record, source list | None |
| Order | `ME21N` (`ME59N` automatic) | Purchase order `4500000101` (commitment in CO if account-assigned) | None |
| Approve | `ME29N`, `ME28` | Released PO | None |
| Receive | `MIGO` movement type `101` | Material document `5000000101` + journal entry | Dr `13100000` Inventory (BSX) / Cr `21100000` GR/IR (WRX) |
| Invoice | `MIRO` | Supplier invoice `5105600101` + journal entry | Dr `21100000` GR/IR (WRX) / Cr Vendor `300000` |
| Pay | `F110` (FI) | Payment document | Dr Vendor / Cr Bank |

**Memory trick: "Real Pros Order, Release, Get Invoices Paid"**: **R**equisition, **P**ick source, **O**rder, **R**elease, **G**oods receipt, **I**nvoice, **P**ayment.

**Example.** MRP sees `RAW001` below 500 KG at plant `1000` and creates PR `10000010` for 1,000 KG. The buyer converts it to PO `4500000101` with vendor `300000` at INR 80/KG (price from the info record). The PO is released, printed, and the steel arrives: `MIGO 101` posts Dr Inventory 80,000 / Cr GR/IR 80,000. The invoice arrives for INR 80,000: `MIRO` posts Dr GR/IR 80,000 / Cr Vendor 80,000, and `F110` pays it.

### 0.3 Organizational structure: where every document lives

```mermaid
flowchart TD
  CL["Client 100"] --> CC["Company code 1000 - legal entity, books"]
  CC --> P1["Plant 1000 Pune - valuation area"]
  CC --> P2["Plant 1100 Chennai"]
  P1 --> S1["Storage locations RM01 FG01 SP01 QI01"]
  PO["Purchasing org 1000 - negotiates"] --- P1
  PO --- P2
  PG["Purchasing group 001 - buyer"] -.-> PO
```
*Company code = books, plant = stock and valuation, storage location = physical place, purchasing org = who may buy.*

**Memory trick: "Can Pune Store Purchases?"**: **C**ompany code → **P**lant → **S**torage location, then **P**urchasing org assigned to plant.

### 0.4 How MM talks to FI: the valuation chain

```mermaid
flowchart LR
  MT["Movement type e.g. 101"] --> VS["Value string WE01"]
  VS --> TK["Transaction keys BSX WRX GBB PRD"]
  MAT["Material: valuation class 3000"] --> GL
  PL["Plant: valuation grouping code 0001"] --> GL
  TK --> GL["OBYC table T030 - G/L account"]
  GL --> JE["Journal entry in ACDOCA"]
```
*SAP never asks the user for a G/L account on a goods movement: it derives it.*

**Memory trick: "Can Good Teams Make Value"**: **C**hart of accounts, **G**rouping code, **T**ransaction key, **M**odifier, **V**aluation class: the five keys of `OBYC`.

### 0.5 Special procurement at a glance

| Process | PO item category | Special stock | Key movements | Settlement | Signature T-codes |
|---|---|---|---|---|---|
| Standard | (blank) | – | `101`, `122`/`161` returns | `MIRO` | `ME21N`, `MIGO` |
| Subcontracting | `L` | `O` (stock provided to vendor) | `541` send components, `101` GR + `543` consumption | `MIRO` (processing fee) | `ME2O`, `MIGO` |
| Vendor consignment | `K` | `K` | `101` into consignment, `201 K` / `411 K` withdrawal | `MRKO` | `MIGO`, `MRKO` |
| Pipeline | no PO | `P` | `201 P` withdrawal | `MRKO` | `MRKO` |
| Stock transfer | `U` (doc type `UB`) | stock in transit | `351` / `641` issue, `101` receipt (or `301`, `303`/`305` without STO) | none intra-company | `ME21N`, `VL10B`, `MIGO` |
| Third-party | `S` | none (no stock) | optional statistical GR | `MIRO` then SD billing | `ME21N`, `MIRO` |
| Services | `D` | none | service entry sheet / lean services confirmation | `MIRO` | `ML81N` (classic) |

**Memory trick: "Let Kings Use Silver Daggers"**: **L** subcontracting, **K** consignment, **U** stock transfer, **S** third-party, **D** services.

### 0.6 The learning map

```mermaid
flowchart TD
  B1["Foundations: navigation, org, P2P, master data (1-5)"] --> B2["Purchasing: sources, PR, RFQ, PO, contracts, release (6-11)"]
  B2 --> B3["Planning and pricing: MRP, auto PO, output, scales, pricing (12-16)"]
  B3 --> B4["Stock and money: valuation, IM, PI, invoice, STO (17-21)"]
  B4 --> B5["Special procurement and FI (22-32)"]
  B5 --> B6["Consultant toolkit: period end, tables, bulk, migration, playbook (33-37)"]
```
*Read in order the first time; afterwards use each section as a stand-alone 3-minute revision sheet.*

---

## 1. S/4HANA & Fiori Navigation Basics

> **In one line:** We configure only in the development system through SPRO, move every change by transport request through QAS to production, and your users work in SAP GUI or the role-based Fiori Launchpad.

**Why it matters:** Every P2P step (PR, PO, GR, invoice, payment) is executed through SAP GUI or Fiori, and every MM setting is built in SPRO. A three-system landscape with recorded transports protects live business from untested changes and gives auditors a trail of who changed what and when.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| System (SID) and landscape | One SAP installation with a 3-character System ID; systems are chained by transport routes, usually DEV → QAS → PRD | S4D (dev), S4Q (quality), S4P (production) |
| Client (client-dependent vs cross-client) | Self-contained unit inside a system with its own master data, transaction data and client-specific customizing (3-digit number); users are client-specific. Client-dependent tables have `MANDT` as first key and affect one client; cross-client objects (programs, table definitions, factory calendar, units of measure) affect all clients | S4D-100 golden customizing, S4D-200 unit test, S4D-300 sandbox, 000 SAP reference; `T024` is client-dependent, `T000` cross-client |
| SPRO / IMG and customizing | `SPRO` opens the Implementation Guide (SAP Reference IMG, F5). Customizing = changing table entries through IMG, no coding. Every SPRO screen is a window onto a table | Purchasing group 002 is a row in `T024` (view `V_T024`) |
| Customizing vs workbench request | Customizing request carries client-specific table entries (`SE10`); workbench request carries repository objects and cross-client entries (`SE09`). Each user saves into a **task**; release tasks, then the request; `STMS` imports it. Import return code 0 = success, 4 = warnings (usually OK), 8 = errors, 12 = aborted | Request `S4DK900245` with task `S4DK900246`, imported to S4Q with RC 0 |
| Client settings (`SCC4`) | Client role and change option: automatic recording, no recording, or no changes allowed. Decides whether SPRO prompts for a request | DEV 100 = Customizing + automatic recording; PRD 100 = no changes allowed |
| Fiori Launchpad content | **Business catalog** grants app access (target mappings); **space/page** only defines the tile layout. A user needs both, assigned through a business role (`PFCG`) | `SAP_BR_PURCHASER` copied to `Z_BR_PURCHASER_IN` |
| Command field prefixes | `/n` = New transaction in the same session (unsaved data lost); `/o` = Other (new) session, current work kept | `/oMMBE` while a PO is open in `ME21N` |
| ECC vs S/4HANA | HANA-only DB; `MATDOC` replaces `MKPF`/`MSEG`; `ACDOCA` Universal Journal; Business Partner replaces `XK01`/`FK01`/`MK01`; 40-char material number; Material Ledger mandatory; `MIGO` replaces `MB01`/`MB1A`/`MB1C`. Public cloud has no SPRO and no SAP GUI (SSCUIs in "Manage Your Solution") | "Transaction MB01 does not exist" in S/4HANA |

### Process flow
```mermaid
flowchart TD
  A["Change request CR-1024"] --> B["Configure in S4D-100 - SPRO"]
  B --> C["Save into customizing request - SE10"]
  C --> D["Copy to S4D-200 - SCC1, unit test"]
  D --> E["Release task, then request"]
  E --> F["Import to QAS - STMS"]
  F --> G{"UAT passed?"}
  G -->|"No"| B
  G -->|"Yes"| H["CAB approval"]
  H --> I["Import to PRD - STMS"]
  I --> J["Users run Fiori or SAP GUI"]
```
*The change lifecycle: configuration is built once in DEV and only ever reaches PRD by transport.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Raise and analyse change request | Key user, MM consultant | ITSM tool (ChaRM, Cloud ALM) | – | Change ticket CR-1024, config design |
| 2 | Configure in golden client, save into customizing request | MM consultant | `SPRO` / `OME4`, `SE10` | – | Table entry recorded in request + task |
| 3 | Copy to unit-test client and test | MM consultant | `SCC1`, `ME21N` | – | Test PO in DEV 200 |
| 4 | Release task, then request | MM consultant | `SE10` | – | Export log |
| 5 | Import to QAS, then integration test / UAT | Basis, key users | `STMS` | Manage Purchase Orders | Import log RC 0/4, signed test scripts |
| 6 | CAB approval and import to PRD, smoke test | Change manager, Basis | `STMS`, `OME4` (display) | – | Import log; live configuration |
| 7 | Give users access (role, space, page) | Security | `PFCG` | Manage Launchpad Spaces / Manage Launchpad Pages | Tiles visible and working |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Client role and recording | `SCC4` (Basis, not in SPRO) | Whether changes are recorded in a request, allowed without recording, or blocked |
| Transport routes | `STMS` | Where released requests go (DEV → QAS → PRD) |
| Customizing / workbench requests | `SE10` / `SE09` (`SE01` extended) | Which changes travel together, owner, description |
| Client copy by request | `SCC1` (run in target client) | Unit testing in client 200 before release |
| Roles, catalogs, spaces and pages | `PFCG`, `/UI2/FLPD_CUST` | Which T-codes and Fiori apps each user can open |

### Example: ABC Manufacturing
1. CR-1024: Pune needs purchasing group 002 "Indirect/Services". The consultant creates it in S4D-100 with `OME4` and saves into `S4DK900245` (task `S4DK900246`).
2. She copies the request to S4D-200 with `SCC1` and creates a test PO with group 002 in `ME21N`.
3. Security copies `SAP_BR_PURCHASER` to `Z_BR_PURCHASER_IN` (EKORG 1000, WERKS 1000/1100) and adds space "Procurement" with page "Purchasing".
4. Requests are released; Basis imports to S4Q (RC 0), UAT passes, then to S4P (RC 0). `SE16N` on `T024` in S4P shows EKGRP 002.
5. Buyer Priya opens Manage Purchase Orders in S4P and creates PO 4500000101 for supplier 300001, material PACK01, plant 1000, group 002. No accounting entry is created by configuration itself.

### Memory trick
**D-Q-P and "N-ew, O-ther"**: Landscape = Develop, Question (test), Produce. `/n` = New in the same window (old work gone), `/o` = Other window (old work kept). "SE09 for coders, SE10 for configurers, STMS for movers, SCC4 for gatekeepers." Analogy: test kitchen (DEV), chef tasting (QAS), customers served (PRD); the waiter is the transport request.

### What a 5-year consultant knows
- **Transport sequence matters.** If request B uses an object created in request A (for example an FI object), A must be imported first, or the import ends with RC 8. Keep a transport tracker with dependencies; never hot-fix QAS or PRD.
- **No request prompt in SPRO?** The client is set to changes without automatic recording (sandbox), or the activity is a "current setting" not transported by design (some number range intervals, posting periods `MMPV`/`OB52`, exchange rates).
- **Find the table behind any screen:** F1 → Technical Information (table and field, e.g. `EKKO-EKGRP`), `SE11` for structure and check tables, `SE16N` for current values (display only), `SCU3` for change logs. Never edit customizing tables directly: no checks, no log, no transport, an audit finding.
- **"Not authorized" errors:** ask the user to run `SU53` immediately after the error. Fiori "Could not open app" usually means the business catalog is missing from the role, the OData service is inactive (`/IWFND/MAINT_SERVICE`), or back-end authorization is missing.
- **"Client not modifiable"** means you are in the wrong client (unit test, QAS or PRD). Redo the change in S4D-100; never ask Basis to open QAS/PRD.

**Key tables:** `T000`, `T001W`, `T024`, `T024E`, `T161`, `T156`, `MATDOC`, `ACDOCA`, `E071K`

---

## 2. Enterprise Structure

> **In one line:** The enterprise structure maps your legal entities, sites, stock areas and buying departments into SAP, and every PR, PO, goods receipt and invoice carries these units to decide whose books are posted, where stock sits and who may buy.

**Why it matters:** Org units decide which company code's books are updated, where stock is tracked, how it is valued and who negotiates with suppliers. It is the first configuration on any project and is practically irreversible once documents are posted, so the design is a go-live critical decision.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Company code | Smallest unit with a complete set of books (balance sheet, P&L). Currency, chart of accounts and fiscal year variant are assigned here; FI owns it. Optional **company** (`OX15`) groups company codes for consolidation | 1000 ABC Manufacturing Pvt. Ltd., INR, `YCOA`, `V3` |
| Plant | Operational site (factory, warehouse, branch). Belongs to **exactly one** company code; a company code can have many plants. No company code field on `T001W`: SAP reads `T001W-BWKEY` → `T001K-BUKRS` (chain WERKS → BWKEY → BUKRS) | 1000 Pune, 1100 Chennai → CC 1000; 2000 Bengaluru → CC 2000 |
| Storage location | Place inside a plant where stock is kept by quantity. Always **plant-specific**: the same code in two plants is two different rows | Plant 1000: RM01, FG01, SP01, QI01; plant 1100: FG01 |
| Valuation level / valuation area | Client-wide decision (`OX14`): value stock per plant (recommended, required for PP and split valuation by plant) or per company code. Practically irreversible once materials are valuated | Valuation area = plant, so `MBEW-BWKEY` = 1000 |
| Purchasing organization and its types | Unit that negotiates conditions and is legally responsible for purchases. **Plant-specific** (one plant), **cross-plant** (several plants of one CC, most common), **cross-company-code** (no company code assigned in `OX01`, plants of several CCs) | 1000 buys for 1000 and 1100; 9000 central, `T024E-BUKRS` blank |
| Standard purchasing org | Default purchasing org of a plant, used for automatic source determination (PR to PO), consignment and pipeline settlement, stock transfers. Stored in `T001W-EKORG` | Plant 1000 → 1000; plant 2000 → 9000 |
| Reference purchasing org | Purchasing org whose contracts (and optionally conditions) other purchasing orgs may use for release orders | 1000 → reference 9000; contract 4600000010 in 9000 |
| Purchasing group | Buyer or buyer desk, **not assigned to any org unit** (valid client-wide). Printed on the PO, used in reporting, release strategy and authorizations | 001 Raw material buyer, 002 Indirect/Services |

### Process flow
```mermaid
flowchart TD
  CL["Client 100"] --> CC1["Company code 1000 INR"]
  CL --> CC2["Company code 2000 ABC Trading"]
  CC1 -->|"OX18"| P1["Plant 1000 Pune"]
  CC1 -->|"OX18"| P2["Plant 1100 Chennai"]
  CC2 -->|"OX18"| P3["Plant 2000 Bengaluru"]
  P1 -->|"OX09"| SL["Storage locations RM01 FG01 SP01 QI01"]
  PO1["Purch. org 1000"] -.->|"OX01"| CC1
  PO1 -.->|"OX17"| P1
  PO1 -.->|"OX17"| P2
  PO9["Purch. org 9000 - cross-company"] -.->|"OX17"| P3
  PO9 -.->|"OX17"| P1
  PO1 -.->|"reference org"| PO9
```
*ABC hierarchy: solid lines are legal and stock assignments, dotted lines are purchasing responsibility. Purchasing groups 001/002 hang on nothing.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Org design sign-off, then company code (copy) and controlling area | Business, FI / CO team | `OX02` / `EC01`, `OKKP` | – | Design document, customizing request |
| 2 | Set valuation level, define plants and storage locations | MM team | `OX14`, `OX10` / `EC02`, `OX09` | – | `TCURM`, `T001W`, `T001L` |
| 3 | Define purchasing orgs and groups | MM team | `OX08`, `OME4` | – | `T024E`, `T024` |
| 4 | Assign org units | MM / FI team | `OX18`, `OX01`, `OX17`, SPRO (standard and reference org) | – | `T001K`, `T024E-BUKRS`, `T024W`, `T001W-EKORG`, `T024Z` |
| 5 | Initialize MM period | MM team | `OMSY` (then `MMPV`, display `MMRV`) | – | `MARV` current period |
| 6 | Extend materials and suppliers to the new units | Master data team | `MM01`, `BP` | Manage Product Master Data | `MARC`, `MARD`, `MBEW`, `LFM1`, `LFB1` |
| 7 | First P2P test (PO, GR) | MM team | `ME21N`, `MIGO` | Manage Purchase Orders, Post Goods Receipt for Purchasing Document | PO and material document with org units |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Define valuation level | `OX14` (Enterprise Structure → Definition → Logistics - General) | Valuation area = plant or company code, for the whole client |
| Assign plant to company code | `OX18` | Which company code's books receive the plant's postings (creates `T001K` link) |
| Assign purchasing org to company code | `OX01` | Company-code-specific org; blank = cross-company-code |
| Assign purchasing org to plant | `OX17` | For which plants the org may buy (many-to-many; row existence in `T024W` is the setting) |
| Standard / reference purchasing org | SPRO → Enterprise Structure → Assignment → Materials Management | Default org for automatic PO creation; use of central contracts |
| Maintain company codes for MM | `OMSY` | Starting MM posting period of a new company code |

### Example: ABC Manufacturing
1. Valuation at plant level. Plants 1000 and 1100 → CC 1000; plant 2000 → CC 2000 (`OX18`).
2. Purchasing org 1000 → CC 1000 and plants 1000, 1100; central org 9000 has no company code and serves 1000, 1100, 2000. Org 1000 references 9000 for release orders.
3. MM period for CC 1000 and 2000 set to 2026 / 08 in `OMSY`.
4. Buyer creates PO 4500000101: EKORG 1000, EKGRP 001, BUKRS 1000, vendor 300000, RAW001 100 KG, plant 1000, RM01, referencing contract 4600000010 of org 9000.
5. Storekeeper posts GR in `MIGO` to RM01 (material doc 5000000101). Valuation area 1000 → company code 1000:

| Dr/Cr | G/L account | Amount (INR) |
|-------|-------------|--------------|
| Dr | 13100000 Inventory raw material | 6,500.00 |
| Cr | 21100000 GR/IR clearing | 6,500.00 |

6. Negative test: a PO with org 1000 for plant 2000 must fail.

### Memory trick
**"Can Companies Plant Seeds Properly?"**: Client → Company code → Plant → Storage location, with Purchasing org on the side. Assignment codes: "Plant 18, Purchase 01, Purchase-Plant 17" (`OX18` plant → CC, `OX01` purch. org → CC, `OX17` purch. org → plant).

### What a 5-year consultant knows
- **Plant or storage location?** Different valuation (price), planning or legal separation needs a new plant; same price and planning needs only a storage location (e.g. RJ01 for rejects).
- **"Purchasing organization 1000 not responsible for plant 2000"** = no `T024W` row. Use the correct org (9000) rather than adding 1000 to another legal entity's plant.
- **Period errors:** `M7 053` = MM period not open (`MMRV`, run `MMPV`, or `OMSY` for a new CC; schedule `MMPV` monthly). `F5 201` = FI period closed (`OB52`, owned by FI).
- **New plant = mini-project:** copy with `EC02`, `OX18`, `OX09`, `OX17`, standard org, valuation grouping code (`OMWD`) and `OBYC` check (else `M8 147` at first GR), material and source data extension, roles. Transport order: FI company code → CO → MM definitions → assignments.
- **Never delete or reassign** a plant or company code that has documents, and never edit `T001K` or `T024W` via `SE16N`. Create a new unit and block the old one.
- **S/4HANA:** definitions and T-codes are unchanged on-premise, but Material Ledger is active for every valuation area, so FI ledger and currency settings must be complete before posting. Public cloud creates org units through SSCUIs.

**Key tables:** `T000`, `T880`, `T001`, `TKA01`, `T001W`, `T001K`, `T001L`, `TCURM`, `T024E`, `T024W`, `T024Z`, `T024`, `MARV`, `MARC`, `MARD`, `MBEW`, `LFM1`, `LFB1`, `EKKO`, `EKPO`

---

## 3. Procure-to-Pay (P2P) Cycle

> **In one line:** P2P takes a requirement through requisition, sourcing, purchase order, goods receipt, invoice verification and payment, with every step leaving a linked document so you pay only for what arrived at the agreed price.

**Why it matters:** P2P controls spending (only approved needs become orders at negotiated prices), protects cash through the 3-way match and updates stock and liabilities in real time. It spans MM (purchasing, inventory, invoice verification) and FI (accounts payable, payment), with CO receiving costs; every later MM topic is a variant or a detail of this cycle.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Document chain and accounting effect | PR, RFQ and PO create **no accounting entry** (an account-assigned PO creates a CO commitment). Only valuated GR, invoice and payment post to FI | PR 10000010 → PO 4500000101 → GR 5000000101 → invoice 5105600101 |
| Purchase requisition (PR) | Internal request to purchasing; may need release (`ME54N`). Converted to PO manually or automatically (`ME59N`) | PR 10000010 from MRP, type NB |
| RFQ / quotation | Optional sourcing step: RFQ to vendors (`ME41`), quotation entered in the RFQ (`ME47`), comparison (`ME49`). Skipped when a source exists (info record, contract, scheduling agreement) | RFQ 6000000010, type AN |
| Purchase order and document types | Legally binding order. Document type (`T161`, standard NB) controls number range, allowed item categories, field selection | NB, range 45 → 4500000101 |
| Goods receipt and movement types | `MIGO` 101 creates a material document (`MATDOC`) and, if valuated, an accounting document. 102 = reversal, 122 = return to vendor | 5000000101 into 1000/RM01 |
| GR/IR clearing account | Credited at GR (`WRX`), debited at invoice; balance = received not invoiced (or vice versa). Should net to zero per PO | 21100000 |
| Logistics invoice verification (3-way match) | `MIRO` checks PO price/quantity vs GR quantity vs invoice. Variance above `OMR6` tolerance (keys PP price, DQ quantity, BD small differences) posts with payment block **R**, released in `MRBR`. GR-based IV: invoice must refer to a GR | Invoice 1.5% above PO price blocked when PP = 1% |
| Account determination and price difference | `OBYC` maps transaction key + valuation class to G/L: `BSX` inventory, `WRX` GR/IR, `PRD` price difference, `GBB` offsetting. Invoice price difference goes to `PRD` for standard price (S); for moving average (V) with stock on hand it goes to inventory and changes the price | YCOA / BSX / 3000 → 13100000 |

### Process flow
```mermaid
flowchart TD
  A["Need - MRP or user"] --> B["PR 10000010 - ME51N"]
  B --> C{"Release required?"}
  C -->|"Yes"| D["Release PR - ME54N"]
  C -->|"No"| E{"Source known?"}
  D --> E
  E -->|"No"| F["RFQ and quotations - ME41 ME47 ME49"]
  E -->|"Yes"| G["PO 4500000101 - ME21N"]
  F --> G
  G --> I["GR 5000000101 - MIGO 101"]
  I --> J["Invoice 5105600101 - MIRO"]
  J --> K{"Blocked?"}
  K -->|"Yes"| L["Release - MRBR"]
  K -->|"No"| M["Payment - F110"]
  L --> M
```
*Standard stock P2P with its decision points: approval, sourcing and invoice block.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create PR (manual or MRP) | Requester / planner | `ME51N` (MRP `MD01N`) | Create Purchase Requisition; Manage Purchase Requisitions | PR 10000010 |
| 2 | Approve PR (if strategy) | Department head | `ME54N` / `ME55` | – | Release status |
| 3 | Request and compare quotations | Purchasing | `ME41`, `ME47`, `ME49` | Manage RFQs; Manage Supplier Quotations; Compare Supplier Quotations | RFQ 6000000010, winning quotation |
| 4 | Create, release and send PO | Purchasing | `ME21N`, `ME29N`, output | Manage Purchase Orders (F0842A) | PO 4500000101 |
| 5 | Receive goods | Stores | `MIGO` (101) | Post Goods Receipt for Purchasing Document | Material doc 5000000101 + accounting doc |
| 6 | Verify and post invoice | Accounts payable | `MIRO` (park `MIR7`, cancel `MR8M`) | Create Supplier Invoice; Manage Supplier Invoices | Invoice 5105600101 + FI doc |
| 7 | Release blocked invoices | AP / purchasing | `MRBR` | – | Payment block removed |
| 8 | Pay vendor | Treasury / AP | `F110` | Manage Automatic Payments | Payment document |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| PR / RFQ / PO document types | SPRO → MM → Purchasing → (Purchase Requisition / RFQ/Quotation / Purchase Order) → Define Document Types; number ranges `OMH7` / `OMH6` | Numbering, allowed item categories, field selection |
| GR movement type | `OMJJ` | Behaviour of 101 (stock type, value update, account grouping WE) |
| Automatic account determination | `OBYC` (simulate `OMWB`) | G/L accounts for GR and invoice |
| Invoice tolerances | `OMR6` | When an invoice is blocked for payment |
| Payment program (FI) | `FBZP` | Payment methods and banks for `F110` |

### Example: ABC Manufacturing
1. MRP creates PR 10000010 for 1,000 KG RAW001 (plant 1000, RM01, group 001).
2. RFQ 6000000010 to two vendors; Steel Suppliers Ltd. (300000) wins at INR 65/KG. PO 4500000101 = INR 65,000.
3. `MIGO` 101 posts material doc 5000000101. `MIRO` posts invoice 5105600101 for INR 76,700 (18% GST). `F110` pays on day 30.

| Step | Dr | Cr | INR |
|------|----|----|-----|
| GR | 13100000 Inventory RM (`BSX`) | 21100000 GR/IR (`WRX`) | 65,000.00 |
| Invoice | 21100000 GR/IR 65,000 + input GST 11,700 | Vendor 300000 (recon 21000000) | 76,700.00 |
| Payment | Vendor 300000 | Bank outgoing clearing | 76,700.00 |

4. Validate: `ME23N` PO history shows GR and invoice equal; GR/IR nets to zero (`FBL3N`); vendor item cleared (`FBL1N`).

### Memory trick
**P-R-Q-O-G-I-P ("Please Reply Quickly, Order Goods, Invoice, Pay")**: PR, RFQ, Quotation, Order, Goods receipt, Invoice, Payment. "Money moves only when goods or paper move": GR moves goods (BSX/WRX), invoice moves paper (WRX/vendor), payment moves money.

### What a 5-year consultant knows
- **First test fails in a new system?** Check in order: org assignments, master data extended to the plant, open periods, account determination, tolerances. Most failures are in the first three.
- **Typical errors:** `M8 147` (no `OBYC` entry, e.g. `WRX` for YCOA), `M7 053` (MM period, `MMPV`), `F5 201` (FI period, `OB52`), "no selectable items" in `MIGO` (PO not released, delivery completed, GR indicator not set), "balance not zero" in `MIRO` ("Calculate tax" not ticked). Never remove the GR indicator to bypass: you lose the 3-way match.
- **Invoice not paid by `F110`:** payment block R or manual block, not yet due, vendor not in run parameters, missing bank details or payment method on the BP, `FBZP` config.
- **GR/IR hygiene:** analyse with `MB5S`, clear justified differences with `MR11` at period end. Changing `OBYC` affects future postings only, so open received POs may clear GR/IR across two accounts.
- **S/4HANA:** supplier is a BP, `MIGO` only (`MATDOC`), postings in `ACDOCA` with Material Ledger always active, Fiori RFQ apps are strategic, BRF+ output management is the default for POs, flexible workflow replaces release strategy in new implementations.
- **Variants** change one link of the chain: account-assigned (K, F, A), services (service entry sheet), subcontracting (541/543), consignment (`MRKO`), stock transport order, third-party.

**Key tables:** `EBAN`, `EKKO`, `EKPO`, `EKBE`, `MATDOC`, `MBEW`, `RBKP`, `T161`, `T163`, `T163K`, `T156`, `T030`, `T025`, `T169G`, `T042Z`

---

## 4. Material Master Data

> **In one line:** The material master is the single record every logistics document reads, where each department maintains its own view and the material type decides which views exist and how the material is numbered, stocked and valued.

**Why it matters:** PRs, POs, goods receipts, issues and sales orders all default from the material master, so a wrong master means wrong documents everywhere. Valuation class and price control decide stock values and G/L accounts, MRP fields create PRs automatically, and the purchasing group routes them to the right buyer.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Organizational levels and tables | Client (`MARA`: basic data, base unit, material group), plant (`MARC`: purchasing, MRP, plant status), storage location (`MARD`), valuation area (`MBEW`: accounting), sales org/channel (`MVKE`), warehouse (`MLGN`). Descriptions in `MAKT`, units in `MARM` | RAW001: `MARC` 1000, `MARD` 1000/RM01, `MBEW` 1000 |
| Material type | Groups materials with the same behaviour (`T134`, `OMS2`): allowed views, number range, default price control, account category reference (allowed valuation classes), quantity/value update per valuation area (`T134M`). Always copy a standard type | ROH → ZROH; FERT has no purchasing view by default; NLAG non-stock; UNBW quantity only, no value; DIEN no quantity/value update |
| Industry sector | Controls screen sequence and field selection by industry. **Cannot be changed after creation** | M Mechanical engineering |
| Number ranges | Per number range group of material types (`MMNR`): internal (system-assigned) and/or external (user-entered) intervals. Material number up to 40 characters in S/4HANA (ECC 18) once extended length is activated (`OMSL`) | ZROH: external alphanumeric for RAW001; FERT internal |
| Field selection | Field status Hide / Display / Required / Optional per field selection group (`OMSR`) and field reference (material type, industry sector, plant, transaction). **Strongest wins**: Hide > Display > Required > Optional (`OMS9`) | `MARC-EKGRP` Required for ZROH |
| Valuation class | Links the material to G/L accounts via `OBYC` (`MBEW-BKLAS`). Allowed classes come from the material type's account category reference (`OMSK`). Cannot be changed while stock or open POs exist | 3000 raw materials, reference 0001 |
| Price control | **S** standard price (fixed; differences to price difference account) or **V** moving average price (recalculated with receipts/invoices). Material Ledger is mandatory in S/4HANA | RAW001: V, INR 65/KG; FG100: S |
| Material status | Blocks usage per application: blank = no message, A = warning, B = error (`OMS4`, `T141`). Cross-plant (`MARA-MSTAE`) or plant-specific (`MARC-MMSTA`) | Z1: purchasing B, inventory management blank |

### Process flow
```mermaid
flowchart TD
  A["New material request"] --> B{"Duplicate exists?"}
  B -->|"Yes"| C["Reuse or extend existing"]
  B -->|"No"| D["Basic data - MM01, master data team"]
  D --> E["Purchasing view - purchasing"]
  E --> F["MRP views - planning"]
  F --> G["Storage and QM views - stores, quality"]
  G --> H["Accounting and costing - finance"]
  H --> J["Material ready for P2P"]
  J --> K["Info record - ME11"]
```
*Creation and enrichment: each department maintains its own view; the material is complete only when all relevant views exist.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Raise request and check duplicates | Requester, master data team | Form / MDG; `MM60`, `MM03` | – | Request ID |
| 2 | Create basic data | Master data team | `MM01` | Manage Product Master Data | `MARA`, `MAKT` |
| 3 | Maintain purchasing and MRP views | Purchasing, planning | `MM01` / `MM02` | Manage Product Master Data | `MARC` data, change document |
| 4 | Maintain storage and QM views | Stores, quality | `MM01` | – | `MARD`, QM data |
| 5 | Maintain accounting and costing views | Finance / costing | `MM01` | – | `MBEW` (valuation class, price) |
| 6 | Extend to other plants / storage locations | Master data team | `MM01` (copy from), `MM50`, `MMSC` | – | New `MARC` / `MARD` / `MBEW` |
| 7 | Change, block, flag for deletion | Master data team | `MM02`, `MM17`, `MM06`; change log `MM04` | – | Change documents |
| 8 | Create info record (optional) | Purchasing | `ME11` | – | Info record |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Material type attributes | `OMS2` (Logistics - General → Material Master → Basic Settings → Material Types) | Views, price control, account category reference, quantity/value update |
| Number ranges | `MMNR` | Internal/external numbering per material type group |
| Field selection | `OMS9` (fields to groups: `OMSR`); industry sector `OMS3` | Required / optional / display / hidden fields |
| Valuation classes | `OMSK` (MM → Valuation and Account Assignment → Account Determination) | Which valuation classes each material type may use |
| Material groups and statuses | `OMSF`, `OMS4` | Reporting grouping; blocking per application |
| G/L per valuation class | `OBYC` | Accounts posted at every movement (FI-owned accounts) |

### Example: ABC Manufacturing
1. ZROH copied from ROH (`OMS2`): views Basic, Purchasing, MRP, Storage, Accounting, Costing; price control V; reference 0001 → valuation class 3000. External interval in `MMNR`; purchasing group required (`OMS9`); status Z1 blocks purchasing (`OMS4`).
2. Master data creates RAW001 Steel Sheet (ZROH, M, KG, STEEL, group 001, MRP type PD, 1000/RM01, valuation class 3000, V, INR 65/KG). No accounting entry at creation.
3. Purchasing sets Z1 on obsolete SPR01: `ME21N` gives an error, `MIGO` 201 is still allowed.
4. First GR of 100 KG, then issue to production cost center (201):

| Step | Dr | Cr | INR |
|------|----|----|-----|
| GR 101 | 13100000 Inventory RM (`BSX`) | 21100000 GR/IR (`WRX`) | 6,500.00 |
| GI 201 | 51100000 Consumption RM, CC1000 (`GBB`-VBR) | 13100000 Inventory RM (`BSX`) | 6,500.00 |

### Memory trick
**B-P-M-S-A ("Basic People Make Smart Accounts")**: views in creation order: Basic, Purchasing, MRP, Storage, Accounting. "Type decides views, Sector decides screens, Selection decides fields, Class decides accounts" (`OMS2`, `OMS3`, `OMS9`, `OMSK`). Analogy: a passport, with one first page, visa pages per country (plant) and a tax stamp (accounting view).

### What a 5-year consultant knows
- **Master data is not transported.** "Material does not exist or is not activated" (`M3 305`) in QAS usually means the material was only created in DEV; load it with the Migration Cockpit "Product" object (replaces LSMW) or MDG/ALE.
- **"Material not maintained in plant"** = no `MARC` record; extend with `MM01` copy-from or `MM50`. A new plant needs every material extended, including the accounting view for the new valuation area.
- **New valuation class = `OBYC` in the same request**, or the first GR fails with `M8 147`. Valuation class changes are blocked while stock (current or previous period) or open POs exist: clear stock, close POs, change, re-post with FI.
- **`00 055` "Fill in all required entry fields"** comes from field selection. Before making a field required, list affected materials in `SE16N` (e.g. `MARC` with empty `EKGRP`), because every future `MM02` save and interface must then fill it.
- **Never change `T134M` quantity/value update or `T134-KKREF`** for a type that has stock, and never edit `MARA`/`MBEW` directly. Number range intervals are maintained per system, not transported blindly.
- **S/4HANA:** "product" in Fiori, 40-character number, Material Ledger mandatory (price determination 2 or 3 in Accounting 1), stock quantities derived from `MATDOC`, MDG often used for governed creation; public cloud configures product types through SSCUIs.

**Key tables:** `MARA`, `MAKT`, `MARM`, `MARC`, `MARD`, `MBEW`, `MVKE`, `MLGN`, `T134`, `T134M`, `T137`, `T130F`, `T023`, `T141`, `T025`, `NRIV`

---

## 5. Vendor Master (Business Partner)

> **In one line:** In S/4HANA every supplier is maintained once as a Business Partner with finance and purchasing roles, and CVI automatically creates the classic vendor records that POs, invoices and payments still read.

**Why it matters:** The supplier record decides where the liability posts (reconciliation account), how and when the vendor is paid, and which commercial terms default into every RFQ and PO. A governed BP prevents duplicate suppliers, duplicate payments and wrong tax postings.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Business Partner (BP) and category | One master record for any person (1), organization (2) or group (3), created with `BP` (`XK01`/`FK01`/`MK01` redirect to it). Stored in `BUT000`, roles in `BUT100` | BP 300000, category 2 Organization |
| BP roles = data levels | **000000** general data (name, address, tax numbers, bank; client-wide, `LFA1`); **FLVN00** Supplier (Fin. Accounting): company code data (recon account, payment terms, payment methods, withholding tax, double-invoice check; `LFB1`); **FLVN01** Supplier: purchasing org data (order currency, Incoterms, GR-based IV, partner functions; `LFM1`) | 300000: FLVN00 for CC 1000, FLVN01 for purch. org 1000 (and 9000 if central purchasing) |
| BP grouping | Picked by the user at creation; decides the BP number range (`BUCF`, table `TB001`) | ZDOM Domestic → NR 30; ZIMP Import → NR 31 |
| Vendor account group | Classic object (`KTOKK`, `OBD3`) still used behind the BP: vendor number range (`XKN1`, assigned in `OBAS`), field status (Suppress / Required / Optional / Display), one-time (CPD) flag, allowed partner schema. Field status combines account group + BP role/grouping attributes + activity; most restrictive wins | ZDOM: recon account and payment terms Required; ZONE one-time |
| CVI (Customer/Vendor Integration) | **Mandatory** sync layer: saving a BP with a supplier role creates/updates `LFA1`/`LFB1`/`LFM1`. Link in `CVI_VEND_LINK`. Needs synchronization option BP → Vendor active and role category set; failures park in `MDS_PPO2` | BP GUID linked to vendor 300000 |
| Same-number design | BP number range **internal**, vendor number range **external** with the identical interval, CVI mapping grouping → account group with "Same No." (`TBD001`) | BP 300000 = vendor 300000 |
| Partner functions and schema | Roles a supplier plays in purchasing documents: VN vendor, OA ordering address, GS goods supplier, PI invoicing party. Schema lists allowed/mandatory ones per account group; stored in `WYT3` | Schema ZV01: VN mandatory, PI optional |
| Blocks and deletion | Central or company-code posting block (FLVN00 Status), central or purch. org purchasing block (FLVN01 Status), deletion/archiving flag | Purchasing block stops new POs to 300000 |

### Process flow
```mermaid
flowchart TD
  A["Buyer requests new supplier"] --> B["Due diligence - GSTIN, PAN, bank proof"]
  B --> C{"Duplicate check - BP search"}
  C -->|"Exists"| D["Extend existing BP"]
  C -->|"New"| E["Create BP role 000000"]
  E --> F["FI adds FLVN00 for CC 1000"]
  D --> F
  F --> G["Purchasing adds FLVN01 for purch. org 1000"]
  G --> H["CVI creates vendor 300000"]
  H --> I["Approval and release of blocks"]
  I --> J["Info record and first PO"]
  J --> K["Invoice and payment"]
```
*Supplier onboarding: general data, then finance, then purchasing; CVI creates the vendor on save.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Supplier request and due diligence (GSTIN, PAN, bank letter) | Buyer, vendor master team | Form / MDG request | – | Checklist |
| 2 | Duplicate check by name and tax number | Vendor master team | `BP` (Find) | Manage Supplier Master Data | – |
| 3 | Create general data (grouping ZDOM) | Vendor master team | `BP` role 000000 | Manage Business Partner Master Data | BP 300000 (`BUT000`) |
| 4 | Add company code data | Accounts payable | `BP` role FLVN00 | Manage Supplier Master Data | `LFA1` + `LFB1` via CVI |
| 5 | Add purchasing data and partners | Procurement | `BP` role FLVN01 | Manage Supplier Master Data | `LFM1`, `WYT3` |
| 6 | Approve and remove blocks | Finance controller | `BP` Status tab | – | Change document |
| 7 | Info record, source list, first PO | Procurement | `ME11`, `ME01`, `ME21N` | – | PO 4500000101 |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| BP number ranges and groupings | `BUCF`; Cross-Application Components → SAP Business Partner → Number Ranges and Groupings | BP numbering per grouping |
| Vendor account groups, number ranges | `OBD3`, `XKN1`, `OBAS` | Vendor field status, vendor interval (external for same number) |
| CVI number assignment BP → vendor | Master Data Synchronization → Customer/Vendor Integration → Assign Keys | Grouping → account group, "Same No." flag |
| Synchronization options and role category | Master Data Synchronization → Activate Synchronization Options; Set BP Role Category for Direction BP to Vendor | Whether saving a supplier BP creates a vendor |
| Partner roles and schemas | MM → Purchasing → Partner Determination | Partner functions in vendor master and POs |
| Payment terms (FI) | `OBB8` | Due date in invoice, defaults into PO |

### Example: ABC Manufacturing
1. Config: BP NR 30 (300000 to 349999) internal; vendor NR 30 external; grouping ZDOM → account group ZDOM, Same No. = X; schema ZV01 on ZDOM.
2. Vendor master team creates BP for Steel Suppliers Ltd. (grouping ZDOM, search term STEEL, Pune, region 13, GSTIN, PAN, bank): BP 300000.
3. FLVN00 for CC 1000: recon 21000000, 30 days net, double-invoice check, bank transfer. FLVN01 for purch. org 1000: INR, FOB Mumbai, GR-based IV, group 001, PI = 300000.
4. CVI fills `LFA1` (KTOKK ZDOM), `LFB1` (AKONT 21000000, REPRF X), `LFM1` (WAERS INR, WEBRE X), `CVI_VEND_LINK`. No accounting entry from the master itself.
5. Invoice 5105600101 for PO 4500000101 takes the vendor line's account from `LFB1-AKONT`:

| Dr/Cr | Account | INR |
|-------|---------|-----|
| Dr | 21100000 GR/IR (`OBYC` WRX) | 1,00,000 |
| Dr | Input GST (tax procedure) | 18,000 |
| Cr | Vendor 300000 (recon 21000000) | 1,18,000 |

### Memory trick
**G-F-P and "0-0-1"**: General, Finance, Purchasing. Role 000000 first, then FLVN00 (zero = money), then FLVN01 (one = order). "Grouping gives the BP number; account group gives the vendor rules; CVI glues them with Same No."

### What a 5-year consultant knows
- **"Vendor not created for purchasing organization 1000"** = no `LFM1` (FLVN01 missing); **"not defined in company code 1000"** = no `LFB1` (FLVN00 missing). Both are master data fixes, not config.
- **BP saved but `ME21N` says vendor does not exist:** no `CVI_VEND_LINK` entry. Check `MDS_PPO2`, the BP → Vendor sync option, and whether a supplier role was actually added.
- **CVI number range error on save:** vendor interval internal or not covering the BP number, or grouping mapped to the wrong account group. Number range intervals (`NRIV`) are not transported automatically; move them manually and check the current number level in QAS/PRD first.
- **`00 055` "Fill in all required entry fields"** often sits on an unopened tab (withholding tax, payment transactions); the BP message log jumps to it. Relaxing a required field (e.g. payment terms) can give due date = posting date.
- **Segregation of duties:** whoever maintains bank details must not post invoices or run payments; use BP authorizations by role and field group. Supplier also a customer: same BP with customer roles plus "clearing with customer" for netting in `F110`.
- **Brownfield:** every ECC vendor must become a BP before the system conversion (CVI conversion via `MDS_LOAD_COCKPIT`, fix errors in `MDS_PPO2`); go-live check `LFA1` count = `CVI_VEND_LINK` count. Greenfield loads use the Migration Cockpit supplier object.

**Key tables:** `BUT000`, `BUT100`, `CVI_VEND_LINK`, `LFA1`, `LFB1`, `LFM1`, `LFBK`, `WYT3`, `TB001`, `TB003`, `TBD001`, `T077K`, `NRIV`, `TPAR`, `T052`

---

## 6. Info Record, Source List and Quota Arrangement

> **In one line:** The info record says what a supplier charges, the source list says who you may buy from, and the quota says how to share the business between them.

**Why it matters:** These three master data objects let SAP pick the right supplier at the agreed price without a buyer deciding each time. They sit between the purchase requisition and the purchase order and feed source determination for manual PRs, MRP and automatic PO creation (`ME59N`).

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Info record levels | General data (`EINA`: material or material group + supplier), purchasing org data (`EINE`), optional plant level. If plant-level data exists for a plant, it wins over org-level data. A material group info record has no material number (non-stock items). | Info record 5300000010: RAW001 / 300000 / org 1000 / plant 1000 |
| Info categories (`EINE-ESOKZ`) | Standard (0), Subcontracting (3), Pipeline (P), Consignment (2). Must match the PO item category, otherwise no price is found. | Subcontracting info record for 300005 for an item category L PO |
| PB00 condition and info update | PB00 is the time-dependent gross price (with scales) in the info record. The **Info update** flag in a PO (`ME21N`) or quotation (`ME47`) creates/updates the info record and sets the "last document"; it does not overwrite PB00 records. | PB00 = INR 75/KG valid 01.04.2026 to 31.03.2027 |
| Source list record (`EORD`) | Allowed source per material, plant and validity: supplier + purch org, or a procurement plant, or an agreement item. Flags: **Fix** (preferred, only one per period), **Blk** (blocked), **MRP indicator** 1 = MRP assigns source to PRs, 2 = MRP also creates SA schedule lines. | RAW001 / 1000: 300000, Fix X, MRP 1 |
| Source list requirement | Rule that a valid source list record must exist before ordering. Set per plant (SPRO) or per material (purchasing view, `MARC-KORDB`). | Plant 1000 = X, plant 1100 blank |
| Quota and quota rating | Quota splits a plant's requirement among sources (`EQUK` header, `EQUP` items). **Rating = (quota-allocated qty + quota base qty) / quota**; lowest rating gets the next requirement. Base quantity protects a new source from taking all orders. | 300000 quota 70, 300005 quota 30 |
| Quota arrangement usage | Key in the material master (`MARC-USEQU`) listing which documents (PO, PR, schedule lines, planned orders, MRP) read and update the quota. No key = quota ignored. | Usage key 3 with PO, PR, MRP, schedule lines |
| Source determination order | **Quota → source list fixed source → outline agreement → info record**. Several remaining sources: buyer chooses, or **regular vendor** (info record flag `EINA-RELIF`, active per plant) decides. With a source list requirement, only listed sources are valid at every step. | MRP PR for RAW001 gets 300000 via quota |

### Process flow
```mermaid
flowchart TD
  A["Requirement for RAW001 in plant 1000"] --> B{"Valid quota arrangement?"}
  B -->|"Yes"| C["Source with lowest quota rating"]
  B -->|"No"| D{"Fixed source in source list?"}
  D -->|"Yes"| E["Fixed source"]
  D -->|"No"| F{"Valid outline agreement?"}
  F -->|"One"| G["Contract or SA item"]
  F -->|"None"| H{"Info record exists?"}
  H -->|"One"| I["Info record supplier"]
  H -->|"Several"| J["Buyer chooses or regular vendor"]
  H -->|"None"| K["No source - manual"]
```
*Source determination in PR, MRP, ME57 and ME59N stops at the first unique answer (Q-S-O-I).*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Negotiate prices, approve suppliers | Strategic sourcing | `ME41` / `ME47` / `ME49` or offline | – | Quotation / agreement |
| 2 | Create info record with PB00 | Buyer (group 001) | `ME11` (`ME12` change, `ME13` display, `ME15` delete flag) | Manage Purchasing Info Records | Info record 5300000010 |
| 3 | Maintain or generate source list | Procurement | `ME01` / `ME05` (test mode first) | Manage Source Lists (newer releases) | `EORD` records |
| 4 | Maintain quota 70/30 | Procurement / supply planning | `MEQ1` (`MEQ3` display) | – | Quota arrangement `EQUK`/`EQUP` |
| 5 | MRP run | Production planning | `MD01N` / `MD03` | – | PR 10000010 with supplier assigned |
| 6 | Convert PR to PO | Procurement | `ME59N` / `ME57` | – | PO 4500000101 at INR 75/KG |
| 7 | Records updated, monitored | System / buyer | `MEQ3`, `ME06`, `ME1M`, `ME1P` | – | Allocated qty, last PO, price history |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Source list requirement at plant level | Purchasing → Source List → Define Source List Requirement at Plant Level | Every material in the plant needs a valid `EORD` record before a PO |
| Regular vendor | Purchasing → Source Determination → Define Regular Vendor | Activates the info record "Regular vendor" flag per plant as fallback proposal |
| Quota arrangement usage | Purchasing → Quota Arrangement → Define Quota Arrangement Usage | Which documents consider and update the quota |
| PB00, access sequence, schema | `M/06`, `M/07`, `M/08` (schema RM0000) | PB00 must read info record tables `A017` (with plant) and `A018` (without plant) |
| Info record number ranges and screen layout | Purchasing Info Record → Define Number Ranges (object `INFOSATZ`) / Define Screen Layout | Numbering (5300000000 range); required fields such as planned delivery time |

### Example: ABC Manufacturing
1. Policy: RAW001 at plant 1000 dual-sourced 70:30, no other supplier, automatic PR to PO.
2. `ME11`: RAW001/300000/1000/1000 PB00 INR 75/KG; RAW001/300005/1000/1000 PB00 INR 77/KG, valid FY 2026-27.
3. `ME01`: both suppliers, purch org 1000, MRP indicator 1, no Fix (the quota decides). Plant 1000 source list requirement active.
4. `MEQ1`: 300000 quota 70, 300005 quota 30, valid to 31.03.2027. Usage key set in RAW001 for plant 1000.
5. Ratings: PR 10000010 (10,000 KG) tie at 0, higher quota wins: 300000. PR 10000011 (6,000 KG): A = 10,000/70 = 142.9, B = 0: 300005. PR 10000012: A 142.9 vs B 200: 300000. After four PRs: 18,000 : 10,000, moving towards 70:30.
6. `ME59N` creates PO 4500000101 to 300000 for 10,000 KG at INR 75. GR 5000000101 (`101`):

| Dr/Cr | G/L | Amount (INR) |
|-------|-----|--------------|
| Dr | 13100000 Inventory RM (BSX) | 7,50,000 |
| Cr | 21100000 GR/IR (WRX) | 7,50,000 |

### Memory trick
**Q-S-O-I ("Queen Sees Old Invoices")**: Quota, Source list, Outline agreement, Info record: the order of source determination. T-code trick: `ME1x` = info record, `ME0x` = source list, `MEQx` = quota.

### What a 5-year consultant knows
- Generate source lists with `ME05` (test run first) before activating the plant-level requirement. Otherwise every PO in the plant (spares included) stops on go-live day.
- "Price not proposed" causes: expired PB00 validity, info record for another plant or purch org, info category vs item category mismatch, order unit without conversion, deletion flag.
- Only one Fix per validity period: end-date the old record before adding a new fixed source. For dual sourcing, use a quota instead of two fixed sources.
- Quota ignored without any message: usage key missing in `MARC-USEQU`, key does not include PR/MRP, validity expired, or source determination not triggered. Changing a shared usage key affects all materials using it; create a new key instead. Use quota base quantity when a new source joins mid-period.
- These are master data: not transported. Cutover sequence: info records (with conditions) → source lists → quotas with base quantities reflecting open POs → only then activate the plant requirement. `M3 305` in `ME11` means the material does not exist or is not activated.
- S/4HANA: same T-codes, supplier is a Business Partner, document conditions sit in `PRCD_ELEMENTS`, but info record conditions still use `A017`/`A018`/`KONP`. Migration Cockpit replaces LSMW for mass loads.

**Key tables:** `EINA`, `EINE`, `A017`, `A018`, `KONH`, `KONP`, `EORD`, `EQUK`, `EQUP`, `MARC`, `T685A`, `T682`, `T683S`, `NRIV`

---

## 7. Purchase Requisition

> **In one line:** A purchase requisition is the internal, approvable request that tells purchasing what to buy, how much, by when and for which plant or cost object.

**Why it matters:** It separates the person who needs an item from the person who buys it, and gives one trackable request instead of emails and phone calls. It is the first internal document in P2P: created manually, by MRP or by PM, PS and SD, then released, sourced and converted into an RFQ or PO.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| PR vs PO | PR is internal: not sent to a supplier, no legal effect, **no FI document**. An account-assigned PR can create a CO commitment (if commitment management is active), which moves to the PO and is reduced at GR. | "PR is the wish, PO is the promise" |
| Document type (`T161`, category `BSTYP` = B) | NB standard, FO framework requisition. Controls number range (`NUMKI`/`NUMKE`), item interval (`PINCR`), field selection key, **overall release** (`GSFRG`) and allowed item categories (`T161P`). | ZNB "Indirect requisition", copy of NB |
| Overall vs item release | `GSFRG` = X: whole PR approved at once; blank: item by item. Must match the release strategy design (Topic 11). | ZNB: overall release, above INR 50,000 code M1 |
| Item categories | blank standard, K consignment, L subcontracting, U stock transfer, D service, S third-party. Internal values are fixed by SAP; only the external letter can change. | SD third-party order creates PR with S |
| Account assignment categories (`T163K`, `OME9`) | blank = stock, K cost center, F order, P project (WBS), A asset, U unknown. Allowed combinations with item categories are configured separately. | SPR01 with K on CC1000 |
| Origin of a PR (`EBAN-ESTKZ`) | Manual (R), MRP (B), PM maintenance order (assigned to the order, F), PS network, SD third-party, catalog/external system. PRs from other modules are changed in the originating document; MRP may replace unfirmed PRs on the next run. | MRP PR 10000010 for RAW001 |
| Source of supply and valuation price | Desired vs **fixed** supplier, info record or outline agreement on the item. Valuation price (from material or info record) drives the PR value, release strategy and commitment. | Fixed supplier 300000, INR 75/KG |
| Processing status, close vs delete | `STATU`: N not edited, B PO created. Delete an item never processed; **close** a partially ordered item to keep history and stop MRP treating the rest as open supply. | ME53N Status tab "PO created" |

### Process flow
```mermaid
flowchart TD
  A["Requirement: manual or MRP"] --> B["PR created - ME51N or MD01N"]
  B --> C{"Value above release limit?"}
  C -->|"Yes"| D["Release - ME54N or ME55"]
  C -->|"No"| E["Assign source - ME56 or ME57"]
  D --> E
  E --> F{"Unique source?"}
  F -->|"No"| G["RFQ - ME41"]
  F -->|"Yes"| H["PO - ME21N or ME59N"]
  G --> H
  H --> I["GR - MIGO 101"]
  H --> J["PR status: PO created"]
```
*PR lifecycle: create, release, source, convert; only released items can be converted.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Identify need | Production planning / user department | `MD01N` / `MD04` or manual | – | Planned requirement |
| 2 | Create PR | Requester / MRP controller | `ME51N` (`ME52N` change, `ME53N` display) | Create Purchase Requisition; Manage Purchase Requisitions | PR 10000010 |
| 3 | Approve PR | Department head | `ME54N` (single), `ME55` (collective) | Approve Purchase Requisitions | Release status |
| 4 | Assign source | Purchasing (group 001/002) | `ME56` (assign), `ME57` (assign and process) | Process Purchase Requisitions | PR with supplier |
| 5 | Bid if no source | Purchasing | `ME41` | – | RFQ 6000000010 |
| 6 | Convert to PO | Purchasing | `ME21N` / `ME59N` | Process Purchase Requisitions | PO 4500000101 |
| 7 | Monitor open PRs | Purchasing manager | `ME5A`, `ME5K`, `ME5J` | Manage Purchase Requisitions | Report, follow-up or close |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Number ranges | `OMH7` (object `BANF`) | Internal interval 01 (0010000000 to 0019999999); external for PRs from other systems |
| Document types | Purchase Requisition → Define Document Types (`V_T161`) | Number range, item interval, field selection key, overall release, allowed item categories |
| Screen layout at document level | Purchase Requisition → Define Screen Layout at Document Level | Required / Optional / Display / Hidden per field group; strictest setting wins |
| Account assignment categories | `OME9` (`T163K`) | Required objects, GR valuated or not, consumption posting (`KZVBR`) |
| Item category / account assignment combination | Account Assignment → Define Combination of Item Categories/Account Assignment Categories | Which pairs are allowed (e.g. standard + K, D + K, not U + K) |
| Link PR type to PO type | Purchase Order → Define Document Types → Link purchase requisition – document type | Which PR types convert into which PO types; missing link blocks conversion |

### Example: ABC Manufacturing
1. MRP for plant 1000 creates PR 10000010 (type NB): RAW001, 10,000 KG, RM01, group 001, delivery 15.05.2026, supplier 300000 from the source list.
2. Maintenance planner creates PR 10000011 in `ME51N`, type ZNB, account assignment K: SPR01, 20 EA, valuation price INR 3,000, group 002, CC1000. Value INR 60,000.
3. Above INR 50,000, so the maintenance head releases it (code M1) in `ME54N`.
4. `ME59N` converts 10000010 into PO 4500000101; buyer 002 converts 10000011 via `ME57` into PO 4500000102.
5. No FI posting at PR. CO commitment INR 60,000 on CC1000 moves to the PO. At GR for PO 4500000102:

| Dr/Cr | Account | Amount (INR) | Cost object |
|-------|---------|--------------|-------------|
| Dr | Consumption G/L (example) | 60,000 | CC1000 |
| Cr | 21100000 GR/IR | 60,000 | – |

### Memory trick
**C-R-A-C**: Create, Release, Assign, Convert. T-code staircase: `ME51N` create, `52N` change, `53N` display, `54N` release one, `55` release many, `56` assign source, `57` assign and process, `5A` list. "PR is the wish, PO is the promise."

### What a 5-year consultant knows
- Decide overall vs item release before building release strategies. Switching `GSFRG` on a live type breaks PRs already in release.
- `NR 751` ("interval 01 does not exist") in QA: number range intervals are not transported with the document type. Create them per client and put them on the cutover checklist.
- "Account assignment mandatory" for a stock material means it is not quantity/value-updated in that plant (material type settings, `OMS2`). Changing value update affects valuation of all materials of that type, so involve FI.
- `00 055` after making a field Required also hits changes to existing PRs, including MRP PRs. Communicate field status changes.
- A released PR missing in `ME57`: wrong purchasing group or plant in selection, assigned/unassigned filter, item fully ordered, closed or deleted, or no PR-to-PO type link. Buyer visibility by purchasing group via authorization object `M_BANF_EKG`; release authorization is `M_EINK_FRG`.
- S/4HANA: only the N transactions, Fiori self-service with catalog/free-text items, flexible workflow as the alternative to classic release, MRP Live (`MD01N`). Cutover: migrate only approved open PRs, or close them and let MRP regenerate stock PRs.

**Key tables:** `EBAN`, `EBKN`, `T161`, `T161P`, `T163K`, `T024`, `MARC`, `NRIV`

---

## 8. RFQ and Quotation

> **In one line:** The RFQ cycle invites several suppliers to bid, records their quotations, ranks them on effective price and turns the winner into a PO with a full audit trail.

**Why it matters:** Policies often demand three quotes above a value, and spreadsheets cannot prove who was invited or why the winner was chosen. In SAP the chain PR → RFQ → quotation → comparison → PO is linked and traceable. It sits between an unsourced PR and the PO (or contract), and the winning price can update the info record.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| RFQ document (classic) | Document category `BSTYP` = A, standard type **AN**, stored in `EKKO`/`EKPO` like a PO. **One RFQ per supplier**: inviting three suppliers creates three RFQ numbers. | RFQs 6000000010, 11, 12 |
| Quotation in the same document | In classic SAP there is no separate quotation document: the buyer types the supplier's prices into the RFQ with `ME47`. "Born as RFQ, grows up as quotation." | 300000 quotes INR 74/KG |
| Collective number (`EKKO-SUBMI`) | Free-text key linking all RFQs of one tender; used by `ME49` and `ME4S`. A typo splits the tender. | STEEL-FY26 |
| Quotation deadline and binding period | Deadline (`EKKO-ANGDT`) is always required; binding period `BNDDT`; supplier quote number and receipt date `ANGNR`/`IHRAN`. | Deadline = today + 10 days |
| Effective price and reference quotation | `ME49` ranks on net price incl. discounts, surcharges and (optionally) delivery costs. Reference column: mean or minimum value quotation shows each bid's % deviation. | Lowest gross bid ranked last after freight |
| Info update vs rejection indicator | **Info update** on the winner creates/updates the info record with the quotation reference. **Rejection indicator** (`EKPO-ABSKZ`) on losers triggers output **ABSA** (regret letter). | 6000000010 info update; 11 and 12 rejected |
| Output NEU / ABSA | Classic RFQs use NAST message control (application EA) even in S/4HANA: NEU = RFQ print/email, ABSA = rejection; condition records `MN01`, processing `ME9A`. | NEU, medium 5, time 4, key org 1000 / AN |
| Classic vs Fiori RFQ | Fiori **Manage RFQs** + **Manage Supplier Quotations**: one RFQ with several bidders, separate supplier quotation per bidder, lifecycle draft/published/completed, award inside the app, electronic responses via SAP Business Network / Ariba. Public cloud uses only this. | S/4HANA 2023 client wanting online bids |

### Process flow
```mermaid
flowchart TD
  A["PR without source - ME51N"] --> B["Create RFQs per supplier - ME41"]
  B --> C["Send RFQs - ME9A"]
  C --> D["Suppliers reply by deadline"]
  D --> E["Enter quotations - ME47"]
  E --> F["Price comparison - ME49"]
  F --> G{"Approved winner?"}
  G -->|"No, renegotiate"| E
  G -->|"Yes"| H["Info update and PO - ME21N"]
  H --> I["Reject others - ME47 and ABSA via ME9A"]
  H --> J["GR - MIGO and invoice - MIRO"]
```
*Classic competitive bidding cycle between the PR and the PO.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Requirement without source | Requester / planning | `ME51N` / MRP | – | PR 10000010 |
| 2 | Create RFQs with reference to PR | Purchasing (group 001) | `ME41` (`ME42` change, `ME43` display, `ME45` release) | Manage RFQs | RFQs 6000000010 to 12, coll. no. STEEL-FY26 |
| 3 | Send RFQs | Purchasing | `ME9A` | Manage RFQs (publish) | NEU output |
| 4 | Enter quotations | Purchasing | `ME47` (`ME48` display) | Manage Supplier Quotations | Prices and conditions in the RFQ |
| 5 | Compare prices | Purchasing / sourcing committee | `ME49` | Manage Supplier Quotations (comparison) | Price comparison list |
| 6 | Award, info update, reject | Purchasing | `ME47`, `ME9A` | Manage Supplier Quotations (award) | Info record updated, ABSA letters |
| 7 | Create PO (or contract) with reference | Purchasing | `ME21N` (`ME31K` for contract) | – | PO 4500000101 |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Number ranges | `OMH6`, object `EINKBELEG` | Interval 60 (6000000000 to 6099999999). Shared with POs and agreements: intervals must not overlap |
| Document types | RFQ/Quotation → Define Document Types (`T161`, `BSTYP` A) | AN or ZAN: number range, item interval, field selection key, allowed item categories, link to PR types |
| Screen layout at document level | RFQ/Quotation → Define Screen Layout at Document Level | E.g. collective number = Required so every tender can be compared |
| Output types | Purchasing → Messages → Output Control → Define Message Types for RFQ (`T685B`, `TNAPR`); records `MN01` | NEU and ABSA: form, medium, dispatch time, message schema |
| Quotation pricing | `M/08`, `M/06` | PB00, RA01 (% discount), FRB1 (freight) available in `ME47`, used for effective price |

### Example: ABC Manufacturing
1. Policy: purchases above INR 10 lakh need three bids. 20,000 KG RAW001 (about INR 15 lakh) for Pune by 30.06.2026.
2. `ME41` with reference to PR 10000010, coll. no. STEEL-FY26: suppliers 300000, 300005, 300006 → RFQs 6000000010/11/12; `ME9A` emails NEU.
3. `ME47`: 300000 = 74/KG; 300005 = 76/KG less 2%; 300006 = 73/KG plus freight 2/KG.
4. `ME49` (mean value, discounts and delivery costs included): 300000 74.00 (rank 1), 300005 74.48, 300006 75.00. Lowest gross price ranks last.
5. Info update on 6000000010, rejection on 11 and 12 (ABSA). PO 4500000101 with reference: 20,000 × 74 = INR 14,80,000. RFQs post nothing. GR 5000000101:

| Dr/Cr | Account | Amount (INR) |
|-------|---------|--------------|
| Dr | 13100000 Inventory RM | 14,80,000 |
| Cr | 21100000 GR/IR | 14,80,000 |

### Memory trick
**41 · 47 · 49 = Ask · Answer · Analyse**: `ME41` asks, `ME47` stores the answer, `ME49` picks the best; `ME48` just looks. "Same document, two lives: born as RFQ, grows up as quotation."

### What a 5-year consultant knows
- Always compare on effective price with discounts and delivery costs; keep the `ME49` output (PDF) with the PO for audit.
- RFQs emailed in QA but not in production: `MN01` condition records are master data and not transported, or the supplier BP has no email address. Put output records on the cutover checklist.
- A prospect supplier needs only purchasing data (`FLVN01`, `LFM1`) for the purchasing org to receive an RFQ; company code data (`FLVN00`) only if it wins.
- Wrong price in PO: PO created without reference to the quotation and Info update not set, so the info record still holds the old price.
- Bid missing in `ME49`: no price in `ME47`, different collective number or purch org, or already rejected. Making the collective number Required blocks `ME47` on old RFQs that have none.
- Gaps: "block PO if fewer than three bids" needs a BAdI check on PO save; weighted scoring needs a custom report or SAP Ariba Sourcing. Open RFQs are usually not migrated at cutover.

**Key tables:** `EKKO`, `EKPO`, `NAST`, `T161`, `T161P`, `T685B`, `TNAPR`, `T683S`, `NRIV`, `PRCD_ELEMENTS` (`KONV` in ECC)

---

## 9. Purchase Order

> **In one line:** The purchase order is the legally binding order to a supplier: what, how much, at what price, delivered where and when, and who pays for it.

**Why it matters:** The PO is the hub of P2P: goods receipt, invoice and payment all refer back to it. It enables the 3-way match (PO vs GR vs invoice), commitments in CO, delivery monitoring for MRP and reminders, and a full audit trail through change documents and release status.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Structure and postings | Header (`EKKO`: supplier, org, currency, payment terms, Incoterms), item (`EKPO`), schedule lines (`EKET`), account assignment (`EKKN`), history (`EKBE`). Saving a PO posts **no FI document**; account-assigned items create a CO commitment only. | PO 4500000101 |
| Document types (`T161`, `BSTYP` F) | **NB** standard, **UB** stock transport order, **FO** framework order, Z-copies. Control number range (`NUMKI`), item interval, field selection key, allowed item categories, link to PR types. Create a new type only when something really differs. | ZIMP "Import PO", interval 41 |
| Item categories (internal → external) | 0 blank standard, 1 B limit, 2 K consignment, 3 L subcontracting, 5 S third-party, 7 U stock transfer, 9 D service. SAP-defined: only the letter and allowed list per type can change. `EKPO-PSTYP` stores the internal value. | Supplier ships to customer 500000: S |
| Account assignment categories (`OME9`, `T163K`) | blank stock, K cost center, F order, A asset, P WBS, C/M/E sales order, U unknown, X all auxiliary. Control required objects, GR valuated or non-valuated (`WEUNB`), consumption posting (`KZVBR`), account modifier (VBR for GBB). | ZK = copy of K with GR non-valuated |
| Field selection: most restrictive wins | Document type key, transaction (`ME21N`/`ME22N`/`ME23N`), item category and account assignment combine: **Hidden > Display > Required > Optional**. | Optional in type, Display in OME9: user sees Display |
| Tolerances | **PE** = PO price vs valuation price, **SE** = max cash discount deduction (per company code). Under/over-delivery % (and "unlimited") default from info record or material; `MIGO` checks them (`M7 022`). | PE ±10%; 72/KG vs 60 triggers warning |
| Item control indicators | GR, GR non-valuated, delivery completed, invoice receipt, **GR-based IV**, final invoice, confirmation control key. Defaulted from item/account assignment category, BP or info record. | GR-based IV on for stock items |
| PO history and list selections | History categories: **WE** (GR 101, 102 negative), **RE-L** (invoice), **NB-L** (subsequent debit/credit), returns 122/161. `ME2N/ME2M/ME2L`: WE101 = still to deliver, RE101 = still to invoice. | GR qty > IR qty: supplier not fully invoiced |

### Process flow
```mermaid
flowchart LR
  A["PR 10000010 from MRP"] --> B["Assign source - ME57"]
  B --> C["Create PO - ME21N"]
  C --> D{"Release required?"}
  D -->|"Yes"| E["Approve - ME29N or My Inbox"]
  D -->|"No"| F["Output to supplier"]
  E --> F
  F --> G["Order acknowledgment"]
  G --> H["Goods receipt - MIGO 101"]
  H --> I["Invoice - MIRO"]
  I --> J["Payment - F110"]
  H --> K["PO history updated"]
  I --> K
```
*PO-centric P2P: every follow-on document is recorded in the PO history.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Assign source of supply | Purchasing | `ME57` / `ME56` | – | PR with fixed supplier |
| 2 | Create PO (from PR, quotation, contract or direct) | Purchasing (group 001) | `ME21N` / `ME59N` | Manage Purchase Orders (F0842A) | PO 4500000101 |
| 3 | Approve PO | Purchasing manager | `ME29N` / `ME28` | My Inbox | Release status |
| 4 | Send PO, record acknowledgment | Purchasing | Output on save / `ME9F`; `ME22N` Confirmations tab | – | PDF/email; confirmation (`EKES`) |
| 5 | Change / display PO | Purchasing | `ME22N` / `ME23N` | Manage Purchase Orders | Change documents (`CDHDR`/`CDPOS`) |
| 6 | Goods receipt | Stores | `MIGO` (`101`) | – | Material doc 5000000101 + FI doc |
| 7 | Invoice and payment | AP / treasury | `MIRO`, `F110` | – | Invoice 5105600101, payment |
| 8 | Monitor open POs | Purchasing | `ME2N`, `ME2M`, `ME2L`, `ME2K`, `ME2C`, `ME80FN` | Monitor Purchase Order Items | Report, expedite or close |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Number ranges | `OMH6` (object `EINKBELEG`, `NRIV`) | Interval 45 for NB; 41 for ZIMP. Shared with RFQs and agreements |
| Document types | Purchase Order → Define Document Types (`V_T161`) | Number range, item interval, field selection key, allowed item categories, PR type link |
| Screen layout at document level | Purchase Order → Define Screen Layout at Document Level | Field groups Required/Optional/Display/Hidden per key (e.g. Incoterms Required for ZIMP) |
| Account assignment and combinations | `OME9` (`T163K`); Define Combination of Item Categories/Account Assignment Categories | Required objects, GR valuation, allowed item category pairs |
| Price tolerance | Purchase Order → Set Tolerance Limits for Price Variance (`T169G`) | PE and SE limits per company code |
| System message attributes | Environment Data → Define Attributes of System Messages (`T160M`) | Purchasing messages (class 06) as Warning, Error or Off |

### Example: ABC Manufacturing
1. Buyer 001 adopts PR 10000010 in `ME21N` (document overview, drag to cart): supplier 300000, org 1000, company code 1000.
2. Item 10: RAW001, 1,000 KG, plant 1000/RM01, INR 65/KG from the info record. Item 20: account assignment K, SPR01, 10 EA at INR 450, CC1000.
3. PO 4500000101 = INR 69,500. No FI document; commitment INR 4,500 on CC1000 (item 20 only).
4. GR 5000000101 and invoice 5105600101 post:

| Dr/Cr | G/L | Amount (INR) | OBYC |
|-------|-----|--------------|------|
| Dr | 13100000 Inventory RM | 65,000 | BSX |
| Dr | Consumption G/L (example), CC1000 | 4,500 | KBS |
| Cr | 21100000 GR/IR | 69,500 | WRX |
| Dr (MIRO) | 21100000 GR/IR | 69,500 | – |
| Cr (MIRO) | 21000000 Vendor reconciliation (300000) | 69,500 | – |

5. A ZIMP PO without Incoterms cannot be saved; its number starts with 41.

### Memory trick
**D-N-S-I-A-T ("Don't Number Screens In A Test")**: Document type, Number range, Screen layout, Item category, Account assignment, Tolerance. Also: `ME21N-22N-23N` = create-change-display; `ME2N-2M-2L` = Number, Material, Lieferant (supplier).

### What a 5-year consultant knows
- Number range intervals are not transported normally: a transport overwrites the target's intervals and current number. Maintain them per client. Exhausted or overlapping intervals in `EINKBELEG` stop PO creation for everyone.
- Changing `T163K` (e.g. `WEUNB`) affects future items only; open POs keep the flags copied into `EKPO`. Making a field Required blocks `ME22N` saves on open POs of that type.
- `M8 147` = missing `OBYC` entry (e.g. GBB-VBR for the valuation class); fix with FI. `M7 022` = overdelivery beyond tolerance at GR; maintain tolerances in info record/material per material group.
- `ME22N` changes above the release strategy tolerance reset the PO to "not released"; unreleased POs are usually not output. Org fields cannot change once follow-on documents exist.
- S/4HANA: supplier is a BP (`FLVN00` company code, `FLVN01` purchasing data); output is BRF+ output management by default; flexible workflow is the recommended approval; history stays in `EKBE`, goods movements in `MATDOC`. Custom checks via BAdI `ME_PROCESS_PO_CUST`.
- PO number series per plant is only a partial fit (ranges are per document type). Cutover migrates open PO quantities only (Migration Cockpit "Purchase order (only open PO)").

**Key tables:** `EKKO`, `EKPO`, `EKET`, `EKKN`, `EKBE`, `EKES`, `T161`, `T163`, `T163K`, `T160M`, `T169G`, `NRIV`, `MATDOC`, `CDHDR`, `CDPOS`

---

## 10. Outline Agreements (Contracts and Scheduling Agreements)

> **In one line:** An outline agreement fixes price and terms with a supplier for a period; contracts are called off with release orders, scheduling agreements with delivery schedule lines.

**Why it matters:** Negotiating once per year gives price stability, group purchasing power and far fewer documents than one PO per delivery. Contracts suit regular but irregularly timed buying across plants; scheduling agreements suit repetitive, high-volume production supply where MRP generates the schedule and the supplier gets forecast and JIT visibility.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Two kinds, same tables | Contract = `BSTYP` K, scheduling agreement (SA) = `BSTYP` L, stored in `EKKO`/`EKPO`/`EKET` like POs. Validity `KDATB`/`KDATE`: call-offs outside it are rejected. Creating an agreement posts nothing in FI. | Contract 4600000010, SA 5500000010 |
| Quantity contract **MK** vs value contract **WK** | MK: target quantity per item (`EKPO-KTMNG`). WK: target value at header (`EKKO-KTWRT`); items may be materials or material groups. Exceeding the target gives a configurable warning. | WK INR 20,00,000 for PACK01 |
| Release order and release documentation | A normal PO (number 45...) referencing a contract item (`EKPO-KONNR`/`KTPNR`); adopts price and terms. Each call-off is logged in release documentation (`EKAB`): released vs target. | PO 4500000102 releases INR 1,25,000 |
| Agreement item categories **M** and **W** | M = material unknown (similar materials, same price). W = material group (value contract for a whole category), often with account assignment U so the release order sets the cost object. | Office supplies value contract with W |
| SA types **LP** vs **LPA** | LP: no release documentation, schedule lines communicated as they are. LPA: release documentation, FRC and JIT releases generated (`ME84`) with history (`EKEK`/`EKEH`). **LP cannot be converted to LPA later.** | LPA for steel, LP for packaging |
| FRC and JIT schedules | Forecast delivery schedule (FRC): medium/long-term view for supplier planning. JIT schedule: short-term exact quantities (days or hours); needs the JIT indicator on material and SA item. | Weekly 12-week FRC, daily JIT |
| Release creation profile, firm and trade-off zones | Per plant: creation strategy, periodicity, aggregation horizon, tolerance checks. **Firm zone**: supplier may produce and ship, you pay. **Trade-off zone**: supplier may buy raw material, you pay material cost if cancelled. | Profile 0001: firm 5 days, trade-off 15 days |
| Centrally agreed contract | Contract of a reference purchasing org (9000), plant blank. Local orgs assigned to it with "Release orders" and "Conditions" indicators can call it off. | Org 1000 / plant 1100 calls off 9000 contract |

### Process flow
```mermaid
flowchart TD
  A["Negotiation with supplier"] --> B{"Contract or SA?"}
  B -->|"Contract"| C["Create contract - ME31K"]
  B -->|"SA"| D["Create SA - ME31L"]
  C --> E["Approve - ME35K"]
  E --> F["Release order - ME21N or ME59N"]
  D --> G["Source list MRP indicator 2 - ME01"]
  G --> H["Schedule lines - MRP or ME38"]
  H --> I["Releases FRC and JIT - ME84"]
  F --> J["Goods receipt - MIGO 101"]
  I --> J
  J --> K["Invoice - MIRO or ERS MRRL"]
```
*Contracts are called off by release orders (POs); scheduling agreements by schedule lines inside the agreement.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create contract | Purchasing / central buyer | `ME31K` (`ME32K` change, `ME33K` display) | Manage Purchase Contracts | Contract 4600000010 |
| 2 | Approve contract or SA | Purchasing head | `ME35K` / `ME35L` | – | Release status |
| 3 | Call off contract | Buyer | `ME21N` (outline agreement reference) / `ME59N` | – | Release order PO 4500000102 |
| 4 | Create scheduling agreement | Purchasing | `ME31L` (`ME32L`, `ME33L`) | Manage Scheduling Agreements | SA 5500000010 |
| 5 | Source list for SA | Purchasing | `ME01` (MRP indicator 2) | – | `EORD` record |
| 6 | Generate schedule lines | MRP controller / buyer | `MD01N` / `ME38` (`ME39` display) | Manage Scheduling Agreements | Schedule lines (`EKET`) |
| 7 | Create and send releases | Purchasing | `ME84` / `ME9E` | – | FRC and JIT releases |
| 8 | GR, invoice, monitor | Stores / AP / purchasing | `MIGO` `101`, `MIRO` or `MRRL`; `ME3N`, `ME3L`, `ME3M`, `ME80AN` | – | Material doc, invoice, consumption report |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Number ranges | `OMH6` (object `EINKBELEG`) | Interval 46 for contracts, 55 for SAs |
| Contract document types | Purchasing → Contract → Define Document Types (`T161`, `BSTYP` K) | MK/WK: number range, field selection key, allowed item categories (blank, M, W, K, L, D) |
| SA document types | Purchasing → Scheduling Agreement → Define Document Types (`T161`, `BSTYP` L) | "Release documentation" indicator: set = LPA, blank = LP |
| Release creation profile | Scheduling Agreement → Maintain Release Creation Profile | FRC/JIT periodicity, aggregation, firm and trade-off zones per plant |
| Reference purchasing org | Enterprise Structure → Assignment → Assign purchasing organization to reference purchasing organization | Which orgs may release against central contracts and adopt their conditions |
| Release procedure | `OMGS` (CEKKO, document type as characteristic) or flexible workflow | Approval before call-offs or schedules can be created/sent |

### Example: ABC Manufacturing
1. Central buyer creates WK contract 4600000010 in org 9000, plant blank: supplier 300001, PACK01 at INR 25, target INR 20,00,000, 01.04.2026 to 31.03.2027.
2. Chennai buyer (org 1000, plant 1100) creates release order 4500000102 for 5,000 EA: price 25 adopted, INR 1,25,000 released, INR 18,75,000 remaining.
3. LPA SA 5500000010 with 300000: RAW001, 50,000 KG at INR 64, profile 0001, JIT indicator; source list fixed with MRP indicator 2.
4. MRP creates schedule lines, `ME84` generates FRC and JIT releases, output emailed. GR of 2,000 KG against the SA:

| Dr/Cr | G/L | Amount (INR) |
|-------|-----|--------------|
| Dr | 13100000 Inventory RM | 1,28,000 |
| Cr | 21100000 GR/IR | 1,28,000 |
| Dr (invoice) | 21100000 GR/IR | 1,28,000 |
| Cr (invoice) | 21000000 Vendor reconciliation (300000) | 1,28,000 |

### Memory trick
**K-L-38-84**: K = Kontrakt (`ME31K`), L = Lieferplan (`ME31L`), 38 = schedule lines, 84 = releases. Contract = a gym membership (agreed rate, but you book each session with a release order); SA = a milk subscription (arrives per timetable, no order each time).

### What a 5-year consultant knows
- Rule of thumb: same PO to the same supplier more than once a week → SA; many plants or buyers buying at a negotiated rate at irregular times → contract.
- MRP creates PRs instead of schedule lines: source list record lacks MRP indicator 2, SA not valid/fixed, quota points elsewhere, or SA not released.
- `ME84` creates no releases: type is not LPA, creation profile missing for the plant, no schedule change since last release (per strategy), SA not released, or JIT indicator missing.
- Release order without contract price: condition validity does not cover the PO date, or agreement/item fields not filled. Expired validity needs a new validity and price condition (`ME32K`).
- "Target exceeded" can be made an error via system message attributes; most clients prefer a warning plus monitoring (e.g. contracts above 80% consumption is a gap: custom report). Removing a reference org assignment instantly stops call-offs of central contracts.
- Cutover: load contracts with remaining target and SAs with open schedule lines only. Supplier complaints about changes inside the firm zone: check firm zone with PP (planning time fence, firming). S/4HANA adds Manage Purchase Contracts / Manage Scheduling Agreements, contract hierarchies, Central Procurement central contracts and flexible workflow; EDI uses DELFOR/DELJIT.

**Key tables:** `EKKO`, `EKPO`, `EKET`, `EKAB`, `EKEK`, `EKEH`, `EORD`, `T161`, `T163`, `NRIV`

---

## 11. Release Strategy Procedure

> **In one line:** A release strategy blocks a PR or PO after save until the right approvers release it in the right order, based on document values such as total value, document type and purchasing org.

**Why it matters:** It enforces spend control, segregation of duties and an audit trail (SOX, Indian IFC) without paper signatures. It sits between document creation and the next P2P step: a blocked PR cannot be converted to an RFQ or PO, and a blocked PO cannot be output to the supplier or received in `MIGO`.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Characteristic (`CT04`) | A decision criterion that references a communication structure field: `CEKKO` for POs (header level), `CEBAN` for PRs (item level) | `ZPO_VALUE` = `CEKKO-GNETW` (INR, intervals); `ZPO_DOCTYPE` = `CEKKO-BSART`; PR value = `CEBAN-GSWRT` |
| Class (`CL02`), class type `032` | Container of the characteristics. All PO release groups must use the same class; PRs use a separate class. `CEKKO` and `CEBAN` cannot be mixed in one class | `ZPO_REL` (PO), `ZPR_REL` (PR) |
| Release group | 2-character key that links strategies to the class. For PRs it also decides overall vs item-wise release (`OvRelPReq`, must match the PR document type setting) | Group `01` = PO approvals ABC |
| Release code | 2-character approver role. Linked to users by authorization object `M_EINK_FRG` (fields `FRGGR`, `FRGCO`); optional workflow indicator for inbox notification | `P1` Purchasing Manager, `H1` Plant Head |
| Release indicator | Document status (blocked or released) plus changeability and value change tolerance %, which decide when a changed document is reset | `B` blocked; `R` released, re-release if value rises more than 10% |
| Release strategy | 2-character key per group: up to 8 codes, prerequisites (sequence), release statuses (indicator after each combination) and classification values (when it applies) | `01/S2`: `P1` then `H1`; none = B, P1 = B, P1+H1 = R |
| Determination rule | Every characteristic value must match. No match = no approval needed. Overlapping bands = first found (design error). Gaps leave values unapproved | NB PO below INR 1 lakh: no strategy, released |
| PR vs PO level | PR: item-wise or overall (`OMGQ`). PO: always header (overall) only (`OMGS`) | PR `ME54N`/`ME55`, PO `ME29N`/`ME28` |
| Flexible workflow (S/4HANA) | Fiori-based alternative: start conditions, steps, agents (teams and responsibilities, manager, BAdI), approval in My Inbox. One approach per document category, never both. Public cloud: flexible workflow only | Manage Workflows for Purchase Orders |

### Process flow
```mermaid
flowchart LR
  A["Buyer saves PO - ME21N"] --> B["SAP fills CEKKO values"]
  B --> C{"Strategy matched?"}
  C -->|"No"| D["Released by default"]
  C -->|"Yes"| E["Blocked, indicator B"]
  E --> F["P1 releases - ME29N or ME28"]
  F --> G{"More codes?"}
  G -->|"Yes"| H["H1 releases"]
  G -->|"No"| I["Indicator R"]
  H --> I
  I --> J["Output to supplier and GR allowed"]
  D --> J
```
*Classic PO release: determination at save, sequential release by codes, then output and GR.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create PO (or PR) | Buyer / requester | `ME21N` / `ME51N` | – | PO 4500000105, strategy 01/S1, indicator B |
| 2 | Strategy determination | System | Automatic at save | – | `EKKO-FRGGR`, `FRGSX`, `FRGKE` set |
| 3 | Individual PO release | Purchasing manager (P1) | `ME29N` | My Inbox, Approve Purchase Orders | Release status P1 |
| 4 | Collective PO release | Approvers | `ME28` | My Inbox | Several POs released |
| 5 | PR release (individual / collective) | Cost center owner | `ME54N` / `ME55` | My Inbox, Approve Purchase Requisitions | PR free for conversion |
| 6 | Release contracts / scheduling agreements | Approvers | `ME35K` / `ME35L` | My Inbox | Released outline agreement |
| 7 | Change after release | Buyer | `ME22N` | – | Reset to B if beyond tolerance |
| 8 | Analyse missing authorization | Approver / security | `SU53` | – | Missing `M_EINK_FRG` value |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Characteristics on `CEKKO` / `CEBAN` | `CT04` (Edit Characteristic) | Which document fields decide the strategy; currency and interval values |
| Class type `032` | `CL02` (Edit Class) | Groups the characteristics; one class for all PO groups |
| Release groups, codes, indicators, strategies | `OMGS` (PO), `OMGQ` (PR): Define Release Procedure | Approvers, sequence, statuses, classification values, reset tolerance; Release simulation for testing |
| Workflow agents (optional) | `OMGS` → Workflow | Which user, position or org unit gets the work item |
| Role authorization | `PFCG`, object `M_EINK_FRG` | Who may release with which group and code |
| Flexible workflow (S/4HANA) | SPRO activation per document type + Fiori apps | Fiori-based conditions and steps instead of classic strategies |

### Example: ABC Manufacturing
1. DoA: NB POs in purchasing org 1000 up to INR 1,00,000 need no approval; 1,00,000.01 to 10,00,000 need `P1`; above 10,00,000 need `P1` then `H1`; ZIMP (import) at any value needs `P1` then `H1`.
2. Config: class `ZPO_REL` (ZPO_VALUE, ZPO_DOCTYPE, ZPO_PORG), group `01`, strategies `S1` (P1), `S2` (P1, H1 after P1), `S3` (ZIMP, P1 + H1). Indicators `B` and `R` (re-release above 10% value increase).
3. PO 4500000101 (INR 69,500): no strategy, released immediately.
4. PO 4500000105 (supplier 300000, INR 4,20,000): 01/S1, indicator B, output not sent. P1 releases in `ME29N`: indicator R, output processed.
5. PO 4500000106 (INR 15,00,000): 01/S2, still B after P1, R after H1. `MIGO` GR is rejected until then.
6. Change PO 4500000105 to 4,40,000 (+4.8%): stays released. Change to 4,80,000 (+14%): reset to B.
7. Release posts nothing to accounting. It only allows the follow-on output and GR.

### Memory trick
**C-C-G-C-I-S** ("Clever Consultants Get Clean Implementations Smoothly"): Characteristic (`CT04`) → Class (`CL02`) → Group → Code → Indicator → Strategy. Also: CE**BAN** = Banf (PR), CE**KKO** = Bestellung Kopf (PO header); `OMGS` = Order, `OMGQ` = reQuisition. Analogy: a bank loan form (characteristics) on a form template (class), with a rule book (strategy) and officers' signing powers (codes).

### What a 5-year consultant knows
- "No strategy found" gives no error: the PO simply goes out unapproved. Most common go-live failure is missing classification values in QA/PRD. `OMGS` settings travel in transports, but characteristics, class and strategy values are classification data and need their own plan (manual, ALE, transport function). Recheck after every import.
- Bands must have no gaps or overlaps (e.g. `100000.01 - 1000000`). Always set the characteristic currency (INR); foreign currency values are converted into it.
- Adding a characteristic later means maintaining a value for it in every existing strategy, or they stop matching. Design all characteristics upfront. A second class for PO groups is not allowed.
- Changeability and value tolerance in the indicator stop "approve small, then increase". Agree the % (5 to 10%) with audit; 0% causes endless re-approvals.
- Item-level criteria for POs (e.g. material group) are not in header-level `CEKKO`: use the user exit for customer fields (confirm in SMOD/CMOD) or flexible workflow. Approver = requester's manager is a gap in classic, a fit in flexible workflow.
- Stuck approvals: use workflow substitution or a deputy role, never delete the strategy. Deleting codes or strategies still referenced by open POs makes them impossible to release. Never edit `T16F*`, `KSSK` or `AUSP` in `SE16N`.

**Key tables:** `T16FG`, `T16FC`, `T16FB`, `T16FS`, `CABN`, `KLAH`, `KSML`, `KSSK`, `AUSP`, `EKKO`, `EBAN` (structures `CEKKO`, `CEBAN`)

---

## 12. MRP / Consumption-Based Planning

> **In one line:** MRP compares stock and expected receipts with requirements or a reorder point and automatically creates purchase requisitions, schedule lines or planned orders, so buyers do not plan materials in Excel.

**Why it matters:** It prevents stock-outs (production stops for lack of steel) and excess stock (cash locked in spares bought "just in case") while removing manual planning effort. MRP is the automatic start of P2P: it creates the requirement documents purchasing converts into POs.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| MRP type (`MARC-DISMM`) | How the material is planned. `PD` deterministic MRP (plans against PIRs, BOM dependent requirements, sales orders, reservations). `VB` manual reorder point, `VM` automatic reorder point (from forecast), `V1`/`V2` reorder point including external requirements (manual/automatic), `VV` forecast-based, `ND` no planning | RAW001 = `PD`, SPR01 = `VB` |
| Reorder point and safety stock | Reorder point = average daily consumption x replenishment lead time + safety stock. Lead time for bought items = purchasing processing time + planned delivery time + GR processing time | SPR01: 4 x (1+7+1) + 20 = 56 EA |
| Lot size (`DISLS`) | Order quantity rule: `EX` lot-for-lot, `FX` fixed, `HB` replenish to maximum stock, `TB`/`WB`/`MB` daily/weekly/monthly; plus min/max lot size and rounding value | HB: max 250, stock 45 → PR 205 |
| Procurement type (`BESKZ`) | `F` external (PR or schedule line), `E` in-house (planned order), `X` both | RAW001 = `F` |
| Creation indicator | Whether MRP creates PRs or planned orders for bought items, and schedule lines. Classic `MD01`: 1 = PRs in opening period, 2 = PRs, 3 = planned orders. MRP Live takes it from MRP group / plant parameters, not the screen | Plant 1000: PRs; MRP group Z001: schedule lines |
| Planning file entry, net change | Flag set by an MRP-relevant change; net-change runs plan only these. "Also plan unchanged components" = regenerative | GI of SPR01 creates an entry |
| `MD04` vs `MD05` | Stock/requirements list is live; MRP list is a static snapshot of the last classic run (not created by MRP Live by default) | `MD04` SPR01 shows PurRqs, POitem, SafeSt |
| MRP area | Planning level below or equal to plant (01 plant, 02 storage location, 03 subcontractor). Replaces storage-location MRP in S/4HANA | 1000-SP01 for spares store |
| Exception message | MRP alert needing planner action | "Start date in the past", reschedule in/out, excess stock |

### Process flow
```mermaid
flowchart LR
  A["Goods issue - MIGO 201"] --> B["Planning file entry"]
  B --> C["MRP Live - MD01N"]
  C --> D{"Shortage after netting?"}
  D -->|"No"| E["No proposal"]
  D -->|"Yes"| F["Lot size and scheduling"]
  F --> G{"SA source with MRP indicator?"}
  G -->|"Yes"| H["Schedule line"]
  G -->|"No"| I["Purchase requisition"]
  I --> J["Source and PO - ME57, ME59N"]
  H --> K["Goods receipt - MIGO 101"]
  J --> K
```
*Consumption triggers net-change planning; MRP Live proposes PRs or schedule lines that purchasing turns into receipts.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Maintain MRP 1 to 4 views | Planning / master data | `MM02` | – | MRP type, lot size, lead times, safety stock in `MARC` |
| 2 | Demand plan for FG (PD only) | Production planning | `MD61` | – | Planned independent requirements |
| 3 | Run MRP (nightly job) | System | `MD01N` (single item: `MD03`, `MD02`) | Schedule MRP Runs | PR 10000020, schedule lines, planned orders |
| 4 | Evaluate results | MRP controller | `MD04` / `MD07` | Monitor Material Coverage, Manage Material Coverage | Exception list, firm or adjust |
| 5 | Convert planned orders (if used) | MRP controller | `MD14` / `MD15` | – | PR |
| 6 | Assign source, create PO | Buyer | `ME57`, `ME59N` / `ME21N` | – | PO 4500000101 |
| 7 | Goods receipt | Stores | `MIGO` (`101`) | – | Material doc 5000000101 |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Activate MRP and planning file | `OMDU` | Plant writes planning file entries; without it MRP does not run |
| Plant parameters | `OPPQ` | Purchasing processing time, rescheduling horizon, available stock (QI, blocked, transit), creation indicators, number ranges |
| MRP types | `OMDQ` (MM → Consumption-Based Planning → Master Data) | Procedure behind each type (`T438A-DISVF`: D = MRP, B = reorder point, S = forecast) |
| Lot-sizing procedures | `OMI4` | Static, period and optimum lot sizes |
| MRP controllers / MRP groups | `OMD0` / `OPPR` | Planner worklists; group-level creation indicators and horizons that override plant parameters |
| MRP areas | SPRO → Production → MRP → Master Data → MRP Areas | Separate planning for a storage location or subcontractor |

### Example: ABC Manufacturing
1. SPR01 (bearing, plant 1000): `VB`, reorder point 50, safety stock 20, `HB` max 250, planned delivery time 7, GR processing 1, controller 002. Consultant checks: 4 x 9 + 20 = 56, so 50 is slightly low (business decides).
2. Maintenance issues 15 EA to CC1000 (`MIGO 201`): stock 60 → 45, planning file entry created.
3. Nightly `MD01N` at 01:00: 45 is below 50, lot size 250 − 45 = 205 EA → PR 10000020, delivery about 9 workdays ahead.
4. Buyer runs `ME57` (source from source list) and `ME59N` → PO 4500000101 with supplier 300000. `MD04` shows POitem instead of PurRqs.
5. GR 205 EA at INR 450 = INR 92,250, material doc 5000000101:

| Dr / Cr | G/L account | Amount INR | OBYC |
|---------|-------------|-----------:|------|
| Dr | Spares inventory (per SPR01 valuation class) | 92,250 | `BSX` |
| Cr | 21100000 GR/IR clearing | 92,250 | `WRX` |

6. RAW001 (`PD`): PIR 100 FG100 x 12 KG = 1,200 KG dependent requirement; stock 400, safety 500 → shortage 1,300 KG (EX, rounding 100) → PR or schedule line from SA 5500000010 (source list MRP indicator 2).

### Memory trick
**VB = Very Basic** (manual reorder point), **VM = Very Machine** (automatic), **PD = Plan Demand**, **ND = No Demand planning**. Lot sizes: **EX** = Exact, **FX** = Fixed, **HB** = Hochbestand (fill up to max). **MD01N runs, MD04 shows one, MD07 shows many.** Analogy: the fuel warning light: refill at the mark (reorder point) up to full (HB), reserve tank = safety stock.

### What a 5-year consultant knows
- In S/4HANA `MD01N` (MRP Live) is the recommended run; classic `MD01` remains on-premise but is not strategic. `MD_MRP_FORCE_CLASSIC` forces classic planning for specific materials. Storage-location MRP (MRP 4) is replaced by MRP areas.
- "No PR created" is usually silent: check MRP type, `OMDU`, planning file entry, existing firm receipts, available stock settings, net-change scope and the `MD01N` log. MRP messages are in class `61`.
- After data migration, load stock and open POs/PRs first, then run a regenerative MRP and let buyers review before converting. Missing open POs cause a flood of duplicate PRs.
- Planned orders for bought items (PldOrd in `MD04`) come from creation indicator 1 or 3 in `OPPR`/`OPPQ`; convert existing ones with `MD15`.
- Including QI stock as available hides shortages when rejection rates are high. Agree available-stock settings with QM.
- Changing an MRP type in `T438A` or a lot size in `T439A` affects every material using it at the next run. Change `MARC` only via `MM02`/`MM17`, never `SE16N` (no change documents, no planning file entries).

**Key tables:** `MARC`, `MDMA`, `EBAN`, `T438A`, `T439A`, `T024D`, `T399D`, `T438M`, `MDLV`

---

## 13. Automatic PO Creation

> **In one line:** `ME59N` turns released purchase requisitions that already carry a source of supply into purchase orders overnight, so buyers only handle the exceptions.

**Why it matters:** A plant running nightly MRP can generate 300 to 3,000 PRs a day; converting them by hand causes late POs, wrong prices and stock-outs. Automatic PO creation closes the gap between "plan" and "order" for repeat, contract-backed items, using only approved sources and master data prices, while one-off or high-risk buys stay with buyers.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Five conditions for `ME59N` | PR item released (if a strategy applies) and not deleted or converted; source assigned; material flag; vendor flag; PR type linked to PO type. Any one missing = PR stays open for `ME57` | "59 needs 5" |
| Material auto-PO flag (`MARC-KAUTB`) | "Autom. PO" in the material Purchasing view, **plant level** | RAW001 flagged in plant 1000 only, so Pune converts, Chennai does not |
| Vendor auto-PO flag (`LFM1-KZAUT`) | "Automatic purchase order" in BP role `FLVN01` purchasing data, **purchasing org level** (not `XK01` in S/4HANA, CVI is mandatory) | BP 300000, purch. org 1000 |
| Assigned PR / fixed vs desired vendor | An assigned PR has a source: fixed vendor + purchasing org, with info record or outline agreement (`EBAN-FLIEF`, `INFNR`, `KONNR`). A desired vendor is only a suggestion and is not enough | MRP PR with fixed vendor 300000 |
| How the PR gets a source | Source list (`ME01`) entry Fixed + MRP indicator (1 = info record source, 2 = SA so MRP creates schedule lines), quota arrangement relevant to MRP, regular vendor (info record flag + plant setting), or PR type "Source determination" for manual PRs | Source list RAW001: 300000, Fix, MRP 1 |
| Price source | Info record `PB00` condition or agreement item must be valid on the PO date, else "net price must be greater than 0" | INR 65/KG |
| Split criteria | Vendor and purchasing org always split (plus header differences such as currency or document type). Optional: per plant, purchasing group, delivery date, requisition | Variant splits per plant only |
| Default PO type (`OMEU`) | PO document type a program uses when it creates the PO; needs an internal number range | NB, range 45 |
| Related transactions | `ME56` assign source only; `ME57` assign and process (buyer worklist); `ME58` older dialog ordering of assigned PRs | `ME57` for unsourced PRs |

### Process flow
```mermaid
flowchart LR
  A["MRP PR - MD01N"] --> B{"Source assigned?"}
  B -->|"No"| C["Buyer assigns - ME57"]
  B -->|"Yes"| D["PR release - ME54N or ME55"]
  C --> D
  D --> E["ME59N job 02:00"]
  E --> F{"All 5 conditions met?"}
  F -->|"No"| C
  F -->|"Yes"| G["PO 4500000101"]
  G --> H["PO release and output"]
  H --> I["GR - MIGO 101"]
  I --> J["Invoice - MIRO"]
```
*MRP creates sourced PRs, the nightly `ME59N` job converts those that pass all checks, the rest go to the buyer's `ME57` worklist.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Set auto-PO flags | Master data | `MM02` (Purchasing view), `BP` (role `FLVN01`) | – | `KAUTB`, `KZAUT` = X |
| 2 | Maintain price and source | Purchasing | `ME11` / `ME12`, `ME01` | – | Info record INR 65/KG, fixed source list entry |
| 3 | Create requirement | MRP / requester | `MD01N` / `ME51N` | – | PR 10000010 with fixed vendor |
| 4 | Assign sources (exceptions) | Buyer | `ME57` / `ME56` | Manage Purchase Requisitions / Process Purchase Requisitions (names vary by release) | Assigned PR |
| 5 | Release PR (if strategy) | Approver | `ME54N` / `ME55` | – | Released PR |
| 6 | Convert PRs to POs | System (job) | `ME59N` via `SM36`, monitor in `SM37` | – | PO 4500000101 + job log |
| 7 | Daily control | Buyer | `ME2N`, `ME5A` | – | POs created by batch user, PR shows PO number |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Default PO type for automatic creation | `OMEU` | PO type used by `ME59N` (NB) |
| Link PR document type to PO document type | Purchasing → Purchase Order → Define Document Types | Which PR types and item categories may become which PO type; missing link = conversion fails |
| Internal number range on PO type | `OMH6`, `T161-NUMKI` | A program cannot enter an external number |
| PR type "Source determination" | Purchasing → Purchase Requisition → Define Document Types | Automatic source on manual PRs |
| Source list requirement / regular vendor per plant | Source List → requirement at plant level; Source Determination → Define Regular Vendor | Which sources are allowed; automatic pick of the regular supplier |
| Job variant | `ME59N` variant + `SM36` (report `RM06BB30`, verify in `SE93`) | Selection, split criteria, schedule after MRP |

### Example: ABC Manufacturing
1. Scope: ROH and VERP with a fixed source; values above the release threshold still go through PO release.
2. Setup: RAW001 / plant 1000 `KAUTB` = X; BP 300000 / purch. org 1000 `KZAUT` = X; info record INR 65/KG; source list fixed, MRP indicator 1; `OMEU` = NB; variant `ZAUTO_P1000` (purch. org 1000, plant 1000, purch. group 001, split per plant), job daily 02:00 after MRP at 01:00.
3. Nightly MRP creates PR 10000010: RAW001, 1,000 KG, delivery 10.12.2026, fixed vendor 300000. Value INR 65,000 is below the PR release threshold.
4. `ME59N` job converts it into PO 4500000101 (NB, `PB00` INR 65/KG, net INR 65,000, reference PR 10000010/10); output emails it to the vendor.
5. 09:00: buyer checks the `SM37` log and leftover PRs in `ME57`. On 10.12.2026 stores post GR `101` into RM01 (material doc 5000000101); AP posts invoice 5105600101. The automatic PO itself posts nothing:

| Event | Dr | Cr | Amount INR |
|-------|----|----|-----------:|
| GR (`MIGO 101`) | 13100000 Inventory RM | 21100000 GR/IR | 65,000 |
| Invoice (`MIRO`) | 21100000 GR/IR | 21000000 Vendor 300000 | 65,000 |

### Memory trick
**R-S-M-V-L**: Released PR, Source assigned, Material flag, Vendor flag, Linked document types. All five = `ME59N` converts. "59 needs 5." Analogy: a standing order with the milk vendor: repeat item, fixed price, vendor agreed, you said "auto-deliver"; if anything is missing you phone the shop yourself (`ME57`).

### What a 5-year consultant knows
- Always run `ME59N` with Test run + Detailed log first; capture exact message numbers via F1 → Technical Information. "No suitable purchase requisitions found" usually means a missing flag, a desired vendor instead of fixed, an unreleased PR or a narrow variant.
- Classic go-live failure: works in QA, converts nothing in PRD because migrated materials lack the plant flag, BPs lack the purch. org flag, or source lists lack the MRP indicator. Flags are master data, not transported: mass update with `MM17` and BP mass maintenance, and validate after load.
- Do not flag every material and vendor. Mass-setting the flags makes the next job convert thousands of open PRs, and a wrong info record price is pushed to every PO.
- Automation does not bypass approval: PO release strategy or flexible workflow still applies and output waits for release.
- Over-splitting ("per delivery date" or "per requisition") sends a vendor 40 POs. Expired `PB00` validity and vendors blocked by QM while still on the source list are the other recurring job failures; block the source list entry (`EORD-NOTKZ`) when blocking a vendor.
- A new PR type (e.g. ZNB) is never converted until it is linked to the PO type. Custom filters (e.g. exclude PRs younger than 2 hours, email exception list) are gaps needing RICEFW objects.

**Key tables:** `EBAN`, `MARC`, `LFM1`, `EINA`, `EORD`, `T161`, `T024`, `T024W`

---

## 14. Output Determination

> **In one line:** Output determination decides automatically whether, how, when, to whom and in which layout a purchase order is printed, emailed or sent by EDI, using either classic NACE (NAST) or S/4HANA Output Management with BRF+.

**Why it matters:** A PO is only useful once the vendor has it. Manual printing and emailing loses POs, sends outdated versions and leaves no proof of sending. Output determination makes PO communication automatic, consistent (one approved layout) and auditable, and sits between PO release and vendor confirmation in P2P.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Two frameworks, one active per object | "Manage Application Object Type Activation" decides NAST or Output Management for `PURCHASE_ORDER`. ECC: NAST only. S/4HANA on-premise: both, Output Management strategic. Public cloud: Output Management only | Greenfield ABC: Output Management |
| Classic chain (application `EF`) | Condition tables (`Bnnn`, usage B; pricing uses `Annn`) → access sequence (specific first, "Exclusive" stops at first hit) → output type `NEU` → procedure `RMBEF1` → condition records `MN04` | Access 10 Doc type/Purch. org/Vendor, access 20 Purch. org/Vendor |
| Output type `NEU` | Purchase order print-out (new and change). Holds access sequence, default medium/time, partner functions, processing routines (program `SAPFM06P`, routine `ENTRY_NEU`, form `MEDRUCK`) | Custom form `ZMEDRUCK_ABC` |
| Transmission medium | 1 print, 2 fax, 5 external send (email), 6 EDI, 8 special function, A distribution (ALE) | Vendor 300000: medium 5 |
| Dispatch time | 1 periodic batch job (`RSNAST00`), 2 job with time, 3 application's own transaction (`ME9F`), 4 immediately on save | Time 4 after release |
| Fine-tuned control | Operation 1 = new output, 2 = change output | Both active: price change sends a revised PO |
| Output Management (S/4HANA) | Output type `PURCHASE_ORDER`, channels PRINT/EMAIL/XML/IDOC, BRF+ decision tables in `OPD` for steps Output Type, Receiver, Channel, Printer Settings, Email Settings, Email Recipients, Form Template; Adobe form `MM_PUR_PURCHASE_ORDER` via ADS | Purch. org 1000 + NB → `PURCHASE_ORDER`, EMAIL |
| Release dependency | Output is proposed but not processed until the PO is released (requirement routine in `RMBEF1`, e.g. 101; verify in system) | Unreleased PO stays yellow |
| Processing status (`NAST-VSTAT`) | 0 not processed, 1 processed successfully, 2 incorrectly processed | Daily check of `VSTAT` = 2 |

### Process flow
```mermaid
flowchart LR
  A["Create PO - ME21N"] --> B{"Release required?"}
  B -->|"Yes"| C["Release - ME29N"]
  B -->|"No"| D{"Active framework?"}
  C --> D
  D -->|"NAST"| E["NEU via MN04 record"]
  D -->|"Output Mgmt"| F["PURCHASE_ORDER via OPD rules"]
  E --> G["Render form and send"]
  F --> G
  G --> H["Monitor - SOST, SP01"]
  H --> I["Vendor confirms and delivers"]
```
*Output is determined at save, processed after release, rendered with the form and monitored in the send logs.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Maintain supplier email | Master data | `BP` (address, communication) | – | Email on BP 300000 |
| 2 | Maintain output rules | Consultant / key user | `MN04` / `MN05` / `MN06` (classic) or `OPD` | Output Parameter Determination | Condition record or active BRF+ rule |
| 3 | Create and release PO | Buyer / manager | `ME21N`, `ME29N` | Manage Purchase Orders | PO 4500000101 released |
| 4 | Output determined and sent | System | Automatic; `RSNAST00` job for time 1 | – | `NAST` record or output request with item |
| 5 | Re-issue or resend output | Buyer | `ME9F`, or `ME22N` → Messages → Repeat output | Manage Purchase Orders → resend | Repeated output |
| 6 | Monitor sending | Purchasing / IT | `SOST`, `SP01`, `ME23N` → Messages | Manage Purchase Orders | Send status, spool |
| 7 | Change PO | Buyer | `ME22N` | – | Change output |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Framework activation | Cross-Application Components → Output Control → Manage Application Object Type Activation | NAST vs Output Management for `PURCHASE_ORDER` |
| Classic output type, access sequence, condition tables | `NACE` → `EF`; MM → Purchasing → Messages → Output Control | `NEU` defaults, processing routines, partner functions, search order |
| Procedure and fine-tuned control | `NACE` → `EF` → Procedures (`RMBEF1`); Fine-Tuned Control: Purchase Order | Which output types are checked, release requirement, new vs change output |
| Output types and channels (new) | Output Control → Define Output Types / Assign Output Channels | `PURCHASE_ORDER` with EMAIL, PRINT |
| BRF+ business rules (new) | `OPD` / Define Business Rules for Output Determination | Output type, receiver, channel, printer, email, form template |
| Forms and email templates | Maintain Form Templates, Maintain Email Templates (Fiori); `SFP` | Company layout, email subject and body |

### Example: ABC Manufacturing
1. Requirement: NB POs of purch. org 1000 emailed as PDF immediately after release, buyer in CC; Global Packaging (300001) needs a printed PO; any price or quantity change sends a revised PO.
2. Output Management: OPD Output Type (purch. org 1000 + NB → `PURCHASE_ORDER`, immediately), Channel (300001 → PRINT, all others → EMAIL), Printer (Pune purchasing office), Email Recipients (CC buyer of group 001), Form Template (copy of `MM_PUR_PURCHASE_ORDER` with ABC logo). All tables activated.
3. Classic alternative: `MN04` `NEU` 1000/300000 medium 5 time 4; 1000/300001 medium 1 time 4; fine-tuned control operation 2 active.
4. Buyer creates PO 4500000101 (RAW001, 1,000 KG at INR 65); manager releases in `ME29N`; output item `PURCHASE_ORDER`, receiver 300000, channel EMAIL, status Completed; `SOST` shows sent.
5. Buyer changes quantity to 1,200 KG in `ME22N`: a change output is created. Output posts nothing to FI; postings start at GR.

### Memory trick
**T-A-T-P-R** ("Tea And Toast Please, Rahul"): Table → Access sequence → Type (`NEU`) → Procedure (`RMBEF1`) → Record (`MN04`). New framework steps: **TRC-PEF** (Type, Receiver, Channel, Printer, Email, Form). Analogy: a courier company: the rule book says who gets what, the medium is the vehicle, the form is the envelope, `SOST` is the dispatch register.

### What a 5-year consultant knows
- First question on any output ticket: which framework is active? `MN04` records are ignored when `PURCHASE_ORDER` runs on Output Management (and `ME23N` → Messages shows the new screen). Never switch the framework in production without a cut-off plan: open NAST POs cannot be resent from the new framework.
- Classic analysis: `ME23N` → Messages → Determination analysis and Processing log. New: output item log and OPD simulation. A saved but not activated BRF+ decision table is ignored.
- "Green but vendor has nothing" is Basis: SMTP node in `SCOT`, send job, `SOST` status. Avoid emailing real vendors from QA (redirect in `SCOT`).
- Missing outputs after go-live usually trace to new vendors without `MN04` records (use a purch. org-level fallback record), BPs migrated without email, or `ME59N` POs waiting for release.
- Never set `NAST-VSTAT` in `SE16N` to resend; use `ME9F` or Repeat output. Changing the form in `TNAPR` affects all future outputs and re-prints of old POs.
- Transports: NACE config is customizing; `MN04` records are master data; BRF+ rules and form templates need their own transport handling. Buyer in CC is a fit in Output Management, an enhancement in classic.

**Key tables:** `NAST`, `NACH`, `T681`, `T682`, `T682I`, `T683`, `T683S`, `T685`, `T685B`, `TNAPR`, `EKKO`, `LFA1`, `ADR6`, `APOC_D_OR_ROOT`, `APOC_D_OR_ITEM`

---

## 15. Scales in Conditions

> **In one line:** A scale is a tier table inside one condition record, so SAP picks the negotiated rate automatically from the PO quantity, value, weight or volume: buy more, pay less.

**Why it matters:** Annual price agreements almost always contain volume tiers, value discounts or freight by weight band. Without scales buyers override `PB00` by hand, which hides savings and causes price variances in `MIRO`. Because GR is valued at the PO net price, a correct scale drives the correct PO price, inventory value and invoice match.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Split of responsibility | The condition type (`M/06`, customizing) decides how tiers are read. The tiers themselves are master data in the condition record (info record `ME11`/`ME12` or `MEK1`/`MEK2`) | `PB00` settings in `M/06`, tiers in info record |
| Scale basis (`T685A-KZBZG`) | What the tiers measure: B value, C quantity, D gross weight, E net weight, F volume | `PB00` = C, `RA01` = B, freight `ZFRW` = D |
| Scale type (`STFKZ`) | A base scale ("from"), B to-scale ("up to"), C chosen in each record, D graduated-to interval | `PB00` = A, slab type `ZPB0` = D |
| Base / to vs graduated | Base and to-scale give **one rate for the whole quantity**. Graduated prices each band at its own rate (like income tax slabs) | 3,000 KG: base = 1,95,000; graduated = 1,98,000 |
| Check value | Forces tiers in order: A descending, B ascending, blank no check | `PB00` = B |
| Scale unit / currency | SAP converts the PO quantity into the scale unit before reading; missing conversion = wrong tier | PO in TO, scale in KG |
| Group condition (`KGRPE`) | Cumulates the scale basis across PO items so the combined total reaches a higher tier | 3 items x INR 2,00,000 = 6 lakh → −2% each |
| Calculation type (`KRECH`) and storage | A percentage, B fixed amount, C quantity. Records: `KONH`/`KONP`; quantity tiers `KONM`, value tiers `KONW`; scale settings are copied into `KONP` at creation | `RA01` = A, `ZFRW` = B, `PB00` = C |
| Scope limit | Scales work per document or item, not cumulated over the year. Annual volume bonus needs condition contracts / settlement management (rebates) | 100-tonne yearly bonus is not a scale |

### Process flow
```mermaid
flowchart LR
  A["Vendor offers tiers"] --> B["Maintain scales - ME12 or MEK1"]
  B --> C["Create PO - ME21N or ME59N"]
  C --> D["Pricing converts quantity to scale unit"]
  D --> E["Tier chosen by scale type"]
  E --> F["PO net price"]
  F --> G["GR valued - MIGO 101"]
  G --> H["Invoice match - MIRO"]
  H --> I["Renew validity - MEK2"]
```
*Scales are master data that set the PO price, which then drives GR valuation and invoice matching.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Negotiate tiered price (optional RFQ) | Purchasing | `ME41` / `ME47` | – | Quotation 6000000010 |
| 2 | Maintain quantity scale in info record | Purchasing master data | `ME11` / `ME12` / `ME13` | Manage Purchasing Info Records | `PB00` with tiers |
| 3 | Maintain value or weight scale by condition type | Purchasing master data | `MEK1` / `MEK2` / `MEK3` | – | `RA01`, `ZFRW` records |
| 4 | Contract conditions with scales (if used) | Purchasing | `ME31K` / `ME32K` | – | Scaled contract item |
| 5 | Create PO and check tier | Buyer | `ME21N` (Conditions → Analysis) | Manage Purchase Orders | PO 4500000101 |
| 6 | Re-price open POs after a scale change | Buyer | `ME22N` → Conditions → Update | – | New tier applied |
| 7 | GR and invoice | Stores / AP | `MIGO` (`101`), `MIRO` | – | 5000000101, 5105600101 |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Scale basis, check value, scale type | `M/06` (Purchasing → Conditions → Define Price Determination Process → Define Condition Types) | How tiers are measured, ordered and read |
| Calculation type, condition class, condition category | `M/06` | %, amount or per unit; price (B) vs discount/surcharge (A); `KNTYP` B delivery costs for freight |
| Group condition and routine | `M/06` | Cumulation across PO items |
| Access sequence | `M/07` | Where records with scales are searched; blank = manual only |
| Calculation schema | `M/08` | Scaled condition type is read only if it is in the schema determined for the PO |
| Material weights / UoM | `MM02` Basic data (`MARA-BRGEW`, `NTGEW`, `GEWEI`) | Base value for weight and volume scales |

### Example: ABC Manufacturing
1. Steel agreement with vendor 300000 (validity 01.04.2026 to 31.03.2027): `PB00` 68 / 65 / 62 INR per KG from 1 / 1,000 / 5,000 KG; `RA01` −1% from INR 1,00,000, −2% from INR 5,00,000 item value; freight `ZFRW` (copy of `FRB1`, vendor 300002) INR 4,000 / 7,000 / 10,000 from 0 / 2,000 / 5,000 KG.
2. PO 4500000101 for 3,000 KG: `PB00` 65 → 1,95,000; `RA01` −1% → −1,950; net 1,93,050; `ZFRW` 7,000; effective value 2,00,050.
3. Same tiers as graduated type D: 1,000 x 68 + 2,000 x 65 = 1,98,000 (average 66.00/KG).
4. Change to 6,000 KG: `PB00` 62, `RA01` still −1% (3,72,000), `ZFRW` 10,000.
5. GR (moving average price, no taxes; freight via `OBYC` `FR1`):

| Dr / Cr | G/L account | Amount INR |
|---------|-------------|-----------:|
| Dr | 13100000 Inventory RM | 2,00,050 |
| Cr | 21100000 GR/IR clearing | 1,93,050 |
| Cr | Freight clearing (per `FR1`) | 7,000 |

6. Invoice 5105600101 from 300000 for 1,93,050 clears GR/IR without price variance.

### Memory trick
**B-C-D-E-F** scale bases: **B**ucks (value), **C**ount (quantity), **D**ead weight (gross), **E**xact weight (net), **F**ill volume. Scale types **A-B-C-D**: Above (base), Below (to), Choose, Divide (graduated). Base and to-scale give one price; graduated splits the quantity like income-tax slabs (electricity bill slabs).

### What a 5-year consultant knows
- Never change the scale basis or scale type of a condition type that already has records in production: old records keep the copied `KONP` values and are read differently. Copy to a Z type (e.g. `ZPB0`) and migrate records.
- The base-scale "from" value is inclusive: exactly 1,000 KG gets 65. Always test boundaries (below, on, above each tier) and units.
- "PO always takes the first tier" is almost always a unit problem (PO in TO, scale in KG). Weight scale freight at zero means no gross weight on the material: make it mandatory for ROH via field selection.
- POs are priced at creation. Changing a scale later does not touch open POs; re-price with Update in `ME22N` and list open POs (`ME2N`) when renewing prices.
- Ask in every pricing workshop: per item, per PO (group condition) or per year (rebate, not a scale)? And does the whole quantity get the tier price or only the band above it (graduated)?
- In S/4HANA document conditions live in `PRCD_ELEMENTS` (ECC `KONV`), linked via `EKKO-KNUMV`; condition records with scales stay in `KONH`/`KONP`/`KONM`/`KONW`. Condition records are master data, not transported.

**Key tables:** `T685`, `T685A`, `T683S`, `A017`, `A018`, `KONH`, `KONP`, `KONM`, `KONW`, `MARA`, `PRCD_ELEMENTS`, `EKKO`

---

## 16. Pricing Procedure (Calculation Schema)

> **In one line:** The calculation schema (standard `RM0000`) is the ordered list of price elements that the condition technique walks through to compute every PO's net and effective price.

**Why it matters:** Every vendor contract mixes gross price, discounts, surcharges, freight and customs, and the net price drives GR valuation, invoice matching, CO commitments and price variances. Delivery costs must also post to clearing accounts and often to a different vendor. Pricing runs inside the PO and feeds every later P2P step.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Condition table (`M/03`) | Key fields of a price record, chosen from the field catalog. Tables `Annn`; custom range 501 to 999 | `A017`/`A018` info record; `A501` Purch. org + Vendor + Material group |
| Access sequence (`M/07`) | Search order through condition tables, most specific first. "Exclusive" stops at the first record found | ZRA1: 10 = `A501` (exclusive), 20 = Purch. org/Vendor |
| Condition type (`M/06`) | One price element: condition class (A discount/surcharge, B prices), calculation type (A %, B fixed amount, C quantity), access sequence (blank = manual only), manual changes, scales, condition category (B delivery costs) | `PB00` automatic gross price vs `PBXX` manual (no access sequence); `RA01` % on gross, `RA00` % on net, `RB00` absolute; `FRA1`/`FRB1`/`FRC1` freight %, absolute, per quantity |
| Calculation schema (`M/08`) | Steps with From/To reference (base for %), subtotals, requirement routines, manual, mandatory and statistical flags, alternative calculation type / base value, accrual key | `ZRM000` (copy of `RM0000`): ZRA1 from step 1, FRB1 accrual key `FR1`, `SKTO` statistical |
| Schema determination (`OMFO`) | Purch. org schema group (`T024E-KALSE`) + vendor schema group (`LFM1-KALSK`, in BP role `FLVN01`) → schema, stored in `EKKO-KALSM`. Separate determination for STOs and market price. SD's `T683V` is not used by MM | Z001 + Z1 → ZRM000; Z001 + blank → RM0000 (fallback) |
| Condition records | The values with validity: info record (`ME11`) or `MEK1`/`MEK2`/`MEK3`, stored in `KONH`/`KONP` | PB00 INR 65/KG, ZRA1 −2% |
| Statistical `SKTO` | Cash discount shown for information only; actual discount happens at payment | 2% of 63,700 = 1,274, not posted at GR |
| Accrual key | Links a delivery cost condition to an `OBYC` transaction key so GR posts to a clearing account | `FR1` freight, `FR3` customs |
| Price determination analysis | PO item → Conditions → Analysis: schema, each access, record found / not found, requirement not fulfilled | First tool for 80% of pricing tickets |

### Process flow
```mermaid
flowchart LR
  A["PO created - ME21N"] --> B["Purch org group + vendor group"]
  B --> C["Schema determination - OMFO"]
  C --> D["Schema steps - M/08"]
  D --> E["Condition type - M/06"]
  E --> F["Access sequence - M/07"]
  F --> G["Condition tables and records"]
  G --> H["Net and effective price"]
  H --> I["GR - BSX, WRX, FR1"]
  I --> J["MIRO material and freight vendor"]
```
*Schema groups select the schema; each step's condition type searches its access sequence for the first valid record.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Set vendor schema group | Master data | `BP` (role `FLVN01`, purch. org data) | – | `LFM1-KALSK` = Z1 |
| 2 | Maintain gross price | Purchasing | `ME11` / `ME12` | – | PB00 in info record |
| 3 | Maintain discounts and freight records | Purchasing | `MEK1` / `MEK2` / `MEK3` | – | ZRA1, FRB1 records |
| 4 | Create PO, pricing runs, check analysis | Buyer | `ME21N` → Conditions → Analysis | Manage Purchase Orders (F0842A) | PO 4500000101, conditions in `PRCD_ELEMENTS` |
| 5 | Goods receipt | Stores | `MIGO` (`101`) | – | Material doc 5000000101 + FI doc |
| 6 | Invoice material vendor and freight vendor | AP | `MIRO` (goods items; planned delivery costs) | – | Invoice 5105600101 + freight invoice |
| 7 | Payment with actual cash discount | Finance | `F110` | – | Payment document |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Condition tables, access sequences, condition types | `M/03`, `M/07`, `M/06` (MM → Purchasing → Conditions → Define Price Determination Process) | Record keys, search order, behaviour of each price element |
| Calculation schema | `M/08` | Steps, bases, subtotals, requirements, statistical/mandatory flags, accrual keys |
| Schema groups | Define Schema Group (vendor groups; assign group to purch. org) | Group vendors and purch. orgs with the same price structure |
| Schema determination | `OMFO` | Group pair → schema; blank vendor group as fallback |
| Account determination for accrual keys | `OBYC` (`FR1`, `FR3`) | Freight and customs clearing G/L accounts at GR |

### Example: ABC Manufacturing
1. Config: `A501`, access sequence ZRA1, condition type ZRA1 (copy of `RA01`), schema ZRM000 (copy of RM0000 + ZRA1, FRB1 with `FR1`, SKTO statistical), purch. org 1000 → Z001, BP 300000 → Z1, `OMFO` Z001 + Z1 → ZRM000.
2. PO 4500000101: RAW001 1,000 KG at PB00 65 = 65,000; ZRA1 −2% = −1,300; net 63,700; FRB1 5,000 with freight vendor 300002; effective value 68,700 (68.70/KG into the moving average price).
3. GR (`MIGO 101`), material doc 5000000101:

| Dr / Cr | G/L account | Amount INR |
|---------|-------------|-----------:|
| Dr | 13100000 Inventory RM | 68,700 |
| Cr | 21100000 GR/IR clearing | 63,700 |
| Cr | Freight clearing (`OBYC` `FR1`) | 5,000 |

4. `MIRO` vendor 300000: Dr 21100000 GR/IR / Cr 21000000 vendor 63,700. `MIRO` vendor 300002 (planned delivery costs): Dr freight clearing / Cr vendor 5,000. All clearing accounts balance to zero.

### Memory trick
**T-A-C-S-D-R** ("Tall Ants Carry Sugar During Rain"): Table (`M/03`) → Access sequence (`M/07`) → Condition type (`M/06`) → Schema (`M/08`) → Determination (`OMFO`) → Records (`MEK1`). Build order "3-7-6-8". German roots: **PB** = Price Brutto, **RA** = Rabatt, **FR** = Fracht, **SKTO** = Skonto. Analogy: a restaurant bill template (schema) whose lines (condition types) look up menus (tables) in a set order (access sequence).

### What a 5-year consultant knows
- One-breath answer: PO → purch. org schema group + vendor schema group → `OMFO` → schema → each condition type → its access sequence → tables in order → first valid record → subtotals → net/effective price.
- Never modify `RM0000` or standard condition types: upgrades can overwrite them and every vendor on RM0000 is hit. Copy to Z, assign via schema groups, keep a blank-group fallback entry in `OMFO`.
- Typical tickets: no schema (new vendor group without `OMFO` entry), PB00 not found ("net price must be greater than 0": plant-specific info record or expired validity), discount not applied (vendor still on RM0000, key field empty), GR fails for `FR1` (missing `OBYC`), discount on wrong base (From step or `RA00` vs `RA01`).
- Changing `LFM1-KALSK` affects new POs only; existing POs keep `EKKO-KALSM` until repriced. Schema step changes hit every supplier on that schema.
- S/4HANA: document conditions in `PRCD_ELEMENTS` (replaces `KONV`; compatibility view exists), vendor schema group in BP, purchasing rebates move to Settlement Management / condition contracts. GST comes from the FI tax procedure, not MM schema conditions.
- Transport in order (tables before access sequences); new condition tables also create workbench objects. Custom key fields need a field catalog extension and enhancement.

**Key tables:** `T681`, `T682`, `T682I`, `T685`, `T685A`, `T683`, `T683S`, `T024E`, `T030`, `LFM1`, `EKKO`, `A017`, `A018`, `KONH`, `KONP`, `PRCD_ELEMENTS`

---

## 17. Material Valuation and Price Control

> **In one line:** Every valuated goods movement is quantity x price from the Accounting 1 view, and the price control (S or V) decides whether price differences hit stock or a variance account.

**Why it matters:** Valuation turns stock quantities into balance-sheet values and drives product cost and margin. It is set at goods receipt, corrected at invoice and closed in the Material Ledger.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Valuation level / valuation area | Client-wide choice (`OX14`): value stock per plant or per company code. SAP recommends plant; practically irreversible after go-live | ABC values at plant level: `MBEW-BWKEY` = 1000, 1100 |
| Price control `MBEW-VPRSV` | **S** = standard price (`STPRS`), fixed for the period, differences to PRD. **V** = moving average price (`VERPR`), recalculated with each valuated receipt and invoice | RAW001 = V; FG100 = S at INR 8,500/EA |
| Moving average formula | New MAP = (old value + receipt value) / (old qty + receipt qty). Goods issues never change MAP | (5,000 + 6,000) / 200 = 55.00 |
| Stock coverage | For V materials, only the part of an invoice difference still covered by stock goes to BSX; the rest goes to PRD | 50 of 100 KG left: 100 to BSX, 100 to PRD |
| Valuation class `MBEW-BKLAS` | Links the material to G/L accounts in OBYC | 3000 raw materials, 7920 finished products |
| Account category reference (ACR) | Bridge material type to valuation class; restricts allowed classes | ROH on ACR 0001 allows 3000/3001, not 7920 |
| Valuation grouping code | Groups plants that share one set of OBYC entries (`OMWD`) | Plants 1000 and 1100 use code 0001 |
| Material Ledger (ML) | Sub-ledger recording every valuation posting in several currencies; mandatory in S/4HANA. Price determination 2 = transaction-based, 3 = actual costing | RAW001 tracked in INR and USD |
| Price unit `PEINH` | Price per N units, avoids rounding for cheap items | INR 5,500 per 100 KG |
| OBYC keys | BSX inventory, WRX GR/IR, PRD price difference, UMB revaluation, AUM transfer price difference, GBB offsetting entry | MR21 posts BSX vs UMB |

### Process flow
```mermaid
flowchart LR
  A["Accounting 1 view - MM01"] --> B["Std cost CK11N and release CK24"]
  A --> C["GR 101 - MIGO"]
  B --> C
  C --> D["Invoice - MIRO"]
  D --> E{"Price control?"}
  E -->|"S"| F["Difference to PRD"]
  E -->|"V"| G["Difference to stock, MAP changes"]
  F --> H["Consumption 201 or 261"]
  G --> H
  H --> I["Price change MR21 or MR22"]
  I --> J["ML close CKMLCP if actual costing"]
  J --> K["Reconcile CKM3 and MB5L"]
```
*Valuation lifecycle in one period: set at GR, corrected at invoice, closed in the Material Ledger.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Maintain Accounting 1 / Costing views | Master data team | `MM01` / `MM02` | Manage Product Master Data | `MBEW` record |
| 2 | Calculate and release standard cost (S items) | Product Costing | `CK11N`, `CK24` | – | Cost estimate, price change document |
| 3 | Goods receipt against PO | Stores | `MIGO` (`101`) | – | Material doc 5000000101 + journal entry |
| 4 | Invoice receipt | Accounts Payable | `MIRO` | – | Invoice 5105600101 + journal entry |
| 5 | Manual price / value correction | Costing / Finance | `MR21` / `MR22` | – | Price change doc, revaluation entry |
| 6 | Actual costing run (optional) | Controlling | `CKMLCP` | – | ML closing documents |
| 7 | Analyse and reconcile | Finance / Costing | `CKM3`, `MB5L` | Manage Material Valuations, Display Material Value Chain | Stock value = G/L balance |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Valuation level | `OX14` (Enterprise Structure) | Plant or company code as valuation area |
| Material type attributes | `OMS2` | Default price control, "price control mandatory", ACR, qty/value update per valuation area |
| Valuation classes and ACR | `OMSK` | ACR, class to ACR, material type to ACR |
| Valuation control / grouping code | `OMWM` / `OMWD` | Plants sharing OBYC entries |
| Automatic postings | `OBYC` (simulate in `OMWB`) | Transaction key + grouping code + class to G/L |
| ML activation / MAP tolerance | `OMX1` / `OMC0` key VP | ML status and price determination 2 or 3; warning when MAP would change by more than X% (ABC: 25%) |

### Example: ABC Manufacturing
1. RAW001 (V) opens with 100 KG, INR 5,000, MAP 50.00.
2. PO 4500000101 for 100 KG at INR 60; GR `101` (doc 5000000101): stock 200 KG, value 11,000, MAP 55.00.
3. Invoice 5105600101 at INR 62 with full stock coverage: +200 to stock, MAP 56.00. GI `201` of 50 KG to CC1000 takes out 2,800 at 56.
4. Standard-price material STD01 (standard 50) gets the same GR and invoice: 1,000 at GR and 200 at invoice go to PRD.
5. `MR21` raises FG100 from 8,500 to 8,800 with 20 EA in stock: revaluation 6,000.

| Posting | Dr | Cr |
|---------|----|----|
| GR RAW001 (V) | 13100000 Inventory (BSX) 6,000 | 21100000 GR/IR (WRX) 6,000 |
| Invoice RAW001 at 62 | GR/IR (WRX) 6,000; Inventory (BSX) 200 | Vendor 300000 6,200 |
| GR STD01 (S) | Inventory (BSX) 5,000; Price difference (PRD) 1,000 | GR/IR (WRX) 6,000 |
| Invoice STD01 at 62 | GR/IR (WRX) 6,000; Price difference (PRD) 200 | Vendor 300000 6,200 |
| MR21 FG100 | Inventory FG (BSX) 6,000 | Revaluation gain (UMB) 6,000 |

### Memory trick
**S Stays, V Varies**: Standard price stays fixed for the period; moving average varies with every receipt. "Standard sends the surprise to PRD; moving average swallows it into stock." Config chain "Every Material Has A Valuable Order": `OX14`, `OMS2`, `OMSK`, `OMWD`, `OBYC`.

### What a 5-year consultant knows
- Decide valuation level and ML currencies before go-live: changing them later is a conversion project.
- ECC vs S/4HANA: ML was optional in ECC, mandatory in S/4HANA; actual costing (`CKMLCP`, price determination 3) stays optional. Values land in `ACDOCA`; `MBEW` keeps master data. The statistical MAP for S materials can be deactivated (one-way switch).
- With actual costing, PRD balances are rolled to ending stock and consumption (up to COGS) at period end; without it they stay as P&L variance.
- `M8 147` ("Account determination for entry YCOA BSX 0001 3001 not possible") means a new valuation class without OBYC entries: maintain BSX, GBB, PRD, UMB together. `M7 053` means the MM period is closed (`MMPV`).
- A wrong PO price unit can push MAP from 56 to 560: set VP in `OMC0`; reverse with `102` or correct with `MR21`/`MR22`.
- Valuation class cannot change while stock or open PO items exist: clear them first, with FI.

**Key tables:** `MBEW`, `T001K`, `T134`, `T025`, `T030`, `ACDOCA`, `CKMLHD`, `CKMLPP`, `CKMLCR`

---

## 18. Inventory Management and Goods Movements

> **In one line:** Every receipt, issue and transfer is posted with a movement type that creates a material document for quantity and, if valuated, a journal entry for value.

**Why it matters:** Inventory Management keeps book stock equal to the shelf in real time, so MRP, sales, production and Finance all see the same quantity and value. It sits between the PO and the invoice and covers everything that happens to stock after receipt.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Movement type | 3-digit key that controls stock update, accounting, MIGO fields and reversal. First digit = family: 1xx receipts, 2xx issues, 3xx transfers, 4xx special stock transfers, 5xx without PO/scrap/initial entry, 6xx SD | `101` GR, `201` GI to cost center |
| Material document | Quantity proof (number + year), never deleted, only reversed. Stored in `MATDOC` in S/4HANA | 5000000101 / 2026 |
| Stock types | Unrestricted (free use), quality inspection (not consumable), blocked (unusable, valuated) | GR into QI at RM01 |
| GR blocked stock | Conditional receipt with `103`, not valuated, not plant stock; released with `105` | Receive pending paperwork |
| Stock in transit | Issued by one plant, not yet received (two-step transfers, STO) | `303` then `305` |
| Special stock | Stock with special owner or assignment: K vendor consignment, O at subcontractor, E sales order, Q project, W customer consignment | `411 K` consignment to own |
| Key movement types | `101`/`102` GR and reversal, `122` return to vendor, `161` returns PO, `201` cost center, `261` order, `301` plant to plant, `311` sloc to sloc, `321` QI to unrestricted, `343`/`344` blocked, `501` GR without PO, `551` scrap, `561` initial entry, `601` SD delivery | Undo = number + 1 |
| Account grouping (modifier) | Movement type value string and modifier feed OBYC: VBR consumption, VNG scrap, BSA initial entry, ZOB GR without PO | `201` hits GBB-VBR |

### Process flow
```mermaid
flowchart LR
  A["PO 4500000101"] --> B["GR 101 to QI - MIGO"]
  B --> C{"Quality OK?"}
  C -->|"No"| D["122 return to vendor"]
  C -->|"Yes"| E["321 QI to unrestricted"]
  E --> F["261 issue to order"]
  E --> G["201 issue to CC1000"]
  E --> H["311 RM01 to SP01"]
  E --> I["301 plant 1000 to 1100"]
  E --> J["551 scrap"]
  F --> K["Reports MMBE MB51 MB5B"]
  G --> K
```
*Typical life of a stock item in plant 1000.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | GR against PO into QI | Stores / Receiving | `MIGO` A01 / R01 / `101` | Post Goods Receipt for Purchasing Document (F0843) | Material doc + journal entry, inspection lot if QM |
| 2 | Release to unrestricted | Quality | `MIGO` `321` or `QA11` | – | Material doc, no FI |
| 3 | Return rejected quantity | Stores / Purchasing | `MIGO` `122` | – | Material doc + reversal entry |
| 4 | Issue to production order / cost center | Production / Stores | `MIGO` A07 `261` / `201` | Post Goods Movement | Material doc + journal entry with order or CC |
| 5 | Sloc or plant transfer | Stores / Logistics | `MIGO` A08 `311` / `301` | – | Material doc (FI only for `301`) |
| 6 | Scrapping | Stores / Quality | `MIGO` `551` | – | Material doc + scrap entry |
| 7 | Monitoring | Stores / Finance | `MMBE`, `MB52`, `MB51`, `MB5B`, `MB5L` | Stock – Single Material (F1076), Material Documents Overview | Reports |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Movement types | `OMJJ` | Allowed transactions, field selection, reversal, account grouping, update control. Copy to 9xx/Xxx/Yxx/Zxx, never change standard |
| Account grouping | `OMWN` + `OBYC` | Modifier per movement type so GBB finds the right G/L |
| GR tolerances | `OMC0` | B1 price variance error, B2 warning, VP MAP change (ABC: 50% / 20% / 25%) |
| Negative stock | `OMJ1` + material Plant data / Storage 2 | Allow issue before receipt per valuation area and sloc |
| Reasons, messages, number ranges | `OMBS`, `OMCQ`, `OMBT` | Mandatory reasons (`122`, `551`), W/E for M7 messages, per-year material doc ranges |

### Example: ABC Manufacturing
1. GR `101` 1,000 KG RAW001 at INR 55 for PO 4500000101 into QI, RM01: doc 5000000101.
2. `321` 900 KG to unrestricted; `122` 100 KG back to Steel Suppliers Ltd. with reason 0001 Poor quality.
3. `261` 400 KG to production order, `201` 50 KG to CC1000, `551` 10 KG scrap with reason 0001 Damaged.
4. Closing unrestricted stock at RM01: 900 - 400 - 50 - 10 = 440 KG. No journal entry for `321` and `311`.

| Movement | Dr | Cr |
|----------|----|----|
| `101` GR | 13100000 Inventory (BSX) 55,000 | 21100000 GR/IR (WRX) 55,000 |
| `122` return | GR/IR (WRX) 5,500 | Inventory (BSX) 5,500 |
| `201` to CC1000 | 51100000 Consumption (GBB-VBR) 2,750 | Inventory (BSX) 2,750 |
| `551` scrap | Scrap expense (GBB-VNG) 550 | Inventory (BSX) 550 |
| `561` go-live 500 KG at 50 | Inventory (BSX) 25,000 | Initial entry offset (GBB-BSA) 25,000 |

### Memory trick
**1 in, 2 out, 3 move, 5 scrap/initial; add one to undo**: the first digit gives the family; reversal is number + 1 (`101`/`102`, `201`/`202`, `561`/`562`). Hotel analogy: `101` check-in, `201` room service billed to a department, `311` change rooms on the same floor, `301` move to the sister hotel, `551` throw out broken furniture.

### What a 5-year consultant knows
- S/4HANA: `MATDOC` replaces `MKPF`/`MSEG` and stock aggregates (`MARD`, `MCHB`, `MKOL` are calculated via compatibility views such as `NSDM_V_MKPF`). No aggregate locks, so parallel postings perform better.
- MB01, MB1A, MB1B, MB1C, MB31 and similar are on the simplification list: use `MIGO` or Fiori apps.
- `M7 021` (deficit of unrestricted stock) usually means the stock is still in QI or another sloc, not missing. Fix the process, do not open negative stock.
- Negative stock is valuated at the current price and creates price differences later: allow it only in narrow cases (ABC: SP01 spares) and clear daily.
- A new movement type needs the chain `OMJJ` to `OMWN` to `OBYC` to test, or it fails with `M8 147`. Extend `OMBT` ranges before the new fiscal year (V3 starts April).
- Quantity tolerances come from the PO item / info record, not from `OMC0`. With QM inspection type 01 the usage decision (`QA11`) moves QI stock, not a manual `321`.

**Key tables:** `MATDOC`, `MKPF`, `MSEG`, `MARD`, `MARC`, `T156`, `T156SY`, `T156X`, `T158B`, `ACDOCA`

---

## 19. Physical Inventory

> **In one line:** Physical inventory counts the shelf, compares it with SAP's book stock and posts the difference with an audit trail: create the document, enter the count, post the difference.

**Why it matters:** Auditors require inventory to be verified by a count at least once per fiscal year, and MRP and ATP are only as good as the stock they plan on. PI is the "truth check" on the stock built up by every GR, GI and transfer in P2P and production.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| PI procedures | Periodic (all stock on a key date, movements blocked), continuous (each material once a year at any time), cycle counting (interval by ABC class), inventory sampling (statistical, needs auditor approval) | RM01 annual on 31.03.2027; SP01 spares cycle-counted |
| Book vs physical inventory | Book = SAP quantity; physical = counted. Difference = counted minus book | 435 - 440 = -5 KG |
| PI document | List of items to count (plant, sloc, material, batch, stock type); header `IKPF`, items `ISEG` | 100000010 / 2026 |
| Posting block vs freeze | Posting block stops all goods movements for the items until posted or deleted. Freeze book inventory lets movements continue but keeps the book quantity at creation for the comparison | Block in RM01; freeze where operations cannot stop |
| Difference movement types | `701`/`702` unrestricted, `703`/`704` QI, `707`/`708` blocked. Gain = odd, loss = even | `702` for 5 KG loss |
| Zero count vs not counted | Zero count is an explicit "nothing found"; blank means not counted | PACK01 entered as ZC |
| Recount | New count for a suspicious item (`MI11`), creates a new PI item | Before posting a large loss |
| Tolerance group | Max difference amount per item and per document a user may post | STORE INR 10,000/item, FIN INR 5,00,000/item |
| Cycle counting indicator | Material field A/B/C/D set by `MIBC` ABC analysis; "CC indicator fixed" stops changes | SPR01 = A, 12 counts/year |
| Item status | Not counted, counted, recount, difference posted, deleted. Posting and deletion release the block | Monitor in `MI24` |

### Process flow
```mermaid
flowchart LR
  A["Plan count and cut-off"] --> B["Create PI doc - MI01 or MI31"]
  B --> C["Print count sheets - MI21"]
  C --> D["Physical count"]
  D --> E["Enter count - MI04"]
  E --> F["Review differences - MI20"]
  F --> G{"Plausible?"}
  G -->|"No"| H["Recount - MI11"]
  H --> E
  G -->|"Yes"| I["Post difference - MI07"]
  I --> J["Finance review and root cause"]
```
*Create, count, correct, with a recount loop for suspicious differences.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create PI documents with posting block | Inventory controller | `MI01` / `MI31` (mass) / `MICN` (cycle count) | Create Physical Inventory Documents | PI document 100000010 |
| 2 | Print count sheets (no book quantity) | Stores | `MI21` | – | Count list |
| 3 | Enter counts | Stores | `MI04` (change `MI05`) | Enter Inventory Count | Count recorded |
| 4 | Analyse differences, recount | Inventory controller | `MI20`, `MI11` | Process Physical Inventory Count Results | Recount item if needed |
| 5 | Post differences | Controller within tolerance | `MI07` | Process Physical Inventory Count Results | Material doc `701`/`702` + journal entry |
| 6 | Monitor and explain | Finance / Audit | `MI24`, `MI22`, `MB51` | – | Status list, root cause |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Default values for PI transactions | SPRO: Physical Inventory | Proposed posting block, freeze, mandatory reason per plant |
| Allow freezing of book inventory | SPRO, per storage location | Whether "Freeze book inv." may be used (bulk later via `MI33`) |
| Tolerances for PI differences | SPRO, per company code | Tolerance groups and user assignment |
| Reasons for differences | SPRO (also visible via `OMBS`) | Reason codes for `701` to `708` |
| Cycle counting | `OMCO` | Counts per year, interval, float time, ABC percentage per indicator |
| Number ranges and accounts | `OMBT`, `OBYC` GBB-INV | PI document numbers; inventory difference G/L |

### Example: ABC Manufacturing
1. `MI01` creates 100000010 for RM01 (RAW001, PACK01) with posting block; `MICN` creates 100000011 for SPR01 in SP01.
2. `MI04`: RAW001 counted 435 KG (book 440), SPR01 20 EA (book 18).
3. `MI20`: RAW001 -5 KG (INR -275 at MAP 55), SPR01 +2 EA (INR +900 at MAP 450).
4. `MI07` with reason 0001: `702` doc 4900000310 and `701` doc 4900000311. G/L 52200000 nets a gain of INR 625.

| Movement | Dr | Cr |
|----------|----|----|
| `702` RAW001 5 KG x 55 | 52200000 Inventory differences (GBB-INV) 275 | 13100000 Inventory RM (BSX) 275 |
| `701` SPR01 2 EA x 450 | Inventory spares, class 3040 (BSX) 900 | 52200000 Inventory differences (GBB-INV) 900 |

### Memory trick
**1-4-7: Create, Count, Correct**: `MI01` create, `MI04` count, `MI07` post. `MI20` is "twenty-twenty vision" on differences. "Seven-oh-one I won (gain), seven-oh-two I threw (loss)."

### What a 5-year consultant knows
- Differences are valued at the current price (MAP for V, standard for S); for S materials the full value goes to GBB-INV with no price difference.
- Count date drives reporting; the `MI07` posting date drives the accounting period. Post year-end differences before MM periods move on, or hit `M7 053`.
- An open PI document with posting block stops `MIGO` issues: post (`MI07`) or delete the item (`MI02`), and clean up open documents monthly via `MI24`; stale documents also make `MI31` skip materials.
- `M8 147` for GBB-INV usually appears when a new valuation class (e.g. spares 3040) is first counted: complete OBYC per class.
- Never raise a tolerance group just to post a large difference: recount, then escalate to the FIN group.
- S/4HANA keeps the MI transactions and `IKPF`/`ISEG`; book stock now comes from `MATDOC` and postings go to `ACDOCA`. EWM-managed stock is counted in EWM. Special stock K or O is counted with the special stock indicator and supplier.

**Key tables:** `IKPF`, `ISEG`, `T001L`, `T157D`, `T156X`, `T030`, `MATDOC`, `ACDOCA`

---

## 20. Logistics Invoice Verification

> **In one line:** MIRO matches the supplier invoice against the PO and goods receipt, clears GR/IR, creates the vendor liability and blocks payment only when a variance exceeds tolerance.

**Why it matters:** Companies must pay only for what was ordered and received, at the agreed price. LIV is the last MM step of P2P: it hands a clean, payable vendor item to FI and corrects inventory value through price differences.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| 3-way vs 2-way match | 3-way compares PO, GR and invoice; 2-way compares PO and invoice only (no GR required) | Steel POs use 3-way |
| GR/IR clearing (WRX) | Interim account credited at GR, debited at invoice. Open balance = received not invoiced, or invoiced not received | 21100000 |
| GR-based IV | PO item flag: each invoice line matches a specific GR; no invoice before GR | Park invoice until stores posts GR |
| Tolerance keys (`OMR6`) | PP price variance, PS estimated price, DQ quantity (value), DW qty when GR qty is zero, BD small differences, ST date, VP MAP change, KW delivery cost condition, AN/AP item amount, LA/LD blanket PO. Absolute and percentage: the stricter limit wins | PP upper 1% / INR 500 |
| Payment block R | Set automatically on the vendor line when tolerance is exceeded; F110 skips it. Blocking procedures: variances, manual block, stochastic | Released in `MRBR` |
| Stochastic block / item amount check | Random audit block by invoice value; block items above an amount (AN/AP), both need activation | INR 5,00,000 / 10%; AP INR 10,00,000 |
| Price difference posting | V material: difference to stock (BSX) if covered, else PRD. S material: always PRD. Foreign currency: KDM | +1,000 to RAW001 stock |
| Park vs hold | Park (`MIR7`) gives a number, no accounting, any user can complete. Hold is a temporary save for the same user | Parked invoice posted later |
| Credit memo / subsequent debit-credit | Credit memo reduces quantity and value (reverses GR/IR). Subsequent debit/credit is value-only, no GR/IR | Steel surcharge INR 2,000 |
| ERS (`MRRL`) and `MR11` | ERS creates invoices from GR x PO price; `MR11` clears GR/IR quantity differences that will never be invoiced or received | Global Packaging settled by ERS |

### Process flow
```mermaid
flowchart LR
  A["Invoice received"] --> B{"ERS vendor?"}
  B -->|"Yes"| C["Settle from GR - MRRL"]
  B -->|"No"| D["Enter MIRO or park MIR7"]
  D --> E{"Within tolerance?"}
  E -->|"Yes"| F["Free for payment"]
  E -->|"No"| G["Posted with block R"]
  G --> H["Buyer clarifies"]
  H --> I["Release - MRBR"]
  C --> F
  I --> F
  F --> J["Payment run - F110"]
  J --> K["Clear leftovers - MR11"]
```
*Invoice to payment, including blocking, release and GR/IR clean-up.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Park incomplete invoice | AP clerk | `MIR7` | Manage Supplier Invoices | Parked invoice, no FI |
| 2 | Enter and post with PO reference | AP clerk | `MIRO` | Create Supplier Invoice | Invoice 5105600101 + journal entry |
| 3 | Clarify and release blocked invoice | Buyer / AP | `ME23N`, `MRBR` | Manage Supplier Invoices | Block R removed |
| 4 | ERS settlement | AP (batch job) | `MRRL` | – | Invoice documents from GR |
| 5 | Credit memo / subsequent debit | AP | `MIRO` | Create Supplier Invoice | Credit memo document |
| 6 | Cancel wrong invoice | AP | `MR8M` | Manage Supplier Invoices | Reversal document |
| 7 | Payment, then GR/IR clean-up | Treasury / GL accountant | `F110`, `MR11` | – | Payment doc, GR/IR maintenance doc |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Tolerance limits | `OMR6` (Invoice Block) | Lower/upper absolute and % limits per key and company code |
| Item amount check / stochastic block | SPRO: Invoice Block | Activation, item category and GR indicator, threshold and percentage |
| Duplicate invoice check | SPRO: Incoming Invoice + BP "Check double invoice" | Compare company code, reference, invoice date besides vendor, currency, amount |
| Account determination | `OBYC` | WRX, BSX, PRD, KDM exchange differences, DIF small differences, UPF unplanned delivery costs |
| Number ranges, document type, tax default | SPRO: Incoming Invoice | RE document type, `RBKP` ranges, default tax code |
| Payment block reasons | `OB27` (FI) | R = invoice verification (automatic); others for manual blocks |

### Example: ABC Manufacturing
1. PO 4500000101: 1,000 KG RAW001 at 55; GR 5000000101 posted Dr BSX / Cr WRX 55,000.
2. Invoice SSL/2026/889 bills 56/KG: 56,000 + 18% GST 10,080 = 66,080. Variance 1,000 (1.8%) exceeds PP, so 5105600101 posts blocked (R).
3. Buyer confirms the steel surcharge; AP releases in `MRBR`. RAW001 is V with full coverage, so 1,000 raises MAP.
4. `MRRL` creates 5105600102 for Global Packaging: 2,000 PACK01 x 20 = 40,000 + GST 7,200.
5. `MR11`: 500 EA PACK01 received, 480 invoiced, vendor confirms no more billing: GR/IR 400 cleared against stock or PRD.

| Posting | Dr | Cr |
|---------|----|----|
| Invoice 5105600101 | 21100000 GR/IR (WRX) 55,000; 13100000 Inventory (BSX) 1,000; Input GST 10,080 | 21000000 Vendor 300000 66,080 |
| ERS 5105600102 | GR/IR (WRX) 40,000; Input GST 7,200 | Vendor 300001 47,200 |
| `MR11` PACK01 | GR/IR (WRX) 400 | Stock or price difference (BSX/PRD) 400 |

### Memory trick
**MIRO = Match, Invoice, Release, Out-pay**: `MIR7` "seven-eleven parking lot", `MRBR` Blocked Release, `MR8M` "eight = undo", `MRRL` Receipt-Led settlement, `MR11` cleans the "eleven" GR/IR leftovers. Tolerances: "Price Police (PP), Delivery Quantity (DQ), Bits of Difference (BD)".

### What a 5-year consultant knows
- Fix the root cause of blocks (info record and contract prices, GR discipline) before widening PP; loose tolerances mean overpayment.
- Schedule `MRBR` "Release automatically" nightly: invoices whose reason disappeared (GR now posted, PO price corrected) are released without manual work.
- `MR8M` reverses only posted invoices; a paid invoice needs the payment clearing reset first, parked invoices are deleted, supplier credit memos go through `MIRO`.
- `M8 147` for KDM appears with the first foreign-currency PO: use a scenario-based OBYC checklist (foreign currency, freight, small differences).
- Never change `RBKP`-`ZLSPR` or `RSEG` blocking flags with SE16N: it bypasses the `MRBR` audit trail.
- S/4HANA: invoices still in `RBKP`/`RSEG`, FI in `ACDOCA`; supplier is a Business Partner (CVI); Fiori apps and flexible workflow for approval in newer releases; public cloud uses SSCUIs.

**Key tables:** `RBKP`, `RSEG`, `EKBE`, `T169G`, `T030`, `EKPO`, `BKPF`, `BSEG`, `ACDOCA`

---

## 21. Stock Transfer and Stock Transport Orders

> **In one line:** Move stock between storage locations, plants or company codes either with a direct MIGO posting or with a stock transport order that is planned, shipped like a sale and received like a purchase.

**Why it matters:** Factories replenish distribution centres, plants balance stock, and sister companies supply each other at a transfer price. STOs add MRP visibility, stock in transit, delivery documents and inter-company billing.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Without STO vs with STO | Without STO: pure MIGO posting (`301`, `303`/`305`, `311`, `313`/`315`), no planning, delivery or billing. With STO: PO whose "vendor" is the supplying plant, visible to MRP | `311` RM01 to SP01 vs UB STO 1000 to 1100 |
| One-step vs two-step | One-step: GI and GR in one document, no stock in transit (`301`, `311`, `647`/`645`). Two-step: GI first, GR later (`303` then `305`; `641` then `101`) | 1000 to 1100 set as two-step |
| Stock in transfer vs stock in transit | Stock in transfer = posted with `303`, not yet `305` (MMBE, receiving plant). Stock in transit = STO GI posted, GR pending (`MB5T`) | 50 EA on the road to Chennai |
| UB (intra-company STO) | Same company code; no net price needed, valuated at issuing plant price | 4500000150 |
| NB inter-company STO | Supplying plant in another company code; delivery NLCC, GI `643`, billing `VF01`, GR `101`, `MIRO` in receiving company | 4500000160, CC 2000 |
| STO variants and movements | UB without delivery: `351` then `101`. UB with delivery NL: `641` then `101` (or `647`). NB with NLCC: `643`, `VF01`, `101`, `MIRO` (or `645`) | "64x = PO with truck" |
| Shipping data for plants | Receiving plant has a customer number; supplying plant has a sales area. The customer must exist in the supplying plant's sales area | Plant 1100 = customer 500100 |
| Valuation effect | `301`/`303` post value between plants (AUM if prices differ); `311` and `305` post no value; `643` posts COGS in the supplying company | `305` is quantity only |

### Process flow
```mermaid
flowchart LR
  A["MRP at receiving plant"] --> B["STO UB or NB - ME21N"]
  B --> C["Outbound delivery NL or NLCC - VL10B"]
  C --> D["Pick and PGI - VL02N"]
  D --> E["Stock in transit - MB5T"]
  D -->|"NB only"| F["Billing - VF01"]
  E --> G["GR 101 at receiving plant - MIGO"]
  F --> H["Invoice in receiving company - MIRO"]
  G --> H
```
*STO with delivery: UB stops at GR; inter-company NB adds billing and invoice verification.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Direct transfer without STO | Stores | `MIGO` `301`, `303`/`305`, `311` | Transfer Stock - Cross-Plant / In-Plant | Material doc (FI for `301`/`303`) |
| 2 | Plan and create STO | Receiving plant buyer | `MD04`, `ME21N` / `ME59N` | Manage Purchase Orders (F0842A) | STO UB 4500000150 / NB 4500000160 |
| 3 | GI without delivery | Supplying stores | `MIGO` `351` | – | Material doc, stock in transit |
| 4 | Create outbound delivery | Dispatch (Pune) | `VL10B` | Create Outbound Deliveries | Delivery 80000101 |
| 5 | Pick and post goods issue | Warehouse | `VL02N` | Manage Outbound Deliveries | `641` (UB) / `643` (NB) + FI doc |
| 6 | Inter-company billing | Billing, CC 1000 | `VF01` | Create Billing Documents | Billing doc 90000101 |
| 7 | GR and invoice at receiving end | Stores / AP | `MIGO` `101`, `MIRO` | Post Goods Receipt for Purchasing Document, Create Supplier Invoice | Material doc, invoice 5105600101 |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Define Shipping Data for Plants | SPRO: Set up Stock Transport Order | Customer per receiving plant, sales area per supplying plant |
| Assign Delivery Type and Checking Rule | SPRO: Set up STO | Doc type + supplying plant to delivery type and checking rule (UB/1000 to NL, B; NB/1000 to NLCC, B). No entry, no delivery |
| Assign Document Type, One-Step Procedure, Underdelivery Tolerance | SPRO: Set up STO | Per plant pair: UB or NB, one-step (`647`/`645`) or two-step |
| Shipping point determination | `OVL2` | Shipping condition + loading group + plant to shipping point |
| Inter-company billing | `VTFL`, `VKOA`, `VK11` | Copy control NLCC to billing type IV, revenue G/L, transfer price |
| Account determination | `OBYC` | BSX, GBB-VAX (COGS at `643`), WRX, PRD, AUM |

### Example: ABC Manufacturing
1. Chennai (1100) MRP creates PR 10000010; buyer converts to UB STO 4500000150 for 50 EA FG100 from Pune (1000, standard INR 10,000/EA).
2. `VL10B` creates delivery 80000101; `VL02N` PGI posts `641` (doc 4900000110); Chennai posts `101` (5000000101), quantity only.
3. ABC Trading (CC 2000) raises NB STO 4500000160 for 30 EA at transfer price INR 12,000; Pune posts `643`, bills customer 500200 with `VF01`.
4. Bengaluru posts `101`; AP in CC 2000 posts `MIRO` against vendor 300100.

| Posting | Dr | Cr |
|---------|----|----|
| `641` PGI (CC 1000) | Stock FG, plant 1100 in transit (BSX) 500,000 | Stock FG, plant 1000 (BSX) 500,000 |
| `643` PGI (CC 1000) | COGS (GBB-VAX) 300,000 | Stock FG, plant 1000 (BSX) 300,000 |
| `VF01` billing (CC 1000) | Customer 500200 360,000 + GST | Inter-company revenue 360,000; output GST |
| `101` GR (CC 2000) | Stock FG, plant 2000 (BSX) 360,000 | 21100000 GR/IR (WRX) 360,000 |
| `MIRO` (CC 2000) | GR/IR (WRX) 360,000; input GST | Vendor 300100 360,000 + GST |

### Memory trick
**301 Go, 303 Go-Slow, 641 Truck, 643 Truck plus Bill**: "30x = no paper, 35x = PO no truck, 64x = PO with truck; odd 3 means another company." `311` is bedroom to kitchen, `643` is selling to your cousin's shop with a bill.

### What a 5-year consultant knows
- Most common gap: receiving plant's customer not created in the supplying plant's sales area, or no delivery type entry. Check the STO Shipping tab first.
- "VL10B finds nothing" is usually a blank shipping point: material lacks sales views or loading group, or `OVL2` entry is missing.
- `M7 021` at PGI usually means stock is in QI; `M8 147` for GBB-VAX appears when inter-company STO is added to a plant set up only for VBR.
- Stock stuck in transit often comes from stores posting `501` instead of `101` against the STO: review `MB5T` at period end and restrict `501`.
- S/4HANA: `MIGO` replaces `MB1B`; `MATDOC` replaces `MKPF`/`MSEG`; plant customer and vendor are Business Partners; SD base price uses `PPR0` instead of `PR00`. Newer releases offer an enhanced stock in transit for cross-company STO; check your release. Design STO jointly with SD and FI.

**Key tables:** `T001W`, `T161V`, `EKPV`, `EKKO`, `EKPO`, `EKBE`, `LIKP`, `LIPS`, `MATDOC`

---

## 22. Subcontracting

> **In one line:** You send your own components to a vendor, the vendor returns the processed product, and you pay only the processing fee while SAP tracks the components at the vendor as special stock O.

**Why it matters:** Without it, companies issue components to a cost center and buy the finished part as a normal purchase: no visibility of stock at vendors, wrong product cost and GST job-work audit issues. Item category L, special stock O and automatic `543` consumption solve this inside normal P2P.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Item category **L** | PO item category "Subcontracting" (internal category 3, `EKPO-PSTYP` = 3). Enables the component list and special stock O logic. Must be allowed for the document type. | NB item L, SF100 100 EA, vendor 300005 |
| Components and BOM | Materials you provide; exploded from the end product's BOM into the PO (`RESB`) or entered manually. Do not confuse with BOM item category L (stock item). | SF100 BOM: RAW001 12 KG per EA |
| Subcontracting info record | Info category "Subcontracting" (`EINE-ESOKZ` = 3); net price = processing fee per unit of end product. | 300005 / SF100, INR 500/EA |
| Special stock **O** | Material provided to vendor: still your valuated stock, physically at the vendor (`MSLB`). | 1,200 KG RAW001 at 300005 |
| Movement types | `541` provide components (unrestricted to O, normally no FI doc); `542` return from O; `101` GR of end product; `543` automatic consumption from O with the `101`; `544` reversal of 543; `122` return delivery. | MIGO doc 5000000201 holds 101 + 543 |
| Account keys | BSX (stock), BSV (change in stock, component portion), WRX (GR/IR for the fee), GBB-VBO (consumption of components at 543), PRD (price difference if end product at standard). FRL/FRN only with purchase account management. | GBB-VBO for valuation class 3000 |
| Special procurement key **30** | MRP2 key "Subcontracting" (procurement type F, special procurement L) so MRP creates subcontract PRs with component requirements. | SF100 MRP2: F / 30 |
| Subsequent adjustment | Correction of component consumption after GR (over/under consumption, scrap). `MIGO_GS` replaces ECC `MB04`. | +50 KG RAW001 scrap |

### Process flow
```mermaid
flowchart LR
  A["MRP key 30 - PR item L"] --> B["PO item L - ME21N"]
  B --> C["Monitor - ME2O"]
  C --> D["Provide 541 to stock O"]
  D --> E["Vendor processes"]
  E --> F["GR 101 plus auto 543 - MIGO"]
  F --> G{"Consumption differs?"}
  G -->|"Yes"| H["Subsequent adjustment - MIGO_GS"]
  G -->|"No"| I["Invoice fee - MIRO"]
  H --> I
  I --> J["Reconcile - MBLB"]
```
*Components move to special stock O with 541 and are consumed automatically by 543 at GR of the end product.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Plan requirement | Planning | `MD01N` / `MD04` | – | PR 10000010 (item category L) |
| 2 | Create subcontract PO | Procurement | `ME21N` | Create Purchase Order - Advanced; Manage Purchase Orders (F0842A) | PO 4500000201 with components |
| 3 | Monitor and provide components | Stores / Procurement | `ME2O`, `MIGO` (`541`) | Post Goods Movement | Material doc 4900000201 (541 O) |
| 4 | Receive end product | Stores | `MIGO` (`101` + `543`) | Post Goods Receipt for Purchasing Document | Material doc 5000000201, FI doc |
| 5 | Adjust consumption (if needed) | Stores / Production | `MIGO_GS` | – | 543 correction document |
| 6 | Verify invoice | Accounts Payable | `MIRO` | Create Supplier Invoice | Invoice 5105600101 (fee only) |
| 7 | Reconcile stock at vendor | Stores / Finance | `MBLB` / `ME2O` | – | Job-work reconciliation |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Allowed item categories per document type | SPRO: Purchasing > Purchase Order > Define Document Types | L must be allowed for NB (and PR type NB); custom types like ZNB often miss it |
| Item category / account assignment combination | SPRO: Purchasing > Define Combination of Item Categories/Account Assignment Categories | L + blank (stock); L + F or K only for consumable subcontracting |
| Account grouping of 543 | `OMWN` (`T156X`) | 543 O uses modifier VBO (check only) |
| Automatic postings | `OBYC` (`T030`) | BSX, BSV, WRX, GBB-VBO, PRD G/Ls per valuation class |
| Special procurement type 30 | `OMD9` (`T460A`) | MRP creates subcontract PRs |
| Delivery type LB (optional) | `0VLK` | Provide components with outbound delivery; PGI posts 541 |

### Example: ABC Manufacturing
1. Pune (plant 1000) needs 100 EA SF100 (frame, standard price INR 1,500). Each needs 12 KG RAW001 (moving average INR 80/KG).
2. `ME21N`: PO 4500000201, vendor 300005, item L, SF100 100 EA at INR 500. BOM explodes RAW001 1,200 KG.
3. `ME2O` > `541`: 1,200 KG RAW001 from RM01 to special stock O, doc 4900000201. No FI document (same valuation area, only stock type changes).
4. `MIGO` GR: doc 5000000201 with 101 (100 EA SF100) and 543 (1,200 KG RAW001). Components 96,000 + fee 50,000 = 146,000 vs standard 150,000.

| Line | Dr/Cr | Account (key) | INR |
|------|-------|---------------|-----|
| 1 | Dr | Stock SF100 (BSX) | 150,000 |
| 2 | Cr | GR/IR 21100000 (WRX) | 50,000 |
| 3 | Cr | Change in stock (BSV) | 96,000 |
| 4 | Cr | Price difference (PRD) | 4,000 |
| 5 | Dr | Consumption from subcontracting (GBB-VBO) | 96,000 |
| 6 | Cr | Stock RM 13100000 (BSX), RAW001 | 96,000 |

5. `MIRO` invoice 5105600101: Dr GR/IR 50,000, Dr input GST, Cr vendor 300005. `MBLB` shows zero for the PO.

### Memory trick
**L-O-5-4-1-3**: "Item **L**, stock **O**: send with **541**, receive **101**, components eaten by **543**." Tailor analogy: you give cloth (541), the cloth is with the tailor (O), you collect the shirt (101), the cloth is gone (543), you pay only stitching (MIRO).

### What a 5-year consultant knows
- `541` creates no accounting document; the GR posts both the end product (BSX/BSV/WRX/PRD) and the component consumption (GBB-VBO). If SF100 were at moving average, line 1 would be 146,000 with no PRD line.
- Typical errors: `M7 021` deficit of SC stock at GR (541 never posted, or posted against another vendor); `M8 147` GBB-VBO missing for the component's valuation class; empty component list (BOM validity, plant or usage wrong: fix in `CS02` and re-explode in `ME22N`).
- Variants: direct supply (component PO delivered to the subcontractor, GR straight into special stock O), chain subcontracting, LB delivery, subcontracting with account assignment.
- Standard price of the end product comes from product costing with key 30: BOM component cost + info record fee.
- S/4HANA: `MB1B` and `MB04` are replaced by `MIGO` (Transfer Posting, Subsequent Adjustment / `MIGO_GS`); documents in `MATDOC`; vendor is a BP. A subcontracting cockpit (`ME2ON`) and advanced subcontracting are release-dependent.
- Design monthly vendor stock reconciliation (`MBLB` vs vendor statement) and BOM scrap factors from day one.

**Key tables:** `EKPO`, `RESB`, `MAST`, `STKO`, `STPO`, `MSLB`, `EINE`, `MARC`, `LFA1`, `MATDOC`, `T030`, `T156X`, `T460A`, `T163`, `T161`

---

## 23. Vendor Consignment

> **In one line:** The vendor keeps its own stock in your warehouse, you pay only for what you withdraw, and SAP settles those withdrawals periodically by self-billing with `MRKO`.

**Why it matters:** Fast-moving items (packaging, fasteners, steel coils) must be on site, but finance does not want their value on the balance sheet. Consignment gives quantity control in SAP, a liability only at withdrawal and an auditable settlement instead of an invoice per delivery. In P2P it replaces the GR valuation and `MIRO` steps with withdrawal and settlement.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Item category **K** | PO/PR item category "Consignment" (internal category 2). No price, no invoice receipt indicator (`EKPO-REPOS` not set). | PO 4500000301, PACK01 5,000 EA |
| Special stock **K** | Vendor-owned stock at your plant, per material, plant, SLoc and vendor (`MKOL`). Managed by quantity, **not valuated** in your books. | 5,000 EA PACK01 of vendor 300001 in RM01 |
| Consignment info record | Info category "Consignment" (`EINE-ESOKZ` = 2). Holds the price **valid on the withdrawal posting date** and the tax code needed by MRKO. | INR 40/EA, input GST |
| Receipt movements (no FI doc) | `101 K` GR against PO item K; `501 K` GR without PO (VMI); `102 K` reversal; `311 K` SLoc to SLoc. No value, no liability. | 101 K doc 5000000301 |
| Withdrawal movements (liability) | `201 K` to cost center, `261 K` to production order, `411 K` transfer to own stock (`412 K` reverses). Each writes a withdrawal record in `RKWA` and credits KON. Count differences on K stock also count as withdrawals. | 201 K 3,000 EA to CC1000 |
| KON account key | OBYC "Consignment and pipeline payables": modifier **blank** = consignment, **PIP** = pipeline. Plus GBB-VBR (consumption), BSX and PRD (for 411 K). | YCOA KON blank → 21200000 (example) |
| Settlement `MRKO` | "Settle Consignment/Pipeline Liabilities": reads open `RKWA` records and posts the settlement (invoice) document Dr KON, Dr tax, Cr vendor. Replaces `MIRO`. | Settlement doc 5105600301 |

### Process flow
```mermaid
flowchart LR
  A["Consignment info record - ME11"] --> B["PO item K - ME21N"]
  B --> C["GR 101 K - no FI"]
  C --> D["Special stock K - MB54"]
  D --> E["201 K cost center"]
  D --> F["261 K production order"]
  D --> G["411 K own stock"]
  E --> H["Liability KON"]
  F --> H
  G --> H
  H --> I["Settle - MRKO"]
  I --> J["Payment - F110"]
```
*Ownership and liability pass only at withdrawal; MRKO self-billing replaces the vendor invoice.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Maintain consignment price | Procurement | `ME11` | Manage Purchasing Info Records | Info record (category Consignment) |
| 2 | Create consignment PO | Procurement | `ME21N` | Create Purchase Order - Advanced; Manage Purchase Orders (F0842A) | PO 4500000301 |
| 3 | Receive vendor stock | Stores | `MIGO` `101 K` (or `501 K`) | Post Goods Receipt for Purchasing Document | Material doc 5000000301, no FI |
| 4 | Withdraw | Stores / Production | `MIGO` `201 K` / `261 K` / `411 K` | – | Material doc + FI doc (Cr KON) |
| 5 | Settle | Accounts Payable | `MRKO` | – | Settlement doc 5105600301 |
| 6 | Pay vendor | Finance | `F110` | – | Payment document |
| 7 | Monitor and count | Stores | `MB54`, `MMBE`, `MI01`/`MI04`/`MI07` | Stock - Single Material | Differences become withdrawals |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Allow item category K | SPRO: Purchasing > Purchase Order (and Purchase Requisition) > Define Document Types | K allowed for NB, or a dedicated ZKON type |
| Automatic postings | `OBYC` (`T030`) | KON blank (liability), GBB-VBR, BSX, PRD per valuation class |
| Movement types with K | `OMJJ` (`T156SY`) | 101/201/261/411/501 allowed with K; cost center required on 201 |
| Settlement number range and output | SPRO: Logistics Invoice Verification > Number Assignment / Message Determination | Settlement document numbers and self-billing statement to vendor |
| MRP availability of special stocks | `OPPQ` (`T399D`) | Whether consignment stock counts as available in MRP |

### Example: ABC Manufacturing
1. `ME11`: consignment info record 300001 / PACK01, INR 40/EA with tax code. PACK01 own stock is at standard price INR 38.
2. `ME21N` PO 4500000301, item K, 5,000 EA; `MIGO` `101 K` posts doc 5000000301 (quantity only, no FI).
3. November: `201 K` 3,000 EA to CC1000 and `411 K` 200 EA to own stock. `MB54` shows 1,800 EA left.
4. `MRKO` for vendor 300001, November, "Consignment": settlement doc 5105600301 (18% GST example).

| Movement | Dr | Cr | INR |
|----------|----|----|-----|
| 201 K | Consumption packaging (GBB-VBR), CC1000 120,000 | Consignment liabilities 21200000 (KON) 120,000 | 120,000 |
| 411 K | Stock (BSX) 7,600 + price difference (PRD) 400 | KON 8,000 | 8,000 |
| MRKO | KON 128,000 + input GST 23,040 | Vendor 300001 151,040 | 151,040 |

### Memory trick
**K-K-KON-MRKO**: item **K**, stock **K**, liability **KON**, pay by **MRKO** ("K for Konsignment: nothing to pay until you take it"). Hotel minibar: the drinks are in your room, you pay only for the ones you open, at checkout.

### What a 5-year consultant knows
- Price comes from the consignment info record valid on the withdrawal date, not the GR date. A gap in validity, or a record created as "Standard" instead of "Consignment", blocks the withdrawal. A missing tax code shows up later in the `MRKO` log.
- Typical errors: `M8 147` for KON (often only PIP was maintained), `M7 021` deficit of consignment stock (wrong vendor or SLoc; fix with `311 K` or correct the GR), empty `MRKO` list (wrong selection, already settled by a forgotten batch job, or stock moved with 311 instead of 201 K).
- Reconcile the KON G/L with `MRKO` display of open withdrawals every month; a balance after settlement means unsettled withdrawals. Never edit `RKWA` directly.
- Changing the KON G/L affects only new withdrawals: settle open `RKWA` records first or plan a reclassification. A price change affects future withdrawals only.
- S/4HANA: `MB1C`/`MB1A`/`MB1B` replaced by `MIGO`; stock read from `MATDOC`; vendor is a BP; settlement output may run on BRF+ output management instead of NACE.
- Cutover: load vendor stock as special stock K and the info records with prices and tax codes; settle legacy withdrawals in the legacy system.

**Key tables:** `EINA`, `EINE`, `EKPO`, `MKOL`, `RKWA`, `MATDOC`, `MBEW`, `T030`, `T156SY`, `T161`, `T163`, `T399D`, `RBKP`, `RSEG`

---

## 24. Pipeline Procurement

> **In one line:** For gas, water, steam or power that flows in continuously, you post only the metered withdrawals from vendor-owned special stock P and pay the vendor periodically through `MRKO`.

**Why it matters:** Utility bills are often posted straight to FI as expense, so product costing never sees gas or water per production order and procurement has no quantity history. Pipeline procurement brings the quantities into MM, values them at the agreed price, charges the real consumer and creates the liability automatically. It is a shortened P2P: no PR, no PO, no GR, no `MIRO`.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Special stock **P** | Pipeline material, always available and owned by the vendor until withdrawn. No GR and no stock quantity to manage; no storage location needed on withdrawal. | GAS01 from vendor 300010 |
| Material type **PIPE** and pipeline indicator | Standard material type for pipeline materials (projects may copy to ZPIP). Plant-level indicator ("pipeline mandatory") forces withdrawals to be posted from the pipeline. | GAS01, type PIPE, base unit SCM |
| Pipeline info record | Info category "Pipeline" (`EINE-ESOKZ` = P). Price valid on the **withdrawal posting date** values the withdrawal; tax code used by MRKO. | INR 50/SCM, validity 01.04 to 31.03 |
| Movement types | `201 P` to cost center, `261 P` to production order; reversals `202 P` / `262 P`. Each creates a withdrawal record in `RKWA`. | 201 P 1,000 SCM to CC1000 |
| KON with modifier **PIP** | OBYC liability key for pipeline (KON blank = consignment). GBB-VBR carries the consumption. | KON-PIP → 21300000 (example) |
| Meter reading | Consumption = difference between two cumulative readings, in base unit after conversion (for example m3 to SCM). SAP posts quantities, not readings. | 120,650 minus 120,000 = 650 SCM |
| Settlement `MRKO` | Settles open pipeline withdrawals per vendor and period (select "Pipeline"); posts Dr KON-PIP, Dr tax, Cr vendor. | Settlement doc 5105600401 |
| Pipeline vs consignment | Consignment: GR `101 K`, stock K with quantity, KON blank. Pipeline: no GR, no stock, KON PIP. Both settle via MRKO. | – |

### Process flow
```mermaid
flowchart LR
  A["Pipeline info record - ME11"] --> B["Gas flows, special stock P"]
  B --> C["Meter reading"]
  C --> D{"Consumer?"}
  D -->|"Cost center"| E["201 P - MIGO"]
  D -->|"Production order"| F["261 P - MIGO"]
  E --> G["Liability KON-PIP"]
  F --> G
  G --> H["Reconcile with utility bill"]
  H --> I["Settle - MRKO"]
  I --> J["Payment - F110"]
```
*No PR, PO, GR or MIRO: only valued withdrawals and periodic self-billing.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create pipeline material | Master data | `MM01` | Manage Product Master Data | GAS01, type PIPE, pipeline indicator |
| 2 | Agree price, maintain info record | Procurement | `ME11` | Manage Purchasing Info Records | Pipeline info record |
| 3 | Read meter | Maintenance / Utilities | Manual or PM measuring document | – | Reading sheet |
| 4 | Post withdrawal | Stores / Utilities | `MIGO` `201 P` / `261 P` | Post Goods Movement | Material doc 4900000401 + FI doc |
| 5 | Reconcile with vendor bill | Accounts Payable | `MB51`, `MRKO` (display) | – | Reconciliation |
| 6 | Settle | Accounts Payable | `MRKO` (or monthly job via `SM36`) | – | Settlement doc 5105600401 |
| 7 | Pay | Finance | `F110` | – | Payment document |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Material type PIPE / ZPIP | `OMS2` (`T134`, `T134M`) | Views, quantity/value update, account category reference, pipeline handling |
| Valuation class for pipeline materials | `OMSK` (`T025`, `T025K`) | Which valuation classes the pipeline material may use |
| Automatic postings | `OBYC` (`T030`) | KON with modifier PIP (liability), GBB-VBR (consumption) |
| Movement types with P | `OMJJ` (`T156SY`) | 201/261 (and 202/262) allowed with P; cost center or order required |
| Settlement number range and output | SPRO: Logistics Invoice Verification > Number Assignment / Message Determination | Settlement document numbers, statement to the utility |

### Example: ABC Manufacturing
1. Pune buys natural gas GAS01 from city gas utility 300010 (topic example) at INR 50/SCM; info record category Pipeline.
2. November readings: 1,000 SCM for paint shop CC1000 and 400 SCM (sub-meter) for production order 1000123.
3. `MIGO`: `201 P` doc 4900000401 and `261 P` doc 4900000402, plant 1000, vendor 300010.
4. `MRKO` for vendor 300010, Pipeline, November: settlement doc 5105600401 (18% GST purely illustrative; utility tax treatment varies).

| Posting | Dr | Cr | INR |
|---------|----|----|-----|
| 201 P | Utilities consumption (GBB-VBR), CC1000 | Pipeline liabilities 21300000 (KON-PIP) | 50,000 |
| 261 P | Consumption (GBB-VBR), order 1000123 | KON-PIP | 20,000 |
| MRKO | KON-PIP 70,000 + input GST 12,600 | Vendor 300010 | 82,600 |

5. Validate: `KSB1` CC1000 50,000, `CO03` order 20,000, `MRKO` display empty, `FAGLL03` 21300000 balanced.

### Memory trick
**P-I-P-E**: **P**rice (pipeline info record), **I**ssue (201 P / 261 P), **P**ay (MRKO), **E**nd-month (periodic settlement). "Pipeline = P everywhere: special stock P, KON-PIP, info category Pipeline; no PO, no GR, just pay what flows." Home water meter: water is always there, you pay for what the meter shows.

### What a 5-year consultant knows
- Top tickets: missing price after a tariff change (record created as Standard, wrong plant, validity ended), `M8 147` for KON PIP (only consignment KON blank maintained), `M7 021` when a user posts 201 without indicator P (SAP checks own stock: set the pipeline indicator), `M7 053` for back-dated readings after MM period close.
- Fixed monthly demand or connection charges do not depend on withdrawals: invoice them separately (FI invoice or service PO). Slab tariffs are a gap (use an average price or custom logic).
- Reconcile sub-meters with the utility meter before `MRKO`; post losses to a designated cost center so the settlement equals the bill. Post readings from own meters before period close, not after the bill arrives.
- High volumes: a meter reading interface posting 201 P via goods movement BAPI, and MRKO as a monthly background job per vendor.
- S/4HANA: `MB1A` replaced by `MIGO`; `MATDOC`; vendor is a BP; Material Ledger is mandatory but pipeline consumption still posts at the info record price; output may use BRF+.
- Cutover is light: no stock to migrate; settle legacy consumption up to cutover in the legacy system. Never edit `RKWA` directly.

**Key tables:** `T134`, `T134M`, `T025`, `T025K`, `T156SY`, `T030`, `MARA`, `MARC`, `MBEW`, `EINA`, `EINE`, `MATDOC`, `RKWA`

---

## 25. Service Procurement

> **In one line:** For work that cannot be stored or counted, you plan it in a PO with item category D, the responsible person records and accepts what was done in a service entry sheet, and only accepted work can be invoiced.

**Why it matters:** Services have no physical receipt, quantities are often unknown upfront and cost goes straight to a cost object. **Acceptance** of a service entry sheet replaces the goods receipt: it accrues the expense when work is confirmed and blocks payment for unconfirmed work. S/4HANA offers classic ESM, lean services and framework orders.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Service master | Client-level record for a standard service (unit, service category, material group, valuation class). `AC01`/`AC02`/`AC03`, table `ASMD`. Service category drives number range and default valuation class. | SRV01 "AMC preventive maintenance visit", AU, valuation class 3200 |
| Item category **D** (Service) | Internal category 9. Details sit in service specifications (outlines + service lines, `ESLH`/`ESLL` via `EKPO-PACKNO`), not in `EKPO`. Always account-assigned (K, P, F, A; U only for framework scenarios). | PO 4500000102 item D + K, CC1000 |
| Planned vs unplanned services | Planned: lines with quantity and price in the Services tab. Unplanned: only a value on the Limits tab: **overall limit** (hard cap) and **expected value** (budget/commitment, release strategy). | 12 AU x 25,000 planned; limit 2,00,000 |
| Service entry sheet (SES) | Records services actually performed against a PO item (`ML81N`, header `ESSR`). The "goods receipt for work". | SES 1000000010 |
| Acceptance | Confirms the SES (`ESSR-KZABN`); posts GR movement `101` in the background: Dr expense (cost object), Cr GR/IR. Revoking acceptance reverses the GR. Optional SES release strategy (`ML85`). | Material doc 5000000102 |
| Service-based IV | Invoice matched per accepted entry sheet (GR-based IV + SrvBased IV flags). No accepted SES, no invoice proposal. | MIRO proposes 43,000 |
| Lean services | S/4HANA approach: the service is a **material** whose material type has **product type group 2** (Service), e.g. SERV. One PO item = one service, no hierarchy; SES in Fiori with flexible workflow. Only approach in public cloud (no `ML81N`, no SPRO). | SRV01 as material type SERV |
| Framework order | Document type **FO** + item category **B** (Limit, internal 1): mandatory validity period, overall limit, no GR, invoice directly in MIRO. | FO 4500000103, courier, limit 3,00,000 |

### Process flow
```mermaid
flowchart LR
  A["Service master - AC01"] --> B["PR item D - ME51N"]
  B --> C["PO item D, acct K - ME21N"]
  C --> D["PO release - ME29N"]
  D --> E["Vendor performs service"]
  E --> F["Service entry sheet - ML81N"]
  F --> G{"Accepted?"}
  G -->|"No"| F
  G -->|"Yes"| H["Auto GR 101: Dr expense, Cr GR/IR"]
  H --> I["Invoice - MIRO"]
  I --> J["Payment - F110"]
```
*Classic ESM flow: services are accepted, not received. Lean services and framework orders shorten this path.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create service master (one-time) | Master data | `AC01` | – | SRV01 |
| 2 | Raise and approve requirement | Maintenance / dept head | `ME51N`, `ME54N` | Manage Purchase Requisitions | PR 10000010 (D, K) |
| 3 | Create and release service PO | Procurement (group 002) | `ME21N`, `ME29N` | Manage Purchase Orders (F0842A) | PO 4500000102; commitment on CC1000 |
| 4 | Record performed services | Maintenance engineer | `ML81N` | Manage Service Entry Sheets - Lean Services (lean only) | SES 1000000010 |
| 5 | Accept / release SES | Engineer / plant head | `ML81N`, `ML85` | My Inbox (lean, flexible workflow) | Material doc 5000000102 (101), FI doc |
| 6 | Post invoice | Accounts Payable | `MIRO` (park: `MIR7`) | Create Supplier Invoice | Invoice 5105600102 |
| 7 | Monitor | Procurement | `ME2S` | – | Services per PO, remaining limit |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Service category and number ranges | SPRO: External Services Management > Service Master | Numbering and default valuation class of service masters |
| Account assignment category | `OME9` (`T163K`) | Mandatory cost object, consumption posting (`KZVBR`), GR valuated or not (`WEUNB`) |
| Document types and allowed item categories | SPRO: Purchase Order > Define Document Types (`T161`, `T161P`) | NB allows D, FO allows B and D; ZSER can allow D only |
| Automatic postings | `OBYC`, `OMSK` (`T030`, `T025`) | GBB-VBR expense G/L per valuation class, WRX for GR/IR; material group to valuation class for free-text lines |
| SES number ranges and release strategy | SPRO: External Services Management > Service Entry Sheet; `CT04`, `CL02` (class type 032) | SES numbering, value-based approval before acceptance |
| Product type group | `OMS2` (`T134`) | Group 2 makes a material type a service for lean services |

### Example: ABC Manufacturing
1. AMC with 300005 for the Pune press line: PO 4500000102 (NB, D, K CC1000), planned SRV01 12 AU x INR 25,000, unplanned overall limit 2,00,000 (expected value 1,50,000).
2. April: engineer creates SES 1000000010 in `ML81N`: 1 AU (25,000) + unplanned "bearing replacement labour" 18,000 = 43,000 (below the 1,00,000 release threshold) and accepts it.
3. Acceptance posts GR doc 5000000102; `MIRO` invoice 5105600102 for 43,000 + 18% GST 7,740. Remaining unplanned limit 1,82,000.
4. Courier bill of 21,000 posted in `MIRO` directly against FO 4500000103 (vendor 300002, no GR).

| Event | Dr | Cr | INR |
|-------|----|----|-----|
| SES acceptance (101) | 61000000 Repairs and maintenance, CC1000 (example G/L) | 21100000 GR/IR | 43,000 |
| MIRO | 21100000 GR/IR 43,000 + input GST 7,740 | Vendor 300005 | 50,740 |
| FO invoice | Courier expense CC1000 21,000 + input GST 3,780 | Vendor 300002 | 24,780 |

### Memory trick
**D-S-A-I**: **D**escribe (PO item category D), **S**heet (SES in `ML81N`), **A**ccept (automatic GR 101), **I**nvoice (`MIRO`). "Services are not received, they are accepted." D = Doing work, B = Budget only. House painter: rate per room (planned), "fix cracks up to INR 5,000" (limit), you sign his job card (acceptance), then you pay.

### What a 5-year consultant knows
- Choose per service type: classic ESM for multi-line rate schedules, lean services for simple services, framework orders for small recurring bills. Lean services scope changes with every release (1909 onwards): check it before promising limits or approvals.
- Accrual design: the SES posting date is the accounting date. Accept in April to get April expense even if the invoice comes in May.
- Typical errors: unplanned limit exceeded (raise it in `ME22N` or new PO); `M7 053` closed period at acceptance; `KI 235` missing CO object (default account assignment for unplanned lines on the Limits tab); MIRO proposes nothing (SES unaccepted, awaiting release or revoked); lean item missing in the app (product type group 1); FO without validity dates.
- S/4HANA: the expense G/L must be a primary cost element (cost element category 1) created in `FS00`; there is no `KA01`, and acceptance fails without it.
- An invoice must be cancelled before acceptance can be revoked; an SES can be deleted only when not accepted.
- Cutover: migrate open service POs with remaining quantities and limits only; close pending sheets in legacy.

**Key tables:** `ASMD`, `EKPO`, `EKKN`, `ESLH`, `ESLL`, `ESSR`, `T163`, `T163Y`, `T163K`, `T161`, `T161P`, `T030`, `T025`, `T023`, `T134`

---

## 26. Third-Party Process (MM-SD)

> **In one line:** The customer orders from you, the sales order automatically creates a purchase requisition, the vendor ships straight to the customer, the vendor invoices you and you bill the customer, without the goods ever entering your stock.

**Why it matters:** Without it, a trading company receives goods into stock, then picks, packs and ships them again: double freight, tied-up working capital and re-keying the customer order into a PO. The third-party (drop shipment) process connects Order-to-Cash and Procure-to-Pay through the sales order schedule line, so quantity, date and ship-to address flow straight into the PR and PO.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Item category group **BANS** / NORM | Material master field (Sales: sales org. 2, `MVKE-MTPOS`). BANS proposes TAS automatically; NORM proposes TAN, with TAS as a manual alternative if configured in `VOV4`. | FG100 is NORM: TAN changed to TAS by exception |
| SD item category **TAS** | Third-party sales item: not delivery-relevant, schedule lines allowed, billing relevance **F** (order-related, billed on vendor **invoice receipt quantity**). B = bill on order quantity. | SO 10000050 item TAS, 50 EA |
| Schedule line category **CS** | The SD-to-MM bridge (`TVEP`): order type NB, purchasing item category 5, account assignment category 1, **no movement type**, not delivery-relevant. Saving the SO creates the PR. | PR 10000010 created on save |
| MM item category **S** (internal 5) | Purchasing item category "Third-party": expects the customer delivery address and an account assignment. Must be allowed for PR and PO type NB (`T161P`) and combined with account assignment 1. | PO 4500000101 item S |
| Account assignment category **1** | Links PR/PO to the sales order item (`KZVBR` = E). **GR non-valuated** (`WEUNB` = X) in standard, so cost posts at invoice receipt. | Cost on SO 10000050/10 |
| Statistical GR | Optional `MIGO` `101`: proof of delivery only, no stock change and no FI document. Needed if GR-based IV is set. | Material doc 5000000101 |
| Billing via copy control | `VTFA` OR → F2 for TAS, billing quantity from invoice receipt. Revenue via `VKOA` (account key ERL). | Billing doc 90000050 |

### Process flow
```mermaid
flowchart LR
  A["Sales order TAS and CS - VA01"] --> B["PR NB, item S, acct 1 - auto"]
  B --> C["Assign source - ME57"]
  C --> D["PO to vendor - ME21N or ME59N"]
  D --> E["Vendor ships to customer"]
  E --> F["Statistical GR 101 - MIGO optional"]
  F --> G["Vendor invoice - MIRO"]
  G --> H["Customer billing F2 - VF01"]
  H --> I["Customer payment"]
  G --> J["Vendor payment - F110"]
```
*SD owns the order and the billing; MM owns PR, PO, GR and invoice. With relevance F, billing waits for MIRO.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create sales order with TAS item | Sales | `VA01` | Create Sales Orders; Manage Sales Orders | SO 10000050 (TAS / CS) |
| 2 | PR created on save; review | System / Purchasing | `ME53N`, `ME5A` | Manage Purchase Requisitions | PR 10000010 (NB, S, 1) |
| 3 | Assign vendor, approve | Purchasing | `ME57`, `ME54N` | – | Assigned / released PR |
| 4 | Create PO with customer delivery address | Purchasing | `ME21N` / `ME59N` | Manage Purchase Orders (F0842A) | PO 4500000101 |
| 5 | Statistical GR (optional) | Stores / Purchasing | `MIGO` `101` | Post Goods Receipt for Purchasing Document | Material doc 5000000101, no FI |
| 6 | Post vendor invoice | Accounts Payable | `MIRO` | Create Supplier Invoice | Invoice 5105600101 |
| 7 | Bill the customer | Billing | `VF01` / `VF04` | Create Billing Documents | F2 90000050 |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Item category TAS | `VOV7` (`TVAP`) | Billing relevance (`FKREL` F), schedule lines allowed |
| Item category determination | `VOV4` (`T184`) | OR + BANS → TAS; OR + NORM → TAN with TAS manual |
| Schedule line category CS and assignment | `VOV6` (`TVEP`), `VOV5` (`TVEPZ`) | PR type NB, item category 5, account assignment 1; TAS → CS |
| Account assignment category 1 and combination | `OME9` (`T163K`); SPRO: Define Combination of Item Categories/Account Assignment Categories | Sales order mandatory, GR non-valuated; 5 + 1 allowed |
| Copy control and revenue | `VTFA` (`TVCPF`), `VOFA`, `VKOA` | OR → F2 for TAS, billing quantity from invoice receipt; ERL revenue G/L |
| MM postings | `OBYC` | WRX and other keys; cost G/L comes from the PO account assignment |

### Example: ABC Manufacturing
1. Pune is fully booked. XYZ Retail (customer 500000) orders 50 FG100 at INR 11,000. Sales creates SO 10000050 and switches TAN to TAS; PR 10000010 is created.
2. Purchasing adopts the PR in `ME21N`: PO 4500000101 to 300005 at INR 8,000, delivery address = customer store in Chennai.
3. Vendor ships; stores posts statistical GR 5000000101 (no FI, `MMBE` unchanged).
4. AP posts `MIRO` 5105600101; billing runs `VF01`: F2 90000050. Margin 150,000 on the sales order (tax excluded; G/Ls are examples).

| Step | Dr | Cr | INR |
|------|----|----|-----|
| MIRO | 50300000 COGS traded goods (SO 10000050/10) | Vendor 300005 | 400,000 |
| VF01 | Customer 500000 | 41000000 Sales revenue (ERL) | 550,000 |
| Variant: valuated GR (101) | 50300000 COGS (SO) | 21100000 GR/IR | 400,000 |

### Memory trick
**TAS-CS-S1-F**: "**T**hird-party **A**lways **S**hips (TAS), **C**ustomer **S**ide (CS), item **S** with account **1**, bill on **F** = vendor's **F**acture (invoice)." Chain: BANS proposes TAS, TAS proposes CS, CS creates the PR. Like an online marketplace seller who never holds the parcel.

### What a 5-year consultant knows
- "No PR" is almost always TAN instead of TAS, or a schedule line category other than CS (check `VOV4`, `VOV5`, `VOV6` and the item category group). Always start troubleshooting from `VA03` document flow and stop at the first missing document.
- "Cannot bill" with relevance F means no `MIRO` yet. Billing on order or delivery quantity is possible, but revenue is then recognised before cost is confirmed: agree with Finance.
- SO changes update the PR automatically only while no PO exists; afterwards purchasing must change the PO (`ME22N`) and resend output. Partial invoice 30 of 50 means billing for 30 only.
- Removing "GR non-valuated" makes GR post Dr cost / Cr GR/IR (accrual at delivery) and changes month-end accruals. Other errors: `M8 147` in MIRO (missing OBYC key for the traded goods valuation class), `M7 022` over-delivery at GR.
- Never change standard TAS/CS: copy to ZTAS/ZCS and transport SD and MM settings together. Automatic POs: `ME59N` job with info record/source list and "Automatic PO" in vendor and material.
- S/4HANA: BP for customer and vendor, `MATDOC`, margin analysis (account-based CO-PA default); "third-party with shipping notification" and automatic PO from SO are release-dependent.

**Key tables:** `TPTM`, `T184`, `TVAP`, `TVEP`, `TVEPZ`, `TVCPF`, `T163K`, `T161`, `T161P`, `MVKE`, `MARA`, `VBAK`, `VBAP`, `VBEP`, `EBAN`, `EBKN`, `EKKN`, `EKPO`

---

## 27. Split Valuation

> **In one line:** Split valuation keeps one material number for planning but divides its stock into partial stocks (valuation types) that each carry their own price, value and, if needed, their own inventory G/L account.

**Why it matters:** When one material comes from sources with very different costs (imported vs domestic, made vs bought, new vs refurbished), a single moving average distorts product cost and inventory value, and a second material number duplicates MRP, BOMs and info records. Split valuation touches the material master, PO, every goods movement and invoice verification.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Valuation area | Org level where stock is valued, set once in `OX14` (plant level is the norm). The split happens inside it. | Valuation areas 1000 Pune, 1100 Chennai |
| Valuation **category** | The split criterion ("the question"), entered on the header record in Accounting 1 (`MBEW-BWTTY`). Standard: **B** procurement type, **H** origin, **X** automatic batch; customer categories possible. | O "Origin" |
| Valuation **type** | A value of the category ("the answer") with its own accounting record (`MBEW-BWTAR`), price and valuation class. Controls **Ext. POs** / **Int. POs** (0 not allowed, 1 warning, 2 allowed) and account category reference (`T149D`). | DOMESTIC, IMPORT; EIGEN / FREMD under B |
| Header record | Accounting record with blank valuation type: totals all types; price control **must be V** (total value / total quantity). Type records may be S or V. | RAW001 header V, class 3000 |
| Global vs local definition | Global: categories and types that exist in the client. Local: which categories a valuation area may use (`OMWC` Cats→OU). | Category O active for 1000 only |
| Account category reference (ACR) | Groups allowed valuation classes (`OMSK`); linked to a type so it can use a different class and therefore a different BSX G/L. | ACR 0001 allows 3000 and 3001 |
| Valuation type in movements | Mandatory on `101`, `201`/`261`, `309`, `311`, `561`, `601`; `122` takes it from the original GR. MRP plans on total stock regardless of type. | GR 101 with type IMPORT |
| Split vs batch management | Split valuation separates **value**; batches separate **quantity lots and characteristics**. Combinable: each batch belongs to one type; with category X every batch is its own type (material must be batch-managed). | – |

### Process flow
```mermaid
flowchart LR
  A["Header V plus type records - MM01"] --> B["PO with valuation type - ME21N"]
  B --> C["GR 101, type mandatory - MIGO"]
  C --> D["Partial stock DOMESTIC or IMPORT"]
  D --> E["Invoice - MIRO updates that type price"]
  D --> F["Issue 261 or 201 at type price"]
  E --> G["Material Ledger per type - CKM3"]
  F --> G
```
*Every valuated movement names the partial stock; MRP still sees one material.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create header, then extend type records | Master data | `MM02` / `MM01` | Manage Product Master Data | RAW001: header + DOMESTIC + IMPORT |
| 2 | Plan on total stock | Planning | `MD01N` / `MD04`, `ME51N` | – | PR 10000010 |
| 3 | PO with valuation type | Purchasing | `ME21N` | Manage Purchase Orders (F0842A) | PO 4500000101 (type IMPORT) |
| 4 | Goods receipt into partial stock | Stores | `MIGO` `101` | Post Goods Receipt for Purchasing Document | Material doc 5000000101 + FI doc |
| 5 | Invoice verification | Accounts Payable | `MIRO` | – | Invoice 5105600101; type price updated |
| 6 | Issue or reclassify | Production / Stores | `MIGO` `261` / `201` / `309` | – | Material docs 5000000102 / 5000000103 |
| 7 | Report and close | Finance / Controlling | `MMBE`, `MB52`, `MB5L`, `MR21`, `CKM3`, `CKMLCP` | Stock - Single Material | Value and price per type |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Valuation level | `OX14` (`TCURM`) | Plant or company code; one-time decision |
| Activate split valuation | SPRO: Valuation and Account Assignment > Split Valuation > Activate Split Valuation | Client-wide switch; treat as permanent |
| Global types | `OMWC` Global Types (`T149D`) | Ext. POs / Int. POs indicators and ACR per type |
| Global categories and Types→Cat. | `OMWC` Global Categories (`T149`) | Types allowed per category; default types for external procurement and in-house production |
| Local definitions | `OMWC` Local Definitions, Cats→OU | Category usable per valuation area |
| Valuation classes and G/Ls | `OMSK` (`T025`), `OBYC` (`T030`) | Class per type via ACR; BSX, GBB-VBR for every class used |

### Example: ABC Manufacturing
1. RAW001 in plant 1000: category O, header V class 3000; DOMESTIC (class 3000, V, INR 62/KG, vendor 300000) and IMPORT (class 3001, V, INR 78/KG). Chennai 1100 stays non-split.
2. PO 4500000101: 10,000 KG, type IMPORT at 78. GR 5000000101.
3. MIRO 5105600101 at 79/KG (exchange rate). All stock still on hand, so IMPORT price becomes 79.00; DOMESTIC stays 62.00.
4. Issue 2,000 KG IMPORT to the FG100 production order (5000000102). `MMBE`: IMPORT 8,000 KG, value 6,32,000. G/L numbers are examples.

| Step | Dr | Cr | INR |
|------|----|----|-----|
| GR 101 | 13100100 Inventory RM imported (BSX, class 3001) | 21100000 GR/IR (WRX) | 7,80,000 |
| MIRO | 21100000 GR/IR 7,80,000 + 13100100 (BSX) 10,000 | Vendor | 7,90,000 |
| GI 261 | 51100000 Consumption RM (GBB-VBR), production order | 13100100 (BSX) | 1,58,000 |

### Memory trick
**A-T-C-L-A-M**: **A**ctivate, **T**ypes, **C**ategories, **L**ocal, **A**ccounts (`OMSK`/`OBYC`), **M**aterial master ("Always Type Carefully, Locals Ask More"). Category = the question ("Where from?"), type = the answer ("Domestic" / "Import"). Fruit shop: one "Mango" on the board (MRP), two crates priced differently (types), the board total is the header.

### What a 5-year consultant knows
- Decide before go-live: the valuation category cannot be changed while stock, open POs or production orders exist. Late introduction means posting stock out, closing documents, setting the category and posting stock back per type.
- Typical errors: "Enter valuation type" at GR (set a default external type in the category), type not allowed for POs (Ext. POs 0 or 1, for example EIGEN on a PO), category not defined for valuation area (missing local definition), account determination error for the new class (BSX missing for 3001), standard price set on the header.
- Use it only when the cost difference is material and recurring: every movement then needs a valuation type.
- Correct wrong-type postings with `309` or reversal; price corrections per type with `MR21`; investigate with `CKM3`. Changing a type's ACR or the BSX G/L leaves old stock on the old account.
- S/4HANA: Material Ledger is mandatory and keeps one ML record per type; stock and values come from `ACDOCA` and `MATDOC` (`MBEW` via compatibility views); field `BWTAR`.
- Cutover: load headers, then type records, then opening stock per type with `561` and valuation type; reconcile value per type with legacy.

**Key tables:** `TCURM`, `T001K`, `T149D`, `T149`, `T025`, `T030`, `MBEW`, `MARC`, `EKPO`, `MCHA`, `MATDOC`, `ACDOCA`

---

## 28. Return Purchase Order

> **In one line:** Goods go back to the supplier either as a return delivery against the original GR (`122`/`124`) or through a separate returns PO (`161`), and the money comes back through a net invoice or a MIRO credit memo.

**Why it matters:** Rusty sheets, crushed cartons, wrong grades and excess quantities must leave stock and inventory value, and the GR/IR and supplier balance must reflect what is really owed. A formal return with a reason code gives the audit trail, feeds supplier evaluation and prints the slip that travels with the truck. Choosing the right return path is a classic consultant skill.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| `102` vs `122` | `102` = reversal of a GR posted in error (goods never arrived). `122` = real return of a delivery that did arrive; carries a reason, prints a return slip, shows as a return in PO history and supplier evaluation. Both reverse BSX/WRX. | GR typed 1,000 instead of 100: `102`. Rusty sheets: `122` |
| Return delivery `122` (reversal `123`) | MIGO action "Return Delivery" with reference to the GR material document (or PO). Reopens the PO quantity. | 100 KG against doc 5000000101 |
| Return from GR blocked stock `124` (reversal `125`) | Goods received with `103` (non-valuated GR blocked stock) are rejected. **No accounting document.** | Reject 50 KG received with `103` |
| Returns item flag | Checkbox on the PO item (column "Returns Item" in `ME21N`). GR becomes a goods issue to the supplier (`161`, reversal `162`) and the invoice becomes a credit memo. The document type does not set it. | PO 4500000102, item flagged |
| Returns PO | PO (type NB or a custom ZRET for reporting and number range) whose items carry the returns flag. Used after invoicing, long after GR, without a GR reference or with a negotiated return price. | 50 KG at INR 60, 25 days later |
| Reason for movement | 4-digit code (`GRUND`) per movement type, control mandatory/optional/suppressed in `OMBS` (`T157D`). Keep one code list for `122`, `124`, `161`. | 0001 Damaged in transit, 0002 Quality reject |
| Credit memo vs subsequent credit | Credit memo (MIRO transaction "Credit memo") = quantity and value go back. Subsequent credit = price-only correction, goods kept. Not a return. | CN-7781 = credit memo |
| Account keys | No special returns key: `122`/`161` use GR keys in reverse: BSX, WRX, PRD (S-price or insufficient stock). | Dr WRX 21100000 / Cr BSX 13100000 |

### Process flow
```mermaid
flowchart TD
  S["Defect or excess found"] --> D1{"GR posted in error?"}
  D1 -->|"Yes"| R102["Cancel GR - MIGO 102"]
  D1 -->|"No"| D2{"Goods in GR blocked stock?"}
  D2 -->|"Yes"| R124["Return Delivery 124 - no FI doc"]
  D2 -->|"No"| D3{"Tied to a recent GR?"}
  D3 -->|"Yes"| R122["Return Delivery 122 - MIGO"]
  D3 -->|"No"| RPO["Returns PO - ME21N"]
  RPO --> R161["Goods issue 161 - MIGO"]
  R122 --> D4{"Invoice already posted?"}
  R161 --> CM["Credit memo - MIRO"]
  D4 -->|"Yes"| CM
  D4 -->|"No"| NET["Invoice net quantity - MIRO"]
```
*Pick the movement from the situation, then settle by net invoice or credit memo.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Inspect, agree return and RMA with supplier | Quality / Purchasing | `QA11` (if QM), outside SAP | – | Usage decision, RMA in header text |
| 2 | Return delivery against GR | Stores | `MIGO` Return Delivery (`122` / `124`) | Post Goods Movement | Material doc 5000000102, return slip |
| 3 | Create returns PO | Purchasing | `ME21N` (Returns Item ticked) | Manage Purchase Orders (F0842A); Create Purchase Order - Advanced | PO 4500000102 |
| 4 | Issue goods to supplier | Stores / Shipping | `MIGO` GR on PO (proposes `161`), or `VL10B` + `VL02N` | Post Goods Receipt for Purchasing Document | Material doc 5000000103 + FI doc |
| 5 | Post credit memo | Accounts Payable | `MIRO` transaction "Credit memo" | Create Supplier Invoice - Advanced; Create Supplier Invoice | Credit memo 5105600102 |
| 6 | Verify and close | Purchasing / Finance | `ME23N` PO history, `MB51`, `MB5S`, `FBL1N` | Material Documents Overview | GR/IR cleared; "Delivery completed" set if no replacement |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Movement types `122`/`124`/`161` | `OMJJ` (`T156`, `T156X`) | Reversal types (123, 125, 162), allowed transactions, field selection for reason. Read only; copy to Z if different behaviour is needed |
| Reasons for movement | `OMBS` (`T157D`) | Reason codes per movement type and whether the reason is mandatory |
| Returns item visibility | SPRO: Purchasing > Purchase Order > Define Screen Layout at Document Level | Field selection key must not hide the returns flag (required for ZRET) |
| Returns document type (optional) | SPRO: Purchasing > Purchase Order > Define Document Types | ZRET copied from NB: own number range and reporting only |
| Account determination | `OBYC` (`T030`) | BSX, WRX, PRD used in reverse; no returns-specific key |
| Returns via shipping (optional) | `0VLK`, `VL10B`, `VL02N` | Outbound delivery for the returns PO; supplier BP needs a customer link. Release-dependent: verify the delivery type |

### Example: ABC Manufacturing
1. Day 1: PO 4500000101, 1,000 KG RAW001 at INR 60 from 300000. `MIGO` `101` → doc 5000000101: Dr BSX 13100000 60,000 / Cr WRX 21100000 60,000.
2. Day 2: 100 KG rusty. `MIGO` Return Delivery `122`, reason 0002 → doc 5000000102.
3. Day 5: supplier invoices only 900 KG: `MIRO` 5105600101 for 54,000 + 18% tax = 63,720. No credit memo needed.
4. Day 25: 50 KG lamination defect. Returns PO 4500000102 (50 KG at 60, returns item); `MIGO` `161` → doc 5000000103.
5. Day 30: supplier credit note CN-7781: `MIRO` credit memo 5105600102 for 3,540.

| Posting | Dr | Cr | INR |
|---------|----|----|-----|
| `122` 100 KG | GR/IR 21100000 (WRX) | Inventory 13100000 (BSX) | 6,000 |
| `161` 50 KG | GR/IR 21100000 (WRX) | Inventory 13100000 (BSX) | 3,000 |
| Credit memo | Vendor 300000 (recon 21000000) 3,540 | GR/IR 21100000 3,000; input tax 540 | 3,540 |

6. Net: 850 KG worth 51,000 in RM01; GR/IR zero on both POs (`MB5S`); supplier owed 63,720 − 3,540 = 60,180.

### Memory trick
**2-2-4-1 "Two Too For One"**: **E**rror `102`, **R**ecent `122`, **R**ejected in block `124` ("4 = locked door"), **R**emote in time `161` (one separate order). Every reversal is the number plus one: 123, 125, 162. Online shopping: cancel a mistaken order (102), click "Return" on a parcel (122), refuse it at the door (124), arrange a pickup months later with a credit note (161).

### What a 5-year consultant knows
- After `122` the original PO item is open again. If no replacement is coming, the buyer must set "Delivery completed", or MRP and open-PO reports still count the quantity as on order.
- Restrict use of `102` so real returns are visible as `122` with a reason; same reason list for `122`/`124`/`161` lets one `MB51` report show all supplier returns.
- Valuation: for S-price materials inventory is credited at standard and the difference to PO price goes to PRD; for MAP materials, PRD can also appear when stock is insufficient.
- Typical errors: `M7 021` stock deficit (goods consumed or sitting in blocked/QI stock: pick that stock type, never allow negative stock); `M7 053` closed period (post the return with today's date); return quantity above GR quantity (earlier partial return); credit memo with no item proposed (`161` not yet posted with GR-based IV, or "Invoice" chosen instead of "Credit memo").
- S/4HANA: `MBRL` and old MB transactions are gone, use `MIGO` Return Delivery or Cancellation; documents in `MATDOC`; supplier is a BP (customer link via CVI for returns via shipping). Advanced Returns Management is a separate scope item to evaluate, not the default.
- Do not change value strings or account modifiers of standard `122`/`161`; copy to a custom movement type.

**Key tables:** `EKKO`, `EKPO`, `EKBE`, `MATDOC`, `MKPF`, `MSEG`, `MBEW`, `LFA1`, `T156`, `T156X`, `T156SY`, `T157D`, `T030`

---

## 29. Account Determination (MM-FI)

> **In one line:** Nobody types a G/L account in MM: SAP builds a five-part key (chart of accounts, valuation grouping code, transaction key, account modifier, valuation class) and reads the G/L from table `T030`, maintained in `OBYC`.

**Why it matters:** Every valuated goods movement and every PO invoice posts to FI in real time, so quantity and value never drift apart. Wrong mapping means wrong balance sheet (inventory), wrong P&L (consumption, scrap, price differences) and costs that never reach the right cost center. In P2P it fires at GR, goods issue, transfer, scrap, physical inventory and MIRO; PR and PO post nothing.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Valuation level / area | Stock valued per plant or per company code (`OX14`). Plant level is standard and practically irreversible after go-live. | Plants 1000 and 1100 = separate valuation areas |
| Valuation grouping code | Label for plants that share the same G/Ls. Switched on in `OMWM`, assigned in `OMWD`. Saves one OBYC set per plant. | 1000 and 1100 → 0001 |
| Valuation class + account category reference | 4-digit key in Accounting 1 (`MBEW`) grouping materials for G/L purposes. The account category reference (`OMSK`, linked to the material type in `OMS2`) controls which classes a material type may use. | ROH → 3000/3001, VERP 3050, ERSA 3040, HALB 7900, FERT 7920, HAWA 3100 |
| Transaction key | 3-letter SAP-fixed key per posting line; you cannot create new ones. **BSX** inventory, **WRX** GR/IR, **GBB** offsetting entry, **PRD** price differences, **KDM** exchange rate differences, **UMB** revaluation, **AUM** stock transfer expense/revenue, **FRL** subcontracting fee, **FR1-FR4** freight/customs clearing/provision, **KON**/**AKO** consignment, **UPF** unplanned delivery costs, **DIF** small differences, **EIN/EKG/FRE** purchase account management only. | GR 101 = BSX + WRX (+PRD) |
| Account modifier (general modification) | Splits a key further, assigned per movement type in `OMWN` (`T156X`). GBB: **VBR** consumption (201, 261, 221), **VNG** scrap (551/553/555), **INV** inventory difference (701/702), **BSA** initial stock (561), **ZOB** GR without PO (501), **ZOF** GR without production order (521), **AUF** GR for order, **VAX/VAY** COGS without/with CO object (601), **VKA** sales order consumption, **VQP** sampling, **VBO** subcontracting. PRD: blank (PO/invoice), **PRF** (production orders), **PRA** (goods issues, other). | 201 → GBB-VBR, 551 → GBB-VNG: same class, different G/L |
| Value string | SAP-delivered bundle of transaction keys a movement can create, assigned in `OMJJ` (`T156SY`). Never edit; copy a standard movement type to inherit it. | 101 → WE01; 201/261 → WA01 |
| OBYC rules, posting keys, accounts | Per key: Rules (which of debit/credit, general modification, valuation modif., valuation class are key fields), posting keys, accounts. `OMWB` edits the same table and offers **Simulation**. | BSX 89/99, WRX 86/96, GBB 81/91, PRD 83/93 |
| Price control S / V | S: stock fixed at standard, any PO/invoice gap goes to PRD. V: gap adjusts stock (MAP) if stock covers it, else PRD. | Std 95, PO 100: Dr BSX 95,000, Dr PRD 5,000 |

### Process flow
```mermaid
flowchart TD
  A["Post MIGO or MIRO"] --> B["Movement type and indicators"]
  B --> C["Value string - OMJJ"]
  C --> D["Transaction keys and modifier - OMWN"]
  A --> E["Company code to chart of accounts"]
  A --> F["Plant to grouping code - OMWD"]
  A --> G["Material to valuation class - MBEW"]
  D --> H{"Entry found in OBYC T030?"}
  E --> H
  F --> H
  G --> H
  H -->|"Yes"| I["FI line with posting key"]
  H -->|"No"| J["Error M8 147"]
  I --> K["Journal entry ACDOCA plus CO line"]
```
*Five key fields (chart of accounts, grouping code, key, modifier, valuation class) find one G/L per posting line.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Design account mapping with finance | MM + FI consultants | (workshop) | – | Account determination design |
| 2 | Create G/L accounts (cost elements for GBB) | FI / GL team | `FS00` | – | G/L masters, auto-post only on BSX/WRX |
| 3 | Configure valuation and accounts | MM consultant | `OMSK`, `OMWD`, `OMWN`, `OBYC` | – | Customizing transport |
| 4 | Simulate every movement × class | MM consultant | `OMWB` > Simulation | – | No red lines |
| 5 | Post goods movements and invoices | Stores / AP | `MIGO`, `MIRO` | Post Goods Movement; Material Documents Overview | Material doc + journal entry |
| 6 | Check the FI document | Key user | `MIGO` Doc. info > FI Documents, `FB03` | Manage Journal Entries; Display G/L Account Line Items | Dr/Cr per key |
| 7 | Reconcile at month-end | Finance + MM | `MB5L`, `MB5S`, `MR11` | – | Stock value = G/L balance; GR/IR cleared |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Valuation level | `OX14` | Plant or company code valuation (one-time) |
| Valuation control + grouping | `OMWM`, `OMWD` (`T001K`) | Grouping code active; plant → grouping code and chart of accounts |
| Valuation classes | `OMSK`, `OMS2` (`T025`) | Account category reference, valuation class, material type link |
| Account grouping for movement types | `OMWN` (`T156X`) | Value string, transaction key and account modifier per movement |
| Automatic postings | `OBYC` / `OMWB` (`T030`, `T030R`) | Rules, posting keys and G/L per key |
| Account assignment category | `OME9` | "Acct modification" (standard VBR) proposes the consumption G/L for K/F POs |

### Example: ABC Manufacturing
1. Plant 1000 → company code 1000 → YCOA; grouping 0001; RAW001 = valuation class 3000 (MAP). PO 4500000101, 1,000 KG at INR 100.
2. `MIGO` `101` (doc 5000000101): value string WE01 → BSX + WRX.
3. `MIGO` `201` 200 KG to CC1000 (doc 5000000102): WA01, modifier VBR.
4. `MIGO` `551` 50 KG, reason 0001, CC1000: modifier VNG.
5. `MIRO` 5105600101 at INR 105, all stock still on hand: difference goes to stock (MAP becomes 105).

| Posting | Dr (key, G/L) | Cr (key, G/L) | INR |
|---------|---------------|---------------|-----|
| GR `101` | BSX 13100000 | WRX 21100000 | 100,000 |
| GI `201` | GBB-VBR 51100000 (CC1000) | BSX 13100000 | 20,000 |
| Scrap `551` | GBB-VNG 52000000 (CC1000) | BSX 13100000 | 5,000 |
| Invoice | WRX 21100000 100,000; BSX 13100000 5,000 | Vendor 300000 (21000000) | 105,000 |

If RAW001 were S-price 95, the GR would be Dr BSX 95,000 + Dr PRD 5,000 / Cr WRX 100,000, and the invoice variance would also go to PRD. Other pairs: `561` BSX / GBB-BSA; `701` BSX / GBB-INV; `301` BSX / BSX (AUM if prices differ); `311` no FI document.

### Memory trick
**C-G-T-M-V "Can Good Teams Make Value"**: **C**hart of accounts, **G**rouping code, **T**ransaction key, **M**odifier, **V**aluation class. BSX = Balance Sheet stock, WRX = Waiting Receipt, GBB = Goes Beyond Balance sheet, PRD = PRice Difference. German modifiers: VBR = Verbrauch (consumption), VNG = Vernichtung (scrap), BSA = Bestandsaufnahme, ZOB = Zugang Ohne Bestellung. OBYC is a postal sorting office: one missing address line and the letter comes back.

### What a 5-year consultant knows
- Read `M8 147` as the key: "YCOA GBB 0001 VNG 3000" = chart, key, grouping, modifier, class. Fix in `OBYC`, then simulate every movement type × valuation class in `OMWB` before go-live.
- `KI 235` (account requires a CO object) on `MI07` or QM scrap: maintain a default cost center in `OKB9` and agree ownership with controlling.
- A Z-movement copied from the wrong standard (Z51 from 201 instead of 551) posts scrap to consumption silently: review `OMWN` for every custom movement type.
- Account-assigned PO (K): GR posts Dr the PO's G/L (marker key KBS, not an OBYC entry) / Cr WRX; no BSX.
- Set "Post automatically only" on BSX/WRX accounts; never change a BSX account while stock exists; reconcile `MB5L` monthly. Valuation class change needs zero stock and no open PO/GR-IR.
- S/4HANA: OBYC logic unchanged; G/L and cost elements merged (`FS00`, primary cost type); postings in `ACDOCA`, material docs in `MATDOC`; Material Ledger mandatory. Public cloud: no OBYC, SSCUI apps.

**Key tables:** `T030`, `T030R`, `T156X`, `T156SY`, `T001K`, `T001W`, `T025`, `MBEW`, `MARA`, `MATDOC`, `MKPF`, `MSEG`, `ACDOCA`, `BSEG`

---

## 30. Reservation and Scrapping

> **In one line:** A reservation books material in advance for a receiver and date without moving stock, and scrapping (`551`/`553`/`555`) writes unusable stock off to a cost center with a reason.

**Why it matters:** Reservations let maintenance and production request material in advance, so MRP plans for it and stores issues only against an approved request, with the cost center copied automatically. Formal scrapping keeps system stock equal to physical stock, makes write-offs visible by cost center and reason, and gives auditors an approved, documented trail. Both control stock that leaves the warehouse without a sale.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Reservation | Header (`RKPF`) + items (`RESB`) requesting material for a date and receiver (cost center, order, project, asset, other plant/sloc). **No stock movement and no FI document**, but MRP and the availability check see it. | 0000012345: SPR01 4 EA, `201`, CC1000 |
| Manual vs automatic reservation | Manual: `MB21` by a user. Automatic (dependent): created by production/maintenance orders and networks in the same `RESB`, changed only via the order. | `261` reservation from a production order |
| Base date / requirement date | Base date = header default; requirement date = when the item is needed, MRP plans against it. | 02.12.2026 |
| Movement allowed / final issue / deletion | Movement allowed: item can be issued (set automatically within "days for movement"). Final issue: fully issued or closed, MRP ignores the rest. Deletion indicator: cancelled. | Issue refused for an item due in 20 days |
| Retention period and `MBVR` | Days after requirement date after which `MBVR` (report `RM07RVER`) flags old items for deletion; it also sets "movement allowed" when items enter the window. | Retention 30, days for movement 7 |
| Scrap movement types | `551` from unrestricted, `553` from quality inspection, `555` from blocked; reversals `552`/`554`/`556`. Normally posted directly, not via reservation. | Damaged sheets in blocked → `555` |
| Reason for movement + cost center | Reason code per movement type (`OMBS`, `T157D`); cost center required via `OMJJ` field selection. Every scrap needs a why and a who. | 0001 Damaged, 0002 Expired, CC1000 |
| GBB-VNG vs GBB-VBR | Scrap posts Dr GBB-VNG (scrap expense) / Cr BSX. Issues `201`/`261`/`221` post Dr GBB-VBR (consumption) / Cr BSX. `311` and `344` post no FI document. | VNG 3000 → 52000000 |

### Process flow
```mermaid
flowchart LR
  A["Reservation - MB21"] --> B["MRP sees requirement - MD04"]
  B --> C["Due list - MB24 or MB25"]
  C --> D["Issue against reservation - MIGO 201"]
  D --> E["Final issue, cleanup - MBVR"]
  F["Damaged or expired stock found"] --> G["Move to blocked - 344"]
  G --> H["Scrap approval"]
  H --> I["Scrap - MIGO 551 553 555"]
  I --> J["Dr GBB-VNG, Cr BSX on CC1000"]
  J --> K["Scrap report - MB51"]
```
*Top: reservation plans the issue. Bottom: controlled scrapping with approval.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create reservation | Maintenance planner | `MB21` (change `MB22`, display `MB23`) | – | Reservation 0000012345 |
| 2 | Plan coverage | MRP controller | `MD01N` / `MD04` | – | PR if short |
| 3 | List due reservations | Stores | `MB24` (by material), `MB25` (by account assignment) | – | Pick list |
| 4 | Issue against reservation | Stores | `MIGO` Goods Issue > Reservation | Post Goods Movement | Material doc 5000000201 + FI doc |
| 5 | Block damaged stock | Stores | `MIGO` `344` | Post Goods Movement | Material doc 5000000202, no FI doc |
| 6 | Post scrap after approval | Stores | `MIGO` `555` (`551`/`553`; `QA11` for 553 from QM) | Post Goods Movement | Material doc 5000000203 + FI doc |
| 7 | Report and housekeeping | Controlling / system | `MB51`, `KSB1`, `MBVR` | Cost Centers - Actuals | Scrap by reason; old reservations flagged |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Reservation default values | SPRO: IM > Reservation > Define Default Values | Per plant: retention period, days for movement, "movement allowed" default |
| Reservation management job | `MBVR` / `RM07RVER` (background) | Sets movement allowed, flags old/fully issued items for deletion |
| Movement types | `OMJJ` (`T156`) | Field selection (cost center required), reversal type, allowed transactions |
| Reasons for movement | `OMBS` (`T157D`) | Codes per movement type (551, 553, 555 each), mandatory control |
| Scrap account | `OMWN`, `OBYC` (`T030`) | GBB-VNG per valuation class |
| Default cost center | `OKB9` | Proposes a cost center for the scrap G/L (needed for `553` from usage decision) |

### Example: ABC Manufacturing
1. Planner: `MB21`, `201`, plant 1000, CC1000, SPR01 4 EA from SP01, requirement date 02.12.2026 → reservation 0000012345.
2. 01.12.2026: storekeeper `MIGO` against the reservation → doc 5000000201 (MAP 500).
3. Cycle count: 50 KG RAW001 rusted. `MIGO` `344` RM01 → blocked, doc 5000000202 (no FI).
4. After approval: `MIGO` `555`, 50 KG, reason 0001, CC1000 → doc 5000000203 (MAP 100).

| Posting | Dr | Cr | INR |
|---------|----|----|-----|
| `201` against reservation | GBB-VBR 51400000 Consumption spares (CC1000) | BSX 13400000 Inventory spares | 2,000 |
| `555` scrap | GBB-VNG 52000000 Scrap expense (CC1000) | BSX 13100000 Inventory RM | 5,000 |

5. Check: `MB23` withdrawn 4, final issue set; `KSB1` CC1000 shows 2,000 and 5,000. Money from selling scrap is a separate SD/FI process and does not reverse the `555`.

### Memory trick
**C-C-D-M-A** for `MB21` to `MB25`: **C**reate, **C**hange, **D**isplay, **M**aterial list, **A**ccount-assignment list. Scrap: `551` unrestricted, `553` QI, `555` blocked (last stop before the bin); odd posts, even reverses. Reservation = restaurant booking; scrap = throwing out spoiled food, charged to the kitchen that spoiled it.

### What a 5-year consultant knows
- "Days for movement" stops stores issuing weeks early (cost loaded early, stock hidden). Schedule `MBVR` daily, or old reservations pollute MRP and items never become issuable.
- Match scrap movement to stock type: `551` on stock already moved to blocked gives `M7 021` deficit; use `555`. Never allow negative stock to "fix" it.
- Simulate GBB-VNG for every valuation class: spares (3040) scrap missing gives `M8 147`. QM scrap (`553` from `QA11`) without `OKB9` gives `KI 235`.
- Reason codes are per movement type: maintain the same list for 551, 553 and 555 (and reversals only if reversal reasons are wanted). Make reason and cost center mandatory for manual scrap even with an `OKB9` default, which can hide responsibility.
- Expired batches: find with `MB5M`, block with `344`, scrap with `555` reason 0002 and the batch on the Batch tab for traceability. In India finance may need to reverse GST input credit on destroyed goods.
- S/4HANA: `MB21`-`MB25` remain; `MB1A`/`MB1B` replaced by `MIGO`; documents in `MATDOC`, scrap with cost center in `ACDOCA`. Back-dated scrap into a closed period gives `M7 053`: post in the current period.

**Key tables:** `RKPF`, `RESB`, `MATDOC`, `MBEW`, `T156`, `T156X`, `T156SY`, `T157D`, `T030`, `ACDOCA`

---

## 31. Freight Charges in PO

> **In one line:** Plan freight in the PO as a delivery-cost condition, let the GR park it in the FR1 freight clearing account while adding it to stock value, and clear it when the transporter's invoice is posted in MIRO with "Planned delivery costs".

**Why it matters:** The steel price is not the full cost: freight, customs and insurance belong in inventory value (landed cost), so the moving average price, product costing and margins are correct. Planned delivery costs also recognize the freight liability at GR, let a separate freight vendor be paid against the same PO, and put the freight invoice under the same tolerance control as the material invoice.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Planned vs unplanned delivery costs | Planned: known at PO time, entered as conditions, accrued at GR. Unplanned: appear only on the invoice, entered in `MIRO` Details tab. | FRB1 5,000 planned; 800 loading charge unplanned |
| FRA1 / FRB1 / FRC1 | Standard freight conditions: FRA1 percentage of value (calc. type A), FRB1 fixed amount per item (B), FRC1 per quantity (C). All give 5,000 on 1,000 KG at 100. | FRA1 5 %, FRB1 5,000, FRC1 5/KG |
| Customs conditions | Standard customs duty conditions such as ZOA1 (percentage) and ZOB1 (value) in the standard schema, accrual key FR3. Check the client's schema. | Import duty on a steel PO |
| Condition category B + Accruals indicator | Set in `M/06`: category B marks a delivery-cost condition (separate vendor and separate invoice line possible); class A (surcharge); Accruals ticked. | FRB1: class A, calc B, category B |
| Accrual key | Column in the calculation schema (`M/08`, standard RM0000) pointing to the OBYC key posted at GR. Different from the account key column (used e.g. for NAV). | FRA1/FRB1/FRC1 → FR1; ZOA1/ZOB1 → FR3 |
| FR1 / FR2 / FR3 / FR4 vs FRE | OBYC: FR1 freight clearing, FR2 freight provision, FR3 customs clearing, FR4 customs provision; credited at GR, debited at freight invoice. FRE = purchase freight account, only with purchase account management. | FR1 → 21300000 |
| Freight vendor | Vendor entered in the condition details of the freight line, so the delivery cost is owed to another supplier. | 300002 Express Freight Co. |
| Unplanned cost treatment | Per company code: distribute over invoice items (V-price with stock → BSX, else PRD) or post to a separate G/L via OBYC key **UPF**. | 800 → UPF 52800000 |

### Process flow
```mermaid
flowchart LR
  A["PO with FRB1 and freight vendor - ME21N"] --> B["GR 101 - MIGO"]
  B --> C["Dr BSX incl. freight, Cr WRX, Cr FR1"]
  C --> D["Material invoice 300000 - MIRO"]
  C --> E["Freight invoice 300002 - MIRO planned delivery costs"]
  D --> F{"Within tolerance?"}
  E --> F
  F -->|"Yes"| G["Payment run - F110"]
  F -->|"No"| H["Release blocked invoice - MRBR"]
  H --> G
  G --> I["Month end: FR1 account review"]
```
*One PO, two invoices, two payees; FR1 nets to zero when the freight bill is posted.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Agree freight rate (optional condition records) | Procurement / logistics | `ME11` / `MEK1` | – | Info record / condition record |
| 2 | Create PO with freight condition and vendor | Buyer | `ME21N` (Conditions tab > Condition details) | Manage Purchase Orders (F0842A) | PO 4500000101, effective price 105 |
| 3 | Goods receipt | Stores | `MIGO` `101` | Post Goods Receipt for Purchasing Document | Material doc 5000000101 + FI (BSX, WRX, FR1) |
| 4 | Material invoice | Accounts Payable | `MIRO` selection Goods/service items | Create Supplier Invoice | Invoice 5105600101 |
| 5 | Freight invoice | Accounts Payable | `MIRO` selection Planned delivery costs | Create Supplier Invoice | Invoice 5105600102 |
| 6 | Release blocked invoices | AP / buyer | `MRBR` | – | Released for payment |
| 7 | Pay and review clearing | Treasury / Finance | `F110`, `FAGLL03` | Display G/L Account Line Items | FR1 open items = GRs awaiting freight bills |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Delivery cost condition types | `M/06` (`T685A`) | Class A, calc. type A/B/C, category B, Accruals; access sequence optional (blank = manual) |
| Calculation schema | `M/08` (`T683S`), RM0000 | Freight lines after net value, into effective price, accrual key FR1 (customs FR3) |
| Schema determination | SPRO: Define Schema Group / Schema Determination | Purch. org 1000 + vendor schema group → RM0000 |
| Automatic postings | `OBYC` (`T030`) | FR1 → 21300000, FR3 → 21310000, PRD → 52500000, UPF → 52800000 (examples) |
| Unplanned delivery costs | SPRO: LIV > Incoming Invoice > Configure Treatment of Unplanned Delivery Costs | Distribute or separate G/L, company-code-wide |
| Tolerance limits | `OMR6` | PP price variance on freight invoices (e.g. 2 % / INR 500) → payment block R |

### Example: ABC Manufacturing
1. `ME21N` PO 4500000101: vendor 300000, RAW001 1,000 KG at INR 100 (PB00), FRB1 5,000 with vendor 300002 in condition details.
2. `MIGO` `101` → doc 5000000101; MAP becomes 105,000 / 1,000 = INR 105/KG.
3. `MIRO` 5105600101 (Goods/service items, 300000): 100,000.
4. `MIRO` 5105600102 (Planned delivery costs, 300002, ref EF-7781): 5,000.

| Posting | Dr | Cr | INR |
|---------|----|----|-----|
| GR `101` | BSX 13100000 105,000 | WRX 21100000 100,000; FR1 21300000 5,000 | 105,000 |
| Steel invoice | WRX 21100000 | Vendor 300000 (21000000) | 100,000 |
| Freight invoice | FR1 21300000 | Vendor 300002 (21000000) | 5,000 |

5. Variants (GST omitted): S-price 98 → GR Dr BSX 98,000 + Dr PRD 7,000 / Cr WRX 100,000 + Cr FR1 5,000. Freight bill 5,400 with stock on hand → extra Dr BSX 400 (MAP 105.40). Partial GR 400 KG → FR1 accrues 2,000 (proportional).

### Memory trick
**A-B-C of Freight**: FR**A**1 "As a percent", FR**B**1 "Block amount", FR**C**1 "Count / quantity" (their calculation types are also A, B, C). "Plan it in the PO, park it in FR1 at GR, pay it in MIRO with Planned delivery costs." Like an online sofa order with a separate courier: two bills, one order, both part of the sofa's real cost.

### What a 5-year consultant knows
- Freight must be in the PO **before** GR. Added after GR, the whole freight invoice hits BSX/PRD at MIRO and the MAP is wrong; use condition records so freight defaults.
- Header freight (FRB1 on the header Conditions tab) is distributed to items by value or quantity. FRB1 accrues proportionally on partial GRs: if the transporter charges per trip, discuss FRC1.
- For S-price materials freight never changes stock value; it all goes to PRD, including any overrun on the freight bill.
- Typical errors: `M8 147` for FR1 (OBYC missing); MIRO proposes no lines (wrong selection, invoicing party 300000 instead of 300002, or GR not posted with GR-based IV); payment block on overrun (release in `MRBR`, do not just widen `OMR6`); FR1 balance growing because freight bills were posted via `FB60` instead of MIRO.
- Unplanned costs: distributing gives accurate inventory but moves the MAP unexpectedly; a separate UPF account gives transparency but understates inventory. Agree with finance; it is company-code-wide.
- S/4HANA: logic unchanged; PO conditions in `PRCD_ELEMENTS` (`KONV` in ECC), delivery-cost history in `EKBZ`; vendors are BPs; Material Ledger records freight in all currencies. Complex freight may move to SAP Transportation Management.

**Key tables:** `EKKO`, `PRCD_ELEMENTS`, `KONV`, `EKBZ`, `T685A`, `T683S`, `T030`, `T030R`, `MBEW`, `ACDOCA`, `BSEG`

---

## 32. Batch Management

> **In one line:** Batch management keeps stock, properties and history per lot, so SAP knows which lot you have, what it is like and where it went, and can pick the right lot automatically at goods issue.

**Why it matters:** When a supplier reports a defective steel heat, the company must find every cabinet and customer delivery that used it in minutes, not weeks. Pharma, food, chemicals and automotive legally require lot traceability, and shelf-life control (SLED, FEFO) prevents expired stock being used. The batch is born at GR (or at production order GR) and every later movement must name it.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Batch | Sub-quantity of a material with uniform properties, batch number up to 10 characters. Stock is kept per batch (`MCHB`). | RAW001 batch 2026000045, heat H-801 |
| Batch level (`OMCT`) | Where the number is unique. **Plant** (data in `MCHA`): same number in two plants = two batches. **Material** (`MCH1` + `MCHA`): unique across plants, a `301` transfer keeps number and characteristics. **Client**: unique across all materials. Conversion only upwards (plant → material → client). | ABC: material level for Pune/Chennai transfers |
| Batch management requirement | Material master flag (`MARA-XCHPF`, plant-level `MARC-XCHPF`). Cannot be removed while stock (also previous period) or open documents exist. | RAW001 flag set in `MM02` |
| Batch status management | Batch can be "restricted": stock shows as restricted-use, not available for MRP or normal issues. Initial status per plant/material type. | New ROH batches restricted until QM release |
| Number assignment and batch creation | Internal numbers via `OMAD` (object `BATCH_CLT`) or external (user enters). Per movement type: automatic, manual (must exist, `MSC1N`) or not allowed. Vendor batch stored as `LICHA`. | `101` automatic; `561` external legacy lots |
| Batch classification | Characteristics (`CT04`) in a batch class of **class type 023** (`CL02`) assigned in the material's Classification view. Standard `LOBM_` characteristics read batch fields: `LOBM_VFDAT` (SLED), `LOBM_HSDAT` (production date). Master data, not customizing. | STEEL_BATCH: STEEL_GRADE, THICKNESS_MM, HEAT_NO |
| SLED / shelf life | Total shelf life and minimum remaining shelf life in Plant data/Stor. 1; SAP calculates SLED from production date and checks it at GR per plant and movement type. | Paint: total 365, minimum 180 days |
| Batch determination | Condition technique: condition table > access sequence > strategy type > search procedure > allocation (IM: per movement type), then strategy records. Strategy type holds selection class, sort rule (`CU70`), number of batches, split, dialog. IM standard: strategy type ME01, search procedure ME0001. | `MBC1` for 261: E350 only, FEFO |

### Process flow
```mermaid
flowchart LR
  A["Batch flag in material - MM02"] --> B["PO - ME21N"]
  B --> C["GR 101 creates batch - MIGO"]
  C --> D["Classify: grade, SLED"]
  D --> E["Release batch - MSC2N or QA11"]
  E --> F["GI 261 with batch determination"]
  F --> G["FG batch at order GR"]
  G --> H["Delivery with batch"]
  H --> I["Trace - MB56 or BMBC"]
  E --> J["Expiry monitoring - MB5M"]
```
*The batch is created at GR, classified, released, picked by strategy at issue and traced end to end.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Set batch flag and batch class | Master data | `MM02` (Classification view, class type 023) | Manage Product Master Data | RAW001 batch-managed |
| 2 | Order material (no batch needed on PO) | Purchasing | `ME21N` | – | PO 4500000101 |
| 3 | Receive, create batch, enter vendor batch and values | Stores | `MIGO` `101`, Batch tab | – | Material doc 5000000101, batch 2026000045 |
| 4 | Inspect and release | Quality | `QA11` / `MSC2N` | – | Status unrestricted |
| 5 | Issue with batch determination | Stores / Production | `MIGO` `261` / `201` | – | Material doc with batch |
| 6 | Monitor expiry | Stores / Quality | `MB5M` | – | Near-expiry list |
| 7 | Trace for complaint or recall | Quality | `MB56` (top-down / bottom-up), `BMBC` | – | Where-used list |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|-----------------------|------------------|
| Batch level and status management | `OMCT` | Uniqueness of batch numbers; restricted status and initial status |
| Batch number assignment | `OMAD` | Internal number range `BATCH_CLT` |
| Batch creation for goods movements | SPRO: Batch Management > Creation of New Batches | Automatic / manual / not allowed per movement type; classification at GR |
| Characteristics and class | `CT04`, `CL02` (`CABN`, `KLAH`) | Batch class type 023 and its characteristics |
| SLED check | SPRO: Batch Management > SLED > Set Expiration Date Check | Check active per plant and movement type |
| Batch determination | SPRO: Batch Determination and Batch Check; `MBC1`, `CU70` | Search procedure ME0001 allocated to 261/201; strategy records and sort rules |

### Example: ABC Manufacturing
1. Requirement: heat traceability for FG100, Pune uses only E350, Chennai sees the same heat data, steel older than 24 months not usable. Config: material level, status management on (ROH restricted), total shelf life 24 M, ME0001 for 261 and 201.
2. `MIGO` `101` on PO 4500000101, 5,000 KG at INR 80, RM01 → doc 5000000101, batch 2026000045, vendor batch H-801, manufacture date 15.04.2026, STEEL_GRADE E350, THICKNESS 1.20.
3. Quality checks the mill certificate and sets the batch to unrestricted in `MSC2N`.
4. `MIGO` `261` 500 KG → batch determination proposes 2026000045 (E350 only, oldest first) → doc 5000000102.
5. `MIGO` `301` 1,000 KG to plant 1100 → doc 5000000103, same batch and classification in Chennai.

| Posting | Dr | Cr | INR |
|---------|----|----|-----|
| GR `101` | BSX 13100000 Inventory RM | WRX 21100000 GR/IR | 400,000 |

Batch management itself does not change the accounting entry; only batch-specific split valuation (valuation category X, `OMWC`) gives each batch its own price.

### Memory trick
**L-N-C-S-D-T "Little Notes Can Save Damaged Trucks"**: **L**evel (`OMCT`), **N**umbering (`OMAD`), **C**lass 023, **S**helf life, **D**etermination, **T**race. `MSC1N`-`MSC4N` = create, change, display, change documents. A batch is the lot and expiry printed on a milk packet: recall that lot, not all milk.

### What a 5-year consultant knows
- Decide batch level and which material types are batch-managed in blueprint. Material level is the common S/4HANA choice for cross-plant traceability; downgrading a level is not supported, and removing the batch flag later needs zero stock and closed documents.
- Batch determination exists per application: IM `MBC1`-`MBC3`, SD `VCH1`-`VCH3`, production/process orders `COB1`-`COB3`. "No strategy found" usually means the search procedure is not allocated to the movement type or the `MBC1` record is missing or expired.
- Typical errors: `M7 021` deficit per batch (stock restricted or in QI, or user bypassed determination); no batch proposed at GR (internal numbering or automatic creation not active); minimum remaining shelf life not reached at GR (reject or accept per configuration, do not lower the master data casually).
- Characteristics and classes are master data and are not transported with customizing by default: plan manual creation, ALE or a migration step.
- Classification storage: class in `KLAH`, assignment in `KSSK`, values in `AUSP`, batch object link in `INOB`. In S/4HANA batch stock quantities come from `MATDOC` (`MCHB` via compatibility views); batch numbers stay 10 characters while material numbers are 40.

**Key tables:** `MCH1`, `MCHA`, `MCHB`, `MARA`, `MARC`, `MBEW`, `MATDOC`, `KLAH`, `KSSK`, `AUSP`, `INOB`, `CABN`, `T683S`, `T156`

---

## 33. Period-End Closing and MM Reports

> **In one line:** MM has its own posting period, so every month we move it with `MMPV`, control back-postings with `MMRV`, clean up GR/IR with `MR11`, `F.13` and `F.19`, and hand finance the reports that prove stock and GR/IR are right.

**Why it matters:** If `MMPV` is not run, the first goods receipt of the month fails and warehouses stop. GR/IR must show goods received not invoiced (liability) and invoiced not received (asset) correctly in the balance sheet, and auditors ask for stock on a key date, open POs and old GR/IR items. Period-end sits on top of every GR and invoice posted in P2P.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| MM posting period | Current period and fiscal year per company code (table `MARV`). MM can post only into the current and the previous period, never two periods back | Company code 1000: current 2026/06, previous 2026/05 |
| Two gates | A posting needs the MM period (`MARV`) and the FI period (`OB52`, table `T001B`, account type M) open | Late GR dated 31.08 needs `MARV` previous period allowed and OB52 period 05 open for M |
| `MMPV` / `OMSY` | `MMPV` moves the MM period forward exactly one period and carries stock into history (`MARDH`, `MBEWH`); cannot go back. `OMSY` sets the initial period once at go-live | Missed two months: run `MMPV` twice |
| `MMRV` back-posting flags | `XRUEM` Allow posting to previous period; `XRUEV` Disallow backposting after a change of period (resets back-posting at `MMPV`) | Back-posting allowed until 3rd working day, then removed |
| Fiscal year variant V3 | April to March, 12 periods + 4 special. Year named by the calendar year it starts in | September 2026 = period 06 / FY 2026 |
| GR/IR clearing account | Credited at GR, debited at invoice. Must be open-item managed (`SKB1-XOPVW`) for clearing | 21100000 |
| `MR11` / `F.13` / `F.19` | `MR11` clears quantity differences that will never settle (reverse with `MR11SHOW`). `F.13` clears items that net to zero. `F.19` regroups the balance to BNG/GNB adjustment accounts, reversed next period | 50 KG never invoiced: `MR11` clears INR 4,000 |
| MB5 report family | `MB5B` stock on a posting date, `MB5L` MM vs FI stock value, `MB5S` GR/IR balances, `MB5T` stock in transit | Auditor asks stock on 31.03: `MB5B` |

### Process flow
```mermaid
flowchart LR
  A["Cut-off: last GRs and invoices"] --> B["Open FI period - OB52"]
  B --> C["Open MM period - MMPV"]
  C --> D["Temporary back-posting - MMRV"]
  D --> E["Late postings, then close MMRV"]
  E --> F["Clear old differences - MR11"]
  F --> G["Clear balanced items - F.13"]
  G --> H["Regroup GR/IR - F.19"]
  H --> I["Reports: MB5B, MB5L, MB5S, MB5T"]
  I --> J["ML closing CKMLCP if actual costing"]
  J --> K["FI closes old period - OB52"]
```
*A typical MM month-end calendar: open new periods first, then clean GR/IR, then report.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Open new FI period for account types +, M, K | Finance | `OB52` | Manage Posting Periods | Settings only |
| 2 | Open new MM period (background program `RMMMPERI`) | MM support / Basis job | `MMPV` | – | `MARV` updated |
| 3 | Allow or block back-posting | MM support on finance request | `MMRV` | – | Flags set |
| 4 | Clear old GR/IR quantity differences | MM / Finance | `MR11` (`MR11SHOW` to reverse) | – | MR11 accounting document |
| 5 | Automatic clearing of GR/IR items | Finance | `F.13` | Clear Open Items Automatically | Clearing document |
| 6 | GR/IR regrouping with reversal date | Finance | `F.19` | Monitor GR/IR Account Reconciliation (analysis) | Adjustment document + reversal |
| 7 | Stock and GR/IR reporting, MM-FI reconciliation | MM / Controlling | `MB5B`, `MB5L`, `MB5S`, `MB5T`, `ME2N`, `MB52` | Stock - Multiple Materials, Monitor Purchase Order Items | Closing pack |
| 8 | Material Ledger closing (if actual costing) | Controlling | `CKMLCP` | – | ML documents |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Initial MM period | `OMSY` (Logistics - General > Material Master > Basic Settings) | `MARV-LFGJA/LFMON` at go-live only; never "fix" periods here |
| Back-posting policy | `MMRV` | `MARV-XRUEM`, `MARV-XRUEV` |
| FI posting periods | `OB52` (variant via `OBBP`, `T001-OPVAR`) | Open intervals per account type in `T001B` |
| Fiscal year variant | `OB29` / `OB37` (`T001-PERIV`) | Period calendar for `MARV` and `T001B` |
| GR/IR adjustment accounts | SPRO: GL > Periodic Processing > Reclassify > Define Adjustment Accounts for GR/IR Clearing | BNG / GNB targets for `F.19` |
| GR/IR account | `OBYC` key `WRX`; `FS00` open item management | Account `MR11`, `F.13`, `F.19` work on |

### Example: ABC Manufacturing
1. 1 September 2026 (period 06 / FY 2026): job `RMMMPERI` runs `MMPV` at 00:05 for company codes 1000 to 2000. `MMRV` shows 2026/06, previous 2026/05.
2. With finance approval MM sets `XRUEM`, so a late GR dated 31.08.2026 posts on 2 September (period 05). The flag is removed when the agreed back-posting window closes.
3. PO 4500000101: GR 5000000101 for 5,000 KG at INR 80 (INR 400,000 to GR/IR). Invoice 5105600101 for 4,950 KG (INR 396,000). Vendor 300000 confirms 50 KG will never be billed.
4. On 30.09.2026 `MR11` clears the INR 4,000 GR/IR credit; `F.13` then clears GR, invoice and MR11 lines for item 10.

| Dr/Cr | Account | INR |
|-------|---------|-----|
| Dr | 21100000 GR/IR clearing | 4,000 |
| Cr | 13100000 Inventory RM (moving average, stock covers) or price difference (standard price) | 4,000 |

5. `F.19` on 30.09.2026 posts an uninvoiced GR of INR 100,000 (BNG) from adjustment account to the "goods received not invoiced" liability, reversed on 01.10.2026.

### Memory trick
**O-P-R / M-C-G**: OMSY = Origin, MMPV = Proceed, MMRV = Rear-view mirror. GR/IR clean-up: Maintain (`MR11`), Clear (`F.13`), Group (`F.19`). MB5 family: B = Balance on a date, L = Ledger reconciliation, S = Settlement (GR/IR), T = Transit. MMPV turns the calendar page; MMRV is the eraser that may still correct yesterday's page.

### What a 5-year consultant knows
- `M7 053` "Posting only possible in periods 2026/05 and 2026/04" on day 1 means the `MMPV` job failed: check `SM37`, run `MMPV`, and run the job under a system user with monitoring.
- FI period errors (message class `F5`) after a successful `MMPV` mean `OB52` is not open for account type M (or K for invoices). Check both `MARV` and `T001B` before calling FI.
- Never edit `MARV` by table update or jump periods via `OMSY`: `MMPV` also carries stock and value into `MARDH`/`MBEWH`, so a direct edit leaves `MB5B` and valuation inconsistent.
- `MB5L` differences usually come from manual journals to the inventory account. Set "post automatically only" on inventory G/L accounts in `FS00`.
- `MMPV`/`MMRV` and `OB52` openings are executed per system, not transported; `F.19` accounts and period variants are customizing. In S/4HANA reports read `MATDOC` (fast `MB51`/`MB5B`), Material Ledger is mandatory, and Public Cloud has no `MMPV` transaction.
- Build the closing pack once: global ALV layouts (name starting with `/`) and selection variants with dynamic dates, scheduled in background (e.g. `ME2N` with scope `WE101`).

**Key tables:** `MARV`, `T001`, `T001B`, `T009`, `T030`, `SKB1`, `MARD`, `MARDH`, `MBEW`, `MBEWH`, `MATDOC`, `EKBE`, `ACDOCA`

---

## 34. Important SAP MM Tables

> **In one line:** Every MM screen writes into a small set of tables, and a consultant who can trace a PO from `EBAN` to `EKKO`/`EKPO` to `EKBE` to `ACDOCA` answers in five minutes what no standard report shows.

**Why it matters:** Tables are how a consultant does root-cause analysis ("why is this PO still open?"), writes precise functional specs, reconciles migrated data and talks to developers in their language. Each P2P step (PR, PO, GR, invoice, payment) writes its own tables, and `EKBE` ties GR and invoice back to the PO.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Header / item / history pattern | Purchasing documents split into header `EKKO` (key `EBELN`), item `EKPO` (`EBELN`+`EBELP`), schedule lines `EKET`, account assignment `EKKN`, PO history `EKBE` | PO 4500000101 item 10 = one `EKPO` row |
| Key fields and `MANDT` | Fields that uniquely identify a row; client `MANDT` is the first key of almost every application table | `EKPO` key = `MANDT`+`EBELN`+`EBELP` |
| `EKBE-VGABE` | PO history transaction type: 1 = GR, 2 = invoice (`BEWTP` E = GR, Q = invoice). Sign by `SHKZG` (S = +, H = -) | GR qty = sum `MENGE` where `VGABE` = 1 |
| Material master levels | `MARA` client, `MARC` plant, `MARD` storage location, `MBEW` valuation area (`VPRSV` S/V, `BKLAS`) | RAW001: `MBEW-BKLAS` 3000 |
| `MATDOC` | S/4HANA single material document table. `MKPF`/`MSEG` and stock tables (`MARD`, `MCHB`) become compatibility views computed from `MATDOC` | Query `MATDOC`, not `MSEG`, for movements |
| `ACDOCA` and `AWKEY` | Universal Journal replaces `BSEG` index tables and `COEP`. FI documents point back to MM via `AWTYP` (`MKPF`, `RMRP`) and `AWKEY` = doc number + year | `AWKEY` 50000001012026 |
| BP and CVI | `BUT000` is the leading supplier object; CVI syncs `LFA1`/`LFB1`/`LFM1`. Link: `BUT000-PARTNER_GUID` to `CVI_VEND_LINK` to `LIFNR` | BP 300000 usually equals vendor 300000, but never assume |
| Pricing and conditions | `PRCD_ELEMENTS` replaces `KONV` (via `EKKO-KNUMV`). Info record price: `A017` to `KNUMH` to `KONP-KBETR` | PB00 price for RAW001 |
| Released CDS views | Stable S/4 data model for Fiori, APIs and analytics; prefer them in specs | `I_PurchaseOrderAPI01`, `I_PurchaseOrderItemAPI01` |

### Process flow
```mermaid
flowchart LR
  A["PR - EBAN"] -->|"EBELN, EBELP"| B["PO item - EKPO"]
  H["PO header - EKKO"] -->|"EBELN"| B
  B --> C["EKET schedule, EKKN acct. assignment"]
  B --> D["PO history - EKBE"]
  D -->|"VGABE 1"| E["Material doc - MATDOC"]
  D -->|"VGABE 2"| F["Invoice - RBKP and RSEG"]
  E -->|"AWKEY"| G["Universal Journal - ACDOCA"]
  F -->|"AWKEY"| G
  M["Masters - MARA, MARC, LFA1, EINA"] --> B
```
*How core MM tables link from requisition through PO header/item to history and FI.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Create PR | Requester | `ME51N` | – | `EBAN` (`EBKN` if account assigned) |
| 2 | Create PO | Purchasing | `ME21N` | Manage Purchase Orders (F0842A) | `EKKO`, `EKPO`, `EKET`, `EKKN`, `PRCD_ELEMENTS`; `EBAN-EBELN` updated; `CDHDR`/`CDPOS` on change |
| 3 | Output and vendor confirmation | Purchasing | Output management, `ME22N` | – | `NAST` (`KAPPL` EF) or output request; `EKES` |
| 4 | Goods receipt | Stores | `MIGO` | Material Documents Overview | `MATDOC`, `EKBE` (`VGABE` 1), `EKET-WEMNG`, `ACDOCA` |
| 5 | Invoice | Accounts payable | `MIRO` | – | `RBKP`, `RSEG`, `EKBE` (`VGABE` 2), `BKPF`/`ACDOCA` |
| 6 | Read definitions and data | Consultant | `SE11`, `SE16N`, `SE16H`, `SQVI` | – | Keys, check tables, data, aggregates |
| 7 | Analyse access failures | Consultant / Security | `SU53` | – | Failed `S_TCODE`, `S_TABU_DIS`, `S_TABU_NAM` check |

### Configuration that drives it
There is no SPRO for tables; these are the tools and settings that decide what you can read.

| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Table definition | `SE11` (Fields, Entry help/check, Technical settings) | Key fields, check tables, data element to domain values (e.g. `VGABE`) |
| Display with aggregation | `SE16H` | Group/sum on the database (e.g. `MATDOC` by `BWART`) |
| Field labels vs technical names, conversion exits | `SE16N` user settings | Whether `LIFNR` = 300000 matches the stored 0000300000 |
| Table authorization | `S_TABU_DIS` (authorization group), `S_TABU_NAM` (table name) | Protected tables such as `LFBK` bank data |
| Customizing tables behind MM | `T001`, `T001W`, `T001K`, `T001L`, `T024`, `T024E`, `T156`, `T161`, `T134`, `T030` | Org units, movement types, document types, material types, `OBYC` |

### Example: ABC Manufacturing
Purchasing head asks for the status of PO 4500000101 with vendor 300000 before a review meeting.
1. `EKKO`: `LIFNR` = 0000300000, `BSTYP` = F, `EKORG` = 1000. `EKPO`: `LOEKZ` and `ELIKZ` blank, `MENGE` 5,000 KG.
2. `EKBE` for the PO: `VGABE` 1, `BELNR` 5000000101, `BWART` 101, 5,000 KG, INR 400,000; `VGABE` 2, `BELNR` 5105600101, 4,950 KG, INR 396,000.
3. `RBKP` for 5105600101 shows status and payment block `ZLSPR`.
4. `ACDOCA` (`RBUKRS` 1000, `EBELN` 4500000101, `RLDNR` 0L):

| Document | Dr/Cr | `RACCT` | `HSL` INR |
|----------|-------|---------|-----------|
| GR 5000000101 | Dr | 13100000 Inventory RM | 400,000 |
| GR 5000000101 | Cr | 21100000 GR/IR | -400,000 |
| Invoice 5105600101 | Dr | 21100000 GR/IR | 396,000 |
| Invoice 5105600101 | Cr | 21000000 Vendor reconciliation | -396,000 |

5. Conclusion: 50 KG delivered not invoiced, INR 4,000 left on GR/IR. Cross-check in `ME23N` PO history and `MIR4`.

### Memory trick
**EK = Einkauf (purchasing)**: `EKKO` Kopf (header), `EKPO` Position (item), `EKET` Einteilung (schedule line), `EKBE` Bestellentwicklung (PO history), `EKKN` Kontierung (account assignment). "A-C-D goes deeper": `MARA` all, `MARC` city/plant, `MARD` drawer/storage location. EKKO is the envelope, EKPO the lines of the letter, EKBE the diary of what happened after sending.

### What a 5-year consultant knows
- Never change table data in production (SE16N edit, debugging): it bypasses checks, change documents and FI integration. Correct data only through transactions or SAP-approved correction reports.
- "PO still open" is almost always `EKPO-ELIKZ` blank or `LOEKZ`; "no values found" is usually leading zeros/conversion exits, wrong client, or a BP without supplier role in `BUT100`.
- In S/4HANA there are no stored stock totals to "fix": `MARD` reads `MATDOC`. Old custom reports on `MSEG` are slow and give wrong sums if they ignore `SHKZG`; specify `MATDOC` or released CDS views and explicit sign logic in the FS.
- A field found via F1 may sit on a screen structure (e.g. `MEPO1211`), not a table: check the object type in `SE11` and find the transparent table (`EKPO`).
- An FS for a table-based report names sources, joins (`EKKO-EBELN` = `EKPO-EBELN`, `EKPO` to `EKBE` on `EBELN`/`EBELP`), filters (`BSTYP` F, `LOEKZ` blank), authorization (`M_BEST_EKO`) and mandatory selection for performance.
- Use counts and sums on `MARA`, `MARC`, `MBEW`, `MATDOC` to reconcile migration; change history lives in `CDHDR`/`CDPOS` (object class `EINKBELEG` for purchasing documents).

**Key tables:** `EBAN`, `EBKN`, `EKKO`, `EKPO`, `EKET`, `EKKN`, `EKES`, `EKBE`, `MATDOC`, `MKPF`, `MSEG`, `RBKP`, `RSEG`, `BKPF`, `BSEG`, `ACDOCA`, `MARA`, `MAKT`, `MARC`, `MARD`, `MBEW`, `MARM`, `BUT000`, `BUT100`, `CVI_VEND_LINK`, `LFA1`, `LFB1`, `LFM1`, `EINA`, `EINE`, `EORD`, `A017`, `KONP`, `PRCD_ELEMENTS`, `NAST`, `CDHDR`, `CDPOS`, `T024`, `T156`, `T030`

---

## 35. Bulk Configuration and Mass Maintenance

> **In one line:** We configure once in the golden client, move it with transports, `SCC1` and BC Sets, prove systems match with `SCU0`, and change thousands of master or open records with `MM17` or `MEMASSPO` instead of one by one.

**Why it matters:** Rollouts need hundreds of settings repeated, and reorganisations need thousands of materials or open POs changed. Doing that record by record is slow, error-prone and impossible to audit. Bulk tools sit around P2P: they stabilise the configuration P2P runs on and keep live master and open transaction data aligned with business changes.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Two halves | Half A bulk configuration moves customizing (`SM30`, `SM34`, transports, `SCC1`, BC Sets, `SCU0`/`SCMP`, `EC02`). Half B mass maintenance changes data (`MASS`, `MM17`, `MEMASSPO`, `MEMASSIN`) | New plant = Half A; buyer reorganisation = Half B |
| Client-dependent vs cross-client | First key field `MANDT` (`DD02L-CLIDEP` = X): one client, customizing request, `SCC1` applies. Otherwise cross-client: every client affected, workbench request | `T024` client-dependent; `T006` units cross-client |
| Request types | Customizing (client-dependent config), workbench (repository objects, cross-client config), transport of copies (one-off move), local (not transported). Release tasks first, then the request | `DEVK900123` with task `DEVK900124` |
| Golden client | Single clean config client in DEV, no test data; `SCC4` decides whether a client accepts changes | DEV/100 automatic recording; 110 and QAS/300 no changes |
| Transport vs `SCC1` vs BC Set | Transport = between systems. `SCC1` = between clients of the same system (logged on to target). BC Set = reusable value template, activatable many times | `SCC1` 100 to 110 with subtasks |
| Maintenance view / view cluster | `SM30` maintains a table or view (`V_xxxx`); `SM34` a cluster of dependent views. Find the object via Display IMG Activity > Maint. objects | "Create Purchasing Groups" = `T024` |
| Mass maintenance pattern | Choose object, tables and fields, select records, enter new value, carry out mass change, save, read log. `MASS` uses business object types | `BUS1001` material = `MM17`; `BUS2012` PO = `MEMASSPO` |
| Header vs item fields | Purchasing group is `EKKO-EKGRP` (header); `ELIKZ`, `LOEKZ`, plant are `EKPO` (item). Wrong table = field not offered | 312 POs: `EKKO-EKGRP` 001 to 003 |

### Process flow
```mermaid
flowchart LR
  A["Configure in golden client 100"] --> B["Record in request - SE10"]
  B --> C["Copy to test client 110 - SCC1"]
  C --> D["Unit test, release"]
  D --> E["Import QAS - STMS"]
  E --> F["Compare DEV vs QAS - SCU0"]
  F --> G["SIT, UAT, CAB, import PRD"]
  G --> H["Business change request"]
  H --> I["Backup old values - SE16N"]
  I --> J["Dry run in QAS, sign-off"]
  J --> K["PRD run - MM17, MEMASSPO"]
  K --> L["Read log, reconcile counts"]
```
*Bulk configuration lifecycle, followed by a safe mass maintenance run on live data.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Configure or copy org object | MM consultant | `SPRO`, `SM30`, `SM34`, `EC02` | – | Customizing entries |
| 2 | Record and release | MM consultant / lead | `SE10`, `SE09` | – | Request, export log |
| 3 | Copy to unit-test client | MM consultant | `SCC1` (log `SCC3`) | – | Copy log |
| 4 | Build reusable template | MM consultant | `SCPR3`, activate `SCPR20` (log `SCPR20PR`) | – | BC Set, new request |
| 5 | Import and compare | Basis / MM consultant | `STMS`, `SCU0`, `SCMP` | – | Import log RC 0/4, comparison list |
| 6 | Mass change materials | Authorised key user | `MM17` or `MASS` | – | Log, change documents (`MM04`) |
| 7 | Mass change POs / info records | Authorised key user | `MEMASSPO`, `MEMASSIN` | – | Log, PO header changes in `ME23N` |

### Configuration that drives it
| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Client role and change option | `SCC4` (`T000-CCCORACTIV`, `CCNOCLIIND`) | Whether a client records, allows or blocks changes |
| Transport routes | `STMS` | DEV to QAS to PRD path |
| RFC destination | `SM59` | Cross-system comparison with `SCU0`/`SCMP` |
| Table authorization and logging | `S_TABU_DIS` / `S_TABU_NAM` (`TDDAT`); `DD09L-PROTOKOLL` | Who may maintain; changes logged to `DBTABLOG` (read in `SCU3`) |
| Copy plant | SPRO: Enterprise Structure > Definition > Logistics - General > Define, copy, delete, check plant (`EC02`) | Plant-dependent entries copied from reference plant |

### Example: ABC Manufacturing
1. Distribution plant 1100 Chennai opens on 1 April. In DEV/100: `EC02` copies plant 1000 to 1100, then `OX10` name "Chennai DC", `OX18` assign to company code 1000, `OX09` check RM01/FG01, remove production-only settings.
2. New purchasing group 003 "Steel buyer Chennai" via `OME4` / `SM30` `T024`. All in `DEVK900123`; `SCC1` copies it with subtasks to client 110; BC Set `ZMM_DC_TEMPLATE` saved for future DCs; `SCU0` DEV/100 vs QAS/300 shows identical.
3. Key user backs up `EKKO` and `MARC` via `SE16N`, then `MEMASSPO` changes `EKKO-EKGRP` 001 to 003 for 312 open POs of vendor 300000 (sample PO 4500000101).
4. `MM17` sets `MARC-DISPO` = 101 for 2,300 materials in plant 1100 (sample RAW001), in background.
5. Logs: 312 POs and 2,300 MARC changes, 0 errors; release status and supplier output unchanged. No FI document: purchasing group and MRP controller are not posting-relevant.

### Memory trick
**T-C-B-C / M-M-M**: Transport (`SE10`), Client copy (`SCC1`), BC Set (`SCPR3`/`SCPR20`), Compare (`SCU0`/`SCMP`); data half `MASS`, `MM17`, `MEMASSPO`. "SCC1 stays at home (same system), STMS travels (between systems), BC Sets are suitcases you can open anywhere." Data run: Scope, Backup, Dry run, Sign-off, Run, Reconcile.

### What a 5-year consultant knows
- Never configure directly in QAS/PRD ("client not modifiable" is correct behaviour) and never use `SE16N` edit mode on customizing; emergency fixes go through DEV and are retrofitted.
- `SCC1` overwrites target entries with the same key: copy requests in chronological order, always test run first, and tick "Including Request Subtasks" or nothing is copied. Never copy from a test client into the golden client.
- Release strategies are customizing, but depend on classification data (class, characteristics, values): verify them explicitly in QAS and PRD; it is a classic cutover checklist item.
- A PO mass change is a real PO change: it can reset release if the field is a strategy characteristic (re-release with `ME28`), trigger change output to suppliers, or be rejected after follow-on documents. Run after hours to avoid locked records, then re-run only failed records.
- Valuation-relevant fields (price control, valuation class, standard price in `MBEW`) are not a "simple mass change"; info record prices are conditions (`MEK2` or migration objects), not `MEMASSIN` fields.
- S/4HANA: suppliers are BPs, so `XK99` is not the route (use Migration Cockpit, MDG mass processing or BP APIs). Public Cloud has no `SPRO`, `SM30`, `SCC1` or `STMS`: configuration is via SSCUIs in "Manage Your Solution".

**Key tables:** `T024`, `T000`, `DD02L`, `DD09L`, `TDDAT`, `TVDIR`, `E070`, `E071`, `E071K`, `DBTABLOG`, `MARA`, `MARC`, `EKKO`, `EKPO`, `EINE`, `CDHDR`, `CDPOS`

---

## 36. LSMW and Data Migration

> **In one line:** On go-live day SAP must already know every active material, supplier, price, open PO and kilogram of stock, so we extract, cleanse, map, load with the Migration Cockpit (LSMW only by documented exception) and reconcile to the rupee.

**Why it matters:** Every P2P step depends on migrated data: a PR needs the material, source determination needs info records, a GR needs the open PO, an issue needs stock. Dirty, unmapped or out-of-sequence data causes load failures, duplicate suppliers and opening balances that finance cannot sign off.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| Migration Cockpit vs LSMW | Cockpit is SAP-recommended in S/4HANA: pre-built objects, value mapping, simulation, logs (`LTMC` in older releases, Fiori "Migrate Your Data" from 2020). LSMW still exists on-premise but is not recommended (SAP Note 2287723); none in Public Cloud | Cockpit for all objects; one LSMW recording for a Z-field |
| LSMW import methods | Standard batch/direct input (e.g. `RMDATIND`), batch input recording (replays a transaction), BAPI (e.g. `BAPI_MATERIAL_SAVEDATA`), IDoc (e.g. `MATMAS`) | Recording of `MM01` for ROH |
| Batch input vs direct input | Batch input "types" into screens with all checks, queued as a session in `SM35`; direct input writes without screens (faster) | Session `ZMAT_RAW_01` |
| Mapping and conversion rules | Source to target field: move, constant, fixed value, translation, ABAP routine | KGS to KG, PUN to 1000 |
| Cockpit data approaches | File template (small/medium), staging tables (large, ETL fills them), direct transfer (from SAP ERP via RFC). `LTMOM` extends objects | `ZZ_STORAGE_TEMP` added to Product |
| Load sequence | Supplier, Product, Info record, Source list, Open PO, Stock 561. Object N+1 starts only when N has zero open errors | Info record fails if supplier not in purch. org 1000 |
| Migration strategy rules | Open POs with open quantity only, new SAP numbers + legacy reference, no closed-PO history, inactive data excluded, stock at legacy value | Legacy ref "LP-7781" |
| Mock load and reconciliation | Full timed rehearsal with production-like data; prove counts, quantities and values match per plant and valuation class | 3 mock loads before cutover |

### Process flow
```mermaid
flowchart TD
  A["Strategy, object list, owners"] --> B["Templates and mapping rules"]
  B --> C["Extract and cleanse legacy data"]
  C --> D{"Tool per object"}
  D -->|"Default"| E["Cockpit: Upload, Prepare, Mapping"]
  E --> F["Simulate, then Migrate"]
  D -->|"Documented exception"| G["LSMW: map, read, convert"]
  G --> H["Batch input session - SM35"]
  F --> I["Mock loads 1 to 3, reconcile"]
  H --> I
  I --> J["Cutover: freeze legacy, PRD load"]
  J --> K["Reconcile, sign-off, go-live"]
```
*Migration flow: Migration Cockpit by default, LSMW only for documented exceptions.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Define strategy, object list, mapping workbook | Migration lead, MM consultant, data owners | – | – | Strategy, field mapping sheet |
| 2 | Create project, select objects, extend if needed | Migration team | `LTMC` (older), `LTMOM` | Migrate Your Data – Migration Cockpit | Project `ZABC_MIG_2026` |
| 3 | Upload, Prepare, confirm mapping tasks, Simulate, Migrate | Migration team | `LTMC` (older) | Migrate Your Data – Migration Cockpit | Messages log per instance |
| 4 | LSMW exception: object attributes and recording to field mapping | MM consultant | `LSMW` | – | Project `ZABC_MIG` / `MM` / `MAT_RAW` |
| 5 | LSMW: specify/assign files, read, convert, create and run session | Migration team | `LSMW`, `SM35` | – | Session log, master records |
| 6 | Open periods for stock load | MM / Finance | `MMPV`, `OB52` | – | Period open for load date |
| 7 | Reconcile | Consultant, business, FI | `SE16N`, `MB52`, `MMBE`, `ME2N`, `FAGLB03` | – | Signed reconciliation |

### Configuration that drives it
Neither tool is configured in SPRO; these are the decisive settings around the load.

| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| LSMW import method | `LSMW` > Maintain Object Attributes | Recording, standard program, BAPI or IDoc |
| Fixed values and translations | `LSMW` step 6 | Reusable legacy-to-SAP code tables (`ZPLANT`: PUN to 1000) |
| Migration object model | `LTMOM` | Extra fields, rules, custom objects |
| Initial stock offset account | `OBYC` GBB / BSA | Offset G/L for movement type `561` |
| Posting periods | `MMPV` / `OB52` | Load date period must be open (else `M7 053`) |
| Prerequisite config | Number ranges, BP/CVI, valuation, output suppression | Migrated POs not re-sent to suppliers |

### Example: ABC Manufacturing
1. Go-live 1 April (FY start, V3); cutover 31 March. Scope: 18,000 products, 2,400 suppliers, 900 open POs, stock INR 4.2 crore.
2. Cockpit project `ZABC_MIG_2026`: Supplier template loaded (BP 300000 Steel Suppliers Ltd. after merging duplicates), then Product (RAW001, ROH, KG, valuation class 3000).
3. Info record RAW001 / 300000 / purch. org 1000 at INR 65 per KG from 1 April; open PO 4500000101 with 2,000 KG open, legacy ref "LP-7781".
4. Material inventory balance posted 31 March with `561`: material document 5000000101, 10,000 KG RAW001 in plant 1000 / RM01 at INR 65.

| Dr/Cr | G/L | Amount INR |
|-------|-----|-----------|
| Dr | 13100000 Inventory RM (BSX) | 6,50,000 |
| Cr | Initial-entry offset account (GBB / BSA) | 6,50,000 |

5. FI loads legacy balances against the same offset account, which must net to zero; a residual is the first reconciliation alarm.

### Memory trick
**"Describe, map, read, load"**: the LSMW step list O-S-S-S-F, F-A, R-D-C-D, C-R = Object attributes, Source structures, Source fields, Structure relations, Field mapping; Files specify, Assign; Read, Display, Convert, Display; Create session, Run session. Cockpit: Upload, Prepare, Mapping, Simulate, Migrate. LSMW is a skilled typist; the Cockpit is a moving company with standard boxes.

### What a 5-year consultant knows
- Recordings replay one fixed screen sequence: `00 349` (field does not exist on the screen) and `00 344` (no batch input data for screen) appear when views or popups differ by record. Debug the first records in `SM35` foreground mode, then switch to background.
- Read count must equal the file count: shifted columns mean wrong delimiter or field order in the source fields.
- In S/4HANA suppliers must be created as Business Partners, so legacy LSMW vendor programs no longer fit; material numbers can be 40 characters.
- Stock loads fail with `M7 053` if `MMPV`/`OB52` are not open for the load date. Value mismatches usually come from standard prices or valuation classes not refreshed in the product file; reconcile value per valuation class after every mock.
- Agree with FI how partially received or invoiced POs are migrated to avoid double GR/IR or AP liabilities, and load POs so they need no re-approval.
- Tools never write tables directly: they fill an interface (recording field, `BMMH1`, `BAPI_MARC`). For BAPIs each field needs its flag in the twin X structure (`BAPI_MARCX`), or the call succeeds with the field empty. Fix only failed instances and reuse confirmed value mappings between mock loads.

**Key tables:** `MARA`, `MAKT`, `MARC`, `MBEW`, `BUT000`, `CVI_VEND_LINK`, `LFA1`, `LFB1`, `LFM1`, `EINA`, `EINE`, `KONP`, `EKKO`, `EKPO`, `EKET`, `MATDOC`, `T134`, `T130F`, `NRIV`, `MARV`, `T001B`

---

## 37. Consultant Playbook

> **In one line:** A consultant turns "we need two approvals above 5 lakh" into a configured, tested, documented and supported SAP solution, using SAP Activate, standard first, config second, code last.

**Why it matters:** Knowing T-codes makes a good key user; delivering scope on time with controlled risk makes a consultant. This is the "how" of the job, from the first fit-to-standard workshop to the 2 a.m. production ticket, and most SIT defects are integration defects that only a consultant with FI, CO, SD, PP and QM awareness catches.

### Key concepts to remember
| Concept | What it means | Example |
|---------|---------------|---------|
| SAP Activate | S/4HANA methodology: Discover, Prepare, Explore, Realize, Deploy, Run, with quality gates. Replaced ASAP (Project Preparation, Business Blueprint, Realization, Final Preparation, Go-Live and Support) | Starts from a pre-configured best-practice system |
| Fit-to-standard | Demo the standard process in the system, business confirms fit or logs gaps; always ask "why?" behind a requirement | "Custom approval screen" becomes release strategy above INR 5 lakh |
| Scope item and BPML | Scope item = pre-packaged best-practice process with flow and test script. BPML = L1 to L4 process list | L1 Procure to Pay, L4 Create PO with reference to PR |
| Fit / gap and RICEFW | Gap types: Reports, Interfaces, Conversions, Enhancements, Forms, Workflows. Push back: standard, process change, config, key-user extension, development last | MM-002 PO form = F; MM-006 BAdI check = E |
| FS vs TS | Functional spec (what, by consultant: tables, fields, logic, authorization, tests) vs technical spec (how, by developer) | Open PO ageing report on `EKKO`/`EKPO`/`EKET`/`EKBE` |
| Test levels | Unit, string, SIT (cross-module, QAS), UAT (business sign-off), regression, performance | 62 MM SIT scripts |
| Cutover and what is not transported | Master data, condition records, some number range statuses, user data, period opening and jobs must be manual or load steps | `MMPV`/`OB52` at T-1, jobs at T-0 |
| Hypercare, SLA, RCA | Intensive support 4 to 8 weeks; priorities P1 to P4 with response and resolution targets; RCA with 5 Whys for repeat issues | P1: no GR in any plant, 4-hour resolution |

### Process flow
```mermaid
flowchart LR
  A["Discover: business case, scope outline"] --> B["Prepare: plan, standards, starter system"]
  B --> C["Explore: workshops, fit-gap, RICEFW list, delta design"]
  C --> D["Realize: config docs, FS, unit test, SIT, UAT, mock loads"]
  D --> E["Deploy: training, cutover, go or no-go"]
  E --> F["Run: hypercare, RCA, handover"]
  C -.->|"Quality gate"| D
  D -.->|"Quality gate"| E
```
*SAP Activate phases with the MM consultant's deliverables in each.*

### Steps and T-codes
| # | Step | Who | T-code (SAP GUI) | Fiori app | Result / document |
|---|------|-----|------------------|-----------|-------------------|
| 1 | Fit-to-standard workshop, minutes within 24 hours | MM consultant, process owner, key users | Sandbox / starter system | – | Minutes, backlog, fit-gap list with RICEFW IDs |
| 2 | Configure and document each item | MM consultant | `SPRO` (e.g. `CT04`, `CL02` for release) | – | Config document, request (e.g. `DEVK900210`) |
| 3 | Write FS for gaps | MM consultant | `SE16N` for data analysis | – | FS signed by process owner and development lead |
| 4 | Unit, SIT, UAT | Consultants, key users | `ME51N`, `ME21N`, `ME29N`, `MIGO`, `MIRO` | Manage Purchase Orders | Test evidence, defects |
| 5 | Transports and compare | MM consultant, Basis | `SE10`, `STMS`, `SCU0` | – | Import logs RC 0/4 |
| 6 | Cutover tasks | MM, Migration, Basis, FI | `MMPV`, `MMRV`, `OB52`, `SM37` | – | Signed cutover checklist |
| 7 | Hypercare and support | MM support | `SU53`, `SM37`, `OMWB`, `MMBE` | – | Tickets, RCAs, handover |

### Configuration that drives it
The playbook is about controlling configuration, so these are the controls every MM consultant applies.

| Setting | T-code / SPRO (short) | What it controls |
|---------|----------------------|------------------|
| Config document per item | Config ID, backlog ID, SPRO path, values, dependencies, transport, unit test ID | Traceability from requirement to transport |
| Transport strategy | `SE10` / `STMS` | One logical change per request, named "MM: CR-0457 ...", tracker with dependencies, CAB before PRD, freeze before cutover |
| Release strategy example | SPRO: MM > Purchasing > Purchase Order > Release Procedure for Purchase Orders | Release group 01, codes P1/P2, strategies S1/S2 on total net value |
| Roles and release codes | `PFCG` (`M_EINK_FRG`, `M_BEST_EKO`, `M_BEST_WRK`) | Who can buy, release, see which org units |
| Periodic jobs | `SM37` (`MMPV` and other designed jobs) | Production keeps posting after go-live |
| Account determination | `OBYC`, simulate in `OMWB` | Every valuation class has BSX and related G/L entries |

### Example: ABC Manufacturing
1. S/4HANA for company codes 1000 and 2000, go-live 1 April (FY start, V3): 14 fit-to-standard workshops, 9 RICEFW gaps (2 forms, 3 reports, 1 interface, 2 enhancements, 1 workflow), 62 SIT scripts, 6 weeks hypercare.
2. UAT: PR 10000010 (`ME51N`) for RAW001 10,000 KG, plant 1000; buyer 001 creates PO 4500000101 (`ME21N`) for vendor 300000 at INR 65/KG = INR 6,50,000.
3. Value above INR 5 lakh: purchase manager (P1) and plant head (P2) release in `ME29N`; custom PO form emailed to the supplier.
4. GR `MIGO` `101` to RM01, material document 5000000101; invoice `MIRO` 5105600101.

| Event | Dr | Cr | INR |
|-------|----|----|-----|
| GR | 13100000 Inventory RM | 21100000 GR/IR | 6,50,000 |
| Invoice | 21100000 GR/IR | 21000000 Vendor reconciliation (300000) | 6,50,000 |

5. Validation: release log shows P1 and P2, GR/IR balance zero for the PO, open PO report drops the PO after full GR.

### Memory trick
**D-P-E-R-D-R**: "Don't Panic, Everyone Really Does Recover" = Discover, Prepare, Explore, Realize, Deploy, Run. RICEFW: "Real Indian Cooks Eat Fresh Wheat" = Reports, Interfaces, Conversions, Enhancements, Forms, Workflows. "Standard first, config second, code last." A project is a house from a catalogue: Explore walks the show home, Realize builds, Deploy moves in, Run is maintenance.

### What a 5-year consultant knows
- Every gap costs build, test and upgrade effort for years: offer standard alternatives first, and document every decision and who made it. S/4HANA projects "keep the core clean"; Public Cloud has no `SPRO` (SSCUI only) and strict fit-to-standard.
- Release strategies depend on classification data, so verify them in PRD at cutover with a release simulation.
- Classic production errors: `M7 053` period not open (`MMPV` job missing from cutover job list), `M8 147` account determination missing for a new valuation class (fix `OBYC` with FI approval), `M7 021` stock deficit (post the pending GR; never allow negative stock as a fix), release code missing after a job change (`SU53`, `PFCG`).
- Emergency fixes are made in DEV and transported via emergency CAB, never directly in PRD.
- Good defects carry steps, expected vs actual, test data, message number, system/client and the fix transport. Hypercare exits when no P1/P2 is open, tickets trend down and the first month-end closes.
- Deliverables you own: workshop minutes, fit-gap list, delta design, config documents and transport tracker, FS, test evidence, migration mapping and reconciliation, training material, MM cutover tasks, RCAs and handover documents.

**Key tables:** `EKKO`, `EKPO`, `EKET`, `EKBE`

---

## Appendix A. Movement types every consultant knows by heart

**Memory trick: "1 in, 2 out, 3 move, 5 scrap/initial; add one to undo"**: `1xx` receipts, `2xx` issues, `3xx` transfers, `5xx` scrap, initial entry and receipts without reference. The reversal is the next number (`101` → `102`).

| Mvt | Meaning | Stock effect | Accounting (OBYC key) |
|---|---|---|---|
| `101` | GR for PO / production order | + unrestricted, QI or blocked | Dr BSX / Cr WRX |
| `102` | Reversal of `101` | − same stock | Reverse of `101` |
| `103` / `105` | GR into GR-blocked stock / release from it | `103` not valuated; `105` adds valuated stock | None at `103`; at `105` like `101` |
| `122` | Return delivery to vendor (refers to the GR) | − stock | Dr WRX / Cr BSX |
| `161` | GR for a returns PO item | − stock | Dr WRX / Cr BSX |
| `201` | GI to cost center | − unrestricted | Dr GBB-VBR (+ cost center) / Cr BSX |
| `261` | GI to order (production, maintenance) | − unrestricted | Dr GBB-VBR (+ order) / Cr BSX |
| `301` | Plant to plant, one step | − issuing, + receiving plant | BSX both plants; AUM if prices differ |
| `303` / `305` | Plant to plant, two steps | `303` to transit, `305` into receiving plant | Valuated at `303` (plant-level valuation) |
| `309` | Material to material | − material A, + material B | BSX both; AUM for price difference |
| `311` | Storage location to storage location, one step | `RM01` → `SP01` | None (same valuation area) |
| `313` / `315` | Storage location transfer, two steps | `313` to transit, `315` receive | None |
| `321` | Quality inspection → unrestricted | Stock type change | None |
| `343` / `344` | Blocked → unrestricted / unrestricted → blocked | Stock type change | None |
| `351` | GI for STO without delivery | − issuing plant, + stock in transit | Valuated in issuing plant |
| `411 K` | Vendor consignment → own stock | − special stock, + own | Dr BSX / Cr KON |
| `501` | GR without PO | + stock | Dr BSX / Cr GBB-ZOB |
| `541` | Transfer to subcontractor | own → special stock `O` | None (still own stock) |
| `543` | Consumption of components at subcontractor | − special stock `O` | Dr GBB-VBO / Cr BSX |
| `551` | Scrapping from unrestricted (`553` QI, `555` blocked) | − stock | Dr GBB-VNG / Cr BSX |
| `561` | Initial entry of stock balances (`563` QI, `565` blocked) | + stock | Dr BSX / Cr GBB-BSA |
| `601` | GI for SD delivery | − stock | Dr GBB-VAX/VAY (COGS) / Cr BSX |
| `641` | GI for STO with delivery | − issuing plant, + stock in transit | Valuated in issuing plant |

## Appendix B. Account determination keys (OBYC)

| Key | Meaning | Typical trigger | Account type | Modifier |
|---|---|---|---|---|
| `BSX` | Inventory posting | Every movement that changes valuated stock value | Balance sheet, automatic posting only | None |
| `WRX` | GR/IR clearing | GR against PO (credit), invoice against PO (debit) | Balance sheet, open item | Normally none |
| `GBB` | Offsetting entry for inventory posting | Consumption, scrap, initial entry, inventory differences, GR without PO | P&amp;L or balance sheet by modifier | `VBR`, `VAX`, `VAY`, `VNG`, `VQP`, `BSA`, `INV`, `ZOB`, `ZOF`, `AUF`, `VBO` and others |
| `PRD` | Price differences | S-price material: PO/invoice value differs from standard | P&amp;L | Blank (PO/invoice), `PRF` production, `PRA` goods issues |
| `KDM` | Exchange rate differences | Rate at invoice differs from rate at GR (stock material) | P&amp;L | None |
| `UMB` | Revaluation gain/loss | Standard price change in a previous period | P&amp;L | None |
| `AUM` | Stock transfer expense/revenue | Transfer between valuation areas with different prices | P&amp;L | None |
| `KON` | Consignment / pipeline payables | Withdrawal from vendor consignment or pipeline | Balance sheet | Blank consignment, `PIP` pipeline |
| `AKO` | Consignment price difference | Consignment price differs from own valuation price | P&amp;L | None |
| `FRL` | External activity (subcontracting) | GR of subcontracted material: processing fee | P&amp;L | None |
| `BSV` / `FRE` | Change in stock / purchase freight | Purchase account management only | P&amp;L | None |

**Example (YCOA, grouping code `0001`, valuation class `3000`):** BSX → `13100000` Inventory RM; WRX → `21100000` GR/IR; GBB-VBR → `51100000` Consumption RM; GBB-VNG → `52000000` Scrap; GBB-INV → `53100000` Inventory differences; PRD → `52500000` Price differences. (Example G/L numbers.)

---

## Appendix C. T-code index by topic

SAP GUI transaction codes named in each topic's steps and configuration tables.

| Topic | T-codes |
|---|---|
| [1. S/4HANA & Fiori Navigation Basics](#1-s4hana--fiori-navigation-basics) | `OME4` `SE10` `SCC1` `ME21N` `STMS` `PFCG` `SCC4` `SE09` `SE01` `FLPD_CUST` |
| [2. Enterprise Structure](#2-enterprise-structure) | `OX02` `EC01` `OKKP` `OX14` `OX10` `EC02` `OX09` `OX08` `OME4` `OX18` `OX01` `OX17` `OMSY` `MMPV` `MMRV` `MM01` `ME21N` `MIGO` |
| [3. Procure-to-Pay (P2P) Cycle](#3-procure-to-pay-p2p-cycle) | `ME51N` `MD01N` `ME54N` `ME55` `ME41` `ME47` `ME49` `ME21N` `ME29N` `MIGO` `MIRO` `MIR7` `MR8M` `MRBR` `OMH7` `OMH6` `OMJJ` `OBYC` `OMWB` `OMR6` `FBZP` |
| [4. Material Master Data](#4-material-master-data) | `MM60` `MM03` `MM01` `MM02` `MM50` `MMSC` `MM17` `MM06` `MM04` `ME11` `OMS2` `MMNR` `OMS9` `OMSR` `OMS3` `OMSK` `OMSF` `OMS4` `OBYC` |
| [5. Vendor Master (Business Partner)](#5-vendor-master-business-partner) | `ME11` `ME01` `ME21N` `BUCF` `OBD3` `XKN1` `OBAS` `OBB8` |
| [6. Info Record, Source List and Quota Arrangement](#6-info-record-source-list-and-quota-arrangement) | `ME41` `ME47` `ME49` `ME11` `ME12` `ME13` `ME15` `ME01` `ME05` `MEQ1` `MEQ3` `MD01N` `MD03` `ME59N` `ME57` `ME06` `ME1M` `ME1P` `M/06` `M/07` `M/08` |
| [7. Purchase Requisition](#7-purchase-requisition) | `MD01N` `MD04` `ME51N` `ME52N` `ME53N` `ME54N` `ME55` `ME56` `ME57` `ME41` `ME21N` `ME59N` `ME5A` `ME5K` `ME5J` `OMH7` `OME9` |
| [8. RFQ and Quotation](#8-rfq-and-quotation) | `ME51N` `ME41` `ME42` `ME43` `ME45` `ME9A` `ME47` `ME48` `ME49` `ME21N` `ME31K` `OMH6` `MN01` `M/08` `M/06` |
| [9. Purchase Order](#9-purchase-order) | `ME57` `ME56` `ME21N` `ME59N` `ME29N` `ME28` `ME9F` `ME22N` `ME23N` `MIGO` `MIRO` `ME2N` `ME2M` `ME2L` `ME2K` `ME2C` `ME80FN` `OMH6` `OME9` |
| [10. Outline Agreements (Contracts and Scheduling Agreements)](#10-outline-agreements-contracts-and-scheduling-agreements) | `ME31K` `ME32K` `ME33K` `ME35K` `ME35L` `ME21N` `ME59N` `ME31L` `ME32L` `ME33L` `ME01` `MD01N` `ME38` `ME39` `ME84` `ME9E` `MIGO` `MIRO` `MRRL` `ME3N` `ME3L` `ME3M` `ME80AN` `OMH6` `OMGS` |
| [11. Release Strategy Procedure](#11-release-strategy-procedure) | `ME21N` `ME51N` `ME29N` `ME28` `ME54N` `ME55` `ME35K` `ME35L` `ME22N` `SU53` `CT04` `CL02` `OMGS` `OMGQ` `PFCG` |
| [12. MRP / Consumption-Based Planning](#12-mrp--consumption-based-planning) | `MM02` `MD61` `MD01N` `MD03` `MD02` `MD04` `MD07` `MD14` `MD15` `ME57` `ME59N` `ME21N` `MIGO` `OMDU` `OPPQ` `OMDQ` `OMI4` `OMD0` `OPPR` |
| [13. Automatic PO Creation](#13-automatic-po-creation) | `MM02` `FLVN01` `ME11` `ME12` `ME01` `MD01N` `ME51N` `ME57` `ME56` `ME54N` `ME55` `ME59N` `SM36` `SM37` `ME2N` `ME5A` `OMEU` `OMH6` `SE93` |
| [14. Output Determination](#14-output-determination) | `MN04` `MN05` `MN06` `ME21N` `ME29N` `ME9F` `ME22N` `SOST` `SP01` `ME23N` `NACE` `SFP` |
| [15. Scales in Conditions](#15-scales-in-conditions) | `ME41` `ME47` `ME11` `ME12` `ME13` `MEK1` `MEK2` `MEK3` `ME31K` `ME32K` `ME21N` `ME22N` `MIGO` `MIRO` `M/06` `M/07` `M/08` `MM02` |
| [16. Pricing Procedure (Calculation Schema)](#16-pricing-procedure-calculation-schema) | `FLVN01` `ME11` `ME12` `MEK1` `MEK2` `MEK3` `ME21N` `MIGO` `MIRO` `M/03` `M/07` `M/06` `M/08` `OMFO` `OBYC` |
| [17. Material Valuation and Price Control](#17-material-valuation-and-price-control) | `MM01` `MM02` `CK11N` `CK24` `MIGO` `MIRO` `MR21` `MR22` `CKMLCP` `CKM3` `MB5L` `OX14` `OMS2` `OMSK` `OMWM` `OMWD` `OBYC` `OMWB` `OMX1` `OMC0` |
| [18. Inventory Management and Goods Movements](#18-inventory-management-and-goods-movements) | `MIGO` `QA11` `MMBE` `MB52` `MB51` `MB5B` `MB5L` `OMJJ` `OMWN` `OBYC` `OMC0` `OMJ1` `OMBS` `OMCQ` `OMBT` |
| [19. Physical Inventory](#19-physical-inventory) | `MI01` `MI31` `MICN` `MI21` `MI04` `MI05` `MI20` `MI11` `MI07` `MI24` `MI22` `MB51` `OMBS` `OMCO` `OMBT` `OBYC` |
| [20. Logistics Invoice Verification](#20-logistics-invoice-verification) | `MIR7` `MIRO` `ME23N` `MRBR` `MRRL` `MR8M` `MR11` `OMR6` `OBYC` `OB27` |
| [21. Stock Transfer and Stock Transport Orders](#21-stock-transfer-and-stock-transport-orders) | `MIGO` `MD04` `ME21N` `ME59N` `VL10B` `VL02N` `VF01` `MIRO` `OVL2` `VTFL` `VKOA` `VK11` `OBYC` |
| [22. Subcontracting](#22-subcontracting) | `MD01N` `MD04` `ME21N` `ME2O` `MIGO` `MIGO_GS` `MIRO` `MBLB` `OMWN` `OBYC` `OMD9` |
| [23. Vendor Consignment](#23-vendor-consignment) | `ME11` `ME21N` `MIGO` `MRKO` `MB54` `MMBE` `MI01` `MI04` `MI07` `OBYC` `OMJJ` `OPPQ` |
| [24. Pipeline Procurement](#24-pipeline-procurement) | `MM01` `ME11` `MIGO` `MB51` `MRKO` `SM36` `OMS2` `OMSK` `OBYC` `OMJJ` |
| [25. Service Procurement](#25-service-procurement) | `AC01` `ME51N` `ME54N` `ME21N` `ME29N` `ML81N` `ML85` `MIRO` `MIR7` `ME2S` `OME9` `OBYC` `OMSK` `CT04` `CL02` `OMS2` |
| [26. Third-Party Process (MM-SD)](#26-third-party-process-mm-sd) | `VA01` `ME53N` `ME5A` `ME57` `ME54N` `ME21N` `ME59N` `MIGO` `MIRO` `VF01` `VF04` `VOV7` `VOV4` `VOV6` `VOV5` `OME9` `VTFA` `VOFA` `VKOA` `OBYC` |
| [27. Split Valuation](#27-split-valuation) | `MM02` `MM01` `MD01N` `MD04` `ME51N` `ME21N` `MIGO` `MIRO` `MMBE` `MB52` `MB5L` `MR21` `CKM3` `CKMLCP` `OX14` `OMWC` `OMSK` `OBYC` |
| [28. Return Purchase Order](#28-return-purchase-order) | `QA11` `MIGO` `ME21N` `VL10B` `VL02N` `MIRO` `ME23N` `MB51` `MB5S` `FBL1N` `OMJJ` `OMBS` `OBYC` |
| [29. Account Determination (MM-FI)](#29-account-determination-mm-fi) | `FS00` `OMSK` `OMWD` `OMWN` `OBYC` `OMWB` `MIGO` `MIRO` `FB03` `MB5L` `MB5S` `MR11` `OX14` `OMWM` `OMS2` `OME9` |
| [30. Reservation and Scrapping](#30-reservation-and-scrapping) | `MB21` `MB22` `MB23` `MD01N` `MD04` `MB24` `MB25` `MIGO` `QA11` `MB51` `KSB1` `MBVR` `OMJJ` `OMBS` `OMWN` `OBYC` `OKB9` |
| [31. Freight Charges in PO](#31-freight-charges-in-po) | `ME11` `MEK1` `ME21N` `MIGO` `MIRO` `MRBR` `FAGLL03` `M/06` `M/08` `OBYC` `OMR6` |
| [32. Batch Management](#32-batch-management) | `MM02` `ME21N` `MIGO` `QA11` `MSC2N` `MB5M` `MB56` `BMBC` `OMCT` `OMAD` `CT04` `CL02` `MBC1` `CU70` |
| [33. Period-End Closing and MM Reports](#33-period-end-closing-and-mm-reports) | `OB52` `MMPV` `MMRV` `MR11` `MR11SHOW` `MB5B` `MB5L` `MB5S` `MB5T` `ME2N` `MB52` `CKMLCP` `OMSY` `OBBP` `OB29` `OB37` `OBYC` `FS00` |
| [34. Important SAP MM Tables](#34-important-sap-mm-tables) | `ME51N` `ME21N` `ME22N` `MIGO` `MIRO` `SE11` `SE16N` `SE16H` `SQVI` `SU53` |
| [35. Bulk Configuration and Mass Maintenance](#35-bulk-configuration-and-mass-maintenance) | `SM30` `SM34` `EC02` `SE10` `SE09` `SCC1` `SCC3` `SCPR3` `SCPR20` `SCPR20PR` `STMS` `SCU0` `SCMP` `MM17` `MASS` `MEMASSPO` `MEMASSIN` `SCC4` `SM59` |
| [36. LSMW and Data Migration](#36-lsmw-and-data-migration) | `LTMC` `LTMOM` `LSMW` `SM35` `MMPV` `OB52` `SE16N` `MB52` `MMBE` `ME2N` `FAGLB03` `OBYC` |
| [37. Consultant Playbook](#37-consultant-playbook) | `CT04` `CL02` `SE16N` `ME51N` `ME21N` `ME29N` `MIGO` `MIRO` `SE10` `STMS` `SCU0` `MMPV` `MMRV` `OB52` `SM37` `SU53` `OMWB` `MMBE` `PFCG` `OBYC` |

---

## Appendix D. All memory tricks on one page

| Topic | Memory trick |
|---|---|
| 1. S/4HANA & Fiori Navigation Basics | **D-Q-P and "N-ew, O-ther"**: Landscape = Develop, Question (test), Produce. `/n` = New in the same window (old work gone), `/o` = Other window (old work kept). "SE09 for coders, SE10 for configurers, STMS for movers, SCC4 for gatekeepers." Analogy: test kitchen (DEV), chef tasting (QAS), customers served (PRD); the waiter is the transport request. |
| 2. Enterprise Structure | **"Can Companies Plant Seeds Properly?"**: Client → Company code → Plant → Storage location, with Purchasing org on the side. Assignment codes: "Plant 18, Purchase 01, Purchase-Plant 17" (`OX18` plant → CC, `OX01` purch. org → CC, `OX17` purch. org → plant). |
| 3. Procure-to-Pay (P2P) Cycle | **P-R-Q-O-G-I-P ("Please Reply Quickly, Order Goods, Invoice, Pay")**: PR, RFQ, Quotation, Order, Goods receipt, Invoice, Payment. "Money moves only when goods or paper move": GR moves goods (BSX/WRX), invoice moves paper (WRX/vendor), payment moves money. |
| 4. Material Master Data | **B-P-M-S-A ("Basic People Make Smart Accounts")**: views in creation order: Basic, Purchasing, MRP, Storage, Accounting. "Type decides views, Sector decides screens, Selection decides fields, Class decides accounts" (`OMS2`, `OMS3`, `OMS9`, `OMSK`). Analogy: a passport, with one first page, visa pages per country (plant) and a tax stamp (accounting view). |
| 5. Vendor Master (Business Partner) | **G-F-P and "0-0-1"**: General, Finance, Purchasing. Role 000000 first, then FLVN00 (zero = money), then FLVN01 (one = order). "Grouping gives the BP number; account group gives the vendor rules; CVI glues them with Same No." |
| 6. Info Record, Source List and Quota Arrangement | **Q-S-O-I ("Queen Sees Old Invoices")**: Quota, Source list, Outline agreement, Info record: the order of source determination. T-code trick: `ME1x` = info record, `ME0x` = source list, `MEQx` = quota. |
| 7. Purchase Requisition | **C-R-A-C**: Create, Release, Assign, Convert. T-code staircase: `ME51N` create, `52N` change, `53N` display, `54N` release one, `55` release many, `56` assign source, `57` assign and process, `5A` list. "PR is the wish, PO is the promise." |
| 8. RFQ and Quotation | **41 · 47 · 49 = Ask · Answer · Analyse**: `ME41` asks, `ME47` stores the answer, `ME49` picks the best; `ME48` just looks. "Same document, two lives: born as RFQ, grows up as quotation." |
| 9. Purchase Order | **D-N-S-I-A-T ("Don't Number Screens In A Test")**: Document type, Number range, Screen layout, Item category, Account assignment, Tolerance. Also: `ME21N-22N-23N` = create-change-display; `ME2N-2M-2L` = Number, Material, Lieferant (supplier). |
| 10. Outline Agreements (Contracts and Scheduling Agreements) | **K-L-38-84**: K = Kontrakt (`ME31K`), L = Lieferplan (`ME31L`), 38 = schedule lines, 84 = releases. Contract = a gym membership (agreed rate, but you book each session with a release order); SA = a milk subscription (arrives per timetable, no order each time). |
| 11. Release Strategy Procedure | **C-C-G-C-I-S** ("Clever Consultants Get Clean Implementations Smoothly"): Characteristic (`CT04`) → Class (`CL02`) → Group → Code → Indicator → Strategy. Also: CE**BAN** = Banf (PR), CE**KKO** = Bestellung Kopf (PO header); `OMGS` = Order, `OMGQ` = reQuisition. Analogy: a bank loan form (characteristics) on a form template (class), with a rule book (strategy) and officers' signing powers (codes). |
| 12. MRP / Consumption-Based Planning | **VB = Very Basic** (manual reorder point), **VM = Very Machine** (automatic), **PD = Plan Demand**, **ND = No Demand planning**. Lot sizes: **EX** = Exact, **FX** = Fixed, **HB** = Hochbestand (fill up to max). **MD01N runs, MD04 shows one, MD07 shows many.** Analogy: the fuel warning light: refill at the mark (reorder point) up to full (HB), reserve tank = safety stock. |
| 13. Automatic PO Creation | **R-S-M-V-L**: Released PR, Source assigned, Material flag, Vendor flag, Linked document types. All five = `ME59N` converts. "59 needs 5." Analogy: a standing order with the milk vendor: repeat item, fixed price, vendor agreed, you said "auto-deliver"; if anything is missing you phone the shop yourself (`ME57`). |
| 14. Output Determination | **T-A-T-P-R** ("Tea And Toast Please, Rahul"): Table → Access sequence → Type (`NEU`) → Procedure (`RMBEF1`) → Record (`MN04`). New framework steps: **TRC-PEF** (Type, Receiver, Channel, Printer, Email, Form). Analogy: a courier company: the rule book says who gets what, the medium is the vehicle, the form is the envelope, `SOST` is the dispatch register. |
| 15. Scales in Conditions | **B-C-D-E-F** scale bases: **B**ucks (value), **C**ount (quantity), **D**ead weight (gross), **E**xact weight (net), **F**ill volume. Scale types **A-B-C-D**: Above (base), Below (to), Choose, Divide (graduated). Base and to-scale give one price; graduated splits the quantity like income-tax slabs (electricity bill slabs). |
| 16. Pricing Procedure (Calculation Schema) | **T-A-C-S-D-R** ("Tall Ants Carry Sugar During Rain"): Table (`M/03`) → Access sequence (`M/07`) → Condition type (`M/06`) → Schema (`M/08`) → Determination (`OMFO`) → Records (`MEK1`). Build order "3-7-6-8". German roots: **PB** = Price Brutto, **RA** = Rabatt, **FR** = Fracht, **SKTO** = Skonto. Analogy: a restaurant bill template (schema) whose lines (condition types) look up menus (tables) in a set order (access sequence). |
| 17. Material Valuation and Price Control | **S Stays, V Varies**: Standard price stays fixed for the period; moving average varies with every receipt. "Standard sends the surprise to PRD; moving average swallows it into stock." Config chain "Every Material Has A Valuable Order": `OX14`, `OMS2`, `OMSK`, `OMWD`, `OBYC`. |
| 18. Inventory Management and Goods Movements | **1 in, 2 out, 3 move, 5 scrap/initial; add one to undo**: the first digit gives the family; reversal is number + 1 (`101`/`102`, `201`/`202`, `561`/`562`). Hotel analogy: `101` check-in, `201` room service billed to a department, `311` change rooms on the same floor, `301` move to the sister hotel, `551` throw out broken furniture. |
| 19. Physical Inventory | **1-4-7: Create, Count, Correct**: `MI01` create, `MI04` count, `MI07` post. `MI20` is "twenty-twenty vision" on differences. "Seven-oh-one I won (gain), seven-oh-two I threw (loss)." |
| 20. Logistics Invoice Verification | **MIRO = Match, Invoice, Release, Out-pay**: `MIR7` "seven-eleven parking lot", `MRBR` Blocked Release, `MR8M` "eight = undo", `MRRL` Receipt-Led settlement, `MR11` cleans the "eleven" GR/IR leftovers. Tolerances: "Price Police (PP), Delivery Quantity (DQ), Bits of Difference (BD)". |
| 21. Stock Transfer and Stock Transport Orders | **301 Go, 303 Go-Slow, 641 Truck, 643 Truck plus Bill**: "30x = no paper, 35x = PO no truck, 64x = PO with truck; odd 3 means another company." `311` is bedroom to kitchen, `643` is selling to your cousin's shop with a bill. |
| 22. Subcontracting | **L-O-5-4-1-3**: "Item **L**, stock **O**: send with **541**, receive **101**, components eaten by **543**." Tailor analogy: you give cloth (541), the cloth is with the tailor (O), you collect the shirt (101), the cloth is gone (543), you pay only stitching (MIRO). |
| 23. Vendor Consignment | **K-K-KON-MRKO**: item **K**, stock **K**, liability **KON**, pay by **MRKO** ("K for Konsignment: nothing to pay until you take it"). Hotel minibar: the drinks are in your room, you pay only for the ones you open, at checkout. |
| 24. Pipeline Procurement | **P-I-P-E**: **P**rice (pipeline info record), **I**ssue (201 P / 261 P), **P**ay (MRKO), **E**nd-month (periodic settlement). "Pipeline = P everywhere: special stock P, KON-PIP, info category Pipeline; no PO, no GR, just pay what flows." Home water meter: water is always there, you pay for what the meter shows. |
| 25. Service Procurement | **D-S-A-I**: **D**escribe (PO item category D), **S**heet (SES in `ML81N`), **A**ccept (automatic GR 101), **I**nvoice (`MIRO`). "Services are not received, they are accepted." D = Doing work, B = Budget only. House painter: rate per room (planned), "fix cracks up to INR 5,000" (limit), you sign his job card (acceptance), then you pay. |
| 26. Third-Party Process (MM-SD) | **TAS-CS-S1-F**: "**T**hird-party **A**lways **S**hips (TAS), **C**ustomer **S**ide (CS), item **S** with account **1**, bill on **F** = vendor's **F**acture (invoice)." Chain: BANS proposes TAS, TAS proposes CS, CS creates the PR. Like an online marketplace seller who never holds the parcel. |
| 27. Split Valuation | **A-T-C-L-A-M**: **A**ctivate, **T**ypes, **C**ategories, **L**ocal, **A**ccounts (`OMSK`/`OBYC`), **M**aterial master ("Always Type Carefully, Locals Ask More"). Category = the question ("Where from?"), type = the answer ("Domestic" / "Import"). Fruit shop: one "Mango" on the board (MRP), two crates priced differently (types), the board total is the header. |
| 28. Return Purchase Order | **2-2-4-1 "Two Too For One"**: **E**rror `102`, **R**ecent `122`, **R**ejected in block `124` ("4 = locked door"), **R**emote in time `161` (one separate order). Every reversal is the number plus one: 123, 125, 162. Online shopping: cancel a mistaken order (102), click "Return" on a parcel (122), refuse it at the door (124), arrange a pickup months later with a credit note (161). |
| 29. Account Determination (MM-FI) | **C-G-T-M-V "Can Good Teams Make Value"**: **C**hart of accounts, **G**rouping code, **T**ransaction key, **M**odifier, **V**aluation class. BSX = Balance Sheet stock, WRX = Waiting Receipt, GBB = Goes Beyond Balance sheet, PRD = PRice Difference. German modifiers: VBR = Verbrauch (consumption), VNG = Vernichtung (scrap), BSA = Bestandsaufnahme, ZOB = Zugang Ohne Bestellung. OBYC is a postal sorting office: one missing address line and the letter comes back. |
| 30. Reservation and Scrapping | **C-C-D-M-A** for `MB21` to `MB25`: **C**reate, **C**hange, **D**isplay, **M**aterial list, **A**ccount-assignment list. Scrap: `551` unrestricted, `553` QI, `555` blocked (last stop before the bin); odd posts, even reverses. Reservation = restaurant booking; scrap = throwing out spoiled food, charged to the kitchen that spoiled it. |
| 31. Freight Charges in PO | **A-B-C of Freight**: FR**A**1 "As a percent", FR**B**1 "Block amount", FR**C**1 "Count / quantity" (their calculation types are also A, B, C). "Plan it in the PO, park it in FR1 at GR, pay it in MIRO with Planned delivery costs." Like an online sofa order with a separate courier: two bills, one order, both part of the sofa's real cost. |
| 32. Batch Management | **L-N-C-S-D-T "Little Notes Can Save Damaged Trucks"**: **L**evel (`OMCT`), **N**umbering (`OMAD`), **C**lass 023, **S**helf life, **D**etermination, **T**race. `MSC1N`-`MSC4N` = create, change, display, change documents. A batch is the lot and expiry printed on a milk packet: recall that lot, not all milk. |
| 33. Period-End Closing and MM Reports | **O-P-R / M-C-G**: OMSY = Origin, MMPV = Proceed, MMRV = Rear-view mirror. GR/IR clean-up: Maintain (`MR11`), Clear (`F.13`), Group (`F.19`). MB5 family: B = Balance on a date, L = Ledger reconciliation, S = Settlement (GR/IR), T = Transit. MMPV turns the calendar page; MMRV is the eraser that may still correct yesterday's page. |
| 34. Important SAP MM Tables | **EK = Einkauf (purchasing)**: `EKKO` Kopf (header), `EKPO` Position (item), `EKET` Einteilung (schedule line), `EKBE` Bestellentwicklung (PO history), `EKKN` Kontierung (account assignment). "A-C-D goes deeper": `MARA` all, `MARC` city/plant, `MARD` drawer/storage location. EKKO is the envelope, EKPO the lines of the letter, EKBE the diary of what happened after sending. |
| 35. Bulk Configuration and Mass Maintenance | **T-C-B-C / M-M-M**: Transport (`SE10`), Client copy (`SCC1`), BC Set (`SCPR3`/`SCPR20`), Compare (`SCU0`/`SCMP`); data half `MASS`, `MM17`, `MEMASSPO`. "SCC1 stays at home (same system), STMS travels (between systems), BC Sets are suitcases you can open anywhere." Data run: Scope, Backup, Dry run, Sign-off, Run, Reconcile. |
| 36. LSMW and Data Migration | **"Describe, map, read, load"**: the LSMW step list O-S-S-S-F, F-A, R-D-C-D, C-R = Object attributes, Source structures, Source fields, Structure relations, Field mapping; Files specify, Assign; Read, Display, Convert, Display; Create session, Run session. Cockpit: Upload, Prepare, Mapping, Simulate, Migrate. LSMW is a skilled typist; the Cockpit is a moving company with standard boxes. |
| 37. Consultant Playbook | **D-P-E-R-D-R**: "Don't Panic, Everyone Really Does Recover" = Discover, Prepare, Explore, Realize, Deploy, Run. RICEFW: "Real Indian Cooks Eat Fresh Wheat" = Reports, Interfaces, Conversions, Enhancements, Forms, Workflows. "Standard first, config second, code last." A project is a house from a catalogue: Explore walks the show home, Realize builds, Deploy moves in, Run is maintenance. |
