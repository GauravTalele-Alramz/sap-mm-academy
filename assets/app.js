/* Skills Academy — shared behaviour for every skill track: sidebar, TOC, progress, theme, mermaid.
   Page attributes on <body>:
     data-root   path back to the platform root  ("" on /index.html, "../../" on a track home, "../../../" on a topic)
     data-track  track id = folder name under /tracks (omit on the platform home)
     data-topic  topic file name (topic pages only) */
(function () {
  "use strict";
  /* Stop Mermaid's own auto-render on window load: it would draw diagrams while the access gate still hides
     the page (display:none), which yields broken "Syntax error" images. renderMermaid() draws them after unlock. */
  if (window.mermaid) window.mermaid.initialize({ startOnLoad: false });
  var body = document.body;
  var root = body.getAttribute("data-root") || "";
  var trackId = body.getAttribute("data-track") || "";
  var currentFile = body.getAttribute("data-topic") || "";
  var TRACK = trackId ? (window.ACADEMY_TRACKS || {})[trackId] || null : null;
  var ACADEMY = window.ACADEMY || { name: "Skills Academy", tagline: "Multi-skill learning platform", logo: "SA", tracks: [] };
  var NAV = TRACK ? TRACK.stages : [];
  var trackBase = trackId ? root + "tracks/" + trackId + "/" : "";
  var flat = [];
  NAV.forEach(function (s) { s.topics.forEach(function (t) { t.stage = s.stage; flat.push(t); }); });

  /* ---------- safe storage ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function doneKey(id) { return "academy-done-" + id; }
  function loadDone(id, legacyKey) {
    var d = store.get(doneKey(id), null);
    if (d === null && legacyKey) { d = store.get(legacyKey, null); if (d) store.set(doneKey(id), d); }
    return d || {};
  }
  var done = TRACK ? loadDone(trackId, TRACK.legacyStorageKey) : {};

  /* ---------- theme ---------- */
  var savedTheme = store.get("academy-theme", null);
  if (savedTheme === null) { savedTheme = store.get("sapmm-theme", null); if (savedTheme) store.set("academy-theme", savedTheme); }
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
    var logo = TRACK ? TRACK.logo : ACADEMY.logo;
    var html = '' +
      '<button type="button" class="side-collapse" id="collapseBtn" aria-label="Hide menu" title="Hide menu">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m15 18-6-6 6-6"/></svg></button>' +
      (TRACK ? '<a class="side-switch" href="' + root + 'index.html">← All skills · ' + esc(ACADEMY.name) + '</a>' : '') +
      '<a class="brand" href="' + (TRACK ? trackBase : root) + 'index.html"><div class="brand-logo"' + (TRACK && TRACK.color ? ' style="background:' + esc(TRACK.color) + '"' : '') + '>' + esc(logo) + '</div><div><div class="brand-name">' + esc(TRACK ? TRACK.title : ACADEMY.name) + '</div><div class="brand-sub">' + esc(TRACK ? TRACK.subtitle || "" : ACADEMY.tagline) + '</div></div></a>' +
      '<div class="side-search"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" id="navSearch" placeholder="' + (TRACK ? 'Search topics…' : 'Search skills…') + '  ( / )" autocomplete="off"></div>' +
      (TRACK ? '<div class="side-progress"><span id="progTxt"></span><div class="bar"><span id="progBar"></span></div></div>' : '') +
      '<nav class="side-nav" id="sideNav">';
    if (TRACK) html += '<a class="nav-home' + (currentFile ? '' : ' active') + '" href="' + trackBase + 'index.html"><span class="nav-num">⌂</span>Track Home &amp; Roadmap</a>';
    if (TRACK && TRACK.resources && TRACK.resources.length) html += '<a class="nav-home" href="' + trackBase + 'index.html#resources"><span class="nav-num">⤓</span>Resources · ' + TRACK.resources.length + '</a>';
    else html += homeNav();
    var collapsed = store.get("academy-collapsed-" + trackId, {});
    NAV.forEach(function (s) {
      var hasCurrent = s.topics.some(function (t) { return t.file === currentFile; });
      var isCol = collapsed[s.stage] && !hasCurrent;
      html += '<div class="nav-stage' + (isCol ? ' collapsed' : '') + '" data-stage="' + esc(s.stage) + '">' +
        '<button class="nav-stage-title" type="button" aria-expanded="' + (!isCol) + '"><span>' + esc(s.stage) + ' · ' + s.topics.length + '</span><svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m6 9 6 6 6-6"/></svg></button><ul class="nav-list">';
      s.topics.forEach(function (t) {
        var active = t.file === currentFile;
        html += '<li data-search="' + esc((t.title + ' ' + (t.desc || '')).toLowerCase()) + '"><a class="nav-link' + (active ? ' active' : '') + (done[t.file] ? ' done' : '') + '" href="' + trackBase + 'topics/' + t.file + '"' + (active ? ' aria-current="page"' : '') + '><span class="nav-num">' + (done[t.file] ? '✓' : t.n) + '</span><span>' + esc(t.title) + '</span></a>';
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
      var title = currentFile ? (flat.filter(function (t) { return t.file === currentFile; })[0] || {}).title : (TRACK ? TRACK.title : ACADEMY.name);
      tb.innerHTML = '<button type="button" id="menuBtn" aria-label="Open menu" title="Open menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button><span class="t-title">' + esc(title || "") + '</span>';
      page.insertBefore(tb, page.firstChild);
      document.getElementById("menuBtn").addEventListener("click", function () {
        if (isMobile()) body.classList.add("nav-open"); else setCollapsed(false);
      });
    }
    scrim.addEventListener("click", function () { body.classList.remove("nav-open"); });
    document.getElementById("collapseBtn").addEventListener("click", function () {
      if (isMobile()) body.classList.remove("nav-open"); else setCollapsed(true);
    });
    aside.addEventListener("click", function (e) { if (e.target.closest("a")) body.classList.remove("nav-open"); });

    // collapse
    [].forEach.call(aside.querySelectorAll(".nav-stage-title"), function (b) {
      b.addEventListener("click", function () {
        var st = b.parentNode; st.classList.toggle("collapsed");
        var c = store.get("academy-collapsed-" + trackId, {}); c[st.getAttribute("data-stage")] = st.classList.contains("collapsed");
        b.setAttribute("aria-expanded", !st.classList.contains("collapsed"));
        store.set("academy-collapsed-" + trackId, c);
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
      if ((e.ctrlKey || e.metaKey) && (e.key === "b" || e.key === "B") && !isMobile()) { e.preventDefault(); setCollapsed(!body.classList.contains("nav-collapsed")); }
    });

    document.getElementById("themeBtn").addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      store.set("academy-theme", next);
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

  /* ---------- drawer: the left menu collapses on desktop and slides in on mobile ---------- */
  function isMobile() { return window.matchMedia("(max-width: 900px)").matches; }
  function setCollapsed(c) {
    body.classList.toggle("nav-collapsed", c);
    store.set("academy-nav-collapsed", c);
  }
  if (store.get("academy-nav-collapsed", false)) body.classList.add("nav-collapsed");

  /* ---------- downloadable resources (track home) ---------- */
  function buildResources() {
    var host = document.getElementById("trackResources");
    if (!host || !TRACK) return;
    var list = TRACK.resources || [];
    if (!list.length) { host.innerHTML = '<p class="res-empty">No resources yet.</p>'; return; }
    host.innerHTML = '<div class="res-list">' + list.map(function (r) {
      var href = trackBase + r.file, name = r.file.split("/").pop();
      var meta = [r.type, r.pages ? r.pages + " pages" : "", r.size, r.updated ? "Updated " + r.updated : ""].filter(Boolean).join(" · ");
      return '<div class="res-item"><div class="res-icon">' + esc((r.type || "FILE").slice(0, 4)) + '</div>' +
        '<div class="res-body"><h3>' + esc(r.title) + '</h3>' + (r.desc ? '<p>' + esc(r.desc) + '</p>' : '') + '<span class="res-meta">' + esc(meta) + '</span></div>' +
        '<div class="res-actions"><a class="res-btn" href="' + esc(href) + '" download="' + esc(name) + '">⤓ Download</a>' +
        '<a class="res-btn alt" href="' + esc(href) + '" target="_blank" rel="noopener">Open</a></div></div>';
    }).join("") + '</div>';
  }

  /* platform home: one sidebar group per category, one link per skill */
  function homeNav() {
    var groups = [], byCat = {};
    ACADEMY.tracks.forEach(function (t) {
      var c = t.category || "Skills";
      if (!byCat[c]) { byCat[c] = []; groups.push(c); }
      byCat[c].push(t);
    });
    var h = "";
    groups.forEach(function (c) {
      h += '<div class="nav-stage" data-stage="' + esc(c) + '"><div class="nav-stage-title"><span>' + esc(c) + ' · ' + byCat[c].length + '</span></div><ul class="nav-list">';
      byCat[c].forEach(function (t) {
        var live = t.status !== "soon";
        h += '<li data-search="' + esc((t.title + ' ' + (t.desc || '') + ' ' + c).toLowerCase()) + '"><a class="nav-link' + (live ? '' : ' soon') + '" href="' + (live ? root + 'tracks/' + t.id + '/index.html' : '#') + '"><span class="nav-num">' + esc(t.logo || "•") + '</span><span>' + esc(t.title) + (live ? '' : ' <em>(soon)</em>') + '</span></a></li>';
      });
      h += '</ul></div>';
    });
    return h;
  }

  function updateProgress() {
    if (!TRACK) return;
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
    toc.className = "toc"; toc.id = "toc"; toc.setAttribute("aria-label", "On this page");
    var h = '<div class="toc-head"><div class="toc-title">On this page</div>' +
      '<button type="button" class="toc-close" id="tocClose" aria-label="Hide page index" title="Hide page index">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m9 18 6-6-6-6"/></svg></button></div>';
    chapters.forEach(function (c) { h += '<a href="#' + c.id + '" data-target="' + c.id + '">' + esc(chapterLabel(c)) + '</a>'; });
    toc.innerHTML = h;
    wrap.appendChild(toc);

    /* right-hand index drawer: collapses on wide screens, slides in on narrow ones */
    var tab = document.createElement("button");
    tab.type = "button"; tab.className = "toc-tab"; tab.id = "tocTab";
    tab.setAttribute("aria-controls", "toc"); tab.title = "Show page index";
    tab.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m15 18-6-6 6-6"/></svg><span>On this page</span>';
    body.appendChild(tab);
    function narrow() { return window.matchMedia("(max-width: 1200px)").matches; }
    function setTocCollapsed(c) { body.classList.toggle("toc-collapsed", c); store.set("academy-toc-collapsed", c); }
    if (store.get("academy-toc-collapsed", false)) body.classList.add("toc-collapsed");
    tab.addEventListener("click", function () { if (narrow()) body.classList.add("toc-open"); else setTocCollapsed(false); });
    document.getElementById("tocClose").addEventListener("click", function () { if (narrow()) body.classList.remove("toc-open"); else setTocCollapsed(true); });
    toc.addEventListener("click", function (e) { if (e.target.closest("a") && narrow()) body.classList.remove("toc-open"); });
    var scrim = document.querySelector(".scrim");
    if (scrim) scrim.addEventListener("click", function () { body.classList.remove("toc-open"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") body.classList.remove("toc-open"); });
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
        store.set(doneKey(trackId), done); paint();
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
      else h += '<a class="prev" href="../index.html"><div class="lbl">← Back</div><div class="ttl">' + esc(TRACK.title) + ' Roadmap</div></a>';
      if (next) h += '<a class="next" href="' + next.file + '"><div class="lbl">Next →</div><div class="ttl">' + next.n + '. ' + esc(next.title) + '</div></a>';
      pg.innerHTML = h; content.appendChild(pg);
    }
  }

  /* ---------- copy buttons on code blocks ---------- */
  function buildCodeCopy() {
    [].forEach.call(document.querySelectorAll(".content .code"), function (box) {
      var head = box.querySelector(".code-head"), pre = box.querySelector("pre");
      if (!head || !pre || head.querySelector(".code-copy")) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "code-copy"; b.textContent = "Copy";
      b.addEventListener("click", function () {
        var txt = pre.innerText, done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallback(); });
        else fallback();
        function fallback() { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); done(); } catch (e) {} s.removeAllRanges(); }
      });
      head.appendChild(b);
    });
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
    /* Measure labels only after the web fonts are ready, otherwise labels get clipped. */
    var fontsReady = document.fonts && document.fonts.load
      ? Promise.all([document.fonts.load("14px Inter"), document.fonts.load("600 14px Inter"), document.fonts.ready]).catch(function () {})
      : Promise.resolve();
    fontsReady.then(function () { return window.mermaid.run({ nodes: els }); })
      .catch(function (e) { console.warn("Mermaid:", e); });
  }

  /* ---------- access gate ----------
     Every skill page (track home + topics) stays hidden until the learner enters the skill's 6-digit code.
     The code is checked against tracks/<id>/access.js (salted PBKDF2-SHA256 hash, never the plain code).
     access.js is loaded with a <script> tag (not fetch) so the site also works when opened straight from disk.
     Nothing about the unlock is stored: no localStorage, sessionStorage, cookie or HTTP cache. Every page load asks again. */
  function hexToBytes(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function bytesToHex(b) { return [].map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function verifyCode(code, cfg) {
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error("insecure"));
    return crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveBits"]).then(function (key) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(cfg.salt), iterations: cfg.iterations }, key, 256);
    }).then(function (bits) {
      var a = bytesToHex(bits), b = String(cfg.hash).toLowerCase(), diff = a.length ^ b.length;
      for (var i = 0; i < a.length && i < b.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
      return diff === 0;
    });
  }
  function gate(onUnlock) {
    var title = TRACK ? TRACK.title : trackId;
    var box = document.createElement("div");
    box.className = "gate";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "gateTitle");
    box.innerHTML = '<div class="gate-card">' +
      '<div class="brand-logo"' + (TRACK && TRACK.color ? ' style="background:' + esc(TRACK.color) + '"' : '') + '>' + esc(TRACK ? TRACK.logo : "🔒") + '</div>' +
      '<h1 id="gateTitle">' + esc(title) + '</h1>' +
      '<p>This skill is protected. Enter its 6-digit access code to continue.</p>' +
      '<form id="gateForm" autocomplete="off" novalidate>' +
      '<input id="gateCode" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" spellcheck="false" aria-label="6-digit access code" placeholder="••••••">' +
      '<button type="submit" id="gateBtn">Unlock</button></form>' +
      '<p class="gate-msg" id="gateMsg" role="alert"></p>' +
      '<a class="gate-back" href="' + root + 'index.html">← All skills</a></div>';
    body.appendChild(box);
    var form = box.querySelector("#gateForm"), input = box.querySelector("#gateCode"), btn = box.querySelector("#gateBtn"), msg = box.querySelector("#gateMsg");
    var fails = 0, lockedUntil = 0;
    function say(t, ok) { msg.textContent = t; msg.classList.toggle("ok", !!ok); }
    input.addEventListener("input", function () { input.value = input.value.replace(/\D/g, "").slice(0, 6); });
    setTimeout(function () { input.focus(); }, 0);

    var cfgP = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = trackBase + "access.js?nocache=" + Date.now();   // cache-buster: always load the current file
      s.onload = function () {
        var all = window.ACADEMY_ACCESS || {}, c = all[trackId];
        delete all[trackId]; s.remove();                       // keep nothing around after reading it
        if (!c || !c.salt || !c.hash || !c.iterations) reject(new Error("missing")); else resolve(c);
      };
      s.onerror = function () { s.remove(); reject(new Error("missing")); };
      document.head.appendChild(s);
    });
    cfgP.catch(function () { btn.disabled = true; say("No access code has been set up for this skill yet."); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = input.value; input.value = "";
      if (Date.now() < lockedUntil) { say("Too many attempts. Wait " + Math.ceil((lockedUntil - Date.now()) / 1000) + " s and try again."); return; }
      if (!/^\d{6}$/.test(code)) { say("The code must be exactly 6 digits."); input.focus(); return; }
      btn.disabled = true; say("Checking…", true);
      cfgP.then(function (cfg) { return verifyCode(code, cfg); }).then(function (ok) {
        btn.disabled = false;
        if (ok) { box.remove(); body.classList.add("unlocked"); onUnlock(); return; }
        fails++;
        if (fails % 5 === 0) lockedUntil = Date.now() + 30000;
        say(fails % 5 === 0 ? "Wrong code. Too many attempts, wait 30 s." : "Wrong code. Please try again.");
        input.focus();
      }, function (err) {
        btn.disabled = false;
        say(err && err.message === "insecure" ? "This browser cannot check the code here. Open the site over https or from disk." : "Could not check the code. Please try again.");
      });
    });
  }
  /* back/forward cache would restore an unlocked page from memory: reload so the gate shows again */
  window.addEventListener("pageshow", function (e) { if (e.persisted && trackId) location.reload(); });

  /* ---------- init ---------- */
  function init() {
    buildSidebar();
    buildToc();
    buildTopicExtras();
    buildResources();
    buildCodeCopy();
    wrapTables();
    if (location.hash) { var tgt = document.getElementById(location.hash.slice(1)); if (tgt) setTimeout(function () { tgt.scrollIntoView(); }, 0); }
    window.addEventListener("scroll", spy, { passive: true });
    spy();
    if (document.readyState === "complete") renderMermaid(); else window.addEventListener("load", function () { renderMermaid(); });
  }
  window.ACADEMY_updateProgress = updateProgress;
  window.ACADEMY_loadDone = loadDone;
  if (trackId) gate(init); else init();
})();
