/* =====================================================================
   uwagi-watek.js – the thread of a comment on the mock-up (04.12.2026)

   Decision of Mateusz, 04.12.2026: a comment is done only after its author
   accepted what we put in, and the author and other people can reply under
   it. Agentation (the comment bar) has no threads and no states, so this is
   our own note, built like the one of the text proposals (propozycje.js):
   the comment, what we did about it, the replies in order, a field for a
   reply, and – for the author of a comment that waits for acceptance –
   "Akceptuję" (closes it) and "Do poprawki" (back to open, with a text).

   States: otwarta → wdrozona (in, waits for the author) → zrobiona.
   The data and the sending live in chrome.js (block "Comments on the
   mock-up"), which loads this file and opens the note from a click on a
   marker and from a link …#U-12:

     CW_WATEK.open({
       u,            the comment as the worker gives it: nr, kto, komentarz,
                     czas, stan, watek [{ typ, kto, tekst, czas }]
       anchor,       element the note stands at (a marker, a page element);
                     none = bottom right corner
       kto(),        the reader's name ("" when not given yet)
       setKto(name),
       send(typ, tekst) → Promise of null or an error text; typ is
                     "odpowiedz" | "akceptacja" | "do_poprawki"; on success
                     the caller has already updated u
       edit          optional: opens the author's own edit form
     })
     CW_WATEK.update(u, redraw)  when the open note shows the comment with
                           u.id: takes u as its fresh copy and, unless
                           redraw is false, draws the note again
     CW_WATEK.showing()    the comment the open note shows, or null
     CW_WATEK.close()

   The author is the name kept in this browser, as with editing and
   removing a comment: not an account.
   ===================================================================== */
(function () {
  "use strict";
  if (window.CW_WATEK) return;

  var CSS = `
.cw-watek{position:fixed;right:24px;bottom:84px;z-index:2147483001;box-sizing:border-box;width:380px;
  max-width:calc(100vw - 24px);max-height:min(72vh,600px);overflow:auto;padding:16px 16px 14px;border-radius:12px;
  background:#fff;color:#1a1a1a;box-shadow:0 12px 40px rgba(0,0,0,.22);
  font:14px/1.45 var(--w-font-sans,system-ui,sans-serif);text-align:left;text-transform:none;letter-spacing:0;white-space:normal}
.cw-watek *{box-sizing:border-box}
.cw-watek__top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 8px}
.cw-watek__tytul{margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:600;font-size:13px}
.cw-watek__stan{padding:2px 8px;border-radius:999px;background:#eee;color:#333;font-weight:600;font-size:12px}
.cw-watek__stan--wdrozona{background:#e3f4e8;color:#14692c}
.cw-watek__stan--zrobiona{background:#1a1a1a;color:#fff}
.cw-watek__x{all:unset;cursor:pointer;flex:none;width:24px;height:24px;display:grid;place-items:center;border-radius:6px;font-size:18px;line-height:1;color:#555}
.cw-watek__x:hover{background:#f0f0f0}
.cw-watek__x:focus-visible,.cw-watek__btn:focus-visible,.cw-watek__link:focus-visible{outline:2px solid #1a1a1a;outline-offset:2px}
.cw-watek p{margin:0 0 8px}
.cw-watek__kto{margin:0 0 4px;font-size:12px;color:#555}
.cw-watek__kto b{font-weight:600;color:#1a1a1a}
.cw-watek__cyt{margin:0 0 10px;padding:8px 10px;border-left:3px solid #c8c8c8;background:#f6f6f4;color:#1a1a1a;overflow-wrap:anywhere}
.cw-watek__lista{margin:10px 0 0;padding:10px 0 0;border-top:1px solid #e6e6e6;display:grid;gap:10px}
.cw-watek__wpis p{margin:0;overflow-wrap:anywhere}
.cw-watek__wpis--wdrozona p{padding:8px 10px;border-left:3px solid #1a8a3a;background:#f1f8f3}
.cw-watek__wpis--do_poprawki p{padding:8px 10px;border-left:3px solid #b45309;background:#fdf6ec}
.cw-watek__znak{font-weight:600;color:#1a1a1a}
.cw-watek__znak--ok{color:#14692c}
.cw-watek__zdarzenie{margin:0;font-size:12px;color:#555}
.cw-watek__prosba{margin:12px 0 0!important;font-weight:600}
.cw-watek__akcje{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}
.cw-watek__btn{all:unset;cursor:pointer;padding:8px 12px;border-radius:8px;font-weight:600;font-size:13px;line-height:1.2}
.cw-watek__btn--glowny{background:#1a1a1a;color:#fff}
.cw-watek__btn--ok{background:#1a8a3a;color:#fff}
.cw-watek__btn--drugi{background:#fff;color:#1a1a1a;box-shadow:inset 0 0 0 1px #c8c8c8}
.cw-watek__btn[disabled]{opacity:.5;cursor:default}
.cw-watek__form{margin:12px 0 0;padding:10px 0 0;border-top:1px solid #e6e6e6}
.cw-watek__pole{display:block;width:100%;font:inherit;padding:8px 10px;border:1px solid #c8c8c8;border-radius:8px;margin:0 0 8px;background:#fff;color:#1a1a1a}
textarea.cw-watek__pole{min-height:64px;resize:vertical}
.cw-watek__info{margin:8px 0 0!important;font-size:12px;color:#555}
.cw-watek__info.is-blad{color:#b91c1c}
.cw-watek__link{all:unset;cursor:pointer;display:inline-block;margin:10px 0 0;font-size:12px;color:#555;text-decoration:underline;text-underline-offset:2px}
@media (max-width:560px){.cw-watek{left:12px!important;right:12px!important;bottom:12px!important;top:auto!important;width:auto;max-height:70vh}}
@media print{.cw-watek{display:none}}`;

  var STATE = { otwarta: "Otwarta", wdrozona: "Wdrożona – czeka na akceptację", zrobiona: "Zamknięta" };
  /* mode: null (thread and reply), "poprawki" (the text of "Do poprawki"),
     "imie" (name asked before the action in "next"); keepDraft: the text
     typed so far survives the next drawing (same mode, nothing sent) */
  var pop = null, cur = null, mode = null, next = null, draft = "", keepDraft = false;

  function style() {
    if (document.getElementById("cw-watek-css")) return;
    var st = document.createElement("style");
    st.id = "cw-watek-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  /* our own entries are signed by the tool that wrote them */
  function who(k) { return !k || k === "Claude Code" ? "crear" : k; }
  function when(iso) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return "";
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return p(d.getDate()) + "." + p(d.getMonth() + 1) + "." + d.getFullYear() + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function stateOf(u) { return u.stan || (u.zrobiona ? "zrobiona" : "otwarta"); }
  function isAuthor(o) { return !!o.kto() && o.kto().trim() === String(o.u.kto || "").trim(); }

  function entry(w) {
    var t = when(w.czas), head, cls = "cw-watek__wpis cw-watek__wpis--" + esc(w.typ);
    if (w.typ === "zrobiona") {
      return '<p class="cw-watek__zdarzenie">Zamknięta' + (t ? " " + t : "") + (w.akceptacja ? " – zaakceptowana przez autora" : "") + "</p>";
    }
    if (w.typ === "otwarta") return '<p class="cw-watek__zdarzenie">Otwarta ponownie' + (t ? " " + t : "") + "</p>";
    head = "<b>" + esc(who(w.kto)) + "</b>" + (t ? " · " + t : "");
    if (w.typ === "wdrozona") head += ' · <span class="cw-watek__znak cw-watek__znak--ok">wdrożone</span>';
    if (w.typ === "do_poprawki") head += ' · <span class="cw-watek__znak">do poprawki</span>';
    if (w.typ === "akceptacja") head += ' · <span class="cw-watek__znak cw-watek__znak--ok">zaakceptowano</span>';
    return '<div class="' + cls + '"><div class="cw-watek__kto">' + head + "</div>" +
      (w.tekst ? "<p>" + esc(w.tekst) + "</p>" : "") + "</div>";
  }

  function render(info, bad) {
    if (!pop || !cur) return;
    var o = cur, u = o.u, stan = stateOf(u), author = isAuthor(o), named = !!o.kto();
    var keep = pop.querySelector("textarea");
    var typing = !!keep && keepDraft && document.activeElement === keep;
    var caret = typing ? [keep.selectionStart, keep.selectionEnd] : null;
    draft = keep && keepDraft ? keep.value : "";
    keepDraft = true;
    var nameField = named ? "" :
      '<input class="cw-watek__pole" name="kto" maxlength="60" placeholder="Twoje imię" required autocomplete="given-name" aria-label="Twoje imię">';
    var h = '<div class="cw-watek__top"><p class="cw-watek__tytul" id="cw-watek-tytul">Uwaga U-' + esc(u.nr) +
      ' <span class="cw-watek__stan cw-watek__stan--' + esc(stan) + '">' + STATE[stan] + "</span></p>" +
      '<button type="button" class="cw-watek__x" aria-label="Zamknij">×</button></div>' +
      '<div class="cw-watek__kto"><b>' + esc(who(u.kto)) + "</b>" + (when(u.czas) ? " · " + when(u.czas) : "") + "</div>" +
      '<blockquote class="cw-watek__cyt">' + esc(u.komentarz) + "</blockquote>";
    var watek = u.watek || [];
    if (watek.length) h += '<div class="cw-watek__lista">' + watek.map(entry).join("") + "</div>";

    if (mode === "imie") {
      h += '<form class="cw-watek__form" data-typ="imie">' + nameField +
        '<div class="cw-watek__akcje"><button type="submit" class="cw-watek__btn cw-watek__btn--glowny">Dalej</button>' +
        '<button type="button" class="cw-watek__btn cw-watek__btn--drugi" data-akcja="wroc">Wróć</button></div>' +
        '<p class="cw-watek__info">Zaakceptować albo odesłać do poprawki może autor uwagi: ' + esc(who(u.kto)) + ".</p></form>";
    } else if (mode === "poprawki") {
      h += '<form class="cw-watek__form" data-typ="do_poprawki">' + nameField +
        '<textarea class="cw-watek__pole" name="tekst" maxlength="2000" placeholder="Co jeszcze poprawić?" required aria-label="Co jeszcze poprawić?"></textarea>' +
        '<div class="cw-watek__akcje"><button type="submit" class="cw-watek__btn cw-watek__btn--glowny">Odeślij do poprawki</button>' +
        '<button type="button" class="cw-watek__btn cw-watek__btn--drugi" data-akcja="wroc">Wróć</button></div></form>';
    } else {
      if (stan === "wdrozona" && (author || !named)) {
        h += '<p class="cw-watek__prosba">Sprawdź zmianę na stronie. Jeśli jest w porządku, zaakceptuj ją.</p>' +
          '<div class="cw-watek__akcje"><button type="button" class="cw-watek__btn cw-watek__btn--ok" data-akcja="akceptuj">Akceptuję</button>' +
          '<button type="button" class="cw-watek__btn cw-watek__btn--drugi" data-akcja="poprawki">Do poprawki</button></div>';
      } else if (stan === "wdrozona") {
        h += '<p class="cw-watek__info">Na akceptację czeka autor uwagi: ' + esc(who(u.kto)) + ". Możesz dopisać odpowiedź.</p>";
      }
      h += '<form class="cw-watek__form" data-typ="odpowiedz">' + nameField +
        '<textarea class="cw-watek__pole" name="tekst" maxlength="2000" placeholder="Odpowiedz…" required aria-label="Odpowiedź"></textarea>' +
        '<div class="cw-watek__akcje"><button type="submit" class="cw-watek__btn cw-watek__btn--glowny">Wyślij odpowiedź</button></div></form>';
      if (o.edit && author && stan !== "zrobiona") {
        h += '<button type="button" class="cw-watek__link" data-akcja="edytuj">Popraw treść albo usuń uwagę</button>';
      }
    }
    if (info) h += '<p class="cw-watek__info' + (bad ? " is-blad" : "") + '" role="status">' + esc(info) + "</p>";
    pop.innerHTML = h;
    var ta = pop.querySelector("textarea");
    if (ta && draft) ta.value = draft;
    bind();
    place();
    if (ta && typing) {
      ta.focus({ preventScroll: true });
      try { ta.setSelectionRange(caret[0], caret[1]); } catch (e) {}
    }
    /* the message stands under a thread that may be longer than the note */
    if (info) pop.scrollTop = pop.scrollHeight;
  }

  function busy(on) {
    [].forEach.call(pop.querySelectorAll("button"), function (b) { if (!b.classList.contains("cw-watek__x")) b.disabled = on; });
  }
  /* sends one thread event; the caller (chrome.js) updates the comment */
  function act(typ, tekst, okText) {
    var o = cur;
    busy(true);
    o.send(typ, tekst).then(function (err) {
      if (cur !== o || !pop) return;
      if (!err) { mode = null; keepDraft = false; }
      render(err || okText, !!err);
    });
  }
  /* the name typed in a form of the note; false when it is missing */
  function takeName(form) {
    var f = form.elements.kto;
    if (!f) return true;
    var k = f.value.trim();
    if (!k) { f.focus(); return false; }
    cur.setKto(k);
    return true;
  }

  function bind() {
    pop.querySelector(".cw-watek__x").addEventListener("click", close);
    [].forEach.call(pop.querySelectorAll("[data-akcja]"), function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-akcja"), o = cur;
        if (a === "wroc") { setMode(null); return; }
        if (a === "edytuj") { var edit = o.edit; close(); edit(); return; }
        /* both need the author's name first */
        if (!o.kto()) { next = a; setMode("imie"); return; }
        decide(a);
      });
    });
    [].forEach.call(pop.querySelectorAll("form"), function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!takeName(form)) return;
        var typ = form.getAttribute("data-typ");
        if (typ === "imie") { var a = next; next = null; mode = null; keepDraft = false; decide(a); return; }
        var t = form.elements.tekst.value.trim();
        if (!t) { form.elements.tekst.focus(); return; }
        draft = t;
        if (typ === "do_poprawki" && !isAuthor(cur)) {
          render("Odesłać do poprawki może tylko autor uwagi: " + who(cur.u.kto) + ".", true);
          return;
        }
        act(typ, t, typ === "do_poprawki" ? "Odesłano do poprawki – wrócimy z nową wersją." : "Zapisano odpowiedź.");
      });
      /* Enter sends, Shift+Enter breaks the line – as in the comment bar */
      var ta = form.elements.tekst;
      if (ta) ta.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true })); }
      });
    });
  }
  function setMode(m) {
    mode = m;
    keepDraft = false;
    render();
    if (m) focusField();
  }
  /* "Akceptuję" / "Do poprawki", once the reader has a name */
  function decide(a) {
    if (!isAuthor(cur)) {
      render("Zaakceptować albo odesłać do poprawki może tylko autor uwagi: " + who(cur.u.kto) + ".", true);
      return;
    }
    if (a === "poprawki") setMode("poprawki");
    else if (a === "akceptuj") act("akceptacja", "", "Zaakceptowano – dziękujemy. Uwaga jest zamknięta.");
    else render();
  }
  function focusField() {
    var f = pop && (pop.querySelector("[name=kto]") || pop.querySelector("textarea"));
    if (f) f.focus({ preventScroll: true });
  }

  /* next to the anchor: below it, or above when there is no room below */
  function place() {
    if (!pop || !cur) return;
    var a = cur.anchor;
    if (!a || !a.isConnected || window.innerWidth <= 560) { pop.style.left = pop.style.top = ""; return; }
    var r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - 24));
    var top = r.bottom + 10;
    if (top + h > window.innerHeight - 12) top = r.top - h - 10;
    /* no room above either: keep it inside the window */
    top = Math.max(12, Math.min(window.innerHeight - h - 12, top));
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    pop.style.right = pop.style.bottom = "auto";
  }

  function close() {
    if (pop) pop.remove();
    var o = cur;
    pop = cur = mode = next = null;
    draft = "";
    keepDraft = false;
    if (o && o.onClose) o.onClose();
  }
  function open(o) {
    close();
    style();
    cur = o;
    pop = document.createElement("div");
    pop.className = "cw-watek";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-labelledby", "cw-watek-tytul");
    /* toolbar UI for Agentation: a click inside never makes a comment */
    pop.setAttribute("data-feedback-toolbar", "");
    document.body.appendChild(pop);
    render();
  }

  document.addEventListener("click", function (e) {
    if (!pop) return;
    var path = e.composedPath ? e.composedPath() : [e.target];
    if (path.indexOf(pop) > -1) return;
    /* a click on a marker opens another thread (chrome.js); anything else
       closes – unless a text is being typed, which a stray click must not lose */
    var ta = pop.querySelector("textarea");
    if (ta && ta.value.trim()) return;
    close();
  }, true);
  /* Escape closes the note only: it must not reach the comment bar, which
     would leave comment mode and hide the markers */
  window.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !pop) return;
    e.stopPropagation();
    close();
  }, true);
  window.addEventListener("resize", place);
  window.addEventListener("scroll", place, { passive: true, capture: true });

  window.CW_WATEK = {
    open: open,
    close: close,
    update: function (u, redraw) {
      if (!pop || !cur || cur.u.id !== u.id) return;
      cur.u = u;
      if (redraw !== false) render();
    },
    showing: function () { return cur ? cur.u : null; }
  };
})();
