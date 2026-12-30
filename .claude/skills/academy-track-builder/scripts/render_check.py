"""Open every page of a track in headless Chrome (file://), unlock the gate and report problems.

usage: python render_check.py <repo_root> <track_id> <access_code> [--shots <dir>] [--only <prefix,prefix>]
--only limits the run to files starting with a prefix (e.g. "index,01,1-3"): run several shards in parallel to finish sooner.
Reports per page: JS page errors, Mermaid diagrams rendered vs total (and Mermaid error boxes),
horizontal scroll at 1400px and 390px, missing chapters. Needs: pip install playwright; Chrome installed.
Run WITHOUT python -I (user site-packages) and with PYTHONIOENCODING=utf-8 on Windows.
"""
import sys, pathlib
from playwright.sync_api import sync_playwright

repo = pathlib.Path(sys.argv[1]).resolve(); tid = sys.argv[2]; code = sys.argv[3]
shots = pathlib.Path(sys.argv[sys.argv.index("--shots") + 1]) if "--shots" in sys.argv else None
track = repo / "tracks" / tid
pages = [track / "index.html"] + sorted((track / "topics").glob("[0-9]*.html"))

if "--only" in sys.argv:
    pre = tuple(sys.argv[sys.argv.index("--only") + 1].split(","))
    pages = [f for f in pages if f.name.startswith(pre)]

PROBE = """() => ({
  mermaidTotal: document.querySelectorAll('pre.mermaid').length,
  mermaidSvg: document.querySelectorAll('pre.mermaid svg').length,
  mermaidErr: [...document.querySelectorAll('pre.mermaid svg')].filter(s => s.getAttribute('aria-roledescription') === 'error').length,
  chapters: document.querySelectorAll('section.chapter[id]').length,
  hscroll: document.documentElement.scrollWidth > innerWidth + 1
})"""

problems = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for width in (1400, 390):
        pg = b.new_page(viewport={"width": width, "height": 900})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        for f in pages:
            errs.clear()
            pg.goto(f.as_uri())
            try:
                pg.wait_for_selector("#gateCode", timeout=8000)
                pg.fill("#gateCode", code); pg.click("#gateBtn")
                pg.wait_for_selector("body.unlocked", timeout=15000)
            except Exception as e:
                print("GATE FAIL", f.name, e); problems += 1; continue
            pg.wait_for_timeout(2500)
            r = pg.evaluate(PROBE)
            bad = errs or r["mermaidErr"] or r["mermaidSvg"] < r["mermaidTotal"] or r["hscroll"]
            if bad: problems += 1
            if bad or width == 1400:
                print(width, f.name, r, errs[:3] if errs else "", "<-- CHECK" if bad else "")
            if shots and width == 1400 and f.name.startswith(("index", "01", "07")):
                shots.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(shots / (f.stem + ".png")))
        pg.close()
    b.close()
print("pages with problems:", problems)
sys.exit(1 if problems else 0)
