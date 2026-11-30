/* ==========================================================================
   logowanie.html – page script
   Reads the login mode from the address (?tryb=b2b) or from the fragment
   (#tryb=b2b), checks the matching option of the mode switch and sends
   "change". The heading and the target of the button are replaced by the
   CE-50 module (ce/CE-50-formularz.js), which listens to that event.
   The mock-up states "oczekuje", "odrzucony" and "bez-pro" (CWB2B.stan()
   on load, the "c5b:stan" event later) switch to the B2B mode as well.
   Focus is not moved.
   ========================================================================== */
(function () {
  "use strict";

  function mode() {
    var fromQuery = new URLSearchParams(window.location.search).get("tryb");
    if (fromQuery) return fromQuery;
    return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("tryb");
  }

  /* Mock-up states of a PRO account that only make sense in the B2B mode. */
  var B2B_STATES = ["oczekuje", "odrzucony", "bez-pro"];

  function select(value) {
    var radios = document.querySelectorAll('#logowanie input[type="radio"][name="tryb"]');
    Array.prototype.forEach.call(radios, function (radio) {
      if (radio.value !== value || radio.checked) return;
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  /* A PRO account state switches the form to the B2B mode. Focus stays. */
  function applyState(s) {
    if (B2B_STATES.indexOf(s) !== -1) select("b2b");
  }

  function apply() {
    var value = mode();
    if (value) select(value);
    if (window.CWB2B && typeof window.CWB2B.stan === "function") applyState(window.CWB2B.stan());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
  window.addEventListener("hashchange", apply);
  document.addEventListener("c5b:stan", function (e) {
    applyState(e.detail && e.detail.stan);
  });
})();
