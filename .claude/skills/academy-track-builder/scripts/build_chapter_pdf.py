"""Compile one chapter (section id), or whole topic pages (section id "all"), of a track into a single PDF.

usage: python build_chapter_pdf.py <repo_root> <track_id> <section_id> <out.pdf> --title "..." [--kicker "..."] [--about "..."] [--portrait]
Example: python build_chapter_pdf.py . sap-mm tables tracks/sap-mm/resources/sap-mm-table-level-configuration-handbook.pdf --title "Table-Level Configuration Handbook"
With "all" the contents page also lists every chapter, and links between topic pages become links inside the PDF.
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

num = lambda n: "%02d" % n if isinstance(n, int) else str(n)      # topic numbers may be strings such as "1.2"
key = lambda n: num(n).replace(".", "-")
whole = a.section_id == "all"
sec_re = r'<section class="chapter" id="([^"]+)">.*?</section>'
def chapter_name(sec): return re.sub(r"<[^>]+>", "", re.search(r'<h2><span class="ch-num">.*?</span>(.*?)</h2>', sec, re.S).group(1)).strip()

items = []
for st in nav["stages"]:
    for t in st["topics"]:
        f = track / "topics" / t["file"]
        if not f.exists(): continue
        html = f.read_text(encoding="utf-8")
        secs = [m for m in re.finditer(sec_re, html, re.S) if whole or m.group(1) == a.section_id]
        if not secs: continue
        k = key(t["n"])
        items.append((t, st["stage"], st["cls"], "\n".join(m.group(0).replace('id="%s"' % m.group(1), 'id="%s-%s"' % (m.group(1), k), 1) for m in secs),
                      [(m.group(1), chapter_name(m.group(0))) for m in secs]))
if whole:   # cross-page links -> anchors in this PDF
    keys = {t["file"]: key(t["n"]) for t, *_ in items}
    def relink(sec, own):
        def sub(m):
            f, h = m.group(1), m.group(2)
            if not f: return 'href="#%s-%s"' % (h, own)
            if f not in keys: return m.group(0)
            return 'href="#%s"' % ("%s-%s" % (h, keys[f]) if h else "t-" + keys[f])
        return re.sub(r'href="([\w.-]+\.html)?(?:#([\w-]+))?"', sub, sec)
    items = [(t, s, c, relink(sec, key(t["n"])), ch) for t, s, c, sec, ch in items]
if not items: sys.exit("no topic has section id '%s'" % a.section_id)

def sub_toc(t, ch):
    return '<ul class="toc-sub">%s</ul>' % "".join('<li><a href="#%s-%s">%s</a></li>' % (i, key(t["n"]), n) for i, n in ch if i not in ("overview", "refs")) if whole else ""
toc = "".join('<li><a href="#t-%s"><span class="n">%s</span><span class="tt">%s</span><span class="stage-pill %s">%s</span></a>%s</li>' % (key(t["n"]), num(t["n"]), t["title"].replace("&", "&amp;"), c, s, sub_toc(t, ch)) for t, s, c, _, ch in items)
body = "".join('<article class="pdf-topic" id="t-%s"><div class="pdf-topic-head"><span>%s · %s</span><h1>%s</h1><p>%s</p></div>%s</article>' % (key(t["n"]), num(t["n"]) if whole else "Topic " + num(t["n"]), s, t["title"].replace("&", "&amp;"), t.get("desc", "").replace("&", "&amp;"), sec) for t, s, c, sec, _ in items)
# whole-track mode prints hundreds of short chapters: compact type, light code blocks, chapter-level contents
extra = "" if not whole else """
.toc-list li { break-inside: auto; } .toc-list li > a { break-inside: avoid; }
.toc-sub { list-style: none; margin: 2px 0 6px; padding: 0 0 0 32px !important; } .toc-list .toc-sub a { display: block; border: 0; padding: 1px 0; font-size: 10px; color: var(--text-2); }
.chapter + .chapter { margin-top: 18px; padding-top: 12px; border-top: 2px solid var(--border); } .chapter p, .chapter ul, .chapter ol { margin-bottom: 7px; } .chapter li { margin: 1px 0; }
.chapter > h2 { font-size: 17px; margin-bottom: 6px; break-after: avoid; } .chapter h3 { font-size: 13px; margin: 11px 0 4px; } .chapter h4 { font-size: 12px; margin: 8px 0 4px; }
.badge { font-size: 9px; padding: 1px 6px; } .table-wrap { margin: 4px 0 9px; } .callout { font-size: 11px; padding: 8px 12px 8px 36px; margin: 8px 0; } .callout::before { left: 12px; top: 8px; font-size: 13px; }
.steps { margin: 4px 0 8px; } .steps > li { padding: 0 0 5px 28px; } .steps > li::before { width: 18px; height: 18px; font-size: 10px; } .steps > li::after { display: none; }
.code { background: #f4f6fa; margin: 5px 0 9px; } .code-head { background: #e8edf6; color: #4a5470; break-after: avoid; padding: 3px 12px; font-size: 9.5px; } .code pre { color: #1c2233; font-size: 9.5px; line-height: 1.45; padding: 6px 12px; }
.chapter .cmd-notes { font-size: 10px; line-height: 1.4; margin: -5px 0 10px; padding: 5px 12px; break-inside: avoid; } .chapter .cmd-notes li { margin: 0; } .code:has(+ .cmd-notes) { margin-bottom: 5px; break-after: avoid; }
"""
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
%(extra)s.pdf-topic { break-before: page; } .pdf-topic-head { border-left: 5px solid var(--accent); padding: 2px 0 2px 14px; margin: 0 0 10px; }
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
</script></body></html>""" % dict(extra=extra, title=a.title, css=(repo / "assets" / "style.css").as_uri(), orient=orient,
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
