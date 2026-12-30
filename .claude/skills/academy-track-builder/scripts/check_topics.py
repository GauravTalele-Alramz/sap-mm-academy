"""Static checks for topic pages.

usage: python check_topics.py [--ids ch1,ch2,...|auto] FILE [FILE ...]
--ids auto: handbook pages (tracks/kubernetes) with overview, s1..sN, refs.
Checks: tag nesting, chapter section ids and order, body attributes, script tags, em/en dashes,
raw '&', Mermaid hazards (labels with < > # ; , bare 'end', diagram type). Prints OK or the problems.
"""
import sys, re
from html.parser import HTMLParser

VOID = {"meta", "link", "br", "hr", "img", "input", "source", "area", "base", "col", "embed", "param", "track", "wbr"}
args = sys.argv[1:]
ids = ["ch%d" % i for i in range(1, 11)] + ["memory", "summary", "check"]
if args and args[0] == "--ids":
    ids = args[1].split(","); args = args[2:]

bad_total = 0
for f in args:
    s = open(f, encoding="utf-8").read()
    errs = []

    class P(HTMLParser):
        def __init__(self):
            super().__init__(); self.st = []; self.ids = []
        def handle_starttag(self, t, a):
            d = dict(a)
            if t == "section" and d.get("class", "").find("chapter") > -1 and "id" in d: self.ids.append(d["id"])
            if t not in VOID: self.st.append((t, self.getpos()))
        def handle_endtag(self, t):
            if t in VOID: return
            if not self.st: errs.append(("extra close", t, self.getpos())); return
            top = self.st.pop()
            if top[0] != t: errs.append(("mismatch", top, t, self.getpos()))

    p = P(); p.feed(s)
    if p.st: errs.append(("unclosed", p.st[-5:]))
    want = ["overview"] + ["s%d" % i for i in range(1, len(p.ids) - 1)] + ["refs"] if ids == ["auto"] else ids
    if p.ids != want: errs.append(("chapter ids", p.ids))
    if not re.search(r'<body data-root="\.\./\.\./\.\./" data-track="[a-z0-9-]+" data-topic="[^"]+">', s):
        errs.append(("body attributes",))
    if 'src="../nav.js"' not in s or 'src="../../../assets/app.js"' not in s:
        errs.append(("script tags",))
    if "—" in s: errs.append(("em dash", s.count("—")))
    for m in re.finditer(r'<pre class="mermaid">\n(.*?)</pre>', s, re.S):
        body = m.group(1)
        if not body.lstrip().startswith(("flowchart", "sequenceDiagram", "graph", "stateDiagram", "classDiagram")):
            errs.append(("mermaid type", body[:30]))
        for line in body.split("\n"):
            for lab in re.findall(r'"([^"]*)"', line):
                if re.search(r"[<>#;]", lab) or re.search(r"\bend\b", lab): errs.append(("mermaid label", line.strip()))
            if re.search(r"[#;<]", line) or re.search(r"&(?!amp;|lt;|gt;)", line): errs.append(("mermaid char", line.strip()))
            if re.search(r"\bend\b", line) and line.strip() != "end": errs.append(("mermaid end", line.strip()))
    text = re.sub(r'(?:href|src)="[^"]*"', "", s)  # URLs in attributes may contain & query separators
    for m in re.finditer(r"&(?![a-zA-Z]+;|#\d+;|#x[0-9a-fA-F]+;)", text):
        errs.append(("raw &", text[max(0, m.start() - 30):m.start() + 10].replace("\n", " ")))
    n = s.count("\n") + 1
    if errs: bad_total += 1
    print(f, n, "lines", "OK" if not errs else errs[:15])
sys.exit(1 if bad_total else 0)
