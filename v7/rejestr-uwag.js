/* rejestr-uwag.js – register of every comment made with the comment toolbar.

   Reads GET <worker>?projekt=<projekt>&wszystkie=1 (uwagi-worker.js): every
   comment of every page, removed and closed ones included, each with its
   whole history. Nothing is hidden or dropped here – the page only filters
   what the reader asks for.

   Worker address: ?adres=<url> in the page address, else localStorage
   "cw-uwagi-adres" (as in chrome.js), else DEFAULT_ADDRESS – keep it equal
   to UWAGI.adres in chrome.js. Page names come from ../status.js. */
(function () {
  "use strict";

  var DEFAULT_ADDRESS = "https://uwagi.arbohort.workers.dev";
  var PROJECT = "carbohort";

  var STATUSES = [
    { k: "otwarta", l: "otwarta" },
    { k: "wdrozona", l: "wdrożona – czeka na akceptację autora" },
    { k: "do_poprawki", l: "do poprawki" },
    { k: "zaakceptowana", l: "zaakceptowana przez autora" },
    { k: "zamknieta", l: "zamknięta przez nas" },
    { k: "usunieta", l: "usunięta przez autora" }
  ];
  var STATUS_LABEL = {};
  STATUSES.forEach(function (s) { STATUS_LABEL[s.k] = s.l; });

  var $ = function (id) { return document.getElementById(id); };
  var data = [];
  var pageNames = {};

  /* ---------- helpers ---------- */
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function address() {
    var fromQuery = null;
    try { fromQuery = new URLSearchParams(location.search).get("adres"); } catch (e) { /* old browser */ }
    var a = fromQuery || lsGet("cw-uwagi-adres") || DEFAULT_ADDRESS;
    return /^https?:\/\/\S+$/.test(a) ? a : DEFAULT_ADDRESS;
  }
  var DATE = new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", day: "2-digit", month: "2-digit", year: "numeric" });
  var TIME = new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", hour: "2-digit", minute: "2-digit" });
  function when(iso) {
    var d = new Date(iso);
    if (!iso || isNaN(d)) return null;
    return { date: DATE.format(d), time: TIME.format(d) };
  }
  function whenText(iso) {
    var w = when(iso);
    return w ? w.date + ", " + w.time : "bez daty";
  }
  /* lower case, no Polish diacritics – "zolty" finds "żółty" */
  function fold(s) {
    return String(s || "").toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function plural(n, one, few, many) {
    if (n === 1) return one;
    var t = n % 10, h = n % 100;
    return t >= 2 && t <= 4 && (h < 12 || h > 14) ? few : many;
  }
  function file(strona) { return String(strona || "").replace(/^v\d+\//, ""); }
  function pageName(strona) {
    var f = file(strona);
    return pageNames[f] || f.replace(/\.html$/, "") || "nieznana podstrona";
  }

  /* ---------- one event of the history ---------- */
  function eventHtml(z) {
    var head, body = "", cls = "e-" + z.typ;
    var text = z.tekst ? '<span class="ev-text">' + esc(z.tekst) + "</span>" : "";
    switch (z.typ) {
      case "poprawka":
        head = "poprawka treści";
        body = '<span class="ev-old">wcześniej: <q>' + esc(z.poprzednio) + "</q></span>";
        break;
      case "usunieta": head = "usunięta przez autora"; break;
      case "odpowiedz": head = "odpowiedź"; body = text; break;
      case "wdrozona": head = "wdrożone – czeka na akceptację autora"; body = text; break;
      case "akceptacja": head = "akceptacja autora"; body = text; break;
      case "do_poprawki": head = "odesłana do poprawki"; body = text; break;
      case "zrobiona":
        if (z.akceptacja) {
          head = "zamknięta – akceptacja autora poza paskiem uwag";
          cls += " is-accepted";
          body = text;
        } else {
          head = "zamknięta przez nas";
          body = text;
        }
        break;
      case "otwarta": head = "otwarta ponownie"; body = text; break;
      default: head = z.typ; body = text;
    }
    return '<li class="' + cls + '"><span class="ev-head"><b>' + esc(head) + "</b> · " + esc(z.kto || "bez imienia") +
      " · " + esc(whenText(z.czas)) + "</span>" + body + "</li>";
  }

  function rowHtml(u) {
    var f = file(u.strona);
    var num = esc("U-" + u.nr);
    /* only a plain page file becomes a link: the page name comes from a public form */
    var link = /^[\w-]+\.html$/.test(f) ? '<a href="' + esc(f) + "#" + num + '" title="Otwórz miejsce uwagi na makiecie">' + num + "</a>" : num;
    var w = when(u.czas);
    var edits = (u.zdarzenia || []).filter(function (z) { return z.typ === "poprawka"; }).length;
    var text = "<p>" + esc(u.komentarz) + "</p>";
    if (u.zaznaczenie) text += '<p class="sel">zaznaczony tekst: „' + esc(u.zaznaczenie) + "”</p>";
    if (edits) text += '<p class="edited">' + (edits === 1 ? "poprawiona raz" : "poprawiona " + edits + " razy") + " – wcześniejsze wersje w historii</p>";
    var hist = (u.zdarzenia || []).length
      ? '<ol class="hist">' + u.zdarzenia.map(eventHtml).join("") + "</ol>"
      : '<span class="none">bez dalszych zdarzeń</span>';
    return '<tr class="is-' + esc(u.status) + '">' +
      '<td class="nr">' + link + "</td>" +
      '<td class="page" data-l="Podstrona">' + esc(pageName(u.strona)) + "</td>" +
      '<td class="who" data-l="Autor">' + esc(u.kto || "bez imienia") + "</td>" +
      '<td class="when" data-l="Zgłoszona">' + (w ? esc(w.date) + "<span>" + esc(w.time) + "</span>" : "bez daty") + "</td>" +
      '<td class="txt" data-l="Treść">' + text + "</td>" +
      '<td class="hist-c" data-l="Historia">' + hist + "</td>" +
      '<td class="st"><span class="pill s-' + esc(u.status) + '">' + esc(STATUS_LABEL[u.status] || u.status) + "</span></td>" +
      "</tr>";
  }

  /* ---------- filters ---------- */
  function haystack(u) {
    if (u._q == null) {
      var parts = ["u-" + u.nr, u.komentarz, u.pierwotna, u.zaznaczenie];
      (u.zdarzenia || []).forEach(function (z) { parts.push(z.tekst, z.poprzednio); });
      u._q = fold(parts.filter(Boolean).join(" \n "));
    }
    return u._q;
  }

  function options(select, all, items, keep) {
    select.innerHTML = '<option value="">' + esc(all) + "</option>" + items.map(function (it) {
      return '<option value="' + esc(it.v) + '">' + esc(it.l) + " (" + it.n + ")</option>";
    }).join("");
    if (keep && items.some(function (it) { return it.v === keep; })) select.value = keep;
  }

  function countBy(key) {
    var m = {};
    data.forEach(function (u) { var k = key(u); m[k] = (m[k] || 0) + 1; });
    return m;
  }

  function buildControls() {
    var pages = countBy(function (u) { return file(u.strona); });
    options($("ru-strona"), "Wszystkie podstrony", Object.keys(pages).map(function (f) {
      return { v: f, l: pageName(f), n: pages[f] };
    }).sort(function (a, b) { return a.l.localeCompare(b.l, "pl"); }), $("ru-strona").value);

    var st = countBy(function (u) { return u.status; });
    options($("ru-status"), "Wszystkie statusy", STATUSES.map(function (s) {
      return { v: s.k, l: s.l, n: st[s.k] || 0 };
    }), $("ru-status").value);

    var who = countBy(function (u) { return u.kto || "bez imienia"; });
    options($("ru-autor"), "Wszyscy autorzy", Object.keys(who).map(function (k) {
      return { v: k, l: k, n: who[k] };
    }).sort(function (a, b) { return b.n - a.n || a.l.localeCompare(b.l, "pl"); }), $("ru-autor").value);

    var tiles = [{ k: "", l: "wszystkie", n: data.length }].concat(STATUSES.map(function (s) {
      return { k: s.k, l: s.l, n: st[s.k] || 0 };
    }));
    $("ru-liczniki").innerHTML = tiles.map(function (t) {
      return '<button type="button" class="tile' + (t.k ? " s-" + t.k : "") + '" data-status="' + t.k + '" aria-pressed="false">' +
        '<span class="tile-n">' + t.n + '</span><span class="tile-l">' + esc(t.l) + "</span></button>";
    }).join("");
  }

  function render() {
    var fStrona = $("ru-strona").value, fStatus = $("ru-status").value, fAutor = $("ru-autor").value;
    var q = fold($("ru-szukaj").value.trim());
    var shown = data.filter(function (u) {
      return (!fStrona || file(u.strona) === fStrona) &&
        (!fStatus || u.status === fStatus) &&
        (!fAutor || (u.kto || "bez imienia") === fAutor) &&
        (!q || haystack(u).indexOf(q) > -1);
    });
    if ($("ru-kolejnosc").value === "nowe") shown = shown.slice().reverse();
    [].forEach.call(document.querySelectorAll("#ru-liczniki .tile"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-status") === fStatus));
    });
    $("ru-ile").innerHTML = "Pokazano <b>" + shown.length + "</b> z <b>" + data.length + "</b> " +
      plural(data.length, "uwagi", "uwag", "uwag") + ".";
    if (!shown.length) {
      $("ru-lista").innerHTML = '<p class="msg">Żadna uwaga nie pasuje do wybranych filtrów.</p>';
      return;
    }
    $("ru-lista").innerHTML = '<div class="tbl"><table>' +
      "<caption class=\"sr\">Uwagi z paska uwag z historią i statusem</caption>" +
      '<colgroup><col class="c-nr"><col class="c-page"><col class="c-who"><col class="c-when"><col class="c-text"><col class="c-hist"><col class="c-st"></colgroup>' +
      '<thead><tr><th scope="col">Nr</th><th scope="col">Podstrona</th><th scope="col">Autor</th><th scope="col">Zgłoszona</th>' +
      '<th scope="col">Treść</th><th scope="col">Historia</th><th scope="col">Status</th></tr></thead>' +
      "<tbody>" + shown.map(rowHtml).join("") + "</tbody></table></div>";
  }

  /* ---------- data ---------- */
  function load() {
    var a = address();
    var btn = $("ru-odswiez");
    btn.disabled = true;
    if (!data.length) $("ru-lista").innerHTML = '<p class="msg">Wczytuję uwagi z serwera…</p>';
    return fetch(a + (a.indexOf("?") > -1 ? "&" : "?") + "projekt=" + encodeURIComponent(PROJECT) + "&wszystkie=1",
      { cache: "no-store" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j.ok || !Array.isArray(j.uwagi)) throw new Error(j.blad || "odpowiedź " + r.status);
          return j;
        });
      })
      .then(function (j) {
        data = j.uwagi.slice().sort(function (x, y) { return x.nr - y.nr; });
        $("ru-odczyt").textContent = "dane z serwera uwag: " + whenText(j.odczyt || new Date().toISOString());
        buildControls();
        render();
      })
      .catch(function (e) {
        var msg = "Nie udało się wczytać uwag z serwera (" + e.message + "). Spróbuj za chwilę przyciskiem „Odśwież”.";
        if (data.length) {
          $("ru-odczyt").textContent = "odświeżenie nie powiodło się – widać dane z poprzedniego odczytu";
        } else {
          $("ru-odczyt").textContent = "brak danych";
          $("ru-lista").innerHTML = '<p class="msg msg--err">' + esc(msg) + "</p>";
          $("ru-ile").textContent = "";
        }
      })
      .then(function () { btn.disabled = false; });
  }

  /* ---------- start ---------- */
  var strony = (window.CW_STATUS && window.CW_STATUS.strony) || {};
  Object.keys(strony).forEach(function (f) { if (strony[f] && strony[f].nazwa) pageNames[f] = strony[f].nazwa; });

  ["ru-strona", "ru-status", "ru-autor", "ru-kolejnosc"].forEach(function (id) { $(id).addEventListener("change", render); });
  var timer;
  $("ru-szukaj").addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(render, 150); });
  $("ru-liczniki").addEventListener("click", function (e) {
    var b = e.target.closest(".tile");
    if (!b) return;
    var k = b.getAttribute("data-status");
    $("ru-status").value = $("ru-status").value === k ? "" : k;
    render();
  });
  $("ru-wyczysc").addEventListener("click", function () {
    ["ru-strona", "ru-status", "ru-autor"].forEach(function (id) { $(id).value = ""; });
    $("ru-szukaj").value = "";
    render();
  });
  $("ru-odswiez").addEventListener("click", load);
  load();
})();
