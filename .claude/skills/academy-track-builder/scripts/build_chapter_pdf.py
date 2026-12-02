"""Compile one chapter (section id) from every topic of a track into a single PDF.

usage: python build_chapter_pdf.py <repo_root> <track_id> <section_id> <out.pdf> --title "..." [--kicker "..."] [--about "..."] [--portrait]
Example: python build_chapter_pdf.py . sap-mm tables tracks/sap-mm/resources/sap-mm-table-level-configuration-handbook.pdf --title "Table-Level Configuration Handbook"
Uses the site's assets/style.css, waits for fonts before rendering Mermaid (avoids truncated labels),
adds a cover, a clickable contents page and page numbers. Default A4 landscape (wide tables).
Needs: pip install playwright pypdfium2; Chrome; node (to read nav.js). Run without python -I.
"""
import sys, re, json, subprocess, pathlib, datetime, argparse
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("repo"); ap.add_argument("track"); ap.add_argument("section_id"); ap.add_argument("out")
ap.add_argument("--title", required=True); ap.add_argument("--kicker", default=None); ap.add_argument("--about", default="")
ap.add_argument("--portrait", action="store_true")
a = ap.parse_args()
repo = pathlib.Path(a.repo).resolve(); track = repo / "tracks" / a.track; out = pathlib.Path(a.out).resolve()
nav = json.loads(subprocess.check_output(["node", "-e",
    "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.ACADEMY_TRACKS[process.argv[2]]))",
    str(track / "nav.js"), a.track], text=True))

items = []
for st in nav["stages"]:
    for t in st["topics"]:
        f = track / "topics" / t["file"]
        if not f.exists(): continue
        m = re.search(r'<section class="chapter" id="%s">.*?</section>' % re.escape(a.section_id), f.read_text(encoding="utf-8"), re.S)
        if m: items.append((t, st["stage"], st["cls"], m.group(0).replace('id="%s"' % a.section_id, 'id="%s-%02d"' % (a.section_id, t["n"]), 1)))
if not items: sys.exit("no topic has section id '%s'" % a.section_id)

toc = "".join('<li><a href="#t-%02d"><span class="n">%02d</span><span class="tt">%s</span><span class="stage-pill %s">%s</span></a></li>' % (t["n"], t["n"], t["title"], c, s) for t, s, c, _ in items)
body = "".join('<article class="pdf-topic" id="t-%02d"><div class="pdf-topic-head"><span>Topic %02d · %s</span><h1>%s</h1><p>%s</p></div>%s</article>' % (t["n"], t["n"], s, t["title"], t.get("desc", ""), sec) for t, s, c, sec in items)
orient = "portrait" if a.portrait else "landscape"
doc = """<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><title>%(title)s</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="%(css)s">
<script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script>
<style>
@page { size: A4 %(orient)s; margin: 14mm 12mm 16mm; }
html, body { background: #fff; } body { font-size: 11.5px; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.content { max-width: none; margin: 0; padding: 0; }
.cover { height: %(coverh)s; display: flex; flex-direction: column; justify-content: center; padding: 0 18mm; border-radius: 16px; color: #fff; background: linear-gradient(135deg, #0f1a2e 0%%, #0a4fa0 60%%, #5b4bdb 100%%); break-after: page; }
.cover .kick { font-size: 13px; letter-spacing: .14em; text-transform: uppercase; opacity: .85; font-weight: 700; }
.cover h1 { font-size: 40px; line-height: 1.1; margin: 10px 0 12px; } .cover p { font-size: 15px; max-width: 170mm; opacity: .92; }
.cover .meta { margin-top: 26px; display: flex; gap: 34px; font-size: 13px; } .cover .meta b { display: block; font-size: 24px; }
.toc-page { break-after: page; } .toc-list { columns: 2; column-gap: 12mm; list-style: none; padding: 0; } .toc-list li { break-inside: avoid; }
.toc-list a { display: flex; align-items: center; gap: 10px; padding: 4px 0; border-bottom: 1px dotted var(--border); color: var(--text); font-size: 12px; }
.toc-list .n { font-family: var(--mono); color: var(--accent); font-weight: 700; width: 22px; } .toc-list .tt { flex: 1; } .toc-list .stage-pill { font-size: 9.5px; padding: 1px 8px; }
.pdf-topic { break-before: page; } .pdf-topic-head { border-left: 5px solid var(--accent); padding: 2px 0 2px 14px; margin: 0 0 10px; }
.pdf-topic-head span { font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--accent); }
.pdf-topic-head h1 { font-size: 24px; margin: 2px 0; } .pdf-topic-head p { margin: 0; color: var(--text-2); }
.chapter { box-shadow: none; border: 0; padding: 0; margin: 0; background: none; } .chapter h3 { break-after: avoid; }
.table-wrap { overflow: visible; } table { font-size: 10px; width: 100%%; } th, td { padding: 5px 7px !important; }
tr, .callout, .diagram, ol.steps > li, .code { break-inside: avoid; } thead { display: table-header-group; }
code, .tcode { white-space: normal; word-break: break-word; } .code pre code { white-space: pre-wrap; }
.diagram { overflow: visible; padding: 10px; } .diagram svg { max-height: 70mm; }
</style></head><body><main class="content">
<section class="cover"><div class="kick">%(kicker)s</div><h1>%(title)s</h1><p>%(about)s</p>
<div class="meta"><div><b>%(n)d</b>Topics</div><div><b>%(ed)s</b>Edition</div></div></section>
<section class="toc-page"><h2>Contents</h2><p>Each topic starts on a new page. Click a title to jump to it.</p><ol class="toc-list">%(toc)s</ol></section>
%(body)s</main>
<script>
mermaid.initialize({ startOnLoad: false, securityLevel: "loose", theme: "base", flowchart: { curve: "basis", htmlLabels: true, useMaxWidth: true },
 themeVariables: { fontFamily: "Inter, Segoe UI, sans-serif", fontSize: "14px", primaryColor: "#e8f1fc", primaryTextColor: "#1c2233", primaryBorderColor: "#0a6ed1", lineColor: "#7a839c", secondaryColor: "#f0ebfd", tertiaryColor: "#ffffff", clusterBkg: "#ffffff", clusterBorder: "#e3e6ef", edgeLabelBackground: "#f1f3f9" } });
window.__done = false;
Promise.all([document.fonts.load("14px Inter"), document.fonts.load("600 14px Inter"), document.fonts.ready])
 .then(function () { return mermaid.run({ querySelector: "pre.mermaid" }); })
 .then(function () { window.__done = true; }, function (e) { window.__err = String(e); window.__done = true; });
</script></body></html>""" % dict(title=a.title, css=(repo / "assets" / "style.css").as_uri(), orient=orient,
    coverh="178mm" if orient == "landscape" else "255mm", kicker=a.kicker or (nav["title"] + " · Resource"),
    about=a.about, n=len(items), ed=datetime.date.today().strftime("%B %Y"), toc=toc, body=body)

src = out.parent / ("_" + out.stem + ".html"); out.parent.mkdir(parents=True, exist_ok=True)
src.write_text(doc, encoding="utf-8")
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome"); pg = b.new_page()
        pg.goto(src.as_uri(), wait_until="networkidle"); pg.wait_for_function("window.__done === true", timeout=120000)
        st = pg.evaluate("() => ({total: document.querySelectorAll('pre.mermaid').length, svgs: document.querySelectorAll('pre.mermaid svg').length, err: window.__err || null})")
        pg.emulate_media(media="print")
        pg.pdf(path=str(out), format="A4", landscape=not a.portrait, print_background=True, prefer_css_page_size=True,
               display_header_footer=True, header_template="<div></div>",
               footer_template='<div style="width:100%%;font-size:8px;color:#7a839c;padding:0 12mm;display:flex;justify-content:space-between;font-family:Segoe UI,sans-serif"><span>%s</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>' % a.title.replace("&", "&amp;"),
               margin={"top": "14mm", "bottom": "16mm", "left": "12mm", "right": "12mm"})
        b.close()
finally:
    src.unlink(missing_ok=True)
import pypdfium2
print("topics:", len(items), "| mermaid:", st, "| pages:", len(pypdfium2.PdfDocument(str(out))), "| KB:", round(out.stat().st_size / 1024))
