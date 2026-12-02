/* {{Track Title}}: metadata + learning path.
   Copy tracks/_starter to tracks/<your-id>, replace TRACK-ID everywhere (this file, index.html, topic pages)
   and register the track in assets/catalog.js.
   Topic pages live in ./topics/<file>. Order here = learning order (prev/next follow it). */
window.ACADEMY_TRACKS = window.ACADEMY_TRACKS || {};
window.ACADEMY_TRACKS["TRACK-ID"] = {
  id: "TRACK-ID",
  title: "{{Track Title}}",
  subtitle: "{{One-line track subtitle}}",
  logo: "XX",                                            // 1–3 characters shown in the logo tile
  color: "linear-gradient(135deg, #0a6ed1, #5b4bdb)",    // logo tile background
  /* Downloadable resources (any number). file is relative to this track folder, e.g. resources/cheat-sheet.pdf
     { title: "Cheat Sheet", desc: "One-page summary", file: "resources/cheat-sheet.pdf", type: "PDF", size: "1.2 MB", pages: 4, updated: "2026-01-01" } */
  resources: [],
  stages: [
    {
      stage: "Beginner", cls: "s-beginner",                // cls: s-beginner | s-intermediate | s-advanced | s-consultant
      blurb: "{{What this stage covers}}",
      topics: [
        { n: 1, file: "01-first-topic.html", title: "{{First Topic}}", desc: "{{One-sentence description}}", out: "{{Practical outcome}}" }
      ]
    }
  ]
};
