/* ===== O nas – moduły strony (spec: 40-strona-www/koncepcja/o-nas-spec.md)
   Loaded after cw.js, Lenis, ce/00-base.js and the CE-NN modules the page uses.
   The page does NOT define CX5 and never calls CX5.start() – the bus in
   ce/00-base.js starts itself; modules only register their scroll/resize work.

   Every module is a no-op when its markup is missing, and every animation is
   gated by CX5.motionOn() (>= 900 px, no prefers-reduced-motion). Nothing
   listens to `wheel` and nothing blocks scrolling.

   Modules ported from other pages, renamed to the `on-` prefix:
     · 30 parallax kadru       <- carbomat-humic.js 40, część 2 (c5-who)
   Section 40 (values) is CE-70 since 02.11.2026 (ce/CE-70-scena-slajdow.js).
   Section 70 (globe, CE-96) removed 10.12.2026; the pop-ups of section 40
   run from ce/CE-37-pop-up-karty.js – nothing here.
   ===================================================================== */

/* 10 · W liczbach (digit reel on-odo) – removed 10.12.2026 with the section;
   it was a port of the pp-odo module in prochnica-plus.js. */

/* ===== 30 · Najstarsza nowość: parallax kadru (spec §6) ====================
   The photo layer is taller than its frame, so the shift never uncovers an
   edge. `--on-par` runs from -6 to 0 (per cent of the layer height) while the
   row travels through the window; without CX5.motionOn() the property is
   removed and the crop stands still (CSS). */
(function () {
  "use strict";
  var medias = CX5.$$("[data-on-who-media]");
  if (!medias.length) return;

  function parallax() {
    var on = CX5.motionOn(), h = window.innerHeight;
    medias.forEach(function (m) {
      if (!on) { m.style.removeProperty("--on-par"); return; }
      var r = m.getBoundingClientRect();
      var span = h + r.height;
      var p = span > 0 ? CX5.clamp((h - r.top) / span, 0, 1) : 0;
      m.style.setProperty("--on-par", CX5.lerp(-6, 0, p).toFixed(3));
    });
  }

  CX5.register({ scroll: parallax, resize: parallax });
})();

/* 40 · Wartości: CE-70 since 02.11.2026 (ce/CE-70-scena-slajdow.js). */

/* 50 · Ludzie (bio drawer) – removed 26.10.2026 with the team section
   (AC #31863); the module is in archiwum-wersji/o-firmie-v7-przed-zmianami-2026-10-26.html. */
