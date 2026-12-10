/* =====================================================================
   propozycje.js – text proposals for the client (01.12.2026)

   On 01.12.2026 the client said the texts on the pages sent to him for the
   layout acceptance were not the ones he had sent, and he could not compare,
   because his comments disappear from the comment bar once marked done.
   This layer marks every text of ours that differs from what he sent: the
   text is red, a small marker stands after it, and the marker opens a note –
   what he sent, why we put in our text – with two actions: "Akceptuj
   propozycję" and "Skomentuj".

   Data: propozycje-dane.js (window.CW_PROPOZYCJE – one entry per marked
   text: id, strona, tekst, gdzie, darek, dlaczego). Loaded by chrome.js
   (startProposals) on the pages of a version folder; off under automation
   (QA, CE index screenshots) unless ?propozycje=1, off for good with
   ?propozycje=0 (remembered).

   Finding the text: the entry's text is searched in the rendered page (or
   in the container given in "gdzie"), with runs of white space collapsed,
   across element boundaries; every text node it covers gets its own
   span.cw-prop-txt. Pages that render later (shop cards, the calculator)
   are searched again after their changes, a few times.

   Actions: the same Cloudflare Worker as the comment bar (chrome.js UWAGI),
   one POST per action, so they land in the comment file and in
   _narzedzia/uwagi.py lista like any comment: "[P-07] Akceptuję propozycję"
   or "[P-07] <comment>". The note shows the reactions already made (GET of
   the page's comments). The reader's name is the comment bar's
   (localStorage "cw-uwagi-kto"); asked for in the note when missing.
   ===================================================================== */
(function () {
  "use strict";
  var ALL = window.CW_PROPOZYCJE;
  if (!ALL || !ALL.length || window.CW_PROPOZYCJE_ON) return;
  window.CW_PROPOZYCJE_ON = true;
  var CFG = window.CW_UWAGI_CFG || {};
  var PAGE = (/([\w-]+\.html)$/.exec(location.pathname) || [0, "home.html"])[1];
  var items = ALL.filter(function (p) { return p.strona === PAGE; });
  if (!items.length) return;

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  var CSS = `
.cw-prop-txt{color:var(--cw-prop-red,#d0021b)!important;-webkit-text-fill-color:currentColor;
  text-decoration:underline;text-decoration-color:currentColor;text-decoration-thickness:1px;text-underline-offset:3px}
.cw-prop-txt.is-jasny{--cw-prop-red:#ff8a8a}
.cw-prop-txt.is-ok{color:inherit!important;-webkit-text-fill-color:inherit;text-decoration-style:dotted;text-decoration-color:#1a8a3a}
.cw-prop-mk{all:unset;box-sizing:border-box;display:inline-grid;place-items:center;width:20px;height:20px;margin:0 0 0 4px;
  vertical-align:-3px;border-radius:50%;background:#d0021b;color:#fff;cursor:pointer;box-shadow:0 0 0 2px #fff;
  font:600 11px/1 system-ui,sans-serif;letter-spacing:0;text-transform:none}
.cw-prop-mk svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.cw-prop-mk.is-ok{background:#1a8a3a}
.cw-prop-mk:focus-visible{outline:2px solid #1a1a1a;outline-offset:2px}
.cw-prop-pop{position:fixed;z-index:2147483001;box-sizing:border-box;width:380px;max-width:calc(100vw - 24px);
  max-height:min(70vh,560px);overflow:auto;padding:16px 16px 14px;border-radius:12px;background:#fff;color:#1a1a1a;
  box-shadow:0 12px 40px rgba(0,0,0,.22);font:14px/1.45 var(--w-font-sans,system-ui,sans-serif);text-align:left;
  text-transform:none;letter-spacing:0;white-space:normal}
.cw-prop-pop *{box-sizing:border-box}
.cw-prop-pop__top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 8px}
.cw-prop-pop__tytul{margin:0;font-weight:600;font-size:13px;color:#d0021b}
.cw-prop-pop__x{all:unset;cursor:pointer;width:24px;height:24px;display:grid;place-items:center;border-radius:6px;font-size:18px;line-height:1;color:#555}
.cw-prop-pop__x:hover{background:#f0f0f0}
.cw-prop-pop p{margin:0 0 8px}
.cw-prop-pop__cyt{margin:0 0 10px;padding:8px 10px;border-left:3px solid #c8c8c8;background:#f6f6f4;color:#333;white-space:pre-line}
.cw-prop-pop__reakcje{margin:10px 0 0;padding:8px 0 0;border-top:1px solid #e6e6e6;display:grid;gap:6px;font-size:13px}
.cw-prop-pop__reakcja b{font-weight:600}
.cw-prop-pop__ok{color:#1a8a3a;font-weight:600}
.cw-prop-pop__akcje{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}
.cw-prop-pop__btn{all:unset;cursor:pointer;padding:8px 12px;border-radius:8px;font-weight:600;font-size:13px;line-height:1.2}
.cw-prop-pop__btn--glowny{background:#1a1a1a;color:#fff}
.cw-prop-pop__btn--drugi{background:#fff;color:#1a1a1a;box-shadow:inset 0 0 0 1px #c8c8c8}
.cw-prop-pop__btn:focus-visible{outline:2px solid #d0021b;outline-offset:2px}
.cw-prop-pop__pole{width:100%;font:inherit;padding:8px 10px;border:1px solid #c8c8c8;border-radius:8px;margin:8px 0 0}
textarea.cw-prop-pop__pole{min-height:84px;resize:vertical}
.cw-prop-pop__info{margin:8px 0 0;font-size:12px;color:#555}
.cw-prop-pop__info.is-blad{color:#b91c1c}
@media (max-width:560px){.cw-prop-pop{left:12px!important;right:12px;bottom:12px;top:auto!important;width:auto}}
@media print{.cw-prop-mk,.cw-prop-pop{display:none}.cw-prop-txt{color:inherit!important}}`;
  var st = document.createElement("style");
  st.id = "cw-propozycje-css";
  st.textContent = CSS;
  document.head.appendChild(st);

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  var OK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
  var SKIP = "script,style,noscript,template,svg,.cw-prop-pop,.cw-prop-mk,[data-feedback-toolbar],agentation-toolbar";

  /* ---- finding a text in the rendered page -------------------------------- */
  function norm(c) {
    if (c === " " || c === " ") return " ";
    if (c === "„" || c === "”" || c === "“") return '"';
    return c;
  }
  /* the nearest ancestor that is not an inline box: text in two different
     boxes reads with a space between, even without one in the source */
  function boxOf(el, cache) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      var d = cache.get(e);
      if (d === undefined) { d = window.getComputedStyle(e).display; cache.set(e, d); }
      if (d !== "inline" && d !== "contents") return e;
    }
    return document.body;
  }
  function index(root) {
    var s = "", map = [], cache = new Map(), prevBox = null;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        return p && !p.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    for (var n = w.nextNode(); n; n = w.nextNode()) {
      var t = n.nodeValue;
      if (!t) continue;
      var box = boxOf(n.parentElement, cache);
      if (prevBox && box !== prevBox && s.length && s[s.length - 1] !== " ") { s += " "; map.push([n, 0]); }
      prevBox = box;
      for (var i = 0; i < t.length; i++) {
        var c = norm(t[i]);
        if (/\s/.test(c)) {
          if (!s.length || s[s.length - 1] === " ") continue;
          c = " ";
        }
        s += c;
        map.push([n, i]);
      }
    }
    return { s: s, map: map };
  }
  function needle(t) {
    return String(t || "").replace(/[  ]/g, " ").replace(/[„”“]/g, '"').replace(/\s+/g, " ").trim();
  }
  function lightText(el) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(window.getComputedStyle(el).color || "");
    if (!m) return false;
    var l = (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
    return l > 0.6;
  }
  /* one occurrence: every text node it covers gets its own span; the marker
     after the last one (never inside a link, a button or a label) */
  function wrapOne(p, ix, at, len) {
    var spans = [], parts = [], seen = [];
    for (var k = at; k < at + len; k++) {
      var m = ix.map[k], node = m[0];
      var j = seen.indexOf(node);
      if (j < 0) { seen.push(node); parts.push({ node: node, a: m[1], b: m[1] + 1 }); }
      else parts[j].b = Math.max(parts[j].b, m[1] + 1);
    }
    parts.forEach(function (pt) {
      var node = pt.node, n = node.nodeValue.length, a = Math.min(pt.a, n), b = Math.min(pt.b, n);
      if (b <= a) return;
      if (b < n) node.splitText(b);
      var mid = a > 0 ? node.splitText(a) : node;
      var sp = document.createElement("span");
      sp.className = "cw-prop-txt";
      sp.setAttribute("data-prop", p.id);
      if (lightText(mid.parentElement)) sp.classList.add("is-jasny");
      mid.parentNode.insertBefore(sp, mid);
      sp.appendChild(mid);
      spans.push(sp);
    });
    if (!spans.length) return null;
    var mk = document.createElement("button");
    mk.type = "button";
    mk.className = "cw-prop-mk";
    mk.setAttribute("data-feedback-toolbar", "");
    mk.setAttribute("data-prop-mk", p.id);
    mk.setAttribute("aria-label", "Propozycja tekstu – zobacz, co przysłałeś");
    mk.setAttribute("aria-expanded", "false");
    mk.title = "Propozycja tekstu";
    mk.innerHTML = ICON;
    var end = spans[spans.length - 1];
    var host = end.closest("a,button,label,summary,[role=button],[role=tab],select,option");
    var after = host || end;
    after.parentNode.insertBefore(mk, after.nextSibling);
    mk.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      openNote(p, mk, e.detail === 0);
    });
    return { spans: spans, mk: mk };
  }
  /* the first occurrence, or every one with "wszystkie" (from the last to the
     first: splitting a text node keeps its head, so earlier positions stay valid) */
  function wrap(p, root) {
    var ix = index(root), nd = needle(p.tekst);
    if (!nd) return false;
    var at = [], i = ix.s.indexOf(nd);
    while (i >= 0) { at.push(i); if (!p.wszystkie) break; i = ix.s.indexOf(nd, i + nd.length); }
    if (!at.length) return false;
    var spans = [], mks = [];
    at.reverse().forEach(function (pos) {
      var r = wrapOne(p, ix, pos, nd.length);
      if (r) { spans = r.spans.concat(spans); mks.unshift(r.mk); }
    });
    if (!mks.length) return false;
    p._spans = spans;
    p._mks = mks;
    p._mk = mks[0];
    paint(p);
    return true;
  }
  function placed(p) { return p._mk && p._mk.isConnected && p._spans && p._spans[0].isConnected; }
  function markAll() {
    items.forEach(function (p) {
      if (placed(p)) return;
      var root = (p.gdzie && document.querySelector(p.gdzie)) || document.body;
      try { if (!wrap(p, root) && p.gdzie && root !== document.body) wrap(p, document.body); } catch (e) {}
    });
  }

  /* ---- reactions (worker of the comment bar) ------------------------------ */
  var reactions = {};
  function readReactions() {
    if (!CFG.adres || !window.fetch) return;
    fetch(CFG.adres + "?projekt=" + encodeURIComponent(CFG.projekt || "carbohort") + "&strona=" + encodeURIComponent(location.pathname))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (res) {
        if (!res || !res.uwagi) return;
        reactions = {};
        res.uwagi.forEach(function (u) {
          var m = /^\[(P-\d+)\]\s*([\s\S]*)$/.exec(u.komentarz || "");
          if (!m || u.usunieta) return;
          (reactions[m[1]] = reactions[m[1]] || []).push({ kto: u.kto, tekst: m[2], ok: /^Akceptuję propozycję/.test(m[2]) });
        });
        items.forEach(paint);
      })
      .catch(function () {});
  }
  function accepted(p) { return (reactions[p.id] || []).some(function (r) { return r.ok; }); }
  function paint(p) {
    if (!placed(p)) return;
    var ok = accepted(p);
    p._spans.forEach(function (s) { s.classList.toggle("is-ok", ok); });
    p._mks.forEach(function (mk) {
      mk.classList.toggle("is-ok", ok);
      mk.innerHTML = ok ? OK_ICON : ICON;
      mk.setAttribute("aria-label", ok ? "Propozycja tekstu – zaakceptowana" : "Propozycja tekstu – zobacz, co przysłałeś");
    });
  }
  function send(p, text, done) {
    var kto = lsGet("cw-uwagi-kto") || "";
    if (!CFG.adres) { done("Zapis nie jest ustawiony."); return; }
    var el = p._spans && p._spans[0] && p._spans[0].parentElement;
    var body = {
      projekt: CFG.projekt || "carbohort", typ: "nowa",
      id: "prop-" + p.id + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      kto: kto, strona: location.pathname, element: "Propozycja " + p.id,
      sciezka: el && el.id ? "#" + el.id : "[data-prop=\"" + p.id + "\"]",
      zaznaczenie: needle(p.tekst).slice(0, 300), komentarz: "[" + p.id + "] " + text,
      szer: window.innerWidth, x: 50, y: 0, fixed: false, przewiniecie: Math.round(window.scrollY)
    };
    fetch(CFG.adres, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        (reactions[p.id] = reactions[p.id] || []).push({ kto: kto, tekst: text, ok: /^Akceptuję propozycję/.test(text) });
        items.forEach(paint);
        done(null);
      })
      .catch(function () { done("Nie udało się zapisać. Spróbuj jeszcze raz."); });
  }

  /* ---- the note ------------------------------------------------------------ */
  var pop = null, popFor = null;
  /* who sent the text: kto in the data (Carbohort = the old carbohort.com) */
  var INTRO = { Darek: "Darek, przesyłałeś:", Sylwia: "Sylwia, przesyłałaś:", Adrian: "Adrian, przesyłałeś:", Carbohort: "Na dawnej stronie Carbohortu było:" };
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function closeNote() {
    if (pop) pop.remove();
    pop = null;
    if (popFor) popFor.setAttribute("aria-expanded", "false");
    popFor = null;
  }
  function position(mk) {
    if (!pop) return;
    var r = mk.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left - 12));
    var top = r.bottom + 8;
    if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 8);
    pop.style.left = left + "px";
    pop.style.top = top + "px";
  }
  function openNote(p, mk, byKeyboard) {
    if (popFor === mk) { closeNote(); return; }
    closeNote();
    pop = document.createElement("div");
    pop.className = "cw-prop-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "Propozycja tekstu");
    pop.setAttribute("data-feedback-toolbar", "");
    render(p);
    document.body.appendChild(pop);
    popFor = mk;
    mk.setAttribute("aria-expanded", "true");
    position(mk);
    var f = byKeyboard && pop.querySelector(".cw-prop-pop__btn");
    if (f) f.focus({ preventScroll: true });
  }
  function render(p, mode, info, bad) {
    var rs = reactions[p.id] || [];
    var kto = lsGet("cw-uwagi-kto") || "";
    var h = '<div class="cw-prop-pop__top"><p class="cw-prop-pop__tytul">Propozycja tekstu</p>' +
      '<button type="button" class="cw-prop-pop__x" aria-label="Zamknij">×</button></div>';
    if (p.darek) h += "<p>" + esc(INTRO[p.kto] || INTRO.Darek) + "</p><blockquote class=\"cw-prop-pop__cyt\">" + esc(p.darek) + "</blockquote>";
    h += "<p>" + esc(p.dlaczego) + "</p>";
    if (rs.length) {
      h += '<div class="cw-prop-pop__reakcje">' + rs.map(function (r) {
        return '<div class="cw-prop-pop__reakcja"><b>' + esc(r.kto || "?") + ":</b> " +
          (r.ok ? '<span class="cw-prop-pop__ok">zaakceptowane</span>' : esc(r.tekst)) + "</div>";
      }).join("") + "</div>";
    }
    if (mode === "komentarz") {
      h += '<form class="cw-prop-pop__form">' +
        (kto ? "" : '<input class="cw-prop-pop__pole" name="kto" maxlength="60" placeholder="Twoje imię" required autocomplete="given-name">') +
        '<textarea class="cw-prop-pop__pole" name="tekst" maxlength="2000" placeholder="Jak ma brzmieć ten tekst?" required></textarea>' +
        '<div class="cw-prop-pop__akcje"><button type="submit" class="cw-prop-pop__btn cw-prop-pop__btn--glowny">Wyślij komentarz</button>' +
        '<button type="button" class="cw-prop-pop__btn cw-prop-pop__btn--drugi" data-akcja="wroc">Wróć</button></div></form>';
    } else if (mode === "imie") {
      h += '<form class="cw-prop-pop__form"><input class="cw-prop-pop__pole" name="kto" maxlength="60" placeholder="Twoje imię" required autocomplete="given-name">' +
        '<div class="cw-prop-pop__akcje"><button type="submit" class="cw-prop-pop__btn cw-prop-pop__btn--glowny">Akceptuj propozycję</button>' +
        '<button type="button" class="cw-prop-pop__btn cw-prop-pop__btn--drugi" data-akcja="wroc">Wróć</button></div></form>';
    } else if (mode === "wyslane") {
      /* right after a comment: only the confirmation and Zamknij. The main
         "Akceptuj propozycję" stood where "Wyślij komentarz" had been and was
         taken for the next required step (07.12.2026) */
      h += '<p class="cw-prop-pop__info" role="status">' + esc(info) + "</p>" +
        '<div class="cw-prop-pop__akcje"><button type="button" class="cw-prop-pop__btn cw-prop-pop__btn--drugi" data-akcja="zamknij">Zamknij</button></div>';
      info = "";
    } else if (!accepted(p)) {
      h += '<div class="cw-prop-pop__akcje"><button type="button" class="cw-prop-pop__btn cw-prop-pop__btn--glowny" data-akcja="akceptuj">Akceptuj propozycję</button>' +
        '<button type="button" class="cw-prop-pop__btn cw-prop-pop__btn--drugi" data-akcja="komentarz">Skomentuj</button></div>';
    } else {
      h += '<div class="cw-prop-pop__akcje"><button type="button" class="cw-prop-pop__btn cw-prop-pop__btn--drugi" data-akcja="komentarz">Skomentuj</button></div>';
    }
    if (info) h += '<p class="cw-prop-pop__info' + (bad ? " is-blad" : "") + '" role="status">' + esc(info) + "</p>";
    pop.innerHTML = h;
    pop.querySelector(".cw-prop-pop__x").addEventListener("click", closeNote);
    pop.querySelectorAll("[data-akcja]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-akcja");
        if (a === "wroc") { render(p); return; }
        if (a === "zamknij") { var m = popFor; closeNote(); if (m) m.focus(); return; }
        if (a === "komentarz") { render(p, "komentarz"); var t = pop.querySelector("[name=kto]") || pop.querySelector("textarea"); if (t) t.focus(); return; }
        if (a === "akceptuj") {
          if (!lsGet("cw-uwagi-kto")) { render(p, "imie"); pop.querySelector("[name=kto]").focus(); return; }
          b.disabled = true;
          send(p, "Akceptuję propozycję", function (err) { render(p, null, err || "Zapisano – dziękuję.", !!err); });
        }
      });
    });
    var form = pop.querySelector("form");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var kf = form.elements.kto;
      if (kf) { var k = kf.value.trim(); if (!k) return; lsSet("cw-uwagi-kto", k); }
      if (mode === "imie") { send(p, "Akceptuję propozycję", function (err) { render(p, null, err || "Zapisano – dziękuję.", !!err); }); return; }
      var t = form.elements.tekst.value.trim();
      if (!t) return;
      form.querySelector("button[type=submit]").disabled = true;
      send(p, t, function (err) { render(p, err ? "komentarz" : "wyslane", err || "Zapisano – dziękuję.", !!err); });
    });
    if (popFor) position(popFor);
  }
  document.addEventListener("click", function (e) {
    if (pop && !pop.contains(e.target) && !(e.target.closest && e.target.closest(".cw-prop-mk"))) closeNote();
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && pop) { var m = popFor; closeNote(); if (m) m.focus(); } });
  window.addEventListener("resize", function () { if (popFor) position(popFor); });
  window.addEventListener("scroll", function () { if (popFor) position(popFor); }, { passive: true });

  /* ---- start ----------------------------------------------------------------- */
  function start() {
    markAll();
    readReactions();
    /* pages that render later (shop cards, calculator, popups filled on open) */
    var runs = 0, timer = 0;
    var mo = new MutationObserver(function (recs) {
      if (recs.every(function (r) { return r.target.closest && r.target.closest(".cw-prop-pop,.cw-prop-mk"); })) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (items.every(placed)) return;
        if (++runs > 40) { mo.disconnect(); return; }
        markAll();
      }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.CW_PROPOZYCJE_STAN = function () {
      return items.map(function (p) { return { id: p.id, znaleziony: placed(p), zaakceptowany: accepted(p) }; });
    };
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", function () { setTimeout(start, 300); });
})();
