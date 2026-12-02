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
    }
  ]
};
