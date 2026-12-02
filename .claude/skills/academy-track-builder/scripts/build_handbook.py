"""Assemble a Markdown handbook from section files, validate it and render an A4 PDF.

usage:
  python build_handbook.py <sections_dir> <out.md> --title "SAP CPI Process & Patterns Handbook"
         [--subtitle "..."] [--intro "How to use ..."] [--pdf out.pdf] [--memory-index] [--landscape]

<sections_dir> layout (sorted by file name):
  00-*.md         front chapters you write (e.g. overview), each starting with "## ..."
  NN.md           one section per topic ("## N. Title"), from writer agents (see references/handbook-spec.md)
  9X-*.md         appendices ("## Appendix A. ...")
Output: one Markdown file with title block, contents (GitHub-style anchors), sections separated by '---'
(page breaks in the PDF). Checks: Mermaid parse errors (in headless Chrome), broken anchors, em dashes,
A4 page count. --memory-index appends "All memory tricks" built from each "### Memory trick" block.
Needs: pip install playwright markdown-it-py pypdfium2; Chrome. Run without python -I.
"""
import sys, re, pathlib, datetime, argparse

ap = argparse.ArgumentParser()
ap.add_argument("sections_dir"); ap.add_argument("out_md")
ap.add_argument("--title", required=True); ap.add_argument("--subtitle", default="")
ap.add_argument("--intro", default=""); ap.add_argument("--pdf"); ap.add_argument("--footer", default=None)
ap.add_argument("--memory-index", action="store_true"); ap.add_argument("--landscape", action="store_true")
a = ap.parse_args()
d = pathlib.Path(a.sections_dir)

def slug(h):
    h = re.sub(r"[`*]", "", h).strip().lower()
    return re.sub(r"[^\w\- ]", "", h, flags=re.U).replace(" ", "-")

files = sorted(f for f in d.glob("*.md") if not f.name.startswith("_") and f.name.upper() != "SPEC.MD")
front = [f for f in files if f.name.startswith("00")]
topics = [f for f in files if re.fullmatch(r"\d{2}\.md", f.name) and f.name != "00.md"]
apps = [f for f in files if f.name.startswith("9") and f not in topics]
parts = [f.read_text(encoding="utf-8").strip() for f in front + topics + apps]

if a.memory_index:
    rows = ["## Appendix: All memory tricks on one page", "", "| Topic | Memory trick |", "|---|---|"]
    for f in topics:
        s = f.read_text(encoding="utf-8")
        t = re.match(r"##\s+(.+)", s).group(1).strip()
        m = re.search(r"### Memory trick\s*\n(.*?)(?=\n### |\n\*\*Key |\Z)", s, re.S)
        rows.append("| %s | %s |" % (t, " ".join(m.group(1).split()).replace("|", "/") if m else "-"))
    parts.append("\n".join(rows))

heads = [re.match(r"##\s+(.+)", p).group(1).strip() for p in parts if re.match(r"##\s+", p)]
toc = ["## Contents", ""] + ["- [%s](#%s)" % (h, slug(h)) for h in heads]
head = "# %s\n\n%s\n\n*Edition %s*%s" % (a.title, ("**%s**" % a.subtitle) if a.subtitle else "",
        datetime.date.today().strftime("%B %Y"), ("\n\n> " + a.intro) if a.intro else "")
md = "\n\n---\n\n".join([head, "\n".join(toc)] + parts) + "\n"
out = pathlib.Path(a.out_md); out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(md, encoding="utf-8", newline="\n")

anchors = {slug(h) for h in re.findall(r"^#{1,3} (.+)$", md, re.M)}
bad = [x for x in re.findall(r"\]\(#([^)]+)\)", md) if x not in anchors]
words = len(re.sub(r"```mermaid.*?```", "", md, flags=re.S).split())
print("sections:", len(parts), "| words:", words, "| mermaid:", md.count("```mermaid"),
      "| em dashes:", md.count("—"), "| broken anchors:", bad[:8])

import markdown_it
from playwright.sync_api import sync_playwright
mdi = markdown_it.MarkdownIt("commonmark", {"html": True}).enable("table")
def fence(self, tokens, idx, options, env):
    t = tokens[idx]; esc = t.content.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return '<pre class="mermaid">%s</pre>' % esc if t.info.strip() == "mermaid" else "<pre><code>%s</code></pre>" % esc
mdi.add_render_rule("fence", fence)
body = mdi.render(md)
body = re.sub(r"<h([123])>(.*?)</h\1>", lambda m: '<h%s id="%s">%s</h%s>' % (m.group(1), slug(re.sub("<[^>]+>", "", m.group(2)).replace("&amp;", "&")), m.group(2), m.group(1)), body)
i = body.find("<hr />")
if i > 0: body = '<section class="cover">' + body[:i] + "</section>" + body[i:]
size = "A4 landscape" if a.landscape else "A4"
page = """<!doctype html><html><head><meta charset="utf-8"><title>%s</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script>
<style>
@page { size: %s; margin: 14mm 13mm 15mm; }
body { font-family: Inter, Segoe UI, sans-serif; font-size: 10.5px; line-height: 1.5; color: #1c2233; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1 { font-size: 26px; margin: 0 0 6px; color: #0a3f86; }
h2 { font-size: 18px; color: #0a3f86; margin: 0 0 6px; padding-bottom: 4px; border-bottom: 2px solid #0a6ed1; }
h3 { font-size: 12.5px; margin: 12px 0 4px; break-after: avoid; }
hr { break-after: page; border: 0; margin: 0; }
table { border-collapse: collapse; width: 100%%; margin: 4px 0 8px; font-size: 9.5px; }
th { background: #e8f1fc; text-align: left; } th, td { border: 1px solid #d9deea; padding: 3px 6px; vertical-align: top; }
tr, pre.mermaid, blockquote, pre { break-inside: avoid; }
code { font-family: 'JetBrains Mono', monospace; font-size: .92em; background: #eef2f8; color: #0a5bb5; padding: 0 3px; border-radius: 3px; }
pre:not(.mermaid) { background: #f4f6fa; border: 1px solid #d9deea; border-radius: 6px; padding: 8px 10px; white-space: pre-wrap; font-size: 9px; }
pre:not(.mermaid) code { background: none; color: #1c2233; padding: 0; }
blockquote { margin: 6px 0; padding: 6px 12px; background: #f1f6fd; border-left: 4px solid #0a6ed1; } blockquote p { margin: 2px 0; }
pre.mermaid { text-align: center; margin: 6px 0; } pre.mermaid svg { max-width: 100%%; height: auto; }
p { margin: 4px 0 6px; } ul, ol { margin: 4px 0 6px; padding-left: 18px; } li { margin: 1px 0; }
a { color: #0a6ed1; text-decoration: none; } em { color: #4a5470; }
.cover { height: 255mm; display: flex; flex-direction: column; justify-content: center; padding: 0 16mm; border-radius: 14px; color: #fff; background: linear-gradient(150deg, #0f1a2e 0%%, #0a4fa0 58%%, #5b4bdb 100%%); }
.cover h1 { color: #fff; font-size: 38px; line-height: 1.1; margin: 0 0 14px; } .cover p { font-size: 14px; color: #fff; } .cover em { color: #dfe7ff; }
.cover blockquote { margin-top: 24px; background: rgba(255,255,255,.1); border-left-color: #9cc4ff; } .cover blockquote p { font-size: 11.5px; color: #e8eefc; }
</style></head><body>%s
<script>
mermaid.initialize({ startOnLoad: false, securityLevel: "loose", theme: "base", flowchart: { curve: "basis", htmlLabels: true, useMaxWidth: true },
 themeVariables: { fontFamily: "Inter, Segoe UI, sans-serif", fontSize: "13px", primaryColor: "#e8f1fc", primaryTextColor: "#1c2233", primaryBorderColor: "#0a6ed1", lineColor: "#7a839c", secondaryColor: "#f0ebfd", tertiaryColor: "#ffffff", clusterBkg: "#f8fafd", clusterBorder: "#d9deea", edgeLabelBackground: "#ffffff" } });
window.__errs = [];
(async function () {
  await document.fonts.load("13px Inter"); await document.fonts.ready;
  const els = [...document.querySelectorAll("pre.mermaid")];
  for (let i = 0; i < els.length; i++) {
    try { await mermaid.parse(els[i].textContent); }
    catch (e) { let n = els[i]; while (n && n.tagName !== "H2") n = n.previousElementSibling || n.parentElement;
      window.__errs.push({ i, section: n ? n.textContent : "?", err: String(e.message || e).split("\\n").slice(0, 3).join(" ") }); els[i].removeAttribute("class"); }
  }
  await mermaid.run({ nodes: [...document.querySelectorAll("pre.mermaid")] });
  document.querySelectorAll("pre.mermaid svg").forEach(function (svg) {
    var vb = svg.viewBox && svg.viewBox.baseVal; if (!vb || !vb.width) return;
    svg.style.maxHeight = vb.height / vb.width > 0.9 ? "175mm" : "115mm";
    svg.style.maxWidth = Math.min(vb.width * 1.15, 1000) + "px"; svg.style.width = "100%%";
  });
  window.__done = true;
})();
</script></body></html>""" % (a.title, size, body)
work = out.parent / ("_" + out.stem + "_render.html")
work.write_text(page, encoding="utf-8")
pdf = pathlib.Path(a.pdf) if a.pdf else out.parent / ("_" + out.stem + "_estimate.pdf")
footer = a.footer or a.title
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome"); pg = b.new_page()
        pg.goto(work.as_uri(), wait_until="networkidle"); pg.wait_for_function("window.__done === true", timeout=180000)
        errs = pg.evaluate("window.__errs")
        print("mermaid errors:", len(errs)); [print("  ", e) for e in errs]
        pg.emulate_media(media="print")
        pg.pdf(path=str(pdf), format="A4", landscape=a.landscape, print_background=True, prefer_css_page_size=True,
               display_header_footer=True, header_template="<div></div>",
               footer_template='<div style="width:100%%;font-size:8px;color:#7a839c;padding:0 13mm;display:flex;justify-content:space-between;font-family:Segoe UI,sans-serif"><span>%s</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>' % footer.replace("&", "&amp;"),
               margin={"top": "14mm", "bottom": "15mm", "left": "13mm", "right": "13mm"})
        b.close()
finally:
    work.unlink(missing_ok=True)
import pypdfium2
print("PDF:", pdf, "| A4 pages:", len(pypdfium2.PdfDocument(str(pdf))), "| KB:", round(pdf.stat().st_size / 1024))
if not a.pdf: print("(estimate only; pass --pdf to keep a PDF)")
