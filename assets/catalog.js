/* Platform catalog: the single list of skill tracks shown on the home page.
   To add a skill: create tracks/<id>/ (copy tracks/_starter), then add one entry here.
     id        folder name under /tracks (also the localStorage progress key)
     status    "live" (default) or "soon" (shown greyed out, not clickable)
     category  groups skills on the home page and in the sidebar */
window.ACADEMY = {
  name: "Skills Academy",
  tagline: "Multi-skill learning platform",
  logo: "SA",
  tracks: [
    {
      id: "sap-mm",
      title: "SAP S/4HANA MM",
      category: "SAP & ERP",
      logo: "MM",
      color: "linear-gradient(135deg, #0a6ed1, #5b4bdb)",
      level: "Beginner → Consultant",
      desc: "Materials Management from navigation basics to industry-ready functional consultant: SPRO configuration, Fiori, MM-FI integration, troubleshooting and interviews.",
      status: "live"
    },
    {
      id: "sap-cpi",
      title: "SAP Cloud Integration (CPI)",
      category: "SAP & ERP",
      logo: "CPI",
      color: "linear-gradient(135deg, #0f8a7e, #0a6ed1)",
      level: "Beginner → 5-Year Expert",
      desc: "SAP Integration Suite from first iFlow to senior architect: BTP setup, every iFlow step, mapping, XSLT, Groovy, adapters, security, Cloud Connector, S/4HANA, events, APIs and transports, with hands-on labs.",
      status: "live"
    },
    {
      id: "kubernetes",
      title: "Kubernetes Operations",
      category: "Cloud & DevOps",
      logo: "K8s",
      color: "linear-gradient(135deg, #326ce5, #0b7a86)",
      level: "Intermediate → Expert",
      desc: "Troubleshooting and administration handbook for Kubernetes, Argo CD and Kustomize: production scenarios, playbooks, decision trees and command references.",
      status: "live"
    }
  ]
};
