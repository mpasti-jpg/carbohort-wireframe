/* ==========================================================================
   CE-92 – Order table (c5-order)
   General module: reads the DOM only. Rows, prices and quantities stand in
   the HTML; without this script the table and the order panel still show the
   quantities and amounts written there.

   Prices of a row (net, in grosze)
   - data-progi="1:51000;20:48000;50:45000" – quantity tiers "from:price";
     the unit price is the price of the highest tier the quantity reaches
     (quantity 0 shows the first tier); every row is counted on its own,
   - data-cena-dla-ciebie-gr (+ data-dla-ciebie-do, ISO date, information
     only) – "price for you": beats the tiers whatever the quantity; the page
     carries it only while it is valid,
   - data-cena-gr – the old single price; used only when data-progi is
     missing (then it is the one tier from 1 pc.).

   What it does
   - quantity stepper 0–999 (cws-qty gives the look, the handling lives here),
   - unit price in .c5-order__mine, the reached tier marked (.c5-order__tier
     [data-od] gets is-on; not on an unavailable row) and the hint to the next tier in .c5-order__hint
     ("Dobierz N szt. – zapłacisz X zł za szt."; none with "price for you",
     for an unavailable row or at quantity 0); while the hint shows, the
     quantity field is described by it (aria-describedby),
   - row value, number of items, net and gross total – integers in grosze,
     from the unit prices above; gross = net + VAT from data-vat rounded to
     one grosz,
   - unavailable rows: a row whose quantity field carries aria-disabled="true"
     or whose root carries data-dostepnosc="niedostepny" keeps quantity 0 – the
     stepper does nothing – and counts neither in the total nor in the items,
   - list scope ("my products / all"), search by name and packaging, filters:
     every <select data-filtr="x"> compares its value with data-x of the row
     (empty value = all); group header rows (.c5-order__group, data-grupa)
     hide when no row of their group is shown; "N z M" counter and the
     "clear filters" button,
   - order panel: one line per row with a quantity (.c5-order__lines), in the
     order the rows were added; each line has its own stepper bound to the
     row, the unit price, the value, the short hint to the next tier
     (.c5-order__line-hint) and a remove button; the line name brings the row into
     view (clears filters if they hide it) and focuses its quantity,
   - below 1200 px the panel is a dock at the bottom: the toggle button opens
     and closes the item list,
   - thumbnails (.c5-order__thumb with data-zoom): an enlarged picture in one
     floating box on hover; a tap toggles it on touch screens,
   - aria-disabled on the next-step button when the order is empty,
   - one aria-live region, updated with a delay,
   - the --c5-order-bar-h variable on <html>: height of the dock,
   - event on the root after every change and once at start:
       CustomEvent("c5-order:zmiana", { bubbles: true,
         detail: { pozycje, nettoGr, bruttoGr } })

   What it does not do: it does not read the page address, does not set the
   target of the next-step button and does not fill other content elements.
   Starts by itself on DOMContentLoaded; no globals.
   ========================================================================== */
(function () {
  "use strict";

  var MAX = 999;
  var LIVE_DELAY = 400;
  var NBSP = "\u00a0";
  var WIDE = "(min-width: 1200px)";

  /* 1294572 -> "12 945,72 zł" (non-breaking spaces) */
  function fmt(gr) {
    var sign = gr < 0 ? "−" : "";
    var abs = Math.abs(gr);
    var zl = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
    var rest = abs % 100;
    return sign + zl + "," + (rest < 10 ? "0" : "") + rest + NBSP + "zł";
  }

  /* 1 pozycja, 2–4 pozycje, 5+ pozycji */
  function plural(n) {
    var d = n % 10, h = n % 100;
    if (n === 1) return "pozycja";
    if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return "pozycje";
    return "pozycji";
  }

  /* Lower case, no diacritics, single spaces – for the search */
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD")
      .replace(/[̀-ͯ]/g, "").replace(/ł/g, "l")
      .replace(/\s+/g, " ").trim();
  }

  function txt(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }

  function qtyOf(input) {
    var n = parseInt(input.value, 10);
    if (!isFinite(n) || n < 0) return 0;
    return n > MAX ? MAX : n;
  }

  function wide() { return window.matchMedia ? window.matchMedia(WIDE).matches : true; }

  /* "1:51000;20:48000;50:45000" -> [{od: 1, gr: 51000}, …] sorted by quantity;
     without usable tiers: one tier from 1 pc. at the fallback price */
  function parseTiers(attr, fallback) {
    var list = String(attr || "").split(";").map(function (part) {
      var p = part.split(":");
      return { od: parseInt(p[0], 10), gr: parseInt(p[1], 10) };
    }).filter(function (t) { return isFinite(t.od) && t.od >= 1 && isFinite(t.gr) && t.gr >= 0; });
    list.sort(function (a, b) { return a.od - b.od; });
    if (!list.length) list = [{ od: 1, gr: fallback }];
    if (list[0].od > 1) list.unshift({ od: 1, gr: list[0].gr });
    return list;
  }

  /* Tier reached by the quantity (0 counts as 1) */
  function tierOf(r, q) {
    var t = r.tiers[0];
    for (var i = 1; i < r.tiers.length; i++) if (Math.max(q, 1) >= r.tiers[i].od) t = r.tiers[i];
    return t;
  }

  /* Unit price of a row for a quantity: "price for you" first, then the tier */
  function unitOf(r, q) { return r.own > 0 ? r.own : tierOf(r, q).gr; }

  /* The next tier above the quantity: { brak: pieces to add, gr: price } */
  function nextOf(r, q) {
    if (r.own > 0 || r.off || q <= 0) return null;
    for (var i = 0; i < r.tiers.length; i++) {
      if (r.tiers[i].od > q) return { brak: r.tiers[i].od - q, gr: r.tiers[i].gr };
    }
    return null;
  }

  /* Adds or removes one id in an id-list attribute (aria-describedby) */
  function idList(el, attr, id, on) {
    var ids = (el.getAttribute(attr) || "").split(/\s+/).filter(Boolean).filter(function (x) { return x !== id; });
    if (on) ids.push(id);
    if (ids.length) el.setAttribute(attr, ids.join(" ")); else el.removeAttribute(attr);
  }

  function init(root) {
    var vat = parseInt(root.getAttribute("data-vat"), 10) || 0;
    var dock = root.querySelector(".c5-order__dock");
    var count = root.querySelector(".c5-order__count");
    var net = root.querySelector(".c5-order__net");
    var gross = root.querySelector(".c5-order__gross");
    var empty = root.querySelector(".c5-order__empty");
    var next = root.querySelector(".c5-order__next");
    var live = root.querySelector(".c5-order__live");
    var none = root.querySelector(".c5-order__none");
    var search = root.querySelector(".c5-order__search input");
    var found = root.querySelector(".c5-order__found-n");
    var clear = root.querySelector(".c5-order__clear");
    var lines = root.querySelector(".c5-order__lines");
    var cartEmpty = root.querySelector(".c5-order__cart-empty");
    var toggle = root.querySelector(".c5-order__toggle");
    var scopeCtl = Array.prototype.slice.call(root.querySelectorAll("[data-zakres]"));
    var filterCtl = Array.prototype.slice.call(root.querySelectorAll("select[data-filtr]"));
    var groups = Array.prototype.slice.call(root.querySelectorAll(".c5-order__group"));

    var rows = Array.prototype.map.call(root.querySelectorAll(".c5-order__row"), function (el) {
      var name = el.querySelector(".c5-order__name");
      var pack = el.querySelector(".c5-order__pack");
      var btns = el.querySelectorAll(".cws-qty__b");
      var input = el.querySelector(".cws-qty__v");
      var cena = parseInt(el.getAttribute("data-cena-gr"), 10) || 0;
      var hint = el.querySelector(".c5-order__hint");
      /* a hint box is part of the contract, but a row without one gets it */
      if (!hint && input) {
        hint = document.createElement("p");
        hint.className = "c5-order__hint";
        hint.hidden = true;
        (el.querySelector("td.c5-order__qty") || input.parentNode).appendChild(hint);
      }
      if (hint && !hint.id && el.id) hint.id = "h-" + el.id.replace(/^w-/, "");
      return {
        el: el,
        id: el.id,
        input: input,
        /* unavailable: quantity stays 0, the row counts nowhere */
        off: el.getAttribute("data-dostepnosc") === "niedostepny" ||
          (!!input && input.getAttribute("aria-disabled") === "true"),
        val: el.querySelector(".c5-order__val"),
        minus: el.querySelector('.cws-qty__b[data-krok="-1"]') || btns[0] || null,
        plus: el.querySelector('.cws-qty__b[data-krok="1"]') || btns[1] || null,
        tiers: parseTiers(el.getAttribute("data-progi"), cena),
        own: parseInt(el.getAttribute("data-cena-dla-ciebie-gr"), 10) || 0,
        mine: el.querySelector(".c5-order__mine"),
        tierEls: Array.prototype.slice.call(el.querySelectorAll(".c5-order__tier[data-od]")),
        hint: hint,
        hintText: "",
        moje: el.getAttribute("data-moje") === "1",
        name: txt(name),
        pack: txt(pack),
        text: norm(txt(name) + " " + txt(pack)),
        line: null
      };
    }).filter(function (r) { return r.input; });
    var byId = {};
    rows.forEach(function (r) { byId[r.id] = r; });

    var scope = "wszystkie";
    var query = "";
    var liveTimer = null;

    /* --- Focus never under the dock (only while it sits at the bottom) --- */
    function keepClear(t) {
      if (wide() || !dock || !t || !root.contains(t) || dock.contains(t) || typeof t.getBoundingClientRect !== "function") return;
      requestAnimationFrame(function () {
        var over = t.getBoundingClientRect().bottom - dock.getBoundingClientRect().top + 12;
        if (over > 0) window.scrollBy(0, over);
      });
    }

    /* Sets the quantity of a row and lets the row recount */
    function setQty(r, v, kind) {
      if (r.off) return;
      v = Math.max(0, Math.min(MAX, v));
      r.input.value = String(v);
      r.input.dispatchEvent(new Event(kind || "change", { bubbles: true }));
    }

    /* --- Order panel lines ----------------------------------------------- */
    function bindLine(r, li) {
      var inp = li.querySelector(".cws-qty__v");
      var minus = li.querySelector('.cws-qty__b[data-krok="-1"]');
      var plus = li.querySelector('.cws-qty__b[data-krok="1"]');
      var del = li.querySelector(".c5-order__line-del");
      var link = li.querySelector(".c5-order__line-name");
      var lh = li.querySelector(".c5-order__line-hint");
      if (!lh) {
        lh = document.createElement("span");
        lh.className = "c5-order__line-hint";
        lh.hidden = true;
        li.insertBefore(lh, del || null);
      }
      r.line = { el: li, input: inp, val: li.querySelector(".c5-order__line-val"),
        pack: li.querySelector(".c5-order__line-pack"), hint: lh };
      if (minus) minus.addEventListener("click", function () { setQty(r, qtyOf(r.input) - 1); });
      if (plus) plus.addEventListener("click", function () { setQty(r, qtyOf(r.input) + 1); });
      if (inp) {
        inp.addEventListener("input", function () {
          if (parseInt(inp.value, 10) > MAX) inp.value = String(MAX);
          r.input.value = String(qtyOf(inp));
          r.input.dispatchEvent(new Event("input", { bubbles: true }));
        });
        inp.addEventListener("change", function () { setQty(r, qtyOf(inp)); });
        inp.addEventListener("focus", function () { try { inp.select(); } catch (e) { /* number fields may refuse */ } });
      }
      if (del) del.addEventListener("click", function () {
        /* focus goes to the next line, else the previous one, else the heading –
           moved first, so the line no longer holds the focus and can go */
        var sib = li.nextElementSibling || li.previousElementSibling;
        var target = sib ? sib.querySelector(".c5-order__line-del") : root.querySelector(".c5-order__cart-h");
        if (target) {
          if (!target.hasAttribute("tabindex") && target.tagName === "H2") target.setAttribute("tabindex", "-1");
          target.focus();
        } else if (document.activeElement && li.contains(document.activeElement)) {
          document.activeElement.blur();
        }
        setQty(r, 0);
      });
      /* a line set to 0 while it held the focus goes once the focus leaves it */
      li.addEventListener("focusout", function (e) {
        if (li.contains(e.relatedTarget)) return;
        setTimeout(function () {
          if (r.line && r.line.el === li && qtyOf(r.input) === 0 && !li.contains(document.activeElement)) {
            li.remove();
            r.line = null;
          }
        }, 0);
      });
      if (link) link.addEventListener("click", function (e) {
        e.preventDefault();
        reveal(r);
      });
    }

    function makeLine(r) {
      var full = r.name + ", " + r.pack;
      var li = document.createElement("li");
      li.className = "c5-order__line";
      li.setAttribute("data-wiersz", r.id);
      li.innerHTML =
        '<a class="c5-order__line-name" href="#' + r.id + '"></a>' +
        '<span class="c5-order__line-pack"></span>' +
        '<div class="cws-qty c5-order__line-qty">' +
          '<button type="button" class="cws-qty__b" data-krok="-1">−</button>' +
          '<input class="cws-qty__v" type="number" min="0" max="999" step="1" inputmode="numeric">' +
          '<button type="button" class="cws-qty__b" data-krok="1">+</button>' +
        "</div>" +
        '<span class="c5-order__line-val"></span>' +
        '<span class="c5-order__line-hint" hidden></span>' +
        '<button type="button" class="c5-order__line-del"><svg class="wf-icon" aria-hidden="true"><use href="#ti-x"></use></svg></button>';
      li.querySelector(".c5-order__line-name").textContent = r.name;
      li.querySelector('[data-krok="-1"]').setAttribute("aria-label", "Zmniejsz ilość: " + full);
      li.querySelector('[data-krok="1"]').setAttribute("aria-label", "Zwiększ ilość: " + full);
      li.querySelector(".cws-qty__v").setAttribute("aria-label", "Ilość: " + full);
      li.querySelector(".c5-order__line-del").setAttribute("aria-label", "Usuń z zamówienia: " + full);
      bindLine(r, li);
      return li;
    }

    /* Lines already in the HTML (no-JS view) are taken over, the rest built */
    if (lines) {
      Array.prototype.forEach.call(lines.querySelectorAll(".c5-order__line"), function (li) {
        var r = byId[li.getAttribute("data-wiersz")];
        if (r && !r.line) bindLine(r, li); else li.remove();
      });
    }

    function syncLine(r, q) {
      if (!lines) return;
      if (q > 0 && !r.off) {
        if (!r.line) lines.appendChild(makeLine(r));
        if (r.line.input && document.activeElement !== r.line.input) r.line.input.value = String(q);
        var u = unitOf(r, q), nx = nextOf(r, q);
        if (r.line.val) r.line.val.textContent = fmt(q * u);
        if (r.line.pack) r.line.pack.textContent = r.pack + " · " + fmt(u) + (r.own > 0 ? " · cena dla Ciebie" : "");
        if (r.line.hint) {
          r.line.hint.textContent = nx ? "Dobierz " + nx.brak + NBSP + "szt. – " + fmt(nx.gr) + " za" + NBSP + "szt." : "";
          r.line.hint.hidden = !nx;
        }
        var lm = r.line.el.querySelector('[data-krok="-1"]');
        var lp = r.line.el.querySelector('[data-krok="1"]');
        if (lm) lm.removeAttribute("aria-disabled");
        if (lp) { if (q >= MAX) lp.setAttribute("aria-disabled", "true"); else lp.removeAttribute("aria-disabled"); }
      } else if (r.line && !r.line.el.contains(document.activeElement)) {
        r.line.el.remove();
        r.line = null;
      } else if (r.line) {
        if (r.line.val) r.line.val.textContent = fmt(0);
        if (r.line.hint) { r.line.hint.textContent = ""; r.line.hint.hidden = true; }
      }
    }

    /* --- Unit price, reached tier and hint of a row ----------------------- */
    function showPrice(r, q) {
      var u = unitOf(r, q), t = tierOf(r, q), nx = nextOf(r, q);
      if (r.mine) r.mine.textContent = fmt(u);
      r.tierEls.forEach(function (el) {
        el.classList.toggle("is-on", !(r.own > 0) && !r.off && parseInt(el.getAttribute("data-od"), 10) === t.od);
      });
      if (!r.hint) return;
      var text = nx ? "Dobierz " + nx.brak + NBSP + "szt. – zapłacisz " + fmt(nx.gr) + " za" + NBSP + "szt." : "";
      if (text !== r.hintText || r.hint.hidden === !!nx) {
        r.hintText = text;
        if (nx) {
          r.hint.innerHTML = "<b></b> – zapłacisz " + fmt(nx.gr) + " za" + NBSP + "szt.";
          r.hint.firstChild.textContent = "Dobierz " + nx.brak + NBSP + "szt.";
        } else {
          r.hint.textContent = "";
        }
        r.hint.hidden = !nx;
      }
      if (r.hint.id) idList(r.input, "aria-describedby", r.hint.id, !!nx);
    }

    /* --- Totals --------------------------------------------------------- */
    function recompute(announce) {
      var pozycje = 0, netto = 0;
      rows.forEach(function (r) {
        if (r.off) {
          r.input.value = "0";
          if (r.val) r.val.textContent = "–";
          r.el.classList.remove("is-active");
          if (r.minus) r.minus.setAttribute("aria-disabled", "true");
          if (r.plus) r.plus.setAttribute("aria-disabled", "true");
          showPrice(r, 0);
          syncLine(r, 0);
          return;
        }
        var q = qtyOf(r.input);
        var line = q * unitOf(r, q);
        showPrice(r, q);
        if (q > 0) { pozycje += 1; netto += line; }
        if (r.val) r.val.textContent = q > 0 ? fmt(line) : "–";
        r.el.classList.toggle("is-active", q > 0);
        if (r.minus) {
          if (q <= 0) r.minus.setAttribute("aria-disabled", "true"); else r.minus.removeAttribute("aria-disabled");
        }
        if (r.plus) {
          if (q >= MAX) r.plus.setAttribute("aria-disabled", "true"); else r.plus.removeAttribute("aria-disabled");
        }
        syncLine(r, q);
      });
      /* Integer arithmetic: VAT rounded half up to one grosz */
      var brutto = netto + Math.floor((netto * vat + 50) / 100);

      if (count) count.textContent = pozycje + NBSP + plural(pozycje);
      if (net) net.textContent = fmt(netto) + " netto";
      if (gross) gross.textContent = "(" + fmt(brutto) + " brutto)";
      if (empty) empty.hidden = pozycje > 0;
      if (cartEmpty) cartEmpty.hidden = pozycje > 0;
      if (next) {
        if (pozycje === 0) {
          next.setAttribute("aria-disabled", "true");
          if (empty && empty.id) next.setAttribute("aria-describedby", empty.id);
        } else {
          next.removeAttribute("aria-disabled");
          next.removeAttribute("aria-describedby");
        }
      }
      var sentence = pozycje + " " + plural(pozycje) + ", " + fmt(netto) + " netto";
      if (live) {
        clearTimeout(liveTimer);
        if (announce) {
          liveTimer = setTimeout(function () { live.textContent = sentence; }, LIVE_DELAY);
        } else if (live.textContent.replace(/\s+/g, " ").trim() !== sentence.replace(/\s+/g, " ")) {
          live.textContent = sentence;
        }
      }

      root.dispatchEvent(new CustomEvent("c5-order:zmiana", {
        bubbles: true,
        detail: { pozycje: pozycje, nettoGr: netto, bruttoGr: brutto }
      }));
    }

    /* --- Stepper and quantity fields of the rows ------------------------ */
    rows.forEach(function (r) {
      if (r.off) r.input.readOnly = true;
      if (r.minus) r.minus.addEventListener("click", function () { setQty(r, qtyOf(r.input) - 1); });
      if (r.plus) r.plus.addEventListener("click", function () { setQty(r, qtyOf(r.input) + 1); });

      /* While typing: keep the field as typed (only cap it), count the value */
      r.input.addEventListener("input", function () {
        if (parseInt(r.input.value, 10) > MAX) r.input.value = String(MAX);
        recompute(true);
      });
      /* On commit – also when the page script dispatches "change" */
      r.input.addEventListener("change", function () {
        r.input.value = String(qtyOf(r.input));
        recompute(true);
      });
      r.input.addEventListener("focus", function () {
        try { r.input.select(); } catch (e) { /* number fields may refuse */ }
      });
    });

    /* --- List scope, search and filters --------------------------------- */
    function filterValues() {
      var f = {};
      filterCtl.forEach(function (s) { if (s.value) f[s.getAttribute("data-filtr")] = s.value; });
      return f;
    }

    function applyFilter() {
      var shown = 0, f = filterValues(), keys = Object.keys(f);
      var visibleGroups = {};
      rows.forEach(function (r) {
        /* A row with a quantity never disappears from "my products" */
        var inScope = scope !== "moje" || r.moje || qtyOf(r.input) > 0;
        var match = !query || r.text.indexOf(query) !== -1;
        var pass = keys.every(function (k) { return r.el.getAttribute("data-" + k) === f[k]; });
        var show = inScope && match && pass;
        r.el.hidden = !show;
        if (show) { shown += 1; visibleGroups[r.el.getAttribute("data-grupa")] = true; }
      });
      groups.forEach(function (g) { g.hidden = !visibleGroups[g.getAttribute("data-grupa")]; });
      if (none) none.hidden = shown > 0;
      if (found) found.textContent = shown + " z " + rows.length;
      if (clear) clear.hidden = !(keys.length || query);
    }

    function setScope(value) {
      scope = value;
      scopeCtl.forEach(function (c) {
        var on = c.getAttribute("data-zakres") === value;
        if (c.tagName === "INPUT") c.checked = on;
        else c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    }

    function clearFilters() {
      filterCtl.forEach(function (s) { s.value = ""; });
      if (search) search.value = "";
      query = "";
      applyFilter();
    }

    /* Brings a row of the order into view: filters and scope give way */
    function reveal(r) {
      if (r.el.hidden) {
        clearFilters();
        if (r.el.hidden) setScope("wszystkie");
      }
      if (!wide() && dock && dock.classList.contains("is-open")) setOpen(false);
      r.el.scrollIntoView({ block: "center", behavior: "smooth" });
      r.input.focus({ preventScroll: true });
    }

    scopeCtl.forEach(function (c) {
      var value = c.getAttribute("data-zakres");
      if (c.tagName === "INPUT") {
        if (c.checked) scope = value;
        c.addEventListener("change", function () { if (c.checked) setScope(value); });
      } else {
        if (c.getAttribute("aria-pressed") === "true") scope = value;
        c.addEventListener("click", function () { setScope(value); });
      }
    });

    if (search) {
      search.addEventListener("input", function () {
        query = norm(search.value);
        applyFilter();
      });
      query = norm(search.value);
    }
    filterCtl.forEach(function (s) { s.addEventListener("change", applyFilter); });
    if (clear) clear.addEventListener("click", function () {
      clearFilters();
      if (search) search.focus();
    });

    /* --- Next-step button: inactive while the order is empty ------------- */
    if (next) {
      next.addEventListener("click", function (e) {
        if (next.getAttribute("aria-disabled") === "true") e.preventDefault();
      });
    }

    /* --- Dock: open / close the item list (below 1200 px) ---------------- */
    function setOpen(on) {
      if (!dock) return;
      dock.classList.toggle("is-open", on);
      if (toggle) {
        toggle.setAttribute("aria-expanded", on ? "true" : "false");
        toggle.textContent = on ? "Zwiń listę" : "Pokaż listę";
      }
    }
    if (dock) dock.classList.add("is-ready");
    if (toggle) toggle.addEventListener("click", function () { setOpen(!dock.classList.contains("is-open")); });
    if (dock) dock.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dock.classList.contains("is-open") && !wide()) { setOpen(false); if (toggle) toggle.focus(); }
    });

    /* --- Dock: height variable ------------------------------------------ */
    if (dock) {
      var setBarH = function () {
        document.documentElement.style.setProperty("--c5-order-bar-h", dock.offsetHeight + "px");
      };
      setBarH();
      if (typeof ResizeObserver === "function") new ResizeObserver(setBarH).observe(dock);
      else window.addEventListener("resize", setBarH);

      root.addEventListener("focusin", function (e) { keepClear(e.target); });
    }

    /* --- Thumbnails: enlarged picture ------------------------------------ */
    var thumbs = Array.prototype.slice.call(root.querySelectorAll(".c5-order__thumb[data-zoom]"));
    if (thumbs.length) {
      var zoom = document.createElement("div");
      zoom.className = "c5-order__zoom";
      zoom.hidden = true;
      zoom.setAttribute("aria-hidden", "true");
      zoom.innerHTML = '<img alt=""><p><b></b><span></span></p>';
      root.appendChild(zoom);
      var zImg = zoom.querySelector("img"), zName = zoom.querySelector("b"), zPack = zoom.querySelector("span");
      var current = null;

      var place = function (t) {
        var b = t.getBoundingClientRect(), w = zoom.offsetWidth, h = zoom.offsetHeight;
        var vw = document.documentElement.clientWidth, vh = window.innerHeight;
        var left = b.right + 12;
        if (left + w > vw - 8) left = Math.max(8, b.left - w - 12);
        if (left < 8) left = Math.max(8, Math.min(vw - w - 8, b.left));
        var top = b.top + b.height / 2 - h / 2;
        if (left === Math.max(8, Math.min(vw - w - 8, b.left))) top = b.bottom + 8;
        top = Math.max(8, Math.min(vh - h - 8, top));
        zoom.style.left = left + "px";
        zoom.style.top = top + "px";
      };
      var show = function (t) {
        var r = byId[t.closest(".c5-order__row").id];
        current = t;
        zImg.src = t.getAttribute("data-zoom");
        zName.textContent = r ? r.name : "";
        zPack.textContent = r ? r.pack : "";
        zoom.hidden = false;
        place(t);
      };
      var hide = function () { zoom.hidden = true; current = null; };

      thumbs.forEach(function (t) {
        t.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") show(t); });
        t.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hide(); });
        /* touch: a tap toggles the picture */
        t.addEventListener("click", function (e) {
          e.stopPropagation();
          if (current === t && !zoom.hidden) hide(); else show(t);
        });
      });
      document.addEventListener("click", function () { if (!zoom.hidden) hide(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !zoom.hidden) hide(); });
      window.addEventListener("scroll", function () { if (!zoom.hidden) hide(); }, { passive: true });
    }

    recompute(false);
    applyFilter();
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll(".c5-order"), init);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
