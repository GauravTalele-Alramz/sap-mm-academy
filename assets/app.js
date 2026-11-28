/* SAP MM Academy — shared behaviour: sidebar, TOC, progress, theme, mermaid */
(function () {
  "use strict";
  var NAV = window.SAPMM_NAV || [];
  var body = document.body;
  var root = body.getAttribute("data-root") || "";          // "" on index, "../" on topic pages
  var currentFile = body.getAttribute("data-topic") || "";  // e.g. "02-enterprise-structure.html"
  var flat = [];
  NAV.forEach(function (s) { s.topics.forEach(function (t) { t.stage = s.stage; flat.push(t); }); });

  /* ---------- safe storage ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var done = store.get("sapmm-done", {});

  /* ---------- theme ---------- */
  var savedTheme = store.get("sapmm-theme", null);
  if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);
  function isDark() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- chapters on this page ---------- */
  var chapters = [].slice.call(document.querySelectorAll(".content section.chapter[id]"));
  function chapterLabel(sec) {
    var h = sec.querySelector("h2");
    if (!h) return sec.id;
    var clone = h.cloneNode(true);
    var num = clone.querySelector(".ch-num");
    var prefix = num ? num.textContent.replace(/chapter\s*/i, "").trim() : "";
    if (num) num.remove();
    var txt = clone.textContent.trim();
    return (prefix && /^\d+[A-Z]?$/.test(prefix) ? prefix + ". " : "") + txt;
  }

  /* ---------- sidebar ---------- */
  function buildSidebar() {
    var aside = document.createElement("aside");
    aside.className = "sidebar";
    aside.setAttribute("aria-label", "Course navigation");
    var total = flat.length;
    var html = '' +
      '<a class="brand" href="' + root + 'index.html"><div class="brand-logo">MM</div><div><div class="brand-name">SAP MM Academy</div><div class="brand-sub">S/4HANA Functional Consultant Track</div></div></a>' +
      '<div class="side-search"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" id="navSearch" placeholder="Search topics…  ( / )" autocomplete="off"></div>' +
      '<div class="side-progress"><span id="progTxt"></span><div class="bar"><span id="progBar"></span></div></div>' +
      '<nav class="side-nav" id="sideNav">' +
      '<a class="nav-home' + (currentFile ? '' : ' active') + '" href="' + root + 'index.html"><span class="nav-num">⌂</span>Home & Learning Roadmap</a>';
    var collapsed = store.get("sapmm-collapsed", {});
    NAV.forEach(function (s) {
      var hasCurrent = s.topics.some(function (t) { return t.file === currentFile; });
      var isCol = collapsed[s.stage] && !hasCurrent;
      html += '<div class="nav-stage' + (isCol ? ' collapsed' : '') + '" data-stage="' + esc(s.stage) + '">' +
        '<button class="nav-stage-title" type="button" aria-expanded="' + (!isCol) + '"><span>' + esc(s.stage) + ' · ' + s.topics.length + '</span><svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m6 9 6 6 6-6"/></svg></button><ul class="nav-list">';
      s.topics.forEach(function (t) {
        var active = t.file === currentFile;
        html += '<li data-search="' + esc((t.title + ' ' + (t.desc || '')).toLowerCase()) + '"><a class="nav-link' + (active ? ' active' : '') + (done[t.file] ? ' done' : '') + '" href="' + root + 'topics/' + t.file + '"' + (active ? ' aria-current="page"' : '') + '><span class="nav-num">' + (done[t.file] ? '✓' : t.n) + '</span><span>' + esc(t.title) + '</span></a>';
        if (active && chapters.length) {
          html += '<ul class="nav-sub">';
          chapters.forEach(function (c) { html += '<li><a href="#' + c.id + '" data-target="' + c.id + '">' + esc(chapterLabel(c)) + '</a></li>'; });
          html += '</ul>';
        }
        html += '</li>';
      });
      html += '</ul></div>';
    });
    html += '</nav><div class="side-foot"><button type="button" id="themeBtn">◐ Theme</button><button type="button" id="topBtn">↑ Top</button></div>';
    aside.innerHTML = html;
    body.insertBefore(aside, body.firstChild);

    var scrim = document.createElement("div"); scrim.className = "scrim"; body.appendChild(scrim);
    var bar = document.createElement("div"); bar.id = "progress"; body.appendChild(bar);

    // topbar for mobile
    var page = document.querySelector(".page");
    if (page) {
      var tb = document.createElement("div");
      tb.className = "topbar";
      var title = currentFile ? (flat.filter(function (t) { return t.file === currentFile; })[0] || {}).title : "SAP MM Academy";
      tb.innerHTML = '<button type="button" id="menuBtn" aria-label="Open navigation"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button><span class="t-title">' + esc(title || "") + '</span>';
      page.insertBefore(tb, page.firstChild);
      document.getElementById("menuBtn").addEventListener("click", function () { body.classList.add("nav-open"); });
    }
    scrim.addEventListener("click", function () { body.classList.remove("nav-open"); });
    aside.addEventListener("click", function (e) { if (e.target.closest("a")) body.classList.remove("nav-open"); });

    // collapse
    [].forEach.call(aside.querySelectorAll(".nav-stage-title"), function (b) {
      b.addEventListener("click", function () {
        var st = b.parentNode; st.classList.toggle("collapsed");
        var c = store.get("sapmm-collapsed", {}); c[st.getAttribute("data-stage")] = st.classList.contains("collapsed");
        b.setAttribute("aria-expanded", !st.classList.contains("collapsed"));
        store.set("sapmm-collapsed", c);
      });
    });

    // search
    var input = document.getElementById("navSearch");
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      [].forEach.call(aside.querySelectorAll(".nav-stage"), function (st) {
        var any = false;
        [].forEach.call(st.querySelectorAll(".nav-list > li"), function (li) {
          var m = !q || li.getAttribute("data-search").indexOf(q) > -1;
          li.style.display = m ? "" : "none"; if (m) any = true;
        });
        st.style.display = any ? "" : "none";
        if (q) st.classList.remove("collapsed");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); input.focus(); }
      if (e.key === "Escape") body.classList.remove("nav-open");
    });

    document.getElementById("themeBtn").addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      store.set("sapmm-theme", next);
      renderMermaid(true);
    });
    document.getElementById("topBtn").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

    var act = aside.querySelector(".nav-link.active");
    if (act) setTimeout(function () {
      var nav = document.getElementById("sideNav");
      nav.scrollTop = act.offsetTop - nav.offsetTop - nav.clientHeight / 3;
    }, 0);
    updateProgress();
  }

  function updateProgress() {
    var n = flat.filter(function (t) { return done[t.file]; }).length;
    var txt = document.getElementById("progTxt"), b = document.getElementById("progBar");
    if (txt) txt.textContent = "Your progress: " + n + " / " + flat.length + " topics";
    if (b) b.style.width = (flat.length ? (n / flat.length) * 100 : 0) + "%";
    [].forEach.call(document.querySelectorAll(".topic-card[data-file]"), function (c) {
      c.classList.toggle("done", !!done[c.getAttribute("data-file")]);
    });
  }

  /* ---------- right TOC + scrollspy ---------- */
  function buildToc() {
    var wrap = document.querySelector(".content-wrap");
    if (!wrap || !chapters.length) return;
    var toc = document.createElement("aside");
    toc.className = "toc";
    var h = '<div class="toc-title">On this page</div>';
    chapters.forEach(function (c) { h += '<a href="#' + c.id + '" data-target="' + c.id + '">' + esc(chapterLabel(c)) + '</a>'; });
    toc.innerHTML = h;
    wrap.appendChild(toc);
  }
  function spy() {
    var y = window.scrollY + 120, cur = null;
    chapters.forEach(function (c) { if (c.offsetTop <= y) cur = c.id; });
    [].forEach.call(document.querySelectorAll("[data-target]"), function (a) { a.classList.toggle("current", a.getAttribute("data-target") === cur); });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = document.getElementById("progress");
    if (p) p.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }

  /* ---------- topic hero extras + pager ---------- */
  function buildTopicExtras() {
    if (!currentFile) return;
    var idx = -1; flat.forEach(function (t, i) { if (t.file === currentFile) idx = i; });
    if (idx < 0) return;
    var hero = document.querySelector(".topic-hero");
    if (hero && !hero.querySelector(".hero-actions")) {
      var a = document.createElement("div"); a.className = "hero-actions";
      a.innerHTML = '<button type="button" class="btn-done" id="doneBtn"></button>';
      hero.appendChild(a);
      var btn = a.querySelector("button");
      var paint = function () { btn.textContent = done[currentFile] ? "✓ Completed" : "Mark topic as completed"; btn.classList.toggle("is-done", !!done[currentFile]); };
      paint();
      btn.addEventListener("click", function () {
        if (done[currentFile]) delete done[currentFile]; else done[currentFile] = true;
        store.set("sapmm-done", done); paint();
        var link = document.querySelector('.nav-link[href$="' + currentFile + '"]');
        if (link) { link.classList.toggle("done", !!done[currentFile]); link.querySelector(".nav-num").textContent = done[currentFile] ? "✓" : flat[idx].n; }
        updateProgress();
      });
    }
    var content = document.querySelector(".content");
    if (content && !content.querySelector(".pager")) {
      var pg = document.createElement("nav"); pg.className = "pager";
      var prev = flat[idx - 1], next = flat[idx + 1], h = "";
      if (prev) h += '<a class="prev" href="' + prev.file + '"><div class="lbl">← Previous</div><div class="ttl">' + prev.n + '. ' + esc(prev.title) + '</div></a>';
      else h += '<a class="prev" href="../index.html"><div class="lbl">← Back</div><div class="ttl">Learning Roadmap</div></a>';
      if (next) h += '<a class="next" href="' + next.file + '"><div class="lbl">Next →</div><div class="ttl">' + next.n + '. ' + esc(next.title) + '</div></a>';
      pg.innerHTML = h; content.appendChild(pg);
    }
  }

  /* ---------- wrap bare tables ---------- */
  function wrapTables() {
    [].forEach.call(document.querySelectorAll(".content table"), function (t) {
      if (t.parentNode.classList.contains("table-wrap")) return;
      var w = document.createElement("div"); w.className = "table-wrap";
      t.parentNode.insertBefore(w, t); w.appendChild(t);
    });
  }

  /* ---------- mermaid ---------- */
  var mermaidSrc = [];
  function renderMermaid(rerender) {
    if (!window.mermaid) {
      [].forEach.call(document.querySelectorAll("pre.mermaid"), function (el) { el.style.visibility = "visible"; el.style.whiteSpace = "pre-wrap"; el.style.textAlign = "left"; });
      return;
    }
    var els = [].slice.call(document.querySelectorAll("pre.mermaid"));
    if (!mermaidSrc.length) els.forEach(function (el, i) { mermaidSrc[i] = el.textContent; });
    if (rerender) els.forEach(function (el, i) { el.removeAttribute("data-processed"); el.innerHTML = ""; el.textContent = mermaidSrc[i]; });
    var dark = isDark();
    window.mermaid.initialize({
      startOnLoad: false, securityLevel: "loose", theme: "base",
      flowchart: { curve: "basis", htmlLabels: true, useMaxWidth: true },
      themeVariables: dark ? {
        fontFamily: "Inter, Segoe UI, sans-serif", fontSize: "14px",
        primaryColor: "#1b2a4a", primaryTextColor: "#e6e9f2", primaryBorderColor: "#4da3ff",
        lineColor: "#7d8aa8", secondaryColor: "#241c42", tertiaryColor: "#151c2e",
        background: "#1b2338", mainBkg: "#1b2a4a", clusterBkg: "#151c2e", clusterBorder: "#26304a",
        edgeLabelBackground: "#1b2338", noteBkgColor: "#33270f", noteTextColor: "#f2e3c4", actorBkg: "#1b2a4a", actorTextColor: "#e6e9f2", signalColor: "#b4bccf", signalTextColor: "#e6e9f2"
      } : {
        fontFamily: "Inter, Segoe UI, sans-serif", fontSize: "14px",
        primaryColor: "#e8f1fc", primaryTextColor: "#1c2233", primaryBorderColor: "#0a6ed1",
        lineColor: "#7a839c", secondaryColor: "#f0ebfd", tertiaryColor: "#ffffff",
        background: "#f1f3f9", mainBkg: "#e8f1fc", clusterBkg: "#ffffff", clusterBorder: "#e3e6ef",
        edgeLabelBackground: "#f1f3f9", noteBkgColor: "#fdf3e2", noteTextColor: "#5a3b00", actorBkg: "#e8f1fc", actorTextColor: "#1c2233"
      }
    });
    try {
      var p = window.mermaid.run({ nodes: els });
      if (p && p.catch) p.catch(function (e) { console.warn("Mermaid:", e); });
    } catch (e) { console.warn("Mermaid:", e); }
  }

  /* ---------- init ---------- */
  buildSidebar();
  buildToc();
  buildTopicExtras();
  wrapTables();
  window.addEventListener("scroll", spy, { passive: true });
  spy();
  if (document.readyState === "complete") renderMermaid(); else window.addEventListener("load", function () { renderMermaid(); });
  window.SAPMM_updateProgress = updateProgress;
})();
