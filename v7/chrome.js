/* =====================================================================
   chrome.js – WSPÓLNE ELEMENTY SERWISU W JEDNYM MIEJSCU.

   Nagłówek z mega-menu, nawigacja mobilna, przyciemnienie tła, stopka,
   sprite ikon i dok doradcy żyją TYLKO tutaj. Podstrony wstawiają je
   znacznikami i nie zawierają już ani jednej linii tego kodu:

       <cw-icons></cw-icons>
       <cw-navbar data-current="uprawy"></cw-navbar>
       <cw-footer></cw-footer>
       <cw-dock></cw-dock>

   Zmiana w menu albo w stopce = zmiana w TYM pliku. Podstron się nie dotyka.

   data-current przyjmuje wartość z data-nav w szablonie nawigacji:
   produkty · carbohumic · carbohumic-dolistny · uprawy · ziemniak · kukurydza · borowka
   · prochnica-plus · centrum-wiedzy · o-firmie · kontakt · sklep. Puste = brak podświetlenia
   (strona główna).

   ZASADY:
   - Renderujemy do zwykłego DOM, nie do shadow DOM. Cały arkusz klas wf- i cw-
     ma działać bez zmian, a shadow DOM by go odciął.
   - Plik ładujemy w <head> BEZ defer. Dzięki temu definicje istnieją, zanim
     parser dojdzie do znaczników, elementy podnoszą się w locie, a cw.js
     z końca <body> zastaje kompletny DOM.
   - The folded dock (a pill) hides only over a full-height hero (#hero that
     fills the first screen, see fullHero() in dockLanding) and comes in once
     100 px of the page below it are on screen and the page has been scrolled
     at least 110 px. On every other page (shop, product, short title bar)
     the pill is there from the first screen (Mateusz 07.11.2026, 13:31). The
     first showing of the bar on the first visit waits for 110 px of scroll;
     on a full-hero page it hides above that line, elsewhere it grows out of
     the visible pill (dockLanding). Before: 16.10–06.11.2026 the whole
     floating dock hid over 60 % of the opening block; 06.11 the pill stood
     on the hero too; 07.11 (morning) it hid over the opening block of every
     page.
   - Sprite to suma ikon używanych w całym serwisie. Dokładanie ikony na
     jednej podstronie nie wymaga ruszania pozostałych.
   - The "Rodzaje upraw" mega menu (#mega-uprawy) is CE-02 in the variant
     "grupy-ze-zdjeciem" (class cw-mega--crop-switch, 15.10.2026; it replaced
     the five-column variant "grupy" of 20.09.2026). Five groups and 17 items
     from the client's list (AC #32175: 29 items on 22.11.2026, since 23.11.2026
     only the 17 planned for the start; before: 31 items): the left column holds the five group names as
     vertical tabs, the middle shows the list of the active group, the right
     its photo (illustrative, one photo per group). The first group is active
     by default; on a crop page the group of that crop. Switching: pointer
     (with an intent triangle, so a diagonal move towards the list does not
     switch groups), focus and arrow keys (up/down, Home/End), touch (the
     first tap on a group shows its list). Tab leads from the group into its
     list, Escape closes the panel (cw.js). Group names are text, not links;
     only Borówka, Kukurydza and Ziemniak have a page – the rest
     are <span class="cw-crop--soon">. All items look alike (link dark, item
     without a page lighter); Ozime / Jare are plain subheadings.
     Since 23.11.2026 the lists hold only the crops planned for the start
     (bold in the client's list, 17 items, each li.is-featured, without a
     look of its own); the full list with the other 12 items stays in
     40-strona-www/koncepcja/menu-rodzaje-upraw-spec.md, section 2. The fruit tree group is called "Drzewa sadownicze" (the source
     document says "Sadownicze"). The panel starts under the left edge of its
     trigger and ends on the right edge of the content container (16.10.2026,
     placeCropPanel(); in a narrow panel the photo gives way, see
     ce/CE-02-mega-menu.css). Behaviour:
     bindCropSwitch() below; styles:
     ce/CE-02-mega-menu.css, attached by this file. Below 980 px the same
     content comes back in #mobilenav as five <details> (unchanged). Both
     lists must stay identical; _narzedzia/qa-menu.py checks it. Spec:
     40-strona-www/koncepcja/menu-rodzaje-upraw-spec.md.
   - Advisor dock (CE-05) on every page with <cw-dock>: this file inserts a
     landing section right before the site footer (#serwis-dok-sekcja,
     heading and one sentence) and moves the dock (#serwis-dok) right below
     it. The dock is position: sticky (class cw-jurek--land), so it floats at
     the bottom of the window and stops in its slot above the footer instead
     of running over it; once it stands in the slot it gets is-landed – the
     field grows and the heading fades in. Scrolling back up returns it to
     the floating state. While floating the dock is a small pill in the
     middle of the bottom edge whose shape turns into the message bar (hover:
     it rises at once and opens after 150 ms; click, keyboard focus); on the
     first visit the bar comes in after 110 px of scroll, stands for 4 s and
     folds, remembered in localStorage "cw-dok-poznany"; on a touch screen a
     tap opens the bar above the keyboard and the chat is a sheet from the
     bottom (06.11.2026). Styles:
     ce/CE-05-dok-doradcy.css, attached by this file; logic: dockLanding().

   data-ce attributes mark content elements (CE) of the site: the registry
   of codes and names lives in ../ce-rejestr.js, the highlighting overlay
   in ce-overlay.js. They are metadata only and change no layout or behaviour.

   B2B platform (04.10.2026) – three additions, all in this file:
   - <cw-navbar data-uklad="panel" data-current="zamow"> renders the panel
     header (CE-91, template panelbar()) instead of the site header; no mega
     menus, no cart, no mobile navigation, no scrim. data-current takes:
     pulpit · zamow · zamowienia · dokumenty · opiekun.
     Styles: ce/CE-91-naglowek-panelu.css.
   - <cw-footer> on a page that holds cw-navbar[data-uklad] renders CE-04 in
     the "panel" variant: the bottom strip only.
   - State "zalogowany-pro" of the site header (CE-01): switched on by
     <cw-navbar data-widok="pro">, by widok=pro in the address, by widok=pro
     in the address fragment, or by the cw:widok event on document
     (detail: {pro: true/false}). It adds the cw-probar strip above the header
     and puts the "Panel B2B" button in place of the cart icon (from 1280 px;
     a narrower header shows the strip only). A page without
     the state has no strip in the DOM. Styles: .cw-probar in cw.css.

   Promotion strip (CE-95, 15.10.2026): one configuration below (PROMO –
   id, text, address, on/off). When on, the site header (not the B2B panel
   header) gets the strip as its first child, and this file attaches
   ce/CE-95-pasek-promocji.css. Closing is remembered in localStorage under
   "cw-promo-zamknieta:<id>", so a promotion with a new id shows again.

   Comments on the mock-up (21.10.2026): ?uwagi=1 in the address turns on the
   Agentation toolbar for the reader; every comment is saved at once through
   the worker _narzedzia/uwagi-worker.js. Configuration (UWAGI) and the full
   description sit next to the code, below the page-state badge.
   ===================================================================== */
(function () {
  "use strict";

  /* Folder of this file as the page sees it ("" on pages in v7/, "../" in
     v7/lab/). The packshots of the product menu are addressed from here, so
     they load on every page that renders the header. */
  var HERE = (/^(.*)chrome\.js(?:[?#].*)?$/.exec(
    (document.currentScript && document.currentScript.getAttribute("src")) || "") || ["", ""])[1];

  /* ===== CE-95 – promotion strip: the ONE place to change or switch it off ===
     EXAMPLE promotion (placeholder copy for the mock-up, not a real offer).
     wlaczona: false hides the strip on every page. Give a new promotion a new
     id – a reader who closed the previous one will see the new one. */
  var PROMO = {
    id: "dolistne-30-2026-11",
    wlaczona: true,
    etykieta: "Promocja",
    tekst: "Superpromocja: wszystkie produkty nalistne –30% do końca listopada",
    link: "Zobacz w sklepie",
    adres: "sklep.html?f=linia:carbohumic-dolistny"
  };
  /* Temporarily (Produkty comment, 19.10.2026) the strip shows ONLY on the shop pages –
     the pages whose <cw-navbar> has data-current="sklep". To bring it back everywhere,
     set this to null. */
  var PROMO_PAGES = ["sklep.html", "pdp.html", "pdp-kwasny.html", "koszyk.html", "checkout.html", "potwierdzenie.html"];
  function promoPage() {
    if (!PROMO_PAGES) return true;
    var f = (location.pathname.split("/").pop() || "");
    return PROMO_PAGES.indexOf(f) > -1;
  }

  var ICONS =`<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true" id="wf-icon-sprite">
  <!-- ch-liscie: the four-leaf sign of the logo (Figma 397:1685, button icon in the footer).
       Two mirrored halves exported from Figma 17.10.2026; filled, not stroked. -->
  <!-- ch-suwaki: the "settings-2" icon of the Figma buttons (Konfigurator, dawki); no Tabler match. -->
  <symbol id="ch-suwaki" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></symbol>
  <symbol id="ch-liscie" viewBox="0 0 19 19"><g fill="currentColor" stroke="none"><g transform="translate(1.117 2.352)"><path d="M6.40047 5.58824C6.47878 5.58824 6.55709 5.58824 6.6354 5.5805C6.71371 5.57276 6.69022 5.55728 6.69022 5.52632C6.70588 5.44118 6.70588 5.36378 6.70588 5.28638C6.70588 2.36842 4.30958 0 1.35727 0C-1.59504 0 1.20065 0 1.12233 0.00773994C1.04402 0.0154799 1.06752 0.0309598 1.06752 0.0619195C1.06752 0.139319 1.05969 0.216718 1.05969 0.294118C1.05969 3.21207 3.45599 5.5805 6.4083 5.5805L6.40047 5.58824Z"/><path d="M1.41234 14.4115C1.33484 14.4115 1.25733 14.4115 1.17982 14.4037C1.10232 14.396 1.12557 14.3805 1.12557 14.3495C1.12557 14.272 1.11782 14.1945 1.11782 14.117C1.11782 11.1949 3.48953 8.82324 6.41153 8.82324C6.48904 8.82324 6.56654 8.82324 6.64405 8.83099C6.72156 8.83874 6.6983 8.85425 6.6983 8.88525C6.70605 8.96275 6.70605 9.04026 6.70605 9.11777C6.70605 12.0398 4.33435 14.4115 1.41234 14.4115Z"/></g><g transform="translate(17.765 2.352) scale(-1 1)"><path d="M6.40047 5.58824C6.47878 5.58824 6.55709 5.58824 6.6354 5.5805C6.71371 5.57276 6.69022 5.55728 6.69022 5.52632C6.70588 5.44118 6.70588 5.36378 6.70588 5.28638C6.70588 2.36842 4.30958 0 1.35727 0C-1.59504 0 1.20065 0 1.12233 0.00773994C1.04402 0.0154799 1.06752 0.0309598 1.06752 0.0619195C1.06752 0.139319 1.05969 0.216718 1.05969 0.294118C1.05969 3.21207 3.45599 5.5805 6.4083 5.5805L6.40047 5.58824Z"/><path d="M1.41234 14.4115C1.33484 14.4115 1.25733 14.4115 1.17982 14.4037C1.10232 14.396 1.12557 14.3805 1.12557 14.3495C1.12557 14.272 1.11782 14.1945 1.11782 14.117C1.11782 11.1949 3.48953 8.82324 6.41153 8.82324C6.48904 8.82324 6.56654 8.82324 6.64405 8.83099C6.72156 8.83874 6.6983 8.85425 6.6983 8.88525C6.70605 8.96275 6.70605 9.04026 6.70605 9.11777C6.70605 12.0398 4.33435 14.4115 1.41234 14.4115Z"/></g></g></symbol>
  <!-- ch-sygnet: the sign of the logo as a background motif (G12, 18.10.2026), Figma 803:1629,
       four filled leaves; in CSS the same shape is the mask of .c5-sygnet (ce/00-base.css). -->
  <symbol id="ch-sygnet" viewBox="0 0 980 980"><g fill="currentColor" stroke="none"><path d="M25.5 472.8C19 472.8 12.4 472.8 5.9 472.2C-0.7 471.5 1.3 470.2 1.3 467.6C0 460.4 0 453.9 0 447.3C0 200.9 200 0.9 446.4 0.9C692.9 0.9 459.5 0.9 466.1 1.5C472.6 2.2 470.6 3.5 470.6 6.1C470.6 12.6 471.3 19.2 471.3 25.7C471.3 272.1 271.3 472.2 24.8 472.2L25.5 472.8Z"/><path d="M454.1 977.5C460.6 977.5 467.1 977.5 473.7 976.8C480.2 976.2 478.2 974.9 478.2 972.3C478.2 965.7 478.9 959.2 478.9 952.7C478.9 706.6 279.2 506.9 33.1 506.9C26.6 506.9 20 506.9 13.5 507.5C7 508.2 8.9 509.5 8.9 512.1C8.3 518.6 8.3 525.2 8.3 531.7C8.3 777.8 208 977.5 454.1 977.5Z"/><path d="M978.6 973.3C966.2 711.2 669.5 500.7 301.5 495.5C298.2 495.5 296.9 500.1 300.2 501.4C500.9 603.3 641.4 788.9 658.4 974.6C658.4 977.2 661 979.1 663.6 979.1H974C976.7 979.1 979.3 976.5 979.3 973.9L978.6 973.3Z"/><path d="M967.3 5.2C954.9 267.6 657.8 478.2 289.5 483.5C286.3 483.5 285 478.9 288.2 477.6C489.1 375.5 629.7 189.7 646.7 4.6C646.7 2 648.7 0 651.3 0H962C964.7 0 967.3 2.6 967.3 5.2Z"/></g></symbol>
  <!-- ch-sadzonka, ch-organiczny: icons of the CE-11 product switch (Figma 397:2187, "seeding" / "organic"; stroke, 20 px). -->
  <symbol id="ch-sadzonka" viewBox="0 0 20 20"><g transform="translate(0.032 0.963)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"><path d="M17.625 9.50953H16.0153C15.2751 9.50953 14.6852 10.0419 14.4888 10.7557C13.9431 12.7396 12.1261 14.197 9.96875 14.197C7.81137 14.197 5.99441 12.7396 5.44867 10.7557C5.25234 10.0419 4.66242 9.50953 3.92219 9.50953H2.3125C1.44957 9.50953 0.75 10.2091 0.75 11.072V15.7595C0.75 16.6225 1.44957 17.322 2.3125 17.322H17.625C18.4879 17.322 19.1875 16.6225 19.1875 15.7595V11.072C19.1875 10.2091 18.4879 9.50953 17.625 9.50953Z"/><path d="M11.0733 9.83312C10.1581 10.7484 8.3112 10.3855 8.3112 10.3855C8.3112 10.3855 7.94835 8.53871 8.86362 7.6234C9.77889 6.70809 11.6258 7.07098 11.6258 7.07098C11.6258 7.07098 11.9887 8.91781 11.0733 9.83312Z"/><path d="M14.1983 3.58312C13.2831 4.4984 11.4362 4.13555 11.4362 4.13555C11.4362 4.13555 11.0733 2.28871 11.9886 1.3734C12.9039 0.458086 14.7508 0.820976 14.7508 0.820976C14.7508 0.820976 15.1137 2.66781 14.1983 3.58312Z"/><path d="M4.17613 5.14563C5.09141 6.0609 6.93828 5.69805 6.93828 5.69805C6.93828 5.69805 7.30113 3.85121 6.38586 2.9359C5.47059 2.02059 3.62371 2.38348 3.62371 2.38348C3.62371 2.38348 3.26082 4.23031 4.17613 5.14563Z"/></g></symbol>
  <symbol id="ch-organiczny" viewBox="0 0 20 20"><g transform="translate(0.032 0.346)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="square"><path d="M5.75005 9.81066C5.75005 5.43566 10.1251 1.06066 10.1251 1.06066C10.1251 1.06066 14.5001 5.43566 14.5001 9.81066C14.5001 12.9357 12.5413 15.4357 10.1251 15.4357C7.7088 15.4357 5.75005 12.9357 5.75005 9.81066Z"/><path d="M15.7501 4.40504C16.5239 3.91709 17.3318 3.48536 18.1676 3.11316C18.1676 3.11316 20.5713 8.81441 18.9219 12.8663C17.8307 15.5488 15.3838 17.1 13.2501 16.5888"/><path d="M4.50005 4.40504C3.72619 3.91709 2.91828 3.48536 2.08255 3.11316C2.08255 3.11316 -0.321196 8.81441 1.32818 12.8663C2.41943 15.5488 4.8663 17.1 7.00005 16.5888"/><path d="M10.1251 19.1857V9.18566"/></g></symbol>
  <symbol id="ti-alert-triangle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0" /><path d="M12 16h.01" /></symbol>
  <symbol id="ti-arrow-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l0 14" />
  <path d="M18 13l-6 6" />
  <path d="M6 13l6 6" /></symbol>
  <symbol id="ti-arrow-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l14 0" />
  <path d="M5 12l6 6" />
  <path d="M5 12l6 -6" /></symbol>
  <symbol id="ti-arrow-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l14 0" />
  <path d="M13 18l6 -6" />
  <path d="M13 6l6 6" /></symbol>
  <symbol id="ti-arrow-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l0 14" />
  <path d="M18 11l-6 -6" />
  <path d="M6 11l6 -6" /></symbol>
  <symbol id="ti-arrows-sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l4 -4l4 4m-4 -4v14" />
  <path d="M21 15l-4 4l-4 -4m4 4v-14" /></symbol>
  <symbol id="ti-brand-facebook" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3" /></symbol>
  <symbol id="ti-brand-instagram" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8a4 4 0 0 1 4 -4h8a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4z" /><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M16.5 7.5v.01" /></symbol>
  <symbol id="ti-brand-tiktok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7.917v4.034a9.948 9.948 0 0 1 -5 -1.951v4.5a6.5 6.5 0 1 1 -8 -6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z" /></symbol>
  <symbol id="ti-brand-youtube" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-8z" /><path d="M10 9l5 3l-5 3z" /></symbol>
  <symbol id="ti-building-store" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l18 0" /><path d="M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" /><path d="M5 21l0 -10.15" /><path d="M19 21l0 -10.15" /><path d="M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" /></symbol>
  <symbol id="ti-calendar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12" />
  <path d="M16 3v4" />
  <path d="M8 3v4" />
  <path d="M4 11h16" />
  <path d="M11 15h1" />
  <path d="M12 15v3" /></symbol>
  <symbol id="ti-chart-line" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l16 0" /><path d="M4 15l4 -6l4 2l4 -5l4 4" /></symbol>
  <symbol id="ti-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5l10 -10" /></symbol>
  <symbol id="ti-chevron-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6l6 -6" /></symbol>
  <symbol id="ti-chevron-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6l6 6" /></symbol>
  <symbol id="ti-chevron-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6l-6 6" /></symbol>
  <symbol id="ti-chevron-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6 -6l6 6" /></symbol>
  <symbol id="ti-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M12 7v5l3 3" /></symbol>
  <symbol id="ti-dots" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
  <path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
  <path d="M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /></symbol>
  <symbol id="ti-download" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></symbol>
  <symbol id="ti-droplet" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546z" /></symbol>
  <symbol id="ti-external-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6" />
  <path d="M11 13l9 -9" />
  <path d="M15 4h5v5" /></symbol>
  <symbol id="ti-eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
  <path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" /></symbol>
  <symbol id="ti-file-download" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M12 17v-6" /><path d="M9.5 14.5l2.5 2.5l2.5 -2.5" /></symbol>
  <symbol id="ti-file-invoice" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21v-16a2 2 0 0 1 2 -2h7l5 5v13a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" /><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M9 7l1 0" /><path d="M9 13l6 0" /><path d="M13 17l2 0" /></symbol>
  <symbol id="ti-file-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" /><path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" /></symbol>
  <symbol id="ti-filter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.414 4.414v7l-6 2v-8.5l-4.48 -4.928a2 2 0 0 1 -.52 -1.345v-2.227" /></symbol>
  <symbol id="ti-flag" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1 -7 0a5 5 0 0 0 -7 0v-9z" /><path d="M5 21v-7" /></symbol>
  <symbol id="ti-flask" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3l6 0" /><path d="M10 9l4 0" /><path d="M10 3v6l-4.5 8a1.5 1.5 0 0 0 1.3 2.5h10.4a1.5 1.5 0 0 0 1.3 -2.5l-4.5 -8v-6" /></symbol>
  <symbol id="ti-info-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
  <path d="M12 9h.01" />
  <path d="M11 12h1v4h1" /></symbol>
  <symbol id="ti-leaf" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21c.5 -4.5 2.5 -8 7 -10" /><path d="M9 18c6.218 0 10.5 -3.288 11 -12v-2h-4.014c-9 0 -11.986 4 -12 9c0 1 0 3 2 5h3z" /></symbol>
  <symbol id="ti-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6" />
  <path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" />
  <path d="M8 11v-4a4 4 0 1 1 8 0v4" /></symbol>
  <symbol id="ti-magnet" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-8a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v8a3 3 0 0 0 6 0v-8a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v8a7 7 0 0 1 -14 0" /><path d="M4 8l5 0" /><path d="M15 8l4 0" /></symbol>
  <symbol id="ti-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10" />
  <path d="M3 7l9 6l9 -6" /></symbol>
  <symbol id="ti-map-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z" /></symbol>
  <symbol id="ti-menu-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l16 0" />
  <path d="M4 12l16 0" />
  <path d="M4 18l16 0" /></symbol>
  <symbol id="ti-message-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9h8" />
  <path d="M8 13h6" />
  <path d="M9 18h-3a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-3l-3 3l-3 -3" /></symbol>
  <symbol id="ti-minus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l14 0" /></symbol>
  <symbol id="ti-notes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z" /><path d="M9 7l6 0" /><path d="M9 11l6 0" /><path d="M9 15l4 0" /></symbol>
  <symbol id="ti-package" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5" /><path d="M12 12l8 -4.5" /><path d="M12 12l0 9" /><path d="M12 12l-8 -4.5" /><path d="M16 5.25l-8 4.5" /></symbol>
  <symbol id="ti-pencil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" />
  <path d="M13.5 6.5l4 4" /></symbol>
  <symbol id="ti-phone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" /></symbol>
  <symbol id="ti-photo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M15 8h.01" /><path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z" /><path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" /><path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" /></symbol>
  <symbol id="ti-player-play" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16l13 -8z" /></symbol>
  <symbol id="ti-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l0 14" /><path d="M5 12l14 0" /></symbol>
  <symbol id="ti-layout-grid" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" /><path d="M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" /><path d="M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" /><path d="M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" /></symbol>
  <symbol id="ti-rotate" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19.95 11a8 8 0 1 0 -.5 4m.5 5v-5h-5" /></symbol>
  <symbol id="ti-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
  <path d="M21 21l-6 -6" /></symbol>
  <symbol id="ti-seeding" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10a6 6 0 0 0 -6 -6h-3v2a6 6 0 0 0 6 6h3" /><path d="M12 14a6 6 0 0 1 6 -6h3v1a6 6 0 0 1 -6 6h-3" /><path d="M12 20v-10" /></symbol>
  <symbol id="ti-send" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14l11 -11" />
  <path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5" /></symbol>
  <symbol id="ti-settings" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065" />
  <path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /></symbol>
  <symbol id="ti-shopping-cart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
  <path d="M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
  <path d="M17 17h-11v-14h-2" />
  <path d="M6 5l14 1l-1 7h-13" /></symbol>
  <symbol id="ti-snowflake" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4l2 1l2 -1" /><path d="M12 2v6.5l3 1.72" /><path d="M17.928 6.268l.134 2.232l1.866 1.232" /><path d="M20.66 7l-5.629 3.25l.01 3.458" /><path d="M19.928 14.268l-1.866 1.232l-.134 2.232" /><path d="M20.66 17l-5.629 -3.25l-2.99 1.738" /><path d="M14 20l-2 -1l-2 1" /><path d="M12 22v-6.5l-3 -1.72" /><path d="M6.072 17.732l-.134 -2.232l-1.866 -1.232" /><path d="M3.34 17l5.629 -3.25l-.01 -3.458" /><path d="M4.072 9.732l1.866 -1.232l.134 -2.232" /><path d="M3.34 7l5.629 3.25l2.99 -1.738" /></symbol>
  <symbol id="ti-stack-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l-8 4l8 4l8 -4l-8 -4" /><path d="M4 12l8 4l8 -4" /><path d="M4 16l8 4l8 -4" /></symbol>
  <symbol id="ti-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" /></symbol>
  <symbol id="ti-trash" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l16 0" />
  <path d="M10 11l0 6" />
  <path d="M14 11l0 6" />
  <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
  <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></symbol>
  <symbol id="ti-truck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" /></symbol>
  <symbol id="ti-user" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
  <path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /></symbol>
  <symbol id="ti-users" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /><path d="M21 21v-2a4 4 0 0 0 -3 -3.85" /></symbol>
  <symbol id="ti-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6l-12 12" />
  <path d="M6 6l12 12" /></symbol>
</svg>`;

  var NAVBAR = `<header class="wf-navbar" id="serwis-naglowek" data-ce="CE-01">
  <div class="wf-navbar__inner wf-container">
    <a class="cw-brand" href="home.html"><img src="img/carbohort-logo.svg" width="169" height="33" alt="Carbohort"></a>
    <nav class="cw-nav" aria-label="Główna">
      <div class="cw-haspopup" data-nav-grupa="produkty">
        <button class="cw-nav-trigger" data-mega-trigger aria-haspopup="true" aria-expanded="false" aria-controls="mega-produkty">Produkty Carbohort <svg class="wf-icon wf-icon--sm" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></button>
        <div class="cw-mega cw-mega--wide" id="mega-produkty" data-ce="CE-02" data-ce-wariant="szerokie" data-open="false" role="region" aria-label="Produkty Carbohort">
          <div class="cw-mega__head">
            <span class="wf-overline wf-t-tertiary">Produkty Carbohort</span>
            <!-- 18.11.2026: the need tags (R3, 02.11.2026) are gone from the head strip;
                 the strip now carries the title only. -->
          </div>
          <div class="cw-mega__layout">
            <!-- The whole box is one link. Four parts in a fixed order: category,
                 name, packshot, description (09.10.2026). The packshot is
                 decorative, the name next to it carries the meaning, hence the
                 empty alt. CARBOHUMIC shows two grey tiles 8 px apart, each with
                 a bottle of one shape and size and a caption: white for soil
                 application, black for foliar application. -->
            <a class="cw-prodbox" href="carbomat.html">
              <span class="wf-overline wf-t-tertiary">Sypkie · doglebowe</span>
              <span class="wf-h5 cw-prodbox__name">Carbomat Eco</span>
              <span class="cw-prodbox__media"><img class="cw-prodbox__img" src="img/opakowania/worek_20l.png" alt="" width="578" height="875" decoding="async" fetchpriority="low"></span>
              <span class="cw-prodbox__desc">Surowy lignit, który na lata przebudowuje strukturę i retencję gleby.</span>
            </a>
            <a class="cw-prodbox" href="carbomat-mata.html">
              <span class="wf-overline wf-t-tertiary">Sypkie · uprawa bezglebowa</span>
              <span class="wf-h5 cw-prodbox__name">Carbomat Mata Uprawowa</span>
              <span class="cw-prodbox__media"><img class="cw-prodbox__img" src="img/opakowania/mata_uprawowa.png" alt="" width="1000" height="313" decoding="async" fetchpriority="low"></span>
              <span class="cw-prodbox__desc">Naturalne podłoże nowej generacji do upraw bezglebowych – wieloletnia alternatywa dla wełny mineralnej i maty kokosowej.</span>
            </a>
            <!-- CARBOHUMIC has two pages since 15.10.2026 (soil and foliar) but keeps
                 one box. Since 16.10.2026 the box itself is not a link and has no
                 hover: it is a plain <div>, and only its two grey tiles (bottle and
                 caption) are links – white bottle to the soil page, black bottle
                 to the foliar page. -->
            <div class="cw-prodbox cw-prodbox--split">
              <span class="wf-overline wf-t-tertiary">Płynne · doglebowe i nalistne</span>
              <span class="wf-h5 cw-prodbox__name">Carbohumic</span>
              <span class="cw-prodbox__media cw-prodbox__media--pair">
                <a class="cw-prodbox__variant" data-nav="carbohumic" data-nav-parent="produkty" href="carbohumic-doglebowy.html" aria-label="Carbohumic doglebowy"><img class="cw-prodbox__img" src="img/opakowania/butelka_1l_biala.webp" alt="" width="391" height="1000" decoding="async" fetchpriority="low"><span class="cw-prodbox__tag">Doglebowe</span></a>
                <a class="cw-prodbox__variant" data-nav="carbohumic-dolistny" data-nav-parent="produkty" href="carbohumic-dolistny.html" aria-label="Carbohumic nalistny"><img class="cw-prodbox__img" src="img/opakowania/butelka_1l_czarna.webp" alt="" width="391" height="1000" decoding="async" fetchpriority="low"><span class="cw-prodbox__tag">Nalistne</span></a>
              </span>
              <span class="cw-prodbox__desc">„Próchnica w płynie" – kondycjonuje glebę i biostymuluje roślinę.</span>
            </div>
            <a class="cw-prodbox" href="carbomat-humic.html">
              <span class="wf-overline wf-t-tertiary">Sypkie · doglebowe</span>
              <span class="wf-h5 cw-prodbox__name">Carbomat Humic</span>
              <span class="cw-prodbox__media"><img class="cw-prodbox__img" src="img/opakowania/worek_20l.png" alt="" width="578" height="875" decoding="async" fetchpriority="low"></span>
              <span class="cw-prodbox__desc">Kondycjoner + potas + biostymulator; podnosi pH zakwaszonej gleby – na pole i do ogrodu.</span>
            </a>
          </div>
          <!-- One button across the panel (09.11.2026): the shop button is gone,
               the header already has "Sklep" next to the cart. -->
          <div class="cw-mega__foot cw-mega__foot--akcje">
            <div class="cw-mega__actions">
              <a class="wf-btn wf-btn--secondary wf-btn--sm" href="produkty.html">Poznaj całą gamę produktów</a>
            </div>
          </div>
        </div>
      </div>
      <div class="cw-haspopup" data-nav-grupa="uprawy">
        <button class="cw-nav-trigger" data-mega-trigger aria-haspopup="true" aria-expanded="false" aria-controls="mega-uprawy">Rodzaje upraw <svg class="wf-icon wf-icon--sm" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></button>
        <div class="cw-mega cw-mega--wide cw-mega--crop-switch" id="mega-uprawy" data-ce="CE-02" data-ce-wariant="grupy-ze-zdjeciem" data-open="false" role="region" aria-label="Rodzaje upraw">
          <!-- Wariant „grupy ze zdjęciem” (15.10.2026): po lewej pięć grup jako zakładki,
               w środku lista roślin aktywnej grupy, po prawej jej zdjęcie (poglądowe).
               Przełączanie: najechanie (z „trójkątem intencji”), fokus i strzałki,
               dotyk. Obsługa: bindCropSwitch() niżej w tym pliku; style:
               ce/CE-02-mega-menu.css. -->
          <div class="cw-cropsw" data-crop-switch>
            <div class="cw-cropsw__groups" role="tablist" aria-orientation="vertical" aria-label="Grupy upraw">
              <button type="button" class="cw-cropsw__group" role="tab" id="cw-cropsw-t1" aria-controls="cw-cropsw-p1" aria-selected="true" tabindex="0">Jagodowe<svg class="wf-icon wf-icon--sm cw-cropsw__chev" aria-hidden="true"><use href="#ti-chevron-right"></use></svg></button>
              <button type="button" class="cw-cropsw__group" role="tab" id="cw-cropsw-t2" aria-controls="cw-cropsw-p2" aria-selected="false" tabindex="-1">Drzewa sadownicze<svg class="wf-icon wf-icon--sm cw-cropsw__chev" aria-hidden="true"><use href="#ti-chevron-right"></use></svg></button>
              <button type="button" class="cw-cropsw__group" role="tab" id="cw-cropsw-t3" aria-controls="cw-cropsw-p3" aria-selected="false" tabindex="-1">Warzywnicze<svg class="wf-icon wf-icon--sm cw-cropsw__chev" aria-hidden="true"><use href="#ti-chevron-right"></use></svg></button>
              <button type="button" class="cw-cropsw__group" role="tab" id="cw-cropsw-t4" aria-controls="cw-cropsw-p4" aria-selected="false" tabindex="-1">Rolnicze<svg class="wf-icon wf-icon--sm cw-cropsw__chev" aria-hidden="true"><use href="#ti-chevron-right"></use></svg></button>
              <button type="button" class="cw-cropsw__group" role="tab" id="cw-cropsw-t5" aria-controls="cw-cropsw-p5" aria-selected="false" tabindex="-1">Rośliny ozdobne<svg class="wf-icon wf-icon--sm cw-cropsw__chev" aria-hidden="true"><use href="#ti-chevron-right"></use></svg></button>
            </div>
            <div class="cw-cropsw__panel" role="tabpanel" id="cw-cropsw-p1" aria-labelledby="cw-cropsw-t1">
              <div class="cw-cropsw__list">
                <ul class="cw-crops__list">
                  <li class="is-featured"><a class="cw-crop" data-nav="borowka" data-nav-parent="uprawy" href="borowka.html">Borówka</a></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Malina</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Truskawka</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Porzeczka</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Aronia</span></li>
                </ul>
              </div>
              <img class="cw-cropsw__photo" src="img/foto/borowka-zbior.jpg" alt="Skrzynki z zebraną borówką między rzędami krzewów na plantacji" width="2000" height="1116" loading="lazy" decoding="async">
            </div>
            <div class="cw-cropsw__panel" role="tabpanel" id="cw-cropsw-p2" aria-labelledby="cw-cropsw-t2" tabindex="0" hidden>
              <div class="cw-cropsw__list">
                <ul class="cw-crops__list">
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Jabłoń</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Grusza</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Wiśnia / Czereśnia</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Morela / Brzoskwinia</span></li>
                </ul>
              </div>
              <img class="cw-cropsw__photo" src="img/foto/eco-pro-sad.jpg" alt="Zbiór jabłek z drzewa w słonecznym sadzie" width="2000" height="1333" loading="lazy" decoding="async">
            </div>
            <div class="cw-cropsw__panel" role="tabpanel" id="cw-cropsw-p3" aria-labelledby="cw-cropsw-t3" tabindex="0" hidden>
              <div class="cw-cropsw__list">
                <ul class="cw-crops__list">
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Papryka</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Ogórek</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Pomidor</span></li>
                </ul>
              </div>
              <img class="cw-cropsw__photo" src="img/foto/prochnica-06-leafy-greens-rows.jpg" alt="Rzędy młodych warzyw liściowych na polu" width="933" height="1400" loading="lazy" decoding="async">
            </div>
            <div class="cw-cropsw__panel" role="tabpanel" id="cw-cropsw-p4" aria-labelledby="cw-cropsw-t4" hidden>
              <div class="cw-cropsw__list">
                <div class="cw-crops__split">
                  <div class="cw-crops__season">
                    <span class="cw-crops__season-name">Ozime</span>
                    <ul class="cw-crops__list">
                      <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Rzepak ozimy</span></li>
                    </ul>
                  </div>
                  <div class="cw-crops__season">
                    <span class="cw-crops__season-name">Jare</span>
                    <ul class="cw-crops__list">
                      <li class="is-featured"><a class="cw-crop" data-nav="kukurydza" data-nav-parent="uprawy" href="kukurydza.html">Kukurydza</a></li>
                      <li class="is-featured"><a class="cw-crop" data-nav="ziemniak" data-nav-parent="uprawy" href="ziemniak.html">Ziemniak</a></li>
                    </ul>
                  </div>
                </div>
              </div>
              <img class="cw-cropsw__photo" src="img/foto/kukurydza-hero.jpg" alt="Łan kukurydzy w równych rzędach pod błękitnym niebem" width="2000" height="1333" loading="lazy" decoding="async">
            </div>
            <div class="cw-cropsw__panel" role="tabpanel" id="cw-cropsw-p5" aria-labelledby="cw-cropsw-t5" tabindex="0" hidden>
              <div class="cw-cropsw__list">
                <ul class="cw-crops__list">
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Trawnik</span></li>
                  <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Rośliny rabatowe i kwitnące</span></li>
                </ul>
              </div>
              <img class="cw-cropsw__photo" src="img/foto/sciolka-doniczkowe.jpg" alt="Kwitnący różanecznik w białej donicy na ogrodowym tarasie" width="2000" height="1116" loading="lazy" decoding="async">
            </div>
          </div>
          <div class="cw-mega__foot">
            <span class="wf-small wf-t-secondary">Nie wiesz, co wybrać? Konfigurator dobierze produkty i dawki.</span>
            <a class="wf-btn wf-btn--secondary wf-btn--sm" href="konfigurator.html">Otwórz Konfigurator</a>
          </div>
        </div>
      </div>
      <div class="cw-haspopup" data-nav-grupa="prochnica-plus">
        <button class="cw-nav-trigger" data-mega-trigger aria-haspopup="true" aria-expanded="false" aria-controls="mega-programy">Programy i badania <svg class="wf-icon wf-icon--sm" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></button>
        <div class="cw-mega cw-mega--narrow" id="mega-programy" data-ce="CE-02" data-ce-wariant="waskie" data-open="false" role="region" aria-label="Programy i badania">
          <div class="cw-mega__list">
            <a class="wf-link--quiet" href="prochnica-plus.html">Program Próchnica+</a>
          </div>
        </div>
      </div>
      <a class="wf-navbar__link" data-nav="centrum-wiedzy" href="centrum-wiedzy.html">Strefa wiedzy</a>
      <a class="wf-navbar__link" data-nav="o-firmie" href="o-firmie.html">O nas</a>
      <a class="wf-navbar__link" data-nav="kontakt" href="kontakt.html">Kontakt</a>
    </nav>
    <div class="wf-cluster wf-gap-2">
      <!-- 06.11.2026 (Mateusz): Konfigurator without the sliders icon; a login
           icon button after the cart, at the cluster gap, leading to the shared
           login page (shop account or B2B panel, logowanie.html). -->
      <a class="wf-btn wf-btn--primary wf-btn--sm" data-nav="konfigurator" href="konfigurator.html">Konfigurator</a>
      <a class="wf-btn wf-btn--ghost wf-btn--sm" data-nav="sklep" href="sklep.html">Sklep</a>
      <a class="wf-btn wf-btn--ghost wf-btn--icon wf-badge--count cw-cart" href="koszyk.html" aria-label="Koszyk, 0 produktów"><svg class="wf-icon" aria-hidden="true"><use href="#ti-shopping-cart"></use></svg><span class="wf-count" data-cart-count>0</span></a>
      <a class="wf-btn wf-btn--ghost wf-btn--icon cw-login" data-nav="logowanie" href="logowanie.html" aria-label="Zaloguj się – konto sklepu albo panel B2B" title="Zaloguj się – sklep albo panel B2B"><svg class="wf-icon" aria-hidden="true"><use href="#ti-user"></use></svg></a>
      <button class="wf-btn wf-btn--ghost wf-btn--icon cw-navtoggle" data-navtoggle aria-controls="mobilenav" aria-expanded="false" aria-label="Otwórz menu"><svg class="wf-icon" aria-hidden="true"><use href="#ti-menu-2"></use></svg></button>
    </div>
    <!-- Cart preview (28.09.2026, round 3): cw.js fills it from the shop's cart
         store and shows it while the pointer rests on the cart icon; the icon
         itself still leads to the cart page, touch screens get no preview. -->
    <div class="cw-minicart" id="cw-minicart" data-cw-minicart data-open="false" role="region" aria-label="Podgląd koszyka"></div>
  </div>
  <!-- CE-01, state "przewiniety" (23.11.2026, Mateusz): once the white bar has
       left the window, the sign of the logo (left) and three square buttons
       – Konfigurator, Sklep, cart – drop in from the top and stay until the
       bar is back in view; no login button, no menu. miniBar() below,
       styles in ce/CE-01-naglowek.css. -->
  <nav class="cw-minibar" aria-label="Skróty" data-on="false" inert>
    <a class="cw-minibar__btn cw-minibar__sign" href="home.html" aria-label="Carbohort – strona główna" title="Strona główna"><svg class="cw-minibar__sygnet" viewBox="0 0 980 980" aria-hidden="true"><use href="#ch-sygnet"></use></svg></a>
    <span class="cw-minibar__right">
      <a class="cw-minibar__btn cw-minibar__btn--dark" href="konfigurator.html" aria-label="Konfigurator" title="Konfigurator"><svg class="wf-icon" aria-hidden="true"><use href="#ch-suwaki"></use></svg></a>
      <a class="cw-minibar__btn" href="sklep.html" aria-label="Sklep" title="Sklep"><svg class="wf-icon" aria-hidden="true"><use href="#ti-building-store"></use></svg></a>
      <a class="cw-minibar__btn cw-minibar__cart wf-badge--count" href="koszyk.html" aria-label="Koszyk, 0 produktów" title="Koszyk"><svg class="wf-icon" aria-hidden="true"><use href="#ti-shopping-cart"></use></svg><span class="wf-count" data-cart-count>0</span></a>
    </span>
  </nav>
  <nav class="cw-mobilenav wf-container" id="mobilenav" data-ce="CE-03" data-open="false" aria-label="Menu mobilne">
    <a class="wf-navitem" data-nav="produkty" href="produkty.html">Produkty Carbohort</a>
    <!-- The two CARBOHUMIC pages (15.10.2026) – the second level under the
         products, indented like the crop groups. -->
    <a class="wf-navitem cw-mobilenav__sub" data-nav="carbohumic" data-nav-parent="produkty" href="carbohumic-doglebowy.html">Carbohumic doglebowy</a>
    <a class="wf-navitem cw-mobilenav__sub" data-nav="carbohumic-dolistny" data-nav-parent="produkty" href="carbohumic-dolistny.html">Carbohumic nalistny</a>
    <p class="wf-navitem cw-mobilenav__label" data-nav="uprawy">Rodzaje upraw</p>
    <!-- Ta sama treść co w #mega-uprawy: pięć grup, 17 pozycji, te same stany
         (lista upraw od klienta, 22.11.2026; od 23.11.2026 tylko uprawy na start).
         Obie listy trzyma w zgodzie regresja _narzedzia/qa-menu.py. -->
    <details class="cw-mobilenav__group" name="cw-uprawy">
      <summary class="wf-navitem cw-mobilenav__sub">Jagodowe<svg class="wf-icon wf-icon--sm cw-mobilenav__chev" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></summary>
      <ul class="cw-crops__list">
        <li class="is-featured"><a class="cw-crop" data-nav="borowka" data-nav-parent="uprawy" href="borowka.html">Borówka</a></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Malina</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Truskawka</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Porzeczka</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Aronia</span></li>
      </ul>
    </details>
    <details class="cw-mobilenav__group" name="cw-uprawy">
      <summary class="wf-navitem cw-mobilenav__sub">Drzewa sadownicze<svg class="wf-icon wf-icon--sm cw-mobilenav__chev" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></summary>
      <ul class="cw-crops__list">
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Jabłoń</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Grusza</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Wiśnia / Czereśnia</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Morela / Brzoskwinia</span></li>
      </ul>
    </details>
    <details class="cw-mobilenav__group" name="cw-uprawy">
      <summary class="wf-navitem cw-mobilenav__sub">Warzywnicze<svg class="wf-icon wf-icon--sm cw-mobilenav__chev" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></summary>
      <ul class="cw-crops__list">
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Papryka</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Ogórek</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Pomidor</span></li>
      </ul>
    </details>
    <details class="cw-mobilenav__group" name="cw-uprawy">
      <summary class="wf-navitem cw-mobilenav__sub">Rolnicze<svg class="wf-icon wf-icon--sm cw-mobilenav__chev" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></summary>
      <div class="cw-crops__split">
        <div class="cw-crops__season">
          <span class="cw-crops__season-name">Ozime</span>
          <ul class="cw-crops__list">
            <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Rzepak ozimy</span></li>
          </ul>
        </div>
        <div class="cw-crops__season">
          <span class="cw-crops__season-name">Jare</span>
          <ul class="cw-crops__list">
            <li class="is-featured"><a class="cw-crop" data-nav="kukurydza" data-nav-parent="uprawy" href="kukurydza.html">Kukurydza</a></li>
            <li class="is-featured"><a class="cw-crop" data-nav="ziemniak" data-nav-parent="uprawy" href="ziemniak.html">Ziemniak</a></li>
          </ul>
        </div>
      </div>
    </details>
    <details class="cw-mobilenav__group" name="cw-uprawy">
      <summary class="wf-navitem cw-mobilenav__sub">Rośliny ozdobne<svg class="wf-icon wf-icon--sm cw-mobilenav__chev" aria-hidden="true"><use href="#ti-chevron-down"></use></svg></summary>
      <ul class="cw-crops__list">
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Trawnik</span></li>
        <li class="is-featured"><span class="cw-crop cw-crop--soon" title="Strona w przygotowaniu">Rośliny rabatowe i kwitnące</span></li>
      </ul>
    </details>
    <a class="wf-navitem" data-nav="prochnica-plus" href="prochnica-plus.html">Programy i badania</a>
    <a class="wf-navitem" data-nav="centrum-wiedzy" href="centrum-wiedzy.html">Strefa wiedzy</a>
    <a class="wf-navitem" data-nav="o-firmie" href="o-firmie.html">O nas</a>
    <a class="wf-navitem" data-nav="kontakt" href="kontakt.html">Kontakt</a>
    <a class="wf-navitem" data-nav="sklep" href="sklep.html">Sklep</a>
    <a class="wf-navitem" data-nav="logowanie" href="logowanie.html">Zaloguj się</a>
  </nav>
</header>`;

  var SCRIM = '<div class="cw-scrim" data-cw-scrim data-open="false" aria-hidden="true"></div>';

  /* CE-04 – site footer, design system v0.1 (Figma 397:1668, decision 3 of
     17.10.2026): a dark panel with 32 px bottom corners (claim, contact button,
     three link columns) over a photo strip with the white logo and the small
     print. Links and texts are those of the v7 footer. Since 07.12.2026 the
     claim slot carries the client's motto (the only place of the quote on the
     site), with its authorship note under it; the former brand line „Polski,
     rodzinny producent…” is gone. The base row (07.12.2026): logo, copyright
     with the legal links (privacy policy, shop terms, cookie settings – pages
     and the consent banner come before the launch); social icons under the
     contact button (profile addresses from the carbohort.com footer), and the credit „Realizacja: crear” on the right. Styles: ce/CE-04-stopka.css. The photo comes
     from the Figma file. */
  var FOOTER = `<footer class="cw-foot" id="serwis-stopka" data-ce="CE-04">
  <div class="cw-foot__panel">
    <div class="cw-foot__in cw-foot__grid">
      <div class="cw-foot__brand">
        <p class="cw-foot__claim">„Nie dziedziczymy Ziemi po naszych przodkach. Pożyczamy ją od naszych dzieci.”</p>
        <p class="cw-foot__sub"><span class="cw-foot__src">– autorstwo nieustalone, popularnie przypisywane tradycji rdzennych mieszkańców Ameryki</span></p>
        <a class="cw-foot__btn" href="kontakt.html">Kontakt z nami<svg class="wf-icon" aria-hidden="true"><use href="#ch-liscie"></use></svg></a>
        <nav class="cw-foot__social" aria-label="Carbohort w mediach społecznościowych">
          <a href="https://www.facebook.com/carbohort/" target="_blank" rel="noopener" aria-label="Facebook"><svg class="wf-icon" aria-hidden="true"><use href="#ti-brand-facebook"></use></svg></a>
          <a href="https://www.instagram.com/carbohort_com/" target="_blank" rel="noopener" aria-label="Instagram"><svg class="wf-icon" aria-hidden="true"><use href="#ti-brand-instagram"></use></svg></a>
          <a href="https://www.youtube.com/@carbohortsp.zo.o.3537" target="_blank" rel="noopener" aria-label="YouTube"><svg class="wf-icon" aria-hidden="true"><use href="#ti-brand-youtube"></use></svg></a>
          <a href="https://www.tiktok.com/@carbohort" target="_blank" rel="noopener" aria-label="TikTok"><svg class="wf-icon" aria-hidden="true"><use href="#ti-brand-tiktok"></use></svg></a>
        </nav>
      </div>
      <div class="cw-foot__cols">
        <nav class="cw-foot__col" aria-label="Produkty"><p class="cw-foot__head">Produkty</p>
          <a href="produkty.html">Produkty Carbohort</a>
          <a href="carbomat.html">Carbomat Eco</a>
          <a href="carbomat-mata.html">Carbomat Mata Uprawowa</a>
          <a href="carbohumic-doglebowy.html">Carbohumic doglebowy</a>
          <a href="carbohumic-dolistny.html">Carbohumic nalistny</a>
          <a href="carbomat-humic.html">Carbomat Humic</a>
          <a href="sklep.html">Sklep</a>
        </nav>
        <nav class="cw-foot__col" aria-label="Wiedza i programy"><p class="cw-foot__head">Wiedza i programy</p>
          <a href="centrum-wiedzy.html">Strefa wiedzy</a>
          <a href="prochnica-plus.html">Program Próchnica+</a>
          <a href="konfigurator.html">Konfigurator</a>
        </nav>
        <nav class="cw-foot__col" aria-label="Firma i współpraca"><p class="cw-foot__head">Firma i współpraca</p>
          <a href="o-firmie.html">O nas</a>
          <a href="kontakt.html">Kontakt</a>
          <a href="kontakt.html#partner">Zostań partnerem</a>
          <a href="logowanie.html?tryb=b2b">Panel / Zaloguj</a>
        </nav>
      </div>
    </div>
  </div>
  <div class="cw-foot__strip">
    <img class="cw-foot__photo" src="img/foto/stopka-mikroskop.jpg" alt="" loading="lazy" decoding="async">
    <div class="cw-foot__in cw-foot__base">
      <img class="cw-foot__logo" src="img/carbohort-logo-biale.svg" width="559" height="110" alt="Carbohort">
      <div class="cw-foot__legal">
        <p class="cw-foot__note">© ${new Date().getFullYear()} Carbohort Sp. z o.o.</p>
        <nav class="cw-foot__links" aria-label="Informacje prawne">
          <a href="#" title="Strona powstanie przed startem sklepu">Polityka prywatności</a>
          <a href="#" title="Strona powstanie przed startem sklepu">Regulamin sklepu</a>
          <a href="#" title="Otworzy ustawienia banera cookies">Ustawienia cookies</a>
        </nav>
      </div>
      <p class="cw-foot__note cw-foot__credit">Realizacja: <a href="https://crear.pl" target="_blank" rel="noopener">crear</a></p>
    </div>
  </div>
</footer>`;

  /* ===== B2B platform: panel header (CE-91) and panel footer (CE-04 "panel") ===== */
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* Names come from the sample data script (b2b-wspolne.js, window.CWB2B) that
     stands in <head> before this file; the fallback keeps the header complete
     on a page that does not load it. */
  function b2bName(key, fallback) {
    var d = window.CWB2B && window.CWB2B[key];
    return (d && d.nazwa) || fallback;
  }
  var KLIENT = "Gospodarstwo Sadownicze Zielony Jar (przykład)";

  /* data-nav → file → label; data-current on <cw-navbar> picks the current one. */
  var PANEL_TABS = [
    ["pulpit", "platforma-b2b.html", "Pulpit"],
    ["zamow", "b2b-zamow.html", "Zamów"],
    ["zamowienia", "b2b-zamowienia.html", "Zamówienia"],
    ["dokumenty", "b2b-dokumenty.html", "Dokumenty"],
    ["opiekun", "b2b-opiekun.html", "Opiekun"]
  ];

  /* Two rows: brand, area label, account name and links; below them the tabs –
     plain links in a <nav>, the current one gets aria-current (no tab roles). */
  function panelbar() {
    var tabs = PANEL_TABS, li = "", i;
    for (i = 0; i < tabs.length; i++) {
      li += '\n        <li><a class="c5-panelbar__tab" data-nav="' + tabs[i][0] + '" href="' + tabs[i][1] + '">' + tabs[i][2] + "</a></li>";
    }
    return `<header class="c5-panelbar" id="panel-naglowek" data-ce="CE-91">
  <div class="c5-wrap c5-wrap--wide">
    <div class="c5-panelbar__top">
      <a class="c5-panelbar__brand" href="platforma-b2b.html">Carbohort</a>
      <span class="c5-panelbar__area">Platforma B2B</span>
      <span class="c5-panelbar__who"><span class="wf-sr-only">Zalogowane konto: </span>` +
        esc(b2bName("klient", KLIENT)) + `</span>
      <div class="c5-panelbar__links">
        <a class="c5-panelbar__link" href="home.html?widok=pro">Strona CarboHort<svg class="wf-icon wf-icon--sm" aria-hidden="true"><use href="#ti-external-link"></use></svg></a>
        <a class="c5-panelbar__link" href="logowanie.html?tryb=b2b">Wyloguj</a>
      </div>
    </div>
    <nav class="c5-panelbar__tabs" aria-label="Platforma B2B">
      <ul>` + li + `
      </ul>
    </nav>
  </div>
</header>`;
  }

  /* Below 900 px the tabs scroll sideways; the current one is brought to the
     middle of the strip. The strip's own scrollLeft is set instead of calling
     scrollIntoView, so a page opened at an anchor is never moved vertically. */
  function centerTab(host) {
    var strip = host.querySelector(".c5-panelbar__tabs");
    var tab = strip && strip.querySelector('[aria-current="page"]');
    if (!tab || strip.scrollWidth <= strip.clientWidth) return;
    var s = strip.getBoundingClientRect(), t = tab.getBoundingClientRect();
    strip.scrollLeft += (t.left + t.width / 2) - (s.left + s.width / 2);
  }

  /* The panel footer: the bottom strip only, with the platform terms and the
     way back to the site in the professional state. */
  function footerPanel() {
    return `<footer class="wf-footer cw-footer--panel" id="serwis-stopka" data-ce="CE-04" data-ce-wariant="panel">
  <div class="c5-wrap c5-wrap--wide">
    <div class="wf-cluster wf-cluster--between">
      <span class="wf-caption wf-t-secondary">© Carbohort – makieta. Kwoty i dane przykładowe.</span>
      <span class="wf-cluster wf-gap-4">
        <button type="button" class="wf-link--quiet wf-caption">Regulamin platformy</button>
        <a class="wf-link--quiet wf-caption" href="home.html?widok=pro">Strona CarboHort</a>
      </span>
    </div>
  </div>
</footer>`;
  }

  /* ===== CE-01, state "zalogowany-pro" ======================================
     A professional account looking at the site: a strip above the header with
     the account name, the way back to the panel and a link to a product page,
     and the "Panel B2B" button in place of the cart icon. Everything is added
     and taken away in place – the header itself is not rendered again, so the
     listeners cw.js hangs on it stay. `carry` says how the state travels on
     the local links of the header and the strip – in the form it came in:
     "?" appends ?widok=pro, "#" appends #widok=pro (a link with its own anchor
     keeps it), "" leaves the links alone. The product page link is left out
     on the product pages themselves. */
  function proBar(carry) {
    var onPdp = /(?:^|\/)pdp(?:-kwasny)?\.html$/.test(location.pathname || "");
    return '<div class="wf-container cw-probar__inner">' +
      '<span class="cw-probar__who">Zalogowany: <b>' + esc(b2bName("klient", KLIENT)) + "</b></span>" +
      '<a class="cw-probar__link" href="platforma-b2b.html">← wróć do panelu B2B</a>' +
      (onPdp ? "" : '<a class="cw-probar__link" href="pdp.html' + (carry === "#" ? "#widok=pro" : "?widok=pro") + '">Zobacz kartę produktu</a>') +
      "</div>";
  }

  function setPro(host, on, carry) {
    var head = host.querySelector("#serwis-naglowek");
    if (!head) return;
    var bar = host.querySelector(".cw-probar");
    if (!!bar === !!on) return;
    var cart = head.querySelector("a.cw-cart"), btn = head.querySelector("[data-cw-panelbtn]");
    var mini = head.querySelector("[data-cw-minicart]");

    if (!on) {
      bar.parentNode.removeChild(bar);
      if (btn) btn.parentNode.removeChild(btn);
      if (cart) { cart.hidden = false; cart.style.display = ""; }
      head.classList.remove("cw-nav--pro");
      head.removeAttribute("data-ce-wariant");
      head.removeAttribute("data-ce-od");
      (host._cwCarried || []).forEach(function (p) { p[0].setAttribute("href", p[1]); });
      host._cwCarried = null;
      return;
    }

    bar = document.createElement("div");
    bar.className = "cw-probar";
    bar.id = "serwis-pasek-pro";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Konto profesjonalne");
    bar.innerHTML = proBar(carry);
    host.insertBefore(bar, head);

    if (cart) {
      btn = document.createElement("a");
      btn.className = "wf-btn wf-btn--secondary wf-btn--sm cw-probar-btn";
      btn.setAttribute("data-cw-panelbtn", "");
      btn.href = "platforma-b2b.html";
      btn.textContent = "Panel B2B";
      cart.parentNode.insertBefore(btn, cart);
      /* The cart link stays in the DOM, hidden, so the preview wiring of cw.js
         survives switching the state off again. */
      cart.hidden = true;
      cart.style.display = "none";
    }
    if (mini) mini.setAttribute("data-open", "false");
    head.classList.add("cw-nav--pro");
    head.setAttribute("data-ce-wariant", "zalogowany-pro");
    head.setAttribute("data-ce-od", "#serwis-pasek-pro");

    if (carry) {
      var done = [];
      Array.prototype.forEach.call(host.querySelectorAll("a[href]"), function (a) {
        /* m[2] – own query (e.g. the CE-95 promotion link): widok=pro is appended to it */
        var h = a.getAttribute("href"), m = /^([a-z0-9-]+\.html)(\?[^#]*)?(#.*)?$/i.exec(h || "");
        if (!m || m[1] === "platforma-b2b.html") return;
        if (carry === "#" && m[3]) return; /* a link with its own anchor keeps it */
        done.push([a, h]);
        a.setAttribute("href", carry === "#" ? m[1] + (m[2] || "") + "#widok=pro"
          : m[1] + (m[2] ? m[2] + "&" : "?") + "widok=pro" + (m[3] || ""));
      });
      host._cwCarried = done;
    }
  }

  function proInQuery() { return /[?&]widok=pro(?:&|$)/.test(location.search || ""); }
  function proInHash() { return /(?:^#|&)widok=pro(?:&|$)/.test(location.hash || ""); }
  function proCarry() { return proInQuery() ? "?" : proInHash() ? "#" : ""; }

  document.addEventListener("cw:widok", function (e) {
    var host = document.querySelector("cw-navbar:not([data-uklad])");
    if (host) setPro(host, !!(e.detail && e.detail.pro), proCarry());
  });

  /* ===== CE-95 – promotion strip above the site menu =====================
     Inserted as the first child of header.wf-navbar, so ce/00-base.js
     (--cx-navbar-h) and c5.js (sub-navigation) measure it together with the
     menu. Storage may be blocked (private mode, previews) – then the strip
     still closes, until the next reload. */
  var PROMO_KEY = "cw-promo-zamknieta:" + PROMO.id;
  function promoClosed() {
    try { return window.localStorage.getItem(PROMO_KEY) === "1"; } catch (e) { return false; }
  }
  function promoSheet() {
    if (document.querySelector("link[data-cw-promo-css]")) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = HERE + "ce/CE-95-pasek-promocji.css";
    l.setAttribute("data-cw-promo-css", "");
    /* keep the first paint from showing the strip unstyled (Chromium) */
    l.setAttribute("blocking", "render");
    document.head.appendChild(l);
  }

  /* CE module stylesheet attached by this file (CE-02, CE-05) – once per page,
     render-blocking like the promotion strip above. */
  function ceSheet(file) {
    if (document.querySelector('link[data-cw-ce-css="' + file + '"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = HERE + "ce/" + file;
    l.setAttribute("data-cw-ce-css", file);
    l.setAttribute("blocking", "render");
    document.head.appendChild(l);
  }
  function promoBar(head) {
    if (!PROMO.wlaczona || !promoPage() || !head || promoClosed() || head.querySelector(".c5-promo")) return;
    promoSheet();
    var href = HERE ? HERE + PROMO.adres : PROMO.adres;
    var bar = document.createElement("div");
    bar.className = "c5-promo";
    bar.id = "serwis-promocja";
    bar.setAttribute("data-ce", "CE-95");
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", PROMO.etykieta);
    bar.innerHTML = '<div class="wf-container c5-promo__in">' +
      '<p class="c5-promo__txt"><span class="c5-promo__badge">' + esc(PROMO.etykieta) + "</span>" +
      '<span class="c5-promo__t">' + esc(PROMO.tekst) + "</span>" +
      '<a class="c5-promo__link" href="' + esc(href) + '">' + esc(PROMO.link) + "</a></p>" +
      '<button type="button" class="c5-promo__x" data-cw-promo-close aria-label="Zamknij">' +
      '<svg class="wf-icon" aria-hidden="true"><use href="#ti-x"></use></svg></button></div>';
    head.insertBefore(bar, head.firstChild);

    /* height of the strip -> --c5-promo-h on the header (sticky header offset) */
    var setH = function () {
      if (bar.isConnected) head.style.setProperty("--c5-promo-h", Math.round(bar.getBoundingClientRect().height) + "px");
    };
    setH();
    if (window.ResizeObserver) new ResizeObserver(setH).observe(bar);

    bar.querySelector("[data-cw-promo-close]").addEventListener("click", function () {
      try { window.localStorage.setItem(PROMO_KEY, "1"); } catch (e) {}
      var focusTo = head.querySelector(".cw-brand");
      bar.parentNode.removeChild(bar);
      head.style.removeProperty("--c5-promo-h");
      if (focusTo && focusTo.focus) focusTo.focus();
      /* ce/00-base.js re-measures --cx-navbar-h on resize */
      try { window.dispatchEvent(new Event("resize")); } catch (e) {}
    });
  }

  var DOCK = `<!-- ===== Wirtualny doradca Carbohort – pływający dok ===== -->
<div class="cw-jurek-backdrop" data-jurek-backdrop data-open="false" aria-hidden="true"></div>
<div class="cw-jurek" id="serwis-dok" data-ce="CE-05" data-jurek-dock data-open="false">
  <div class="cw-jurek__panel" role="dialog" aria-label="Wirtualny doradca Carbohort">
    <span class="cw-jurek__grip" aria-hidden="true"></span>
    <div class="cw-jurek__head">
      <span class="wf-ph wf-ph--avatar" aria-hidden="true"></span>
      <div class="wf-stack wf-stack--1" style="flex:1;">
        <span class="wf-w-semibold">Wirtualny doradca Carbohort</span>
        <span class="wf-small wf-t-secondary">Zapytaj o produkty, stosowanie, uprawy, techniki upraw i problemy z glebą</span>
      </div>
      <button class="wf-btn wf-btn--ghost wf-btn--icon" data-jurek-close aria-label="Zamknij"><svg class="wf-icon" aria-hidden="true"><use href="#ti-x"></use></svg></button>
    </div>
    <div class="cw-jurek__msgs" data-jurek-msgs></div>
    <p class="wf-caption wf-t-tertiary" style="padding:0 var(--w-space-4) var(--w-space-3);">Makieta · odpowiedzi demonstracyjne.</p>
  </div>
  <form class="cw-jurek__bar" data-jurek-form>
    <svg class="wf-icon wf-icon--muted" aria-hidden="true" style="align-self:center;"><use href="#ti-message-2"></use></svg>
    <input class="wf-input" type="text" data-jurek-input placeholder="Zapytaj o produkty, stosowanie, uprawy, glebę…" aria-label="Zapytaj wirtualnego doradcę">
    <button class="wf-btn wf-btn--primary wf-btn--icon" type="submit" aria-label="Wyślij"><svg class="wf-icon" aria-hidden="true"><use href="#ti-send"></use></svg></button>
  </form>
  <button class="cw-jurek__pill" type="button" data-jurek-pill aria-label="Zapytaj wirtualnego doradcę Carbohort"><svg class="cw-jurek__spark" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0.5c.4 3.9 3.6 7.1 7.5 7.5-3.9.4-7.1 3.6-7.5 7.5C7.6 11.6 4.4 8.4.5 8 4.4 7.6 7.6 4.4 8 .5z"/></svg></button>
</div>`;

  /* Znacznik bieżącej sekcji – ustawiany z data-current na <cw-navbar>. */
  function markCurrent(root, key) {
    if (!key) return;
    var els = root.querySelectorAll('[data-nav="' + key + '"]');
    if (!els.length) return;
    Array.prototype.forEach.call(els, function (el) {
      el.setAttribute("aria-current", "page");
      if (el.classList.contains("wf-navitem")) el.className += " wf-w-semibold";
      /* Pozycja siedząca w rozwijanej grupie (uprawy w nawigacji mobilnej) ma
         być widoczna od razu, bez rozwijania grupy ręką – otwieramy jej
         <details>. Grupy mają wspólny atrybut name, więc otwarta zostaje jedna. */
      var det = el.closest && el.closest("details");
      if (det) det.open = true;
    });
    var el = els[0];
    /* Pozycja drugiego poziomu podświetla też swojego rodzica, żeby nie zgubić
       orientacji, w której sekcji serwisu jesteśmy. */
    var parent = el.getAttribute("data-nav-parent");
    if (parent) {
      var pe = root.querySelector('[data-nav="' + parent + '"]');
      if (pe) pe.className += " wf-w-semibold";
    }
  }

  /* ===== CE-02 "grupy-ze-zdjeciem" – the panel starts under its trigger ======
     The right edge is set in CSS (the right edge of the content container);
     this sets the left edge to the left edge of the trigger, measured on every
     opening and on window resize while open. The left edge stays under the
     trigger at every desktop width (981 px and up); when the panel gets
     narrow, CSS drops the photo first (container query in
     ce/CE-02-mega-menu.css). Only a panel narrower than CROP_MIN_REM (the
     groups and the list without a photo, a safety net for a large root font
     size) keeps that width and moves left, never past the left edge of the
     container (the container is symmetric, so its left inset equals the
     right one). Styles: ce/CE-02-mega-menu.css (--cw-mega-left). */
  var CROP_MIN_REM = 36;
  function placeCropPanel(root, mega) {
    var trig = mega && mega.id && root.querySelector('[aria-controls="' + mega.id + '"]');
    if (!trig) return;
    function place() {
      if (mega.getAttribute("data-open") !== "true") return;
      var host = mega.offsetParent;
      if (!host) return;
      var hb = host.getBoundingClientRect(), tb = trig.getBoundingClientRect();
      var inset = parseFloat(getComputedStyle(mega).right) || 0;
      var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      var left = Math.min(tb.left - hb.left, hb.width - inset - CROP_MIN_REM * rem);
      mega.style.setProperty("--cw-mega-left", Math.round(Math.max(inset, left)) + "px");
    }
    if (window.MutationObserver) {
      new MutationObserver(place).observe(mega, { attributes: true, attributeFilter: ["data-open"] });
    }
    window.addEventListener("resize", place);
  }

  /* ===== CE-02 "grupy-ze-zdjeciem" – group switcher of #mega-uprawy =========
     Vertical tabs on the left, one tab panel (list + photo) per group. */
  var AIM_DELAY = 280;   /* ms a pointer heading for the list may cross other groups */
  function bindCropSwitch(root) {
    var box = root.querySelector("[data-crop-switch]");
    if (!box) return;
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return box.querySelector("#" + t.getAttribute("aria-controls")); });
    var cur = -1, hover = -1, timer = 0, trail = [];

    function select(i, focus) {
      if (i < 0 || i >= tabs.length) return;
      clearTimeout(timer); timer = 0;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (panels[k]) panels[k].hidden = !on;
      });
      cur = i;
      if (focus) tabs[i].focus();
    }

    /* Default: the group holding the current page (markCurrent ran before), else the first. */
    var start = 0;
    panels.forEach(function (p, k) { if (p && p.querySelector('[aria-current="page"]')) start = k; });
    select(start, false);

    /* Photos load only once the panel is first opened; then all five at once,
       so switching groups never shows an empty frame. */
    var mega = box.closest(".cw-mega"), warm = false;
    placeCropPanel(root, mega);
    function warmUp() {
      if (warm) return;
      warm = true;
      Array.prototype.forEach.call(box.querySelectorAll("img[loading]"), function (im) { im.loading = "eager"; });
    }
    if (mega && window.MutationObserver) {
      new MutationObserver(function () {
        if (mega.getAttribute("data-open") === "true") warmUp();
      }).observe(mega, { attributes: true, attributeFilter: ["data-open"] });
    }

    /* Intent triangle: is the pointer moving from the group column towards the
       left edge of the open panel (between its top and bottom corner)?
       The trail only describes the current stroke: a pause (PAUSE ms without
       movement) or a horizontal turn starts a new one from the last
       point, so an earlier approach from the right never counts as aiming. */
    var PAUSE = 100;
    function slope(a, b) { return (b[1] - a[1]) / ((b[0] - a[0]) || 0.0001); }
    function aiming() {
      var p = panels[cur];
      if (!p || trail.length < 2) return false;
      var r = p.getBoundingClientRect();
      var prev = trail[0], now = trail[trail.length - 1];
      if (now[0] >= r.left || now[0] <= prev[0]) return false;
      var up = [r.left, r.top - 8], down = [r.left, r.bottom + 8];
      return slope(now, up) < slope(prev, up) && slope(now, down) > slope(prev, down);
    }
    function track(e) {
      var t = e.timeStamp || Date.now(), last = trail[trail.length - 1];
      if (last) {
        if (last[0] === e.clientX && last[1] === e.clientY) { last[2] = t; return; }
        var gone = t - last[2] > PAUSE;
        var turn = trail.length > 1 && (e.clientX - last[0]) * (last[0] - trail[trail.length - 2][0]) < 0;
        if (gone || turn) trail = [last];
      }
      trail.push([e.clientX, e.clientY, t]);
      if (trail.length > 4) trail.shift();
    }
    function tryHover() {
      timer = 0;
      if (hover < 0 || hover === cur) return;
      if (aiming()) { timer = setTimeout(tryHover, AIM_DELAY); trail = trail.slice(-1); return; }
      select(hover, false);
    }
    box.addEventListener("mousemove", track);
    tabs.forEach(function (t, i) {
      t.addEventListener("mouseenter", function (e) {
        /* boundary events come before the mousemove that caused them */
        track(e);
        hover = i;
        if (i === cur) { clearTimeout(timer); timer = 0; trail = trail.slice(-1); return; }
        if (!timer) tryHover();
      });
      t.addEventListener("mouseleave", function () { if (hover === i) hover = -1; });
      /* touch, pen and click: the first tap shows the list */
      t.addEventListener("click", function () { select(i, false); });
      t.addEventListener("focus", function () { if (cur !== i) select(i, false); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length, to = -1;
        if (k === "ArrowDown") to = (i + 1) % n;
        else if (k === "ArrowUp") to = (i - 1 + n) % n;
        else if (k === "Home") to = 0;
        else if (k === "End") to = n - 1;
        if (to < 0) return;
        e.preventDefault();
        select(to, true);
      });
    });
    box.addEventListener("mouseleave", function () { hover = -1; clearTimeout(timer); timer = 0; trail = []; });
  }

  /* CE-05: until 06.11.2026 dockHero() hid the floating dock over the opening
     block of every page (60 % of #hero / [data-dock-hero] / the first section).
     Since then both hiding rules live in dockLanding(): the first showing of the
     bar waits for DOCK_INTRO_Y of scroll; the pill hides only over a
     full-height hero (fullHero()) until DOCK_HERO_ROOM of the page below it is
     on screen, and on every other page it is there from the first screen
     (Mateusz 06.11 and 07.11.2026). */

  /* ===== CE-05 – landing section above the footer ==========================
     Inserted once, right before <cw-footer>; the dock moves right below the
     section, so the footer follows it. The dock is sticky (CSS), the script
     only tells the two states apart: floating (stuck to the bottom edge) and
     landed (standing in its own place, i.e. above the bottom edge). */
  var LAND_TITLE = "Czy chcesz jeszcze o coś zapytać?";
  var LAND_LEAD = "Jeśli masz pytanie o tę stronę albo inne zagadnienie, zadaj je tutaj.";
  function dockLanding(host) {
    var dock = host.querySelector(".cw-jurek");
    var foot = document.querySelector("cw-footer");
    if (!dock || !foot || !foot.parentNode || document.getElementById("serwis-dok-sekcja")) return;
    /* the site footer only – the B2B panel has no dock anyway */
    ceSheet("CE-05-dok-doradcy.css");

    var sec = document.createElement("section");
    sec.className = "cw-dockland";
    sec.id = "serwis-dok-sekcja";
    sec.setAttribute("aria-labelledby", "serwis-dok-tytul");
    sec.innerHTML = '<div class="cw-dockland__in">' +
      '<h2 class="cw-dockland__title" id="serwis-dok-tytul">' + esc(LAND_TITLE) + "</h2>" +
      '<p class="cw-dockland__lead">' + esc(LAND_LEAD) + "</p></div>";
    foot.parentNode.insertBefore(sec, foot);
    foot.parentNode.insertBefore(dock, foot);
    dock.classList.add("cw-jurek--land");

    var bar = dock.querySelector(".cw-jurek__bar");
    var landed = false, raf = 0, busy = 0, vw = 0;
    function apply(on) {
      if (on === landed) return;
      landed = on;
      dock.classList.toggle("is-landed", on);
      sec.classList.toggle("is-on", on);
      /* the bar height animates for .4s after each switch; no re-measuring
         until it settles (a mid-transition value would become the new base) */
      clearTimeout(busy);
      busy = setTimeout(function () { busy = 0; }, 600);
    }
    /* Natural height of the floating bar (--cw-dock-h0). The landed bar grows
       by a fixed amount above it and the dock pulls itself up by the same
       amount, so its bottom edge – and the footer below – never move.
       Measured with the inline height lifted (height:auto, no transition),
       never from the animated value; only while floating and settled. */
    function sizeBar() {
      if (!bar || landed || busy) return;
      var ts = bar.style.transition;
      bar.style.transition = "none";
      bar.style.height = "auto";
      var h = bar.getBoundingClientRect().height;
      bar.style.height = "";
      if (h > 0) dock.style.setProperty("--cw-dock-h0", h + "px");
      void bar.offsetHeight;
      bar.style.transition = ts;
      vw = window.innerWidth;
    }
    /* The chat panel opens above the bar. A landed dock can stand high in the
       window (the footer below it), and then the panel would leave the top
       edge: it opens below the bar instead (is-drop), and its message list is
       capped to the room on the chosen side. The floating dock is untouched. */
    var panel = dock.querySelector(".cw-jurek__panel");
    var msgs = dock.querySelector(".cw-jurek__msgs");
    function place() {
      if (!panel || !bar) return;
      if (msgs) msgs.style.maxHeight = "";
      if (!landed || dock.getAttribute("data-open") !== "true") {
        dock.classList.remove("is-drop");
        return;
      }
      var r = bar.getBoundingClientRect(), pad = 24;
      var above = r.top - pad, below = window.innerHeight - r.bottom - pad;
      var need = panel.getBoundingClientRect().height;
      var drop = need > above && below > above;
      dock.classList.toggle("is-drop", drop);
      var room = drop ? below : above;
      if (msgs && need > room) {
        var rest = need - msgs.getBoundingClientRect().height;
        msgs.style.maxHeight = Math.max(120, Math.floor(room - rest)) + "px";
      }
    }
    if (window.MutationObserver) {
      new MutationObserver(place).observe(dock, { attributes: true, attributeFilter: ["data-open"] });
    }
    function measure() {
      raf = 0;
      if (window.innerWidth !== vw) sizeBar();
      if (window.innerWidth !== fw || window.innerHeight !== fh) fullHero();
      var cs = getComputedStyle(dock);
      var stick = parseFloat(cs.bottom) || 0;
      /* the bar typed into on a touch screen is lifted above the keyboard by a
         transform; the slot is the box without it, so the shift is taken off
         before comparing */
      var ty = 0;
      if (cs.transform && cs.transform !== "none" && window.DOMMatrixReadOnly) ty = new DOMMatrixReadOnly(cs.transform).m42;
      var gap = window.innerHeight - stick - (dock.getBoundingClientRect().bottom - ty);
      /* a bar being typed into on a touch screen and the open sheet keep their state */
      if (!dock.classList.contains("is-compose") && !dock.classList.contains("is-sheet")) {
        apply(landed ? gap > 0.5 : gap > 1.5);
      }
      if (dock.getAttribute("data-open") === "true") place();
      formTick();
    }
    function ask() { if (!raf) raf = requestAnimationFrame(measure); }
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("load", function () { vw = 0; fw = -1; ask(); });
    if (window.ResizeObserver) new ResizeObserver(ask).observe(document.body);

    /* ===== The floating form (Mateusz 03.11 and 06.11.2026) ===================
       Replaces G10 of 18.10.2026 (a 15 px strip at 25 % under the bottom edge).
       While floating, the dock shows a small pill with a spark in the middle of
       the bottom edge (.cw-jurek__pill). The message bar keeps its box, so the
       sticky slot, the landing above the footer and the page height never move –
       only the look changes (ce/CE-05-dok-doradcy.css). States (classes on the
       dock; none of them = the pill):
       - is-lift      the pointer is on the pill: it rises DOCK_LIFT (CSS) at
                      once and waits there for DOCK_HOVER_MS of intent.
       - is-expanded  the message bar: the shape of the pill turns into the field
                      (ce/CE-05). Opened by the pointer resting on the pill for
                      DOCK_HOVER_MS, a click on the pill, the keyboard (Tab to the
                      pill moves the focus into the field) or the first showing.
                      It folds back once the pointer and the focus have left it,
                      unless the field holds text or the chat is open.
       - is-intro     the first showing (Mateusz 06.11.2026): on the first visit
                      it starts once the page has been scrolled DOCK_INTRO_Y and
                      after DOCK_INTRO_MS – counted from its start, scroll or no
                      scroll – folds into the pill. On a full-height hero page
                      the dock is hidden (cx-dockhide) until then, the one-line
                      bar comes in whole from under the bottom edge and hides
                      again while the page is back above that line. On any
                      other page the pill is already on screen, so the bar
                      grows out of it with the usual morph (is-intro-grow) and
                      stays when the page goes back up – a slide from under the
                      edge would first have to take away the pill the reader
                      already sees. A reader who opens the pill before that
                      has met the bar: no first showing. Remembered in
                      localStorage (DOCK_KNOWN_KEY): further pages and visits
                      start with the pill; without localStorage the first
                      showing runs on every page.
       - the pill (folded, intro over) hides only over a full-height hero
                      (fullHero(), cx-dockhide) and comes in once DOCK_HERO_ROOM
                      of the page below it is on screen and the page has been
                      scrolled at least DOCK_INTRO_Y. On every other page it is
                      there from the first screen, with no scroll (Mateusz
                      07.11.2026, 13:31). A bar in use (pointer, focus, text,
                      open chat) stays.
       - is-compose   touch screen: one tap on the pill opens the bar with the
                      field focused (keyboard up) over a dimmed page; the bar
                      rides above the keyboard (visualViewport -> --cw-kb). A tap
                      on the backdrop or Escape closes it.
       - is-sheet     touch screen, chat open: the conversation is a sheet from
                      the bottom edge (up to 85 % of the screen) with a grip, the
                      header and the field at the bottom; closed by its X, a tap
                      on the backdrop or a drag of its head down. Then the pill.
       - is-faint     touch screen: the pill pales while the page scrolls down
                      and comes back on scrolling up or when the page stops.
       The landed dock (is-landed) works as before. */
    var DOCK_KNOWN_KEY = "cw-dok-poznany";
    var DOCK_HOVER_MS = 150, DOCK_LEAVE_MS = 400, DOCK_INTRO_MS = 4000, DOCK_FAINT_MS = 700;
    var DOCK_INTRO_Y = 110;   /* px of scroll before the first showing (Mateusz: 100-120) */
    var DOCK_HERO_ROOM = 100; /* px of page below a full-height hero before the pill comes in */
    /* A full-height hero (Mateusz 07.11.2026, 13:31: the pill hides only over
       a hero header as tall as the screen): the block #hero (the hero header of
       CE-08 and c5.js; [data-dock-hero] and the first section no longer count)
       that reaches the bottom of the first screen – at most DOCK_FULL_GAP of the
       next block shows under it – and is built to do so:
       - wide layout (DOCK_WIDE and up): its CSS min-height (or that of an
         element up to 3 levels inside) is at least DOCK_FULL_MIN of the window
         below its top – a block that is tall only through its content (product
         page, short section header) does not count;
       - narrow layout (CE-08 drops the min-height under 900 px and stacks the
         hero): it is at most DOCK_FULL_MAX windows tall – a product section
         several screens long is not a hero header.
       Measured on load and whenever the window changes size (fullHero()). */
    var DOCK_WIDE = 900, DOCK_FULL_GAP = 120, DOCK_FULL_MIN = 0.75, DOCK_FULL_MAX = 2;
    var hero = document.getElementById("hero");
    var full = false, fw = -1, fh = -1;
    var pill = dock.querySelector("[data-jurek-pill]");
    var input = dock.querySelector("[data-jurek-input]");
    var closeBtn = dock.querySelector("[data-jurek-close]");
    var head = dock.querySelector(".cw-jurek__head");
    var grip = dock.querySelector(".cw-jurek__grip");
    var backdrop = document.querySelector("[data-jurek-backdrop]");
    var vv = window.visualViewport;
    var known = false, over = false, moved = false, quiet = false, pillPress = false, kbOn = false;
    var introState = "pending";   /* pending -> running -> done */
    var ptr = "", hoverT = 0, leaveT = 0, introT = 0, faintT = 0, lastY = window.scrollY;
    var dragY = -1, dragD = 0;
    try { known = window.localStorage.getItem(DOCK_KNOWN_KEY) === "1"; } catch (e) {}
    if (known) introState = "done";

    function isOpen() { return dock.getAttribute("data-open") === "true"; }
    /* the last pointer decides; before any, a screen without hover counts as touch */
    function touchy() {
      return ptr ? ptr === "touch" : !!(window.matchMedia && window.matchMedia("(hover: none)").matches);
    }
    function expand(on) {
      dock.classList.toggle("is-expanded", on);
      /* without a full-height hero the pill is on screen before the first
         showing; a reader who opens it has met the bar */
      if (on && introState === "pending" && !full) {
        introState = "done";
        known = true;
        try { window.localStorage.setItem(DOCK_KNOWN_KEY, "1"); } catch (e) {}
      }
      if (!on) {
        dock.classList.remove("is-lift");
        if (introState === "running") endIntro(false);
      }
    }
    /* is #hero a full-height hero (rule above the constants)? Cached for the
       window size; measure() calls it again when the size changes */
    function fullHero() {
      fw = window.innerWidth; fh = window.innerHeight;
      full = false;
      if (!hero) return;
      var r = hero.getBoundingClientRect(), top = r.top + window.scrollY;
      var room = fh - top;
      if (room <= 0 || top + r.height < fh - DOCK_FULL_GAP) return;
      if (fw < DOCK_WIDE) { full = r.height <= fh * DOCK_FULL_MAX; return; }
      var els = [hero], m = 0;
      try { els = els.concat([].slice.call(hero.querySelectorAll(":scope > *, :scope > * > *, :scope > * > * > *"))); } catch (e) {}
      els.forEach(function (el) { m = Math.max(m, parseFloat(getComputedStyle(el).minHeight) || 0); });
      full = m >= room * DOCK_FULL_MIN;
    }
    /* the full-height hero still covers the bottom of the window, less DOCK_HERO_ROOM */
    function overHero() {
      return full && hero.getBoundingClientRect().bottom > window.innerHeight - DOCK_HERO_ROOM;
    }
    /* full-height hero: before and during the first showing hidden above
       DOCK_INTRO_Y of scroll; after it the pill hidden over the hero and above
       DOCK_INTRO_Y of scroll (an open bar stays). Any other page: never hidden –
       the pill from the first screen, the first showing grows out of it */
    function hideRule() {
      var hide = !full ? false : introState !== "done" ? window.scrollY < DOCK_INTRO_Y :
        (overHero() || window.scrollY < DOCK_INTRO_Y) && !dock.classList.contains("is-expanded");
      /* a bar being typed into on a touch screen and an open chat never slide away */
      if (isOpen() || dock.classList.contains("is-compose")) hide = false;
      dock.classList.toggle("cx-dockhide", hide);
    }
    function busyForm() {
      return isOpen() || over || dock.classList.contains("is-compose") ||
        dock.contains(document.activeElement) || !!(input && input.value.trim());
    }
    function fold(ms) {
      clearTimeout(leaveT);
      leaveT = setTimeout(function () { leaveT = 0; if (!busyForm()) expand(false); }, ms);
    }
    /* programmatic focus does not run the focus handlers below (quiet) */
    function focusEl(el) {
      if (!el) return;
      quiet = true;
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
      quiet = false;
    }
    /* open the bar and move the focus into the field; the class goes on first
       and the style is flushed, a hidden field cannot take the focus */
    function openBar() { expand(true); void dock.offsetWidth; focusEl(input); }

    function kb() {
      if (!vv) return;
      dock.style.setProperty("--cw-kb", Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) + "px");
      dock.style.setProperty("--cw-vvh", Math.round(vv.height) + "px");
    }
    function trackKb(on) {
      if (!vv || on === kbOn) return;
      kbOn = on;
      var m = on ? "addEventListener" : "removeEventListener";
      vv[m]("resize", kb);
      vv[m]("scroll", kb);
      if (on) kb();
      else { dock.style.removeProperty("--cw-kb"); dock.style.removeProperty("--cw-vvh"); }
    }
    function compose(on) {
      if (on && (landed || isOpen())) return;
      if (on === dock.classList.contains("is-compose")) return;
      dock.classList.toggle("is-compose", on);
      if (backdrop) backdrop.setAttribute("data-compose", on ? "true" : "false");
      if (on) openBar();
      else {
        /* drop the keyboard */
        if (dock.contains(document.activeElement) && document.activeElement.blur) document.activeElement.blur();
        if (!isOpen()) expand(false);
      }
      trackKb(on || dock.classList.contains("is-sheet"));
    }

    if (pill) {
      pill.addEventListener("pointerdown", function () { pillPress = true; });
      pill.addEventListener("pointercancel", function () { pillPress = false; });
      pill.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        clearTimeout(hoverT);
        dock.classList.add("is-lift");
        hoverT = setTimeout(function () { hoverT = 0; expand(true); }, DOCK_HOVER_MS);
      });
      pill.addEventListener("pointerleave", function () {
        clearTimeout(hoverT); hoverT = 0;
        if (!dock.classList.contains("is-expanded")) dock.classList.remove("is-lift");
      });
      pill.addEventListener("click", function () {
        pillPress = false;
        clearTimeout(hoverT); hoverT = 0;
        if (touchy()) compose(true);
        else openBar();
      });
      pill.addEventListener("focus", function () {
        if (quiet || pillPress) return;
        openBar();
      });
    }
    document.addEventListener("pointerdown", function (e) { ptr = e.pointerType || ""; }, true);
    dock.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch") return;
      over = true;
      clearTimeout(leaveT);
    });
    /* a real move of the pointer over the bar (not the page scrolling under a
       resting pointer) keeps the first showing open past its time */
    dock.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "touch" && (e.movementX || e.movementY)) moved = true;
    });
    dock.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      over = false; moved = false;
      if (dock.classList.contains("is-expanded") && !dock.classList.contains("is-intro")) fold(DOCK_LEAVE_MS);
    });
    dock.addEventListener("focusout", function (e) {
      if (e.relatedTarget && dock.contains(e.relatedTarget)) return;
      if (dock.classList.contains("is-expanded") && !dock.classList.contains("is-intro")) fold(0);
    });
    /* a tap into the field of the shown bar (e.g. during the first showing) */
    if (input) input.addEventListener("focus", function () {
      if (quiet || landed || isOpen() || ptr !== "touch") return;
      compose(true);
    });
    dock.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || landed || isOpen() || !dock.classList.contains("is-expanded")) return;
      compose(false);
      expand(false);
      void dock.offsetWidth;
      focusEl(pill);
    });
    if (backdrop) backdrop.addEventListener("click", function () { compose(false); });

    /* the chat opened or closed (cw.js sets data-open) */
    function onOpenChange() {
      if (isOpen()) {
        expand(true);
        if (!landed && touchy()) dock.classList.add("is-sheet");
      } else {
        var had = dock.contains(document.activeElement);
        dock.classList.remove("is-sheet");
        if (panel) { panel.style.transform = ""; panel.style.transition = ""; }
        compose(false);
        if (!landed) {
          if (!over) { expand(false); void dock.offsetWidth; if (had) focusEl(pill); }
          else if (had) focusEl(input);
        }
      }
      trackKb(dock.classList.contains("is-sheet") || dock.classList.contains("is-compose"));
    }
    if (window.MutationObserver) {
      new MutationObserver(onOpenChange).observe(dock, { attributes: true, attributeFilter: ["data-open"] });
    }

    /* drag the head of the sheet down to close it */
    function dragStart(e) {
      if (!dock.classList.contains("is-sheet") || !panel || (e.target.closest && e.target.closest("button"))) return;
      dragY = e.clientY; dragD = 0;
      panel.style.transition = "none";
    }
    function dragMove(e) {
      if (dragY < 0) return;
      dragD = Math.max(0, e.clientY - dragY);
      panel.style.transform = dragD ? "translateY(" + dragD + "px)" : "";
    }
    function dragEnd() {
      if (dragY < 0) return;
      dragY = -1;
      panel.style.transition = "";
      panel.style.transform = "";
      if (dragD > 72 && closeBtn) closeBtn.click();
    }
    [grip, head].forEach(function (el) { if (el) el.addEventListener("pointerdown", dragStart); });
    window.addEventListener("pointermove", dragMove);
    window.addEventListener("pointerup", dragEnd);
    window.addEventListener("pointercancel", dragEnd);

    function intro() {
      introState = "running";
      known = true;
      try { window.localStorage.setItem(DOCK_KNOWN_KEY, "1"); } catch (e) {}
      dock.classList.add("is-intro");
      /* the pill is on screen: the bar grows out of it (CE-05 keeps the morph) */
      if (!full) dock.classList.add("is-intro-grow");
      dock.classList.add("is-expanded");
      introT = setTimeout(function () { introT = 0; endIntro(true); }, DOCK_INTRO_MS);
    }
    /* the end of the first showing: by its time (fold unless the reader is using
       the bar – typing, focus, open chat, a real pointer on it) or by an action */
    function endIntro(byTime) {
      if (introState !== "running") return;
      introState = "done";
      clearTimeout(introT); introT = 0;
      dock.classList.remove("is-intro", "is-intro-grow");
      hideRule();
      if (byTime) {
        var using = isOpen() || dock.classList.contains("is-compose") || dock.contains(document.activeElement) ||
          !!(input && input.value.trim()) || (over && moved);
        if (!using) { over = false; expand(false); }
      }
    }
    /* on every measure (scroll, resize, load): the pale pill on a touch screen,
       an idle bar folding back over the opening block, the hiding rules, the
       start of the first showing */
    function formTick() {
      var y = window.scrollY;
      if (y > lastY + 4) dock.classList.add("is-faint");
      else if (y < lastY - 4) dock.classList.remove("is-faint");
      lastY = y;
      clearTimeout(faintT);
      faintT = setTimeout(function () { faintT = 0; dock.classList.remove("is-faint"); }, DOCK_FAINT_MS);
      if (introState === "done" && full && dock.classList.contains("is-expanded") && !busyForm() &&
        (overHero() || y < DOCK_INTRO_Y)) expand(false);
      hideRule();
      if (introState === "pending" && y >= DOCK_INTRO_Y && !landed && !isOpen()) intro();
    }

    fullHero();
    hideRule();
    sizeBar();
    ask();
  }

  /* ===== EL-01 – motion of the buttons (G04, Mateusz 18.10.2026) =============
     Hover of an L button: the label moves 4 px to the right and the icon at its
     end moves in its own way (Figma 938:1629 – the four leaves of the sign draw
     closer; the sliders – the two knobs run in opposite directions). CSS
     (ce/00-base.css, c5.css) can move only elements, so this block:
     - wraps every non-empty text node that is a direct child of .c5-btn in
       <span class="c5-btn__t">;
     - gives a button with `c5-btn--ico-liscie` / `c5-btn--ico-suwaki` an inline
       copy of its icon (.c5-btn__ico, parts with classes), which replaces the
       CSS mask icon (::after) while it is there.
     Runs once the document is parsed and again lazily when the pointer enters a
     button, so buttons built later by page scripts (or relabelled with
     textContent) get it too. Without this file the buttons keep the static look. */
  var ICO_LEAVES = '<svg class="c5-btn__ico" viewBox="0 0 19 19" aria-hidden="true" focusable="false"><g fill="currentColor">' +
    '<g transform="translate(1.117 2.352)"><path class="c5-ico-tl" d="M6.40047 5.58824C6.47878 5.58824 6.55709 5.58824 6.6354 5.5805C6.71371 5.57276 6.69022 5.55728 6.69022 5.52632C6.70588 5.44118 6.70588 5.36378 6.70588 5.28638C6.70588 2.36842 4.30958 0 1.35727 0C-1.59504 0 1.20065 0 1.12233 0.00773994C1.04402 0.0154799 1.06752 0.0309598 1.06752 0.0619195C1.06752 0.139319 1.05969 0.216718 1.05969 0.294118C1.05969 3.21207 3.45599 5.5805 6.4083 5.5805L6.40047 5.58824Z"/>' +
    '<path class="c5-ico-bl" d="M1.41234 14.4115C1.33484 14.4115 1.25733 14.4115 1.17982 14.4037C1.10232 14.396 1.12557 14.3805 1.12557 14.3495C1.12557 14.272 1.11782 14.1945 1.11782 14.117C1.11782 11.1949 3.48953 8.82324 6.41153 8.82324C6.48904 8.82324 6.56654 8.82324 6.64405 8.83099C6.72156 8.83874 6.6983 8.85425 6.6983 8.88525C6.70605 8.96275 6.70605 9.04026 6.70605 9.11777C6.70605 12.0398 4.33435 14.4115 1.41234 14.4115Z"/></g>' +
    '<g transform="translate(17.765 2.352) scale(-1 1)"><path class="c5-ico-tl" d="M6.40047 5.58824C6.47878 5.58824 6.55709 5.58824 6.6354 5.5805C6.71371 5.57276 6.69022 5.55728 6.69022 5.52632C6.70588 5.44118 6.70588 5.36378 6.70588 5.28638C6.70588 2.36842 4.30958 0 1.35727 0C-1.59504 0 1.20065 0 1.12233 0.00773994C1.04402 0.0154799 1.06752 0.0309598 1.06752 0.0619195C1.06752 0.139319 1.05969 0.216718 1.05969 0.294118C1.05969 3.21207 3.45599 5.5805 6.4083 5.5805L6.40047 5.58824Z"/>' +
    '<path class="c5-ico-bl" d="M1.41234 14.4115C1.33484 14.4115 1.25733 14.4115 1.17982 14.4037C1.10232 14.396 1.12557 14.3805 1.12557 14.3495C1.12557 14.272 1.11782 14.1945 1.11782 14.117C1.11782 11.1949 3.48953 8.82324 6.41153 8.82324C6.48904 8.82324 6.56654 8.82324 6.64405 8.83099C6.72156 8.83874 6.6983 8.85425 6.6983 8.88525C6.70605 8.96275 6.70605 9.04026 6.70605 9.11777C6.70605 12.0398 4.33435 14.4115 1.41234 14.4115Z"/></g>' +
    "</g></svg>";
  /* the leaf paths are those of the ch-liscie symbol above (both halves alike) */
  var ICO_SLIDERS = '<svg class="c5-btn__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path class="c5-ico-s1" d="M20 7h-9"/><path class="c5-ico-s2" d="M14 17H5"/><circle class="c5-ico-k1" cx="7" cy="7" r="3"/><circle class="c5-ico-k2" cx="17" cy="17" r="3"/></svg>';
  function btnMotion(b) {
    var n = b.firstChild, next;
    while (n) {
      next = n.nextSibling;
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) {
        var t = document.createElement("span");
        t.className = "c5-btn__t";
        b.insertBefore(t, n);
        t.appendChild(n);
      }
      n = next;
    }
    if (!b.querySelector(":scope > .c5-btn__ico")) {
      var ico = b.classList.contains("c5-btn--ico-liscie") ? ICO_LEAVES :
        b.classList.contains("c5-btn--ico-suwaki") ? ICO_SLIDERS : "";
      if (ico) b.insertAdjacentHTML("beforeend", ico);
    }
  }
  function btnMotionAll() {
    Array.prototype.forEach.call(document.querySelectorAll(".c5-btn"), btnMotion);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", btnMotionAll);
  else btnMotionAll();
  document.addEventListener("pointerover", function (e) {
    var b = e.target && e.target.closest && e.target.closest(".c5-btn");
    if (b) btnMotion(b);
  }, true);

  function define(tag, render) {
    if (window.customElements && !customElements.get(tag)) {
      customElements.define(tag, class extends HTMLElement {
        connectedCallback() { if (!this.dataset.cwReady) { this.dataset.cwReady = "1"; render(this); } }
      });
    }
  }

  /* ===== Page-state badge (bottom-left corner of every page) ===============
     Reads status.js (window.CW_STATUS) and injects itself – no tag in the HTML,
     so a new page gets it as soon as it lands in the manifest. It sits in the
     0–15 px strip above the bottom edge, i.e. below the advisor dock (the dock
     stands at bottom: 15 px since 06.11.2026, before 20 px) – the two never
     overlap.
     Model: one gate (track "makieta" = layout approval) and independent tracks
     after it. The badge shows the gate state, e.g. "Makieta: do akceptacji";
     once the layout is approved it appends the tracks that have a value.
     States are set by the project owner only: no value = "do ustalenia",
     the badge never guesses.                                                  */
  var STATUS_CSS = `
/* Height is coupled with the advisor dock offset: the dock stands at
   bottom: 15 px (since 06.11.2026; ce/CE-05-dok-doradcy.css), so the badge has
   to fit below it – 15 px for an 11 px line; re-check after changing
   font-size or padding. */
.cw-status{position:fixed;left:0;bottom:0;z-index:var(--w-z-sticky);
  display:flex;align-items:center;max-width:min(92vw,56em);
  height:15px;padding:0 9px 0 7px;border-radius:0 6px 0 0;box-sizing:border-box;
  background:var(--w-surface-raised);border-top:1px solid var(--w-border-subtle);
  border-right:1px solid var(--w-border-subtle);
  font-family:var(--w-font-sans);font-size:11px;line-height:1.3;
  color:var(--w-text-tertiary);opacity:.72;transition:opacity .15s ease;
  white-space:nowrap;overflow:hidden}
.cw-status:hover,.cw-status:focus-within{opacity:1}
.cw-status>*{flex:none}
.cw-status__tor{color:inherit;text-decoration:none;margin-right:.3em}
.cw-status__tor:hover,.cw-status__tor:focus-visible{color:var(--w-text-primary);
  text-decoration:underline;text-underline-offset:2px}
.cw-status__stan{font-weight:600}
.cw-status__sep{opacity:.5;margin:0 .4em}
/* The follow-up tracks are the only part allowed to shrink: a long list is cut
   with an ellipsis, the gate state and the task link always stay whole. */
.cw-status__grupa{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
.cw-status__grupa .cw-status__stan{font-weight:400}
/* Hard-coded colours: the kit has no feedback tokens, so we do not pretend a
   link that is not there. One tone per state tone in the manifest. */
.cw-status__stan--brak,.cw-status__stan--neutral{color:var(--w-text-secondary)}
.cw-status__stan--praca{color:#6d28d9}
.cw-status__stan--czeka{color:#1d4ed8}
.cw-status__stan--poprawki{color:#b91c1c}
.cw-status__stan--ok{color:#166534}
.cw-status__ac{color:inherit;text-decoration:underline;text-underline-offset:2px}
.cw-status__ac:hover{color:var(--w-text-primary)}
@media (max-width:640px){.cw-status__grupa{display:none}}
@media print{.cw-status{display:none}}`;

  function renderStatus() {
    var cfg = window.CW_STATUS;
    if (!cfg || document.querySelector(".cw-status")) return;
    var plik = (location.pathname.split("/").pop() || "home.html").split("?")[0];
    if (!plik) plik = "home.html";
    var d = cfg.strony[plik];
    if (!d) return;

    var st = document.createElement("style");
    st.textContent = STATUS_CSS;
    document.head.appendChild(st);

    var esc = function (t) {
      return String(t).replace(/[&<>"]/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      });
    };
    /* state of one track: the manifest keeps the state KEY, the track lists its states */
    var stany = d.stan || {};
    var stanToru = function (tor) {
      var k = stany[tor.klucz], i;
      for (i = 0; k && i < tor.stany.length; i++) if (tor.stany[i].klucz === k) return tor.stany[i];
      return null;
    };
    var tory = cfg.tory || [], brama = null, i;
    for (i = 0; i < tory.length; i++) if (tory[i].klucz === "makieta") brama = tory[i];
    var s = brama && stanToru(brama);

    /* the state table stands next to status.js, above the version folders */
    var tag = document.querySelector('script[src$="status.js"]');
    var tabela = tag ? tag.getAttribute("src").replace(/status\.js$/, "stan-podstron.html") : "../stan-podstron.html";

    /* A separator travels WITH its element instead of being glued between parts,
       so hiding the group on a narrow screen leaves no dangling dot. */
    var SEP = '<span class="cw-status__sep">·</span>';
    var html = '<a class="cw-status__tor" href="' + esc(tabela) + '" title="Stan wszystkich podstron">' +
      esc(brama ? brama.nazwa : "Makieta") + ":</a>" +
      '<span class="cw-status__stan cw-status__stan--' + (s ? esc(s.ton) : "brak") + '">' +
      (s ? esc(s.nazwa) : "do ustalenia") + "</span>";

    if (s && s.klucz === "zaakceptowany") {
      var dalej = [];
      for (i = 0; i < tory.length; i++) {
        var t = tory[i], ts = t !== brama && stanToru(t);
        if (ts) dalej.push(esc(t.nazwa.split(" ")[0]) + ': <span class="cw-status__stan cw-status__stan--' +
          esc(ts.ton) + '">' + esc(ts.nazwa) + "</span>");
      }
      if (dalej.length) html += '<span class="cw-status__grupa">' + SEP + dalej.join(SEP) + "</span>";
    }
    if (d.ac) html += SEP + '<a class="cw-status__ac" href="' + cfg.meta.bazaAC + d.ac +
      '" target="_blank" rel="noopener">AC #' + d.ac + "</a>";

    var box = document.createElement("div");
    box.className = "cw-status";
    box.id = "serwis-status";
    box.setAttribute("data-ce", "CE-06");
    box.setAttribute("role", "note");
    var label = "Stan prac nad tą podstroną";
    if (s && s.klucz === "do-akceptacji" && cfg.akceptacja_ukladu) {
      /* what exactly is asked to be approved */
      box.title = cfg.akceptacja_ukladu;
      label += ": makieta do akceptacji. " + cfg.akceptacja_ukladu;
    }
    box.setAttribute("aria-label", label);
    box.innerHTML = html;
    document.body.appendChild(box);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderStatus);
  } else {
    renderStatus();
  }

  /* ===== Comments on the mock-up (Agentation, 21.10.2026) ==================
     On by default (22.10.2026) on the pages of a version folder (v7/*.html,
     not v7/lab/) served from GitHub Pages or the local preview. Off in
     claude.ai artifacts (esm.sh is not an allowed host there), on tool pages
     (style guide, CE index) and under automation (navigator.webdriver: QA
     runs, CE index screenshots), so none of them changes. ?uwagi=0 switches
     it off for this browser and forgets the name, ?uwagi=1 switches it on
     anywhere (both remembered). When on, a browser with a mouse gets:
     - a question for the reader's name the first time the toolbar is opened
       (remembered),
     - the Agentation toolbar (React component loaded on demand from esm.sh,
       versions pinned in UWAGI): click an element, type, Enter saves,
     - one POST per added, edited or removed comment to UWAGI.adres – the
       Cloudflare Worker _narzedzia/uwagi-worker.js, which appends a line to
       <projekt>.md in a private GitHub repository,
     - a short confirmation after every save. A comment that could not be sent
       waits in localStorage and goes out with the next one or on the next
       page load; one the worker rejects (4xx) is dropped with a message,
     - the comments already made on this page, by anyone, read back from the
       worker before the toolbar mounts and shown as markers, each placed at
       its element again (the layout may have changed since). Other people's
       comments carry the author's name in front; editing or removing them
       is not sent – only the author can change a comment,
     - markers that follow their elements through pinned and switching scenes
       and hide with them (block "Markers follow their elements" below),
     - the same with the CE overlay (ce-overlay.js) on or off: in comment
       mode its labels let clicks through to the page element under them,
       and its "CE: wł./wył." switch still switches (it is marked as toolbar
       UI, which Agentation ignores) – a comment never belongs to the overlay.
     - the thread of a comment (04.12.2026, uwagi-watek.js): a click on a
       marker, or a link …#U-12, opens our own note with the comment, what we
       did about it, the replies and a field for a reply; a comment we marked
       as put in (_narzedzia/uwagi.py wdrozone) has a dark green marker and
       waits for its author, who closes it with "Akceptuję" or sends it back
       with "Do poprawki". The author is the name kept in this browser, as
       with editing and removing. Editing the text of one's own comment is
       one step further: "Popraw treść albo usuń uwagę" in the note opens
       Agentation's form.
     Touch screens get a one-line note instead, once per visit: Agentation is
     desktop only. A link …#U-12 still opens the thread there (no toolbar, no
     markers): reading, replying and accepting need no mouse.
     For a local test, localStorage "cw-uwagi-adres" overrides UWAGI.adres
     (node _narzedzia/uwagi-worker-test.mjs --serwer 8740). */
  var UWAGI = {
    projekt: "carbohort",
    adres: "https://uwagi.arbohort.workers.dev",
    react: "https://esm.sh/react@18.3.1",
    reactDom: "https://esm.sh/react-dom@18.3.1/client",
    agentation: "https://esm.sh/agentation@3.1.2?deps=react@18.3.1,react-dom@18.3.1"
  };
  var UWAGI_ON = "cw-uwagi", UWAGI_WHO = "cw-uwagi-kto", UWAGI_QUEUE = "cw-uwagi-kolejka";
  var UWAGI_CSS = `
.cw-uwagi,.cw-uwagi-toast{position:fixed;right:24px;bottom:84px;z-index:2147483000;
  box-sizing:border-box;max-width:calc(100vw - 32px);
  font-family:var(--w-font-sans,system-ui,sans-serif);box-shadow:0 12px 40px rgba(0,0,0,.18)}
.cw-uwagi{display:grid;gap:10px;width:340px;padding:18px 18px 16px;border-radius:12px;
  background:#fff;color:#1a1a1a;font-size:14px;line-height:1.45}
.cw-uwagi__tytul{margin:0;font-size:15px;font-weight:600}
.cw-uwagi__opis{color:#555}
.cw-uwagi__pole{font:inherit;padding:8px 10px;border:1px solid #c8c8c8;border-radius:8px}
.cw-uwagi__ok{justify-self:start;font:inherit;font-weight:600;padding:8px 14px;border:0;
  border-radius:8px;background:#1a1a1a;color:#fff;cursor:pointer}
.cw-uwagi-toast{width:max-content;padding:10px 14px;border-radius:10px;background:#1a1a1a;
  color:#fff;font-size:13px;line-height:1.4;opacity:0;transform:translateY(6px);
  transition:opacity .2s ease,transform .2s ease;pointer-events:none}
.cw-uwagi-toast.is-on{opacity:1;transform:none}
.cw-uwagi-toast--blad{background:#b91c1c}
/* While the toolbar is in comment mode the labels of the CE overlay
   (ce-overlay.js) let the click through to the page element under them:
   the comment belongs to the page, which a reader without the overlay sees. */
[data-cw-uwagi-tryb] .cw-ce-tag{pointer-events:none!important}
@media (max-width:640px){.cw-uwagi,.cw-uwagi-toast{right:16px;bottom:16px}}
@media print{.cw-uwagi,.cw-uwagi-toast,#cw-uwagi-pasek{display:none}}`;

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  function commentsWanted() {
    var m = /[?&]uwagi=([01])(?:&|$)/.exec(location.search || "");
    if (m) lsSet(UWAGI_ON, m[1]);
    if (m && m[1] === "0") lsSet(UWAGI_WHO, null);
    var v = lsGet(UWAGI_ON);
    if (v === "1") return true;
    if (v === "0") return false;
    return !navigator.webdriver &&
      /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) &&
      /\/v\d+\/(?:[\w-]+\.html)?$/.test(location.pathname);
  }
  function readerName() { return lsGet(UWAGI_WHO) || ""; }

  var toastTimer;
  function toast(text, bad, ms) {
    var t = document.querySelector(".cw-uwagi-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "cw-uwagi-toast";
      t.setAttribute("role", "status");
      /* toolbar UI for Agentation: never a target of a comment */
      t.setAttribute("data-feedback-toolbar", "");
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.toggle("cw-uwagi-toast--blad", !!bad);
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, ms || 2200);
  }

  function readQueue() {
    try { return JSON.parse(lsGet(UWAGI_QUEUE) || "[]"); } catch (e) { return []; }
  }
  function dropFromQueue(k) {
    var q = readQueue().filter(function (x) { return x.k !== k; });
    lsSet(UWAGI_QUEUE, q.length ? JSON.stringify(q) : null);
  }

  var SAVED = { nowa: "Zapisano uwagę", poprawka: "Zapisano poprawkę", usunieta: "Usunięto uwagę" };
  var flushing = false;
  function flush() {
    var adres = lsGet("cw-uwagi-adres") || UWAGI.adres;
    var q = readQueue();
    if (flushing || !q.length) return;
    if (!adres) {
      toast("Uwaga została tylko w tej przeglądarce: zapis na serwerze nie jest jeszcze ustawiony.", true, 5000);
      return;
    }
    var item = q[0];
    flushing = true;
    fetch(adres, {
      method: "POST",
      /* text/plain keeps it a simple request: no CORS preflight */
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(item.d),
      keepalive: true
    }).then(function (r) {
      flushing = false;
      if (r.ok) {
        dropFromQueue(item.k);
        /* the worker answers with the number of the comment (U-N) */
        r.json().catch(function () { return {}; }).then(function (res) {
          if (res && res.nr) numbers[item.d.id] = res.nr;
          noteSaved(item.d, res && res.nr);
          toast(SAVED[item.d.typ] + (res && res.nr ? " U-" + res.nr : ""));
          flush();
        });
      } else if (r.status >= 400 && r.status < 500 && r.status !== 429) {
        dropFromQueue(item.k);
        toast("Serwer nie przyjął uwagi (" + r.status + "). Napisz ją jeszcze raz albo daj znać.", true, 6000);
        flush();
      } else {
        throw new Error(r.status);
      }
    }).catch(function () {
      flushing = false;
      toast("Nie udało się zapisać uwagi. Spróbujemy ponownie przy następnej.", true, 5000);
    });
  }

  function sendComment(kto, typ, a) {
    var q = readQueue();
    /* the exact selector of the element clicked, so other readers find it;
       Agentation's own path is a readable one and often matches many */
    var an = anchors[a.id], saved = readAnchors()[a.id];
    var sciezka = an && an.el && an.el.isConnected ? selectorOf(an.el) : saved ? saved.s : a.elementPath;
    q.push({
      k: String(Date.now()) + Math.random().toString(36).slice(2, 6),
      d: {
        projekt: UWAGI.projekt, typ: typ, id: a.id, kto: kto,
        strona: location.pathname, element: a.element, sciezka: sciezka,
        zaznaczenie: a.selectedText || "", komentarz: a.comment, szer: window.innerWidth,
        x: a.x, y: a.y, fixed: !!a.isFixed,
        /* where the page stood: a link to the comment (#U-N) starts there */
        przewiniecie: Math.round(window.scrollY)
      }
    });
    lsSet(UWAGI_QUEUE, JSON.stringify(q));
    flush();
  }

  /* Asked the first time the toolbar is opened (followMarkers), not on load:
     the toolbar is there for every reader from the start. */
  function askName() {
    var box = document.createElement("form");
    box.className = "cw-uwagi";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-labelledby", "cw-uwagi-tytul");
    /* Agentation leaves the form alone, so it can be clicked in comment mode */
    box.setAttribute("data-feedback-toolbar", "");
    box.innerHTML =
      '<p class="cw-uwagi__tytul" id="cw-uwagi-tytul">Uwagi do makiety</p>' +
      '<label class="cw-uwagi__opis" for="cw-uwagi-kto">Jak masz na imię? Podpiszemy nim Twoje uwagi.</label>' +
      '<input class="cw-uwagi__pole" id="cw-uwagi-kto" name="kto" maxlength="60" autocomplete="given-name" required>' +
      '<button class="cw-uwagi__ok" type="submit">Zaczynam</button>';
    box.addEventListener("submit", function (e) {
      e.preventDefault();
      var kto = box.elements.kto.value.trim();
      if (!kto) return;
      lsSet(UWAGI_WHO, kto);
      box.remove();
      toast("Kliknij element strony, wpisz uwagę i wciśnij Enter – zapisze się od razu.", false, 8000);
    });
    document.body.appendChild(box);
    box.elements.kto.focus();
  }

  /* The element of a comment: Agentation's path when it matches exactly one
     element (it is a readable path, not always a strict selector), else the
     last #id in the path, else the one element whose text starts with the
     quoted text of Agentation's label (h1 "Program…", button "Dodaj"). */
  var TEXT_TAGS = "a,button,h1,h2,h3,h4,h5,h6,p,li,label,summary,figcaption,th,td,dt,dd";
  function findElement(path, label) {
    var all, id, t;
    if (path) {
      try {
        all = document.querySelectorAll(path);
        if (all.length === 1) return all[0];
      } catch (e) {}
      id = /#([A-Za-z][\w-]*)\s*$/.exec(path);
      if (id && document.getElementById(id[1])) return document.getElementById(id[1]);
    }
    t = /"(.{3,})"\s*$/.exec(label || "");
    if (!t) return null;
    /* Agentation cuts the text of buttons and links at 25 characters and of
       headings at 35 without marking it, and of paragraphs at 40 with "...":
       a match is a text that starts with the label; a whole match wins. */
    var want = t[1].replace(/\.\.\.$/, "").trim();
    var hits = [].filter.call(document.querySelectorAll(TEXT_TAGS), function (el) {
      if (el.closest(OUR_UI)) return false;
      return (el.textContent || "").replace(/\s+/g, " ").trim().indexOf(want) === 0;
    });
    var whole = hits.filter(function (el) { return (el.textContent || "").replace(/\s+/g, " ").trim() === want; });
    if (whole.length) hits = whole;
    /* the innermost of nested matches (a link inside a list item, say) */
    hits = hits.filter(function (el) {
      return !hits.some(function (o) { return o !== el && el.contains(o); });
    });
    return hits.length === 1 ? hits[0] : null;
  }

  /* Marker at the element of the comment when it is still found, otherwise
     where it was saved. */
  function placeAt(a) {
    var el = findElement(a.elementPath, a.element);
    var r = el && el.getBoundingClientRect();
    if (!r || (!r.width && !r.height)) return a;
    var top = r.top + (a.isFixed ? 0 : window.scrollY);
    a.x = Math.min(98, (r.left + Math.min(16, r.width / 2)) / window.innerWidth * 100);
    a.y = top + Math.min(12, r.height / 2);
    a.boundingBox = { x: r.left, y: top, width: r.width, height: r.height };
    return a;
  }

  /* ===== Markers follow their elements (21.10.2026) =========================
     Agentation places a marker once, at the point clicked: in page
     coordinates, or – when any ancestor of the element is position: fixed or
     sticky, as in every pinned scene of the site – in window coordinates, so
     the marker then stays put on the screen while the page scrolls and the
     scene switches. Here every marker is moved onto its element on each frame
     of scrolling or resizing and every 120 ms in between (scenes that switch
     on their own), with the CSS "translate" property, which React leaves
     alone. A marker is hidden while its element cannot be seen: outside the
     window, display none, visibility hidden, opacity (with its parents')
     below .15, clipped by a parent with overflow, or under a fixed or sticky
     layer it does not belong to (the site header, the dock). The element of
     a comment is the one clicked, remembered per comment id as a selector
     (localStorage "cw-uwagi-kotwice"), else findElement(). A marker whose
     element is not found stays where Agentation put it when it scrolls with
     the page, and is hidden when it is pinned to the window. */
  var UWAGI_ANCHORS = "cw-uwagi-kotwice";
  var OUR_UI = "agentation-toolbar, [data-feedback-toolbar], #cw-uwagi-pasek, .cw-uwagi, .cw-uwagi-toast, .cw-watek, .cw-ce-layer, .cw-ce-fx, .cw-ce-switch";
  var anchors = {}, savedAnchors = null;
  /* comment id → its number (U-N); every comment of the page from the
     worker, done ones included (links to a done comment still find it) */
  var numbers = {}, pageComments = [];
  /* ids of other people's comments, as read when the toolbar mounted */
  var foreignIds = {};

  function commentById(id) {
    for (var i = 0; i < pageComments.length; i++) if (pageComments[i].id === id) return pageComments[i];
    return null;
  }
  /* "otwarta" | "wdrozona" (in, waits for its author) | "zrobiona"; a worker
     from before 04.12.2026 gives only the flag */
  function stateOf(u) { return u.stan || (u.zrobiona ? "zrobiona" : "otwarta"); }
  /* a comment this reader has just saved, edited or removed */
  function noteSaved(d, nr) {
    var u = commentById(d.id);
    if (d.typ === "nowa" && !u && nr) {
      pageComments.push({
        nr: nr, id: d.id, kto: d.kto, komentarz: d.komentarz, element: d.element, sciezka: d.sciezka,
        zaznaczenie: d.zaznaczenie, x: d.x, y: d.y, fixed: d.fixed, szer: d.szer, przewiniecie: d.przewiniecie,
        czas: new Date().toISOString(), zrobiona: false, stan: "otwarta", watek: []
      });
    } else if (d.typ === "poprawka" && u) {
      u.komentarz = d.komentarz;
    } else if (d.typ === "usunieta" && u) {
      pageComments = pageComments.filter(function (x) { return x !== u; });
    }
  }

  function readAnchors() {
    if (!savedAnchors) {
      try { savedAnchors = JSON.parse(lsGet(UWAGI_ANCHORS) || "{}") || {}; } catch (e) { savedAnchors = {}; }
    }
    return savedAnchors;
  }
  function writeAnchors() {
    var ids = Object.keys(savedAnchors || {});
    /* the newest 300 are plenty for one browser */
    ids.slice(0, Math.max(0, ids.length - 300)).forEach(function (id) { delete savedAnchors[id]; });
    lsSet(UWAGI_ANCHORS, ids.length ? JSON.stringify(savedAnchors) : null);
  }

  /* A selector that finds exactly this element: from the nearest ancestor
     with a unique id down, tag and position among siblings of the same tag. */
  function selectorOf(el) {
    var parts = [], n = el, i, s;
    for (; n && n.nodeType === 1 && n !== document.body && parts.length < 14; n = n.parentElement) {
      if (n.id && document.querySelectorAll("#" + CSS.escape(n.id)).length === 1) {
        parts.unshift("#" + CSS.escape(n.id));
        return parts.join(" > ");
      }
      for (i = 1, s = n; (s = s.previousElementSibling);) if (s.tagName === n.tagName) i++;
      parts.unshift(n.tagName.toLowerCase() + ":nth-of-type(" + i + ")");
    }
    return (n === document.body ? "body > " : "") + parts.join(" > ");
  }

  function pageElementsAt(x, y) {
    return (document.elementsFromPoint ? document.elementsFromPoint(x, y) : []).filter(function (el) {
      return el !== document.documentElement && el !== document.body && !el.closest(OUR_UI);
    });
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* Called when a comment is added: finds the element under the point
     clicked (the one whose box Agentation recorded) and remembers it. */
  function rememberAnchor(a) {
    var cx = a.x / 100 * window.innerWidth;
    var cy = a.isFixed ? a.y : a.y - window.scrollY;
    var bb = a.boundingBox, hits = pageElementsAt(cx, cy), el = null;
    if (bb) {
      var top = a.isFixed ? bb.y : bb.y - window.scrollY;
      hits.some(function (h) {
        var r = h.getBoundingClientRect();
        if (Math.abs(r.left - bb.x) < 3 && Math.abs(r.top - top) < 3 &&
            Math.abs(r.width - bb.width) < 3 && Math.abs(r.height - bb.height) < 3) { el = h; return true; }
        return false;
      });
    }
    el = el || findElement(a.elementPath, a.element) || hits[0];
    if (!el) return;
    var r = el.getBoundingClientRect();
    var an = { el: el, fx: r.width ? clamp01((cx - r.left) / r.width) : .5, fy: r.height ? clamp01((cy - r.top) / r.height) : .5 };
    anchors[a.id] = an;
    readAnchors()[a.id] = { s: selectorOf(el), fx: an.fx, fy: an.fy };
    writeAnchors();
  }
  function forgetAnchor(id) {
    delete anchors[id];
    if (readAnchors()[id]) { delete savedAnchors[id]; writeAnchors(); }
  }

  /* The element of a marker and the point inside it (fractions of its box;
     null = 12 px in from the top left corner). A miss is retried every 2 s –
     content built by a script may come later. */
  function anchorFor(a) {
    var an = anchors[a.id], now = Date.now();
    if (an && (an.el ? an.el.isConnected : now - an.t < 2000)) return an.el ? an : null;
    var saved = readAnchors()[a.id], el = null, all, fx = null, fy = null;
    if (saved) {
      try { all = document.querySelectorAll(saved.s); if (all.length === 1) el = all[0]; } catch (e) {}
      if (el) { fx = saved.fx; fy = saved.fy; }
    }
    el = el || findElement(a.elementPath, a.element);
    if (!el) { anchors[a.id] = { el: null, t: now }; return null; }
    var bb = a.boundingBox;
    if (fx == null && bb && bb.width > 0 && bb.height > 0) {
      fx = clamp01((a.x / 100 * window.innerWidth - bb.x) / bb.width);
      fy = clamp01((a.y - bb.y) / bb.height);
    }
    return (anchors[a.id] = { el: el, fx: fx, fy: fy });
  }

  /* opacity of the element with its parents, from the last hiddenByStyle() */
  var lastOpacity = 1;
  function hiddenByStyle(n) {
    var op = 1, s;
    for (; n && n !== document.body; n = n.parentElement) {
      s = window.getComputedStyle(n);
      if (s.display === "none" || s.visibility === "hidden" || s.visibility === "collapse") { lastOpacity = 0; return true; }
      op *= parseFloat(s.opacity) || 0;
      if (op < 0.15) { lastOpacity = op; return true; }
    }
    lastOpacity = op;
    return false;
  }
  function pinnedAncestor(n) {
    for (; n && n !== document.body; n = n.parentElement) {
      var p = window.getComputedStyle(n).position;
      if (p === "fixed" || p === "sticky") return n;
    }
    return null;
  }

  /* opacity of the element seen by the last canSee(), -1 = not measured */
  var seenOpacity = -1;
  function canSee(el, r, x, y) {
    seenOpacity = -1;
    if (!el.isConnected || r.width < 1 || r.height < 1) return false;
    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return false;
    var hidden = hiddenByStyle(el);
    seenOpacity = lastOpacity;
    if (hidden) return false;
    /* clipped by a parent with overflow, on the axis it clips. A parent with
       display: contents has no box (its rectangle is 0 x 0 at the corner of
       the window) and clips nothing: the bands of CE-11 in the motion layer
       (overflow: clip, display: contents) hid the marker of every comment
       made inside its cards (07.12.2026). */
    for (var n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      var s = window.getComputedStyle(n);
      if (s.display === "contents") continue;
      var cx = s.overflowX !== "visible", cy = s.overflowY !== "visible";
      if (cx || cy) {
        var pr = n.getBoundingClientRect();
        if (cx && (x < pr.left || x > pr.right)) return false;
        if (cy && (y < pr.top || y > pr.bottom)) return false;
      }
    }
    var hits = pageElementsAt(x, y);
    for (var i = 0; i < hits.length; i++) {
      var h = hits[i];
      if (h === el || el.contains(h) || h.contains(el)) return true;
      if (hiddenByStyle(h)) continue;
      var pin = pinnedAncestor(h);
      if (pin && !pin.contains(el)) return false;
    }
    return true;
  }

  /* The annotation a marker shows, read from React's props on its node. */
  function annotationOf(node) {
    var keys = Object.keys(node);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf("__reactFiber$") !== 0) continue;
      for (var f = node[keys[i]], d = 0; f && d < 6; f = f.return, d++) {
        if (f.memoizedProps && f.memoizedProps.annotation) return f.memoizedProps.annotation;
      }
    }
    return null;
  }

  /* true when the marker had to move (its element is still on the way) */
  function moveMarker(node, x, y) {
    var t = node.__cwShift || [0, 0], b = node.getBoundingClientRect();
    var dx = x - (b.left + b.width / 2 - t[0]), dy = y - (b.top + b.height / 2 - t[1]);
    if (Math.abs(dx - t[0]) < 0.5 && Math.abs(dy - t[1]) < 0.5) return false;
    node.__cwShift = [dx, dy];
    node.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px";
    return true;
  }

  /* The card Agentation shows at a marker (hover preview, edit form) is
     placed from the saved point too, and clamped to the window: it is moved
     next to the marker where it stands now – below it, or above it when
     there is no room below. */
  var cardNode = null, cardSurface = null;
  function propsWith(node, key) {
    var keys = Object.keys(node);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf("__reactFiber$") !== 0) continue;
      for (var f = node[keys[i]], d = 0; f && d < 5; f = f.return, d++) {
        if (f.memoizedProps && key in f.memoizedProps) return f.memoizedProps;
      }
    }
    return null;
  }
  function moveCard(root, points) {
    if (!cardNode || !cardNode.isConnected) {
      cardNode = cardSurface = null;
      var all = root.querySelectorAll("*");
      for (var i = 0; i < all.length && !cardNode; i++) if (propsWith(all[i], "editorProps")) cardNode = all[i];
      if (!cardNode) return;
    }
    /* the surface is the fixed box Agentation gives left and top */
    if (!cardSurface || !cardNode.contains(cardSurface)) {
      cardSurface = [cardNode].concat([].slice.call(cardNode.querySelectorAll("*"))).filter(function (e) {
        return e.style.left && e.style.top && window.getComputedStyle(e).position === "fixed";
      })[0] || null;
      if (!cardSurface) return;
    }
    var s = cardSurface, cur = s.__cwShift || [0, 0];
    var p = propsWith(cardNode, "editorProps"), m = p && p.annotation && points[p.annotation.id];
    labelCard(s, p && p.annotation && p.annotation.id, !!(p && p.editing));
    if (!m) {
      if (cur[0] || cur[1]) { s.__cwShift = [0, 0]; s.style.translate = ""; }
      return;
    }
    var r = s.getBoundingClientRect(), gap = 21;
    var left = Math.max(12, Math.min(window.innerWidth - r.width - 12, m[0] - r.width / 2));
    var top = m[1] + gap + r.height < window.innerHeight - 12 ? m[1] + gap : Math.max(12, m[1] - gap - r.height);
    var dx = left - (r.left - cur[0]), dy = top - (r.top - cur[1]);
    if (Math.abs(dx - cur[0]) < 0.5 && Math.abs(dy - cur[1]) < 0.5) return;
    s.__cwShift = [dx, dy];
    s.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px";
  }
  /* The number of the comment, small and pale in the bottom right corner of
     its card: "U-12" – the same number as in the file, in Claude Code's list
     and in a link to the comment. White with mix-blend-mode: difference reads
     on the dark and on the light card alike; hidden while the card is the
     edit form, whose buttons sit in that corner. */
  function labelCard(surface, id, editing) {
    var nr = id && numbers[id], tag = surface.querySelector(".cw-uwagi-nr");
    if (!nr) { if (tag) tag.remove(); return; }
    if (!tag) {
      tag = document.createElement("span");
      tag.className = "cw-uwagi-nr";
      tag.style.cssText = "position:absolute;right:10px;bottom:7px;font:500 9px/1 system-ui,sans-serif;" +
        "letter-spacing:.03em;color:#fff;mix-blend-mode:difference;opacity:.6;pointer-events:none";
      surface.appendChild(tag);
    }
    if (tag.textContent !== "U-" + nr) tag.textContent = "U-" + nr;
    var show = editing ? "none" : "";
    if (tag.style.display !== show) tag.style.display = show;
  }
  function showMarker(node, on) {
    node.style.visibility = on ? "" : "hidden";
    node.style.pointerEvents = on ? "" : "none";
  }

  /* The state of a comment on its marker: dark green while it waits for its
     author (React sets the colour inline, so it is set again on every pass),
     and the number of entries in its thread in a small badge. Returns the
     state, "" for a comment the worker does not know yet. */
  var WAITING = "#14692c";
  function paintMarker(node, a) {
    var u = commentById(a.id), stan = u ? stateOf(u) : "";
    if (stan === "wdrozona") {
      node.style.backgroundColor = WAITING;
    } else if (node.__cwStan === "wdrozona") {
      node.style.backgroundColor = a.isMultiSelect ? "var(--agentation-color-green)" : "var(--agentation-color-accent)";
    }
    node.__cwStan = stan;
    var n = u ? (u.watek || []).filter(function (w) { return w.typ !== "zrobiona" && w.typ !== "otwarta"; }).length : 0;
    var b = node.__cwBadge;
    if (!n) {
      if (b) { b.remove(); node.__cwBadge = null; }
    } else {
      if (!b || !b.isConnected) {
        b = document.createElement("span");
        b.className = "cw-uwagi-ile";
        b.setAttribute("aria-hidden", "true");
        b.style.cssText = "position:absolute;top:-6px;right:-7px;min-width:13px;height:13px;padding:0 3px;" +
          "box-sizing:border-box;border-radius:7px;background:#1a1a1a;color:#fff;font:600 9px/13px system-ui,sans-serif;" +
          "text-align:center;pointer-events:none;box-shadow:0 0 0 1.5px #fff";
        node.appendChild(b);
        node.__cwBadge = b;
      }
      if (b.textContent !== String(n)) b.textContent = String(n);
    }
    return stan;
  }

  var followFrame = 0;
  function followMarkers() {
    followFrame = 0;
    /* Agentation renders into the open shadow root of <agentation-toolbar> */
    var host = document.querySelector("agentation-toolbar"), root = host && host.shadowRoot;
    if (!root) return;
    /* comment mode on = the toolbar is expanded; the CE overlay switch is
       marked as toolbar UI, so Agentation lets a click on it switch the
       overlay instead of commenting on the switch */
    var on = !!root.querySelector('[class*="toolbarContainer"][class*="expanded"]');
    if (document.documentElement.hasAttribute("data-cw-uwagi-tryb") !== on) {
      document.documentElement.toggleAttribute("data-cw-uwagi-tryb", on);
    }
    if (on && !readerName() && !document.querySelector(".cw-uwagi")) askName();
    var sw = document.querySelector(".cw-ce-switch");
    if (sw && !sw.hasAttribute("data-feedback-toolbar")) sw.setAttribute("data-feedback-toolbar", "");
    var nodes = root.querySelectorAll("[data-annotation-marker]"), points = {}, moving = false;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i], a = annotationOf(node);
      if (!a) continue;
      /* accepted a moment ago: no marker, as after the next page load */
      if (paintMarker(node, a) === "zrobiona") { showMarker(node, false); continue; }
      var an = anchorFor(a);
      if (!an) {
        showMarker(node, window.getComputedStyle(node.parentElement).position !== "fixed");
        continue;
      }
      var r = an.el.getBoundingClientRect();
      var x = r.left + (an.fx == null ? Math.min(12, r.width / 2) : an.fx * r.width);
      var y = r.top + (an.fy == null ? Math.min(12, r.height / 2) : an.fy * r.height);
      if (moveMarker(node, x, y)) moving = true;
      points[a.id] = [x, y];
      showMarker(node, canSee(an.el, r, x, y));
      if (seenOpacity >= 0 && node.__cwOpacity != null && Math.abs(seenOpacity - node.__cwOpacity) > 0.01) moving = true;
      node.__cwOpacity = seenOpacity;
    }
    moveCard(root, points);
    /* an element in the middle of a transition (moving or fading): follow
       it frame by frame */
    if (moving) askFollow();
  }
  function askFollow() { if (!followFrame) followFrame = window.requestAnimationFrame(followMarkers); }
  function startFollowing() {
    window.addEventListener("scroll", askFollow, { passive: true, capture: true });
    window.addEventListener("resize", askFollow);
    window.setInterval(askFollow, 120);
  }

  /* The comments of this page from the worker, in every state, into
     pageComments and numbers; null when they could not be read. */
  function readComments() {
    var adres = lsGet("cw-uwagi-adres") || UWAGI.adres;
    if (!adres || !window.fetch) return Promise.resolve(null);
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl && setTimeout(function () { ctl.abort(); }, 6000);
    return fetch(adres + "?projekt=" + encodeURIComponent(UWAGI.projekt) +
      "&strona=" + encodeURIComponent(location.pathname), ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (res) {
        clearTimeout(timer);
        if (!res || !res.uwagi) return null;
        pageComments = res.uwagi;
        threadRead = Date.now();
        res.uwagi.forEach(function (u) { if (u.nr) numbers[u.id] = u.nr; });
        return res.uwagi;
      })
      .catch(function () { clearTimeout(timer); return null; });
  }

  /* Replaces Agentation's stored annotations of this page with the worker's
     open comments (plus this reader's comments still waiting to be sent);
     comments marked done (_narzedzia/uwagi.py zrobione, or accepted by their
     author) get no marker, comments that wait for their author do.
     Returns the ids of other people's comments; null when the list could not
     be read, and then the stored annotations stay as they are. */
  function loadEarlier(A, kto) {
    return readComments().then(function (uwagi) {
      if (!uwagi) return null;
      var path = location.pathname, local = {}, waiting = {}, foreign = {};
      A.loadAnnotations(path).forEach(function (a) { local[a.id] = a; });
      readQueue().forEach(function (x) { waiting[x.d.id] = true; });
      var list = uwagi.filter(function (u) { return stateOf(u) !== "zrobiona"; }).map(function (u) {
        if (waiting[u.id] && local[u.id]) return local[u.id];
        var own = u.kto === kto;
        if (!own) foreign[u.id] = u.kto;
        return placeAt({
          id: u.id, comment: own ? u.komentarz : u.kto + ": " + u.komentarz,
          element: u.element, elementPath: u.sciezka, selectedText: u.zaznaczenie || undefined,
          x: u.x == null ? 50 : u.x, y: u.y == null ? 0 : u.y, isFixed: !!u.fixed,
          timestamp: Date.now()
        });
      });
      var seen = {};
      list.forEach(function (a) { seen[a.id] = true; });
      Object.keys(local).forEach(function (id) {
        if (waiting[id] && !seen[id]) list.push(local[id]);
      });
      A.saveAnnotations(path, list);
      return foreign;
    }).catch(function () { return null; });
  }

  /* ===== The thread of a comment (04.12.2026) ================================
     uwagi-watek.js draws the note; the data and the sending are here. A click
     on a marker opens the thread of its comment instead of Agentation's edit
     form (which the author still reaches from the note: "Popraw treść albo
     usuń uwagę"); a marker of a comment the worker does not know yet (still
     being sent) keeps Agentation's form. The reader's replies and decisions
     go to the worker one POST each, not through the queue: the note shows at
     once whether the worker took them. */
  var threadUi = null;
  function loadThreadUi() {
    if (window.CW_WATEK) return Promise.resolve(true);
    if (!threadUi) {
      threadUi = new Promise(function (ok) {
        var sc = document.createElement("script");
        sc.src = HERE + "uwagi-watek.js";
        sc.onload = function () { ok(!!window.CW_WATEK); };
        sc.onerror = function () { ok(false); };
        document.head.appendChild(sc);
      });
    }
    return threadUi;
  }

  function markerOf(id) {
    var host = document.querySelector("agentation-toolbar"), root = host && host.shadowRoot;
    var nodes = root ? root.querySelectorAll("[data-annotation-marker]") : [];
    for (var i = 0; i < nodes.length; i++) {
      var a = annotationOf(nodes[i]);
      if (a && a.id === id) return nodes[i];
    }
    return null;
  }

  /* one click on a marker goes through to Agentation (the author's edit) */
  var passClick = false;
  function openThread(u, anchor) {
    if (!window.CW_WATEK) return;
    window.CW_WATEK.open({
      u: u,
      anchor: anchor || null,
      kto: readerName,
      setKto: function (k) {
        lsSet(UWAGI_WHO, k);
        var box = document.querySelector(".cw-uwagi");
        if (box) box.remove();
      },
      send: function (typ, tekst) { return sendThread(u.id, typ, tekst); },
      /* only where this browser may change the comment: its own, with a marker */
      edit: foreignIds[u.id] || !markerOf(u.id) ? null : function () {
        var m = markerOf(u.id);
        if (!m) return;
        passClick = true;
        m.click();
        passClick = false;
      }
    });
    refreshThread(u.id);
  }

  function onMarkerClick(e) {
    if (passClick || !window.CW_WATEK) return;
    var path = e.composedPath ? e.composedPath() : [], node = null;
    for (var i = 0; i < path.length && !node; i++) {
      if (path[i].nodeType === 1 && path[i].hasAttribute("data-annotation-marker")) node = path[i];
    }
    var a = node && annotationOf(node), u = a && commentById(a.id);
    if (!u) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var shown = window.CW_WATEK.showing();
    if (shown && shown.id === u.id) window.CW_WATEK.close();
    else openThread(u, node);
  }

  /* threadSeq counts the sends: a list read before one of them does not know
     its entry and must not replace what the note shows */
  var threadSends = 0, threadSeq = 0, threadRead = 0;
  function sendThread(id, typ, tekst) {
    var adres = lsGet("cw-uwagi-adres") || UWAGI.adres, kto = readerName();
    if (!adres || !window.fetch) return Promise.resolve("Zapis na serwerze nie jest ustawiony.");
    threadSends++;
    threadSeq++;
    return fetch(adres, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ projekt: UWAGI.projekt, typ: typ, id: id, kto: kto, strona: location.pathname, komentarz: tekst })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (res) {
        threadSends--;
        if (r.ok) {
          var u = commentById(id);
          if (u) {
            (u.watek = u.watek || []).push({ typ: typ, kto: kto, tekst: tekst, czas: new Date().toISOString() });
            if (typ === "akceptacja") { u.stan = "zrobiona"; u.zrobiona = true; }
            if (typ === "do_poprawki") u.stan = "otwarta";
          }
          askFollow();
          return null;
        }
        /* the comment changed meanwhile (accepted elsewhere, removed…): show how it stands now */
        refreshThread(id, true);
        return res && res.blad ? "Nie zapisano: " + res.blad + "." : "Serwer nie przyjął zapisu (" + r.status + ").";
      });
    }).catch(function () {
      threadSends--;
      return "Nie udało się zapisać. Spróbuj jeszcze raz.";
    });
  }

  /* The thread as the worker has it now – somebody may have replied since the
     page loaded. At most once in 20 s unless forced; a note whose comment did
     not change is left alone (the reader may be typing in it). */
  function threadPrint(u) { return u ? JSON.stringify([stateOf(u), u.komentarz, u.watek || []]) : ""; }
  function refreshThread(id, force) {
    if (!force && Date.now() - threadRead < 20000) return;
    var before = threadPrint(commentById(id)), old = pageComments, seq = threadSeq;
    readComments().then(function (uwagi) {
      if (!uwagi) return;
      /* an answer older than a reply sent meanwhile would undo it on screen */
      if (threadSends || seq !== threadSeq) { pageComments = old; threadRead = 0; return; }
      var u = commentById(id);
      /* the open note takes the fresh copy; it is drawn again only when
         something changed */
      if (u && window.CW_WATEK) window.CW_WATEK.update(u, threadPrint(u) !== before);
      askFollow();
    });
  }

  /* ===== A link to a comment: …/v7/kukurydza.html#U-12 (22.10.2026) =========
     Claude Code lists comments with such links (_narzedzia/uwagi.py lista).
     The page opens the toolbar, scrolls to where the comment was made – the
     saved scroll position when the window is about as wide as it was, else
     the element – and, in a pinned or switching scene, steps up and down
     from there until the element can be seen; then it circles the element
     for 4 s and opens the thread of the comment (04.12.2026; before: the
     card of Agentation), at its marker or, for a done comment, which has no
     marker, at the element. Works without the toolbar too (touch screens). */
  function openFromHash() {
    var m = /^#U-?(\d+)$/i.exec(location.hash || "");
    if (!m) return;
    var nr = +m[1], u = pageComments.filter(function (c) { return c.nr === nr; })[0];
    if (!u) { toast("Na tej stronie nie ma uwagi U-" + nr + ".", true, 6000); return; }
    var host = document.querySelector("agentation-toolbar"), root = host && host.shadowRoot;
    var start = root && root.querySelector('[aria-label="Start feedback mode"]');
    var done = stateOf(u) === "zrobiona";
    if (start && !done) start.click();
    var el = (anchors[u.id] && anchors[u.id].el) || findElement(u.sciezka, u.element);
    var from = u.przewiniecie != null && Math.abs(window.innerWidth - (u.szer || 0)) < 80 ? u.przewiniecie :
      el ? el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3 : u.przewiniecie;
    var note = "U-" + nr + (done ? " (zrobiona)" : "") + " · " + u.kto + ": " + u.komentarz;
    /* the latest state of the comment: the link may be days old */
    function show(anchor) {
      var now = commentById(u.id) || u;
      openThread(now, (stateOf(now) !== "zrobiona" && markerOf(u.id)) || anchor);
    }
    if (!el) {
      if (from != null) window.scrollTo({ top: Math.max(0, from), behavior: "instant" });
      toast("U-" + nr + " – tego elementu już nie ma na stronie, pokazuję zapisane miejsce.", true, 9000);
      window.setTimeout(function () { show(null); }, 350);
      return;
    }
    seekElement(el, from, function (found) {
      ringAround(el);
      window.setTimeout(function () { show(el); }, 350);
      /* the thread shows the comment; the toast only when something is off */
      if (!found) toast(note + " – element jest teraz niewidoczny w tym miejscu.", true, 9000);
    });
  }

  function seekElement(el, from, done) {
    /* ±3200 px, or the whole track of the pinned scene the element sits in
       (the parent of its sticky box), whichever is longer */
    var lo = from - 3200, hi = from + 3200, pin = pinnedAncestor(el), steps = [0], k = 0, i;
    if (pin && pin.parentElement && pin.parentElement !== document.body) {
      var tr = pin.parentElement.getBoundingClientRect();
      lo = Math.min(lo, tr.top + window.scrollY - window.innerHeight);
      hi = Math.max(hi, tr.bottom + window.scrollY);
    }
    for (i = 1; i <= 300 && (from - i * 80 >= lo || from + i * 80 <= hi); i++) {
      if (from + i * 80 <= hi) steps.push(i * 80);
      if (from - i * 80 >= lo) steps.push(-i * 80);
    }
    function visible() {
      var r = el.getBoundingClientRect();
      return canSee(el, r, r.left + Math.min(12, r.width / 2), r.top + Math.min(12, r.height / 2));
    }
    (function next() {
      if (k >= steps.length) { window.scrollTo({ top: Math.max(0, from), behavior: "instant" }); done(false); return; }
      window.scrollTo({ top: Math.max(0, from + steps[k]), behavior: "instant" });
      k++;
      window.setTimeout(function () {
        if (!visible()) { next(); return; }
        /* a scene may still be fading in or out: look again a moment later */
        window.setTimeout(function () { if (visible()) done(true); else next(); }, 450);
      }, k === 1 ? 500 : 90);
    })();
  }

  function ringAround(el) {
    var d = document.createElement("div"), t0 = Date.now();
    d.setAttribute("data-feedback-toolbar", "");
    d.style.cssText = "position:fixed;z-index:2147482999;pointer-events:none;border:2px solid #2563eb;" +
      "border-radius:6px;box-shadow:0 0 0 4px rgba(37,99,235,.25);transition:opacity .4s ease";
    document.body.appendChild(d);
    (function place() {
      var r = el.getBoundingClientRect();
      d.style.left = (r.left - 5) + "px";
      d.style.top = (r.top - 5) + "px";
      d.style.width = (r.width + 10) + "px";
      d.style.height = (r.height + 10) + "px";
      if (Date.now() - t0 < 4000) { window.requestAnimationFrame(place); return; }
      d.style.opacity = "0";
      window.setTimeout(function () { d.remove(); }, 450);
    })();
  }

  /* Markers are placed from element positions, so wait for images and fonts. */
  function pageLoaded() {
    return new Promise(function (ok) {
      if (document.readyState === "complete") ok();
      else window.addEventListener("load", function () { ok(); }, { once: true });
    });
  }

  function mountToolbar() {
    Promise.all([import(UWAGI.react), import(UWAGI.reactDom), import(UWAGI.agentation), pageLoaded(), loadThreadUi()]).then(function (m) {
      return loadEarlier(m[2], readerName()).then(function (foreign) {
        foreignIds = foreign = foreign || {};
        function change(typ) {
          return function (a) {
            if (foreign[a.id]) {
              toast("To uwaga od: " + foreign[a.id] + ". Zmienić albo usunąć może ją tylko autor – po odświeżeniu strony wróci.", true, 7000);
              return;
            }
            /* accepted in this visit: its marker is hidden, but the bar still
               holds it until the next load ("clear all" would remove it) */
            var known = commentById(a.id);
            if (typ !== "nowa" && known && stateOf(known) === "zrobiona") return;
            if (typ === "nowa") rememberAnchor(a);
            if (typ === "usunieta") forgetAnchor(a.id);
            sendComment(readerName() || "bez imienia", typ, a);
          };
        }
        var host = document.createElement("div");
        host.id = "cw-uwagi-pasek";
        document.body.appendChild(host);
        m[1].createRoot(host).render(m[0].createElement(m[2].Agentation, {
          onAnnotationAdd: change("nowa"),
          onAnnotationUpdate: change("poprawka"),
          onAnnotationDelete: change("usunieta")
        }));
        startFollowing();
        flush();
        /* before React and before Agentation's own listeners */
        window.addEventListener("click", onMarkerClick, true);
        window.setTimeout(openFromHash, 600);
        window.addEventListener("hashchange", openFromHash);
      });
    }).catch(function () {
      toast("Nie udało się wczytać paska uwag. Odśwież stronę.", true, 6000);
    });
  }

  function startComments() {
    if (!commentsWanted()) return;
    var st = document.createElement("style");
    st.id = "cw-uwagi-css";
    st.textContent = UWAGI_CSS;
    document.head.appendChild(st);
    if (!(window.matchMedia && window.matchMedia("(pointer: fine)").matches)) {
      /* a link to a comment opens its thread without the toolbar */
      if (/^#U-?\d+$/i.test(location.hash || "")) {
        Promise.all([readComments(), loadThreadUi(), pageLoaded()]).then(function () {
          window.setTimeout(openFromHash, 400);
          window.addEventListener("hashchange", openFromHash);
        });
        return;
      }
      var seen = false;
      try { seen = window.sessionStorage.getItem("cw-uwagi-dotyk") === "1"; window.sessionStorage.setItem("cw-uwagi-dotyk", "1"); } catch (e) {}
      if (!seen) toast("Uwagi do makiety dodasz na komputerze.", false, 4000);
      return;
    }
    /* a first-time reader gets one pointer to the toolbar */
    if (!readerName() && lsGet("cw-uwagi-podpowiedz") !== "1") {
      lsSet("cw-uwagi-podpowiedz", "1");
      window.setTimeout(function () {
        toast("Uwagi do makiety: kliknij ikonę w prawym dolnym rogu.", false, 7000);
      }, 2500);
    }
    mountToolbar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startComments);
  } else {
    startComments();
  }

  /* ===== Text proposals for the client (01.12.2026) ==========================
     Our texts that differ from what the client sent are red, with a note and
     "Akceptuj propozycję" / "Skomentuj" (propozycje.js, data in
     propozycje-dane.js). Same rule as the comment bar: on the pages of a
     version folder on GitHub Pages and the local preview, off under
     automation; ?propozycje=1 / ?propozycje=0 switch it on / off (remembered).
     The actions go to the comment bar's worker (UWAGI). */
  function proposalsWanted() {
    var m = /[?&]propozycje=([01])(?:&|$)/.exec(location.search || "");
    if (m) lsSet("cw-propozycje", m[1]);
    var v = lsGet("cw-propozycje");
    if (v === "1") return true;
    if (v === "0") return false;
    return !navigator.webdriver &&
      /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) &&
      /\/v\d+\/(?:[\w-]+\.html)?$/.test(location.pathname);
  }
  function startProposals() {
    if (!proposalsWanted()) return;
    window.CW_UWAGI_CFG = { adres: lsGet("cw-uwagi-adres") || UWAGI.adres, projekt: UWAGI.projekt };
    ["propozycje-dane.js", "propozycje.js"].forEach(function (f) {
      var s = document.createElement("script");
      s.src = HERE + f;
      s.async = false;
      document.head.appendChild(s);
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startProposals);
  } else {
    startProposals();
  }

  define("cw-icons",  function (el) { el.innerHTML = ICONS; });
  /* ===== CE-01, state "przewiniety" (23.11.2026) ============================
     The header is not sticky (18.10.2026), so when its white bar has left the
     window the sign and the three square buttons (Konfigurator, Sklep, cart)
     drop in from the top (.cw-minibar[data-on="true"]); they leave again as
     soon as any part of the bar is back in view. While they are out,
     html.cw-minibar-on sets --cw-minibar-safe, so things pinned to the top of
     the page (section pills, the floating package switch, the article
     contents, the filter column of the shop) stand below them. Hidden buttons
     are inert. */
  function miniBar(host) {
    var bar = host.querySelector(".wf-navbar__inner"), mini = host.querySelector(".cw-minibar");
    if (!bar || !mini || !("IntersectionObserver" in window)) return;
    var root = document.documentElement;
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      var on = !e.isIntersecting && e.boundingClientRect.bottom <= 0;
      mini.setAttribute("data-on", on ? "true" : "false");
      if (on) mini.removeAttribute("inert"); else mini.setAttribute("inert", "");
      root.classList.toggle("cw-minibar-on", on);
    }).observe(bar);
  }

  define("cw-navbar", function (el) {
    var uklad = el.getAttribute("data-uklad");
    if (uklad === "panel") {
      el.innerHTML = panelbar();
      markCurrent(el, el.getAttribute("data-current"));
      centerTab(el);
      /* once more when the stylesheets and fonts have settled the widths */
      window.addEventListener("load", function () { centerTab(el); });
      return;
    }
    el.innerHTML = (HERE ? NAVBAR.replace(/src="img\//g, 'src="' + HERE + "img/") : NAVBAR) + SCRIM;
    ceSheet("CE-01-naglowek.css");
    ceSheet("CE-02-mega-menu.css");
    markCurrent(el, el.getAttribute("data-current"));
    bindCropSwitch(el);
    promoBar(el.querySelector("#serwis-naglowek"));
    miniBar(el);
    /* Three sources, in this order: attribute, address query, address fragment. */
    if (el.getAttribute("data-widok") === "pro") setPro(el, true, "");
    else if (proInQuery()) setPro(el, true, "?");
    else if (proInHash()) setPro(el, true, "#");
  });
  define("cw-footer", function (el) {
    var bar = document.querySelector("cw-navbar[data-uklad]");
    if (bar) { el.innerHTML = footerPanel(); return; }
    el.innerHTML = HERE ? FOOTER.replace(/src="img\//g, 'src="' + HERE + "img/") : FOOTER;
    ceSheet("CE-04-stopka.css");
  });
  define("cw-dock",   function (el) {
    el.innerHTML = DOCK;
    /* <cw-dock> stands after <cw-footer> on every page; should a page ever put
       it first, the landing waits for the parser to reach the footer */
    if (document.querySelector("cw-footer")) dockLanding(el);
    else document.addEventListener("DOMContentLoaded", function () { dockLanding(el); });
  });
})();
