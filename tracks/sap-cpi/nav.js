/* SAP Cloud Integration (CPI) track: metadata + learning path.
   Topic pages live in ./topics/<file>. Order here = learning order (prev/next follow it). */
window.ACADEMY_TRACKS = window.ACADEMY_TRACKS || {};
window.ACADEMY_TRACKS["sap-cpi"] = {
  id: "sap-cpi",
  title: "SAP CPI Academy",
  subtitle: "Cloud Integration · Beginner to 5-Year Expert",
  logo: "CPI",
  color: "linear-gradient(135deg, #0f8a7e, #0a6ed1)",
  /* Downloadable resources shown in the track's Resources section. */
  resources: [
    {
      title: "SAP CPI Cheat Sheets",
      desc: "Ten landscape pages to keep next to the tenant: Camel Simple expressions and Router operators, key headers and properties, XPath with results on a sample order, tested Groovy Message API snippets, XSLT patterns, an adapter quick reference and a monitoring and troubleshooting page.",
      file: "resources/sap-cpi-cheat-sheets.pdf",
      type: "PDF", size: "980 KB", pages: 10, updated: "2026-12-02"
    }
  ],
  stages: [
    {
      stage: "Phase 1 · Foundations", cls: "s-beginner",
      blurb: "Zero to junior: the SAP and BTP landscape, data formats, tenant setup, Camel mental model and the core iFlow building blocks",
      topics: [
        { n: 1,  file: "01-sap-landscape-btp.html",        title: "SAP Landscape, BTP & Integration Suite", desc: "ERP, S/4HANA, BTP as multi-cloud PaaS, and where Cloud Integration fits among the Integration Suite capabilities.", out: "Explain the SAP integration landscape" },
        { n: 2,  file: "02-why-integration.html",          title: "Why Integration & Middleware", desc: "Point-to-point vs middleware, adapters, master data sync, sync vs async, A2A, B2B and event-driven styles.", out: "Choose the right integration style" },
        { n: 3,  file: "03-data-formats-xml-json-csv.html", title: "Data Formats: XML, XPath, XSD, JSON, CSV", desc: "Reading and writing the payloads CPI moves, plus schema-level vs data-level transformation.", out: "Read, query and transform payloads" },
        { n: 4,  file: "04-btp-account-model.html",        title: "BTP Account Model & Cloud Foundry", desc: "Global account, directories, subaccounts, regions, entitlements, Cloud Foundry orgs and spaces for dev, QA and prod.", out: "Design a BTP account landscape" },
        { n: 5,  file: "05-integration-suite-setup.html",  title: "Setting Up Integration Suite", desc: "Trial and enterprise setup, subscription, capability activation, role collections, runtime instance and service key.", out: "Provision a working CPI tenant" },
        { n: 6,  file: "06-cpi-architecture-camel.html",   title: "CPI Architecture & the Camel Message Model", desc: "Apache Camel underneath, the exchange, headers vs properties vs body, and the Design, Monitor and runtime views.", out: "Reason about any iFlow's runtime" },
        { n: 7,  file: "07-first-iflow.html",              title: "Your First iFlow End to End", desc: "HTTPS sender, Content Modifier, Camel Simple, deploy, and call it from Postman with OAuth and basic authentication.", out: "Build, deploy and call an iFlow" },
        { n: 8,  file: "08-monitoring-debugging.html",     title: "Monitoring, Tracing & Debugging", desc: "Message processing logs, log levels and trace, attachments, custom headers, and the limits on retention.", out: "Debug any failed message" },
        { n: 9,  file: "09-content-modifier.html",         title: "Content Modifier Deep Dive", desc: "Message body, headers and exchange properties from constant, XPath, expression and other sources.", out: "Shape messages with Content Modifier" },
        { n: 10, file: "10-converters.html",               title: "Converters: XML, CSV & JSON", desc: "XML to CSV, CSV to XML, XML to JSON and JSON to XML with XPath, headers, attributes and delimiters.", out: "Convert between payload formats" },
        { n: 11, file: "11-router-filter.html",            title: "Router & Filter", desc: "Content-based routing with XPath and non-XML conditions, default routes, End Message, and filtering node vs node list.", out: "Route and filter messages" },
        { n: 12, file: "12-splitters.html",                title: "Splitters & XML Modifier", desc: "General, iterating, line-break, ZIP and TAR splitters, streaming and parallel options, and the XML Modifier.", out: "Split large payloads safely" },
        { n: 13, file: "13-multicast-join-gather.html",    title: "Multicast, Join & Gather", desc: "Parallel vs sequential multicast, combining branches with Join and Gather, and stop-on-exception behaviour.", out: "Fan out and recombine messages" },
        { n: 14, file: "14-process-call-local-process.html", title: "Process Call, Local Processes & Looping", desc: "Modular iFlows with Local Integration Processes, Process Call, Looping Process Call and exception subprocesses.", out: "Modularise and reuse iFlow logic" }
      ]
    },
    {
      stage: "Phase 2 · Production Readiness", cls: "s-intermediate",
      blurb: "Mid-level: synchronous calls, mapping, XSLT, Groovy, validation, persistence, reliability, adapters and security",
      topics: [
        { n: 15, file: "15-request-reply-enrichers.html",  title: "Request-Reply, Content & Poll Enricher", desc: "Synchronous calls and lookups with OData (Northwind), $filter, $top, $skip, dynamic queries, and async Send.", out: "Call and enrich from external systems" },
        { n: 16, file: "16-message-mapping-basics.html",   title: "Message Mapping Fundamentals", desc: "Source and target structures, mapping definitions, simulation, testing and deployment of graphical mappings.", out: "Build and test a message mapping" },
        { n: 17, file: "17-mapping-functions-value-mapping.html", title: "Mapping Functions & Value Mapping", desc: "Standard functions, fixed values, value mapping artifacts, CSV import and on-failure behaviour.", out: "Apply functions and lookups in mappings" },
        { n: 18, file: "18-node-functions-contexts.html",  title: "Node Functions, Queues & Contexts", desc: "Queues, contexts and context changes, and flattening a sales-order hierarchy with node functions.", out: "Solve hierarchy mapping problems" },
        { n: 19, file: "19-dynamic-mapping-xslt-basics.html", title: "Dynamic Mapping & XSLT Basics", desc: "Selecting a mapping at runtime with header or property references, and first XSLT templates with XPath.", out: "Choose mappings at runtime, write XSLT" },
        { n: 20, file: "20-xslt-advanced.html",            title: "Advanced XSLT", desc: "Sorting, grouping, conditions, calculations, and reading or setting headers and properties from XSLT.", out: "Write production-grade XSLT" },
        { n: 21, file: "21-groovy-basics.html",            title: "Groovy Scripting Basics", desc: "The Message API, reading and setting headers, properties and body, script collections, simulation and logging.", out: "Write and test Groovy scripts" },
        { n: 22, file: "22-groovy-advanced.html",          title: "Advanced Groovy: Payloads, Number Ranges & Secure Store", desc: "Parsing and building XML and JSON, calculations, number ranges and credentials from the secure store.", out: "Solve real problems with Groovy" },
        { n: 23, file: "23-xml-validator.html",            title: "XML Validator & Data Quality", desc: "Validating payloads against XSD, handling invalid data, and loop-based processing.", out: "Reject bad data early" },
        { n: 24, file: "24-data-stores-variables.html",    title: "Data Stores & Variables", desc: "Write, Get, Select and Delete operations, visibility, entry IDs, retention, and local vs global variables.", out: "Persist state between messages" },
        { n: 25, file: "25-persist-message-digest.html",   title: "Persist & Change Detection", desc: "Persisting payloads for audit, detecting changes with a message digest, and inspecting stores via APIs.", out: "Audit and detect payload changes" },
        { n: 26, file: "26-aggregator-idempotent-id-mapping.html", title: "Aggregator, Idempotency & ID Mapping", desc: "Correlating items into one message, preventing duplicates with Idempotent Process Call, and ID mapping.", out: "Build exactly-once style processing" },
        { n: 27, file: "27-exception-handling-jms-retry.html", title: "Exception Handling, JMS & Retry", desc: "Exception subprocesses, error and escalation ends, alert mails, JMS queues, retries and dead-letter handling.", out: "Design a reliable error strategy" },
        { n: 28, file: "28-adapters-overview.html",        title: "Adapter Landscape", desc: "Sender vs receiver adapters: HTTPS, HTTP, SOAP, OData, SFTP, Mail, AMQP, JMS, ProcessDirect and more.", out: "Pick and configure the right adapter" },
        { n: 29, file: "29-mail-sftp-compression.html",    title: "Mail, SFTP & Compression", desc: "Mail adapter with SMTP, SFTP sender and receiver, ZIP, GZIP and TAR, and reuse via ProcessDirect.", out: "Move files and mails reliably" },
        { n: 30, file: "30-security-essentials.html",      title: "Security Essentials", desc: "Inbound and outbound authentication, keystore and certificates, security material, OAuth, PGP and roles.", out: "Secure every connection" }
      ]
    },
    {
      stage: "Phase 3 · Mastery & Architecture", cls: "s-advanced",
      blurb: "Senior level: on-premise connectivity, S/4HANA, databases, events, APIs, transports, architecture, operations and a capstone",
      topics: [
        { n: 31, file: "31-cloud-connector.html",          title: "Cloud Connector & On-Premise Connectivity", desc: "Installing and connecting Cloud Connector, location ID, virtual hosts, access control and testing.", out: "Reach on-premise systems securely" },
        { n: 32, file: "32-s4hana-odata-adapter.html",     title: "S/4HANA via the OData Adapter", desc: "Consuming S/4HANA OData services: query modelling, CSRF tokens, pagination and write operations.", out: "Integrate S/4HANA OData services" },
        { n: 33, file: "33-rfc-idoc-adapters.html",        title: "RFC & IDoc Adapters", desc: "Calling BAPIs and RFCs through Cloud Connector, and exchanging IDocs with ALE, partner profiles and certificates.", out: "Integrate classic SAP interfaces" },
        { n: 34, file: "34-jdbc-hana.html",                title: "JDBC: SAP HANA On-Premise & HANA Cloud", desc: "JDBC data sources, SQL in request-reply flows, and connecting HANA on-premise and HANA Cloud.", out: "Read and write databases from CPI" },
        { n: 35, file: "35-event-mesh.html",               title: "Event-Driven Integration with Event Mesh", desc: "Queues, topics and subscriptions, publishing via REST and AMQP, consuming events in CPI.", out: "Build publish-subscribe integrations" },
        { n: 36, file: "36-open-connectors.html",          title: "Open Connectors", desc: "Prebuilt non-SAP connectors with unified REST APIs, Google Sheets instance setup and use from an iFlow.", out: "Connect SaaS apps quickly" },
        { n: 37, file: "37-api-management.html",           title: "API Management", desc: "API proxies, products, policies, API keys and OAuth, Developer Hub, and exposing iFlows and S/4HANA as APIs.", out: "Publish and protect APIs" },
        { n: 38, file: "38-ctms-transport.html",           title: "Transport: cTMS & Content Agent", desc: "Moving packages from dev to prod with Cloud Transport Management, Content Agent service and destinations.", out: "Run a governed transport landscape" },
        { n: 39, file: "39-architecture-operations.html",  title: "Architecture, Performance & Operations", desc: "Design guidelines, naming and externalization, performance and limits, monitoring runbooks and PI/PO migration.", out: "Lead CPI design and operations" },
        { n: 40, file: "40-capstone-project.html",         title: "Capstone: Order-to-Warehouse Integration", desc: "An end-to-end ABC Manufacturing build combining S/4HANA, mapping, events, APIs, error handling and transport.", out: "Deliver a production-grade integration" }
      ]
    }
  ]
};
