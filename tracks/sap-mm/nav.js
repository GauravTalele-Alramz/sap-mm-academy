/* SAP S/4HANA MM track: metadata + learning path.
   Topic pages live in ./topics/<file>. Order here = learning order (prev/next follow it). */
window.ACADEMY_TRACKS = window.ACADEMY_TRACKS || {};
window.ACADEMY_TRACKS["sap-mm"] = {
  id: "sap-mm",
  title: "SAP MM Academy",
  subtitle: "S/4HANA Functional Consultant Track",
  logo: "MM",
  color: "linear-gradient(135deg, #0a6ed1, #5b4bdb)",
  legacyStorageKey: "sapmm-done",   // keeps progress saved before the multi-skill restructure
  /* Downloadable resources shown in the track's Resources section. Add as many as you like.
     file is relative to this track folder; type/size/pages/updated are shown as labels. */
  resources: [
    {
      title: "Table-Level Configuration Handbook",
      desc: "Chapter 3A from all 35 topics in one PDF: the customizing tables, fields and values behind every SPRO setting, how to find the intended value and how to change it safely.",
      file: "resources/sap-mm-table-level-configuration-handbook.pdf",
      type: "PDF", size: "3.7 MB", pages: 192, updated: "2026-12-02"
    },
    {
      title: "SAP MM Process Handbook",
      desc: "All 37 topics as crisp 2-page revision sheets: key concepts, process diagrams, steps with T-codes, configuration, ABC Manufacturing examples, memory tricks and consultant must-knows. Plus movement type, OBYC and T-code cheat sheets.",
      file: "resources/sap-mm-process-handbook.pdf",
      type: "PDF", size: "2.5 MB", pages: 97, updated: "2026-12-02"
    },
    {
      title: "SAP MM Process Handbook (Markdown)",
      desc: "All 37 topics as crisp 2-page revision sheets: key concepts, Mermaid process diagrams, steps with T-codes, configuration, ABC Manufacturing examples, memory tricks and consultant must-knows. Plus movement type, OBYC and T-code cheat sheets.",
      file: "resources/sap-mm-process-handbook.md",
      type: "MD", size: "310 KB", updated: "2026-12-02"
    }
  ],
  stages: [
  {
    stage: "Beginner", cls: "s-beginner",
    blurb: "Foundations: SAP navigation, org structure, the P2P flow and master data",
    topics: [
      { n: 1,  file: "01-s4hana-fiori-basics.html",      title: "S/4HANA & Fiori Navigation Basics", desc: "SAP GUI vs Fiori, T-codes, SPRO/IMG, transports and the system landscape.", out: "Navigate SAP GUI & Fiori confidently" },
      { n: 2,  file: "02-enterprise-structure.html",     title: "Enterprise Structure", desc: "Company code, plant, storage location, purchasing organization and their assignments.", out: "Define & assign the MM org structure" },
      { n: 3,  file: "03-procure-to-pay.html",           title: "Procure-to-Pay (P2P) Cycle", desc: "The end-to-end flow from requirement to vendor payment, and the documents created.", out: "Run a full P2P cycle end to end" },
      { n: 4,  file: "04-material-master.html",          title: "Material Master Data", desc: "Material types, views, industry sector, field selection and number ranges.", out: "Create & configure materials" },
      { n: 5,  file: "05-vendor-master.html",            title: "Vendor Master (Business Partner)", desc: "BP roles, groupings, account groups, CVI and supplier number ranges.", out: "Set up suppliers via Business Partner" }
    ]
  },
  {
    stage: "Intermediate", cls: "s-intermediate",
    blurb: "Purchasing documents, sources, pricing, valuation, inventory and invoicing",
    topics: [
      { n: 6,  file: "06-info-record-source-list.html",  title: "Info Record, Source List & Quota", desc: "Vendor–material pricing data, approved sources and quota-based splitting.", out: "Control source determination" },
      { n: 7,  file: "07-purchase-requisition.html",     title: "Purchase Requisition", desc: "Internal request for materials/services, document types and assignment.", out: "Create & configure PRs" },
      { n: 8,  file: "08-rfq-quotation.html",            title: "RFQ & Quotation", desc: "Requesting vendor offers, comparing quotations and selecting the best price.", out: "Run a competitive bidding cycle" },
      { n: 9,  file: "09-purchase-order.html",           title: "Purchase Order", desc: "Legal order to a vendor: document types, item categories, account assignment.", out: "Create & configure POs" },
      { n: 10, file: "10-outline-agreements.html",       title: "Outline Agreements (Contracts & SA)", desc: "Quantity/value contracts and scheduling agreements with delivery schedules.", out: "Use long-term vendor agreements" },
      { n: 11, file: "11-release-strategy.html",         title: "Release Strategy Procedure", desc: "Approval workflow for PRs and POs using classes, characteristics and codes.", out: "Configure PO/PR approvals" },
      { n: 12, file: "12-mrp-planning.html",             title: "MRP / Consumption-Based Planning", desc: "Reorder point and MRP planning that generates requirements automatically.", out: "Plan materials automatically" },
      { n: 13, file: "13-automatic-po.html",             title: "Automatic PO Creation", desc: "Converting requisitions into POs automatically with ME59N.", out: "Automate PO generation" },
      { n: 14, file: "14-output-determination.html",     title: "Output Determination", desc: "Printing/emailing POs: NACE condition technique vs S/4HANA output management.", out: "Send POs to vendors automatically" },
      { n: 15, file: "15-scales.html",                   title: "Scales in Conditions", desc: "Quantity and value scales for tiered pricing in condition records.", out: "Maintain tiered pricing" },
      { n: 16, file: "16-pricing-procedure.html",        title: "Pricing Procedure", desc: "Condition technique: condition tables, access sequences, types and schema.", out: "Build an MM calculation schema" },
      { n: 17, file: "17-material-valuation.html",       title: "Material Valuation & Price Control", desc: "Standard vs moving average price, valuation area/class and the Material Ledger.", out: "Explain stock valuation impacts" },
      { n: 18, file: "18-inventory-management.html",     title: "Inventory Management", desc: "Goods movements, movement types, stock types and MIGO.", out: "Post & configure goods movements" },
      { n: 19, file: "19-physical-inventory.html",       title: "Physical Inventory", desc: "Counting stock, posting differences and cycle counting.", out: "Run a physical inventory cycle" },
      { n: 20, file: "20-invoice-verification.html",     title: "Invoice Verification (LIV)", desc: "3-way match, tolerances, blocking, GR/IR clearing, credit memos.", out: "Post & troubleshoot invoices" }
    ]
  },
  {
    stage: "Advanced", cls: "s-advanced",
    blurb: "Special procurement types, valuation and cross-module processes",
    topics: [
      { n: 21, file: "21-stock-transfer.html",           title: "Stock Transfer (With / Without STO)", desc: "Plant-to-plant transfers: one-step, two-step and STO with/without delivery.", out: "Configure intra/inter-company STO" },
      { n: 22, file: "22-subcontracting.html",           title: "Subcontracting", desc: "Sending components to a vendor who returns a finished/processed material.", out: "Run a subcontracting cycle" },
      { n: 23, file: "23-vendor-consignment.html",       title: "Vendor Consignment", desc: "Vendor-owned stock at your premises, paid only on withdrawal.", out: "Settle consignment liabilities" },
      { n: 24, file: "24-pipeline-procurement.html",     title: "Pipeline Procurement", desc: "Continuous supply via pipelines (water, gas, electricity), settled on consumption.", out: "Handle pipeline withdrawals" },
      { n: 25, file: "25-service-procurement.html",      title: "Service Procurement", desc: "Service masters, service entry sheets and lean services in S/4HANA.", out: "Procure & accept services" },
      { n: 26, file: "26-third-party-process.html",      title: "Third-Party Process (MM-SD)", desc: "Vendor ships directly to your customer; SD order triggers MM procurement.", out: "Configure drop-shipment" },
      { n: 27, file: "27-split-valuation.html",          title: "Split Valuation", desc: "Valuing the same material differently by origin, batch or quality.", out: "Configure valuation types" },
      { n: 28, file: "28-return-po.html",                title: "Return Purchase Order", desc: "Returning goods to the vendor using return items and movement 161/122.", out: "Process vendor returns" },
      { n: 29, file: "29-account-determination.html",    title: "Account Determination (MM-FI)", desc: "OBYC, transaction keys, valuation classes and modifiers driving G/L postings.", out: "Explain every MM accounting entry" },
      { n: 30, file: "30-reservation-scrapping.html",    title: "Reservation & Scrapping", desc: "Reserving stock for future issues and writing off unusable stock.", out: "Plan issues & post scrap" },
      { n: 31, file: "31-freight-charges.html",          title: "Freight Charges in PO", desc: "Planned delivery costs, freight vendors and their accounting.", out: "Handle delivery costs correctly" },
      { n: 32, file: "32-batch-management.html",         title: "Batch Management", desc: "Batch levels, classification, batch determination and traceability.", out: "Activate & use batches" },
      { n: 33, file: "33-period-end-reports.html",       title: "Period-End Closing & MM Reports", desc: "MMPV/MMRV posting periods, GR/IR regrouping and key MM reports.", out: "Support month-end closing" }
    ]
  },
  {
    stage: "Consultant Level", cls: "s-consultant",
    blurb: "Tables, bulk configuration, data migration and project delivery",
    topics: [
      { n: 34, file: "34-mm-tables.html",                title: "Important SAP MM Tables", desc: "MARA, EKKO, EKPO, MATDOC, table relationships and how to query them.", out: "Analyse data like a consultant" },
      { n: 35, file: "35-bulk-configuration.html",       title: "Bulk Configuration & Mass Maintenance", desc: "Mass changes, BC Sets, SCC1 client copy of config and table maintenance.", out: "Change config & data at scale" },
      { n: 36, file: "36-lsmw.html",                     title: "LSMW & Data Migration", desc: "LSMW steps plus the S/4HANA Migration Cockpit (LTMC/LTMOM).", out: "Migrate master & transaction data" },
      { n: 37, file: "37-consultant-playbook.html",      title: "Consultant Playbook", desc: "SAP Activate, fit-gap, FS writing, testing, transports, cutover and hypercare.", out: "Deliver an MM implementation" }
    ]
  }
]
};
