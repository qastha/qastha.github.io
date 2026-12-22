/* ==========================================================================
   Qastha — the light home (hero · filters · units · calculator).
   Presentation only: it reads the site's own listings and helpers, and it
   sends the filters and the calculator through the site's own code.
   Loads after home3.js and takes over the home route only.
   ========================================================================== */
(function () {
  "use strict";
  const T = (ar, en) => (typeof t === "function" ? t(ar, en) : ar);
  const E = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const NUM = (n) => (typeof fmt === "function" ? fmt(n) : Math.round(Number(n) || 0).toLocaleString("en-US"));
  const PRICE = (l) => (typeof ep === "function" ? ep(l) : l.price);
  const CITY = (l) => (typeof cityName === "function" ? cityName(l) : (l.city || ""));
  const GOV = (g) => (typeof govName === "function" ? govName(g) : (g || ""));
  const TYM = {"شقة":"Apartment","فيلا":"Villa","دوبلكس":"Duplex","قصور":"Palaces","أرض":"Land","مبنى":"Building","شاليه":"Chalet","فنادق":"Hotels","محلات":"Shops"};
  const TY = (x) => { let L = document.documentElement.lang; try { if (typeof lang !== "undefined" && lang) L = lang; } catch (e) {} return String(L || "ar").indexOf("ar") === 0 ? x : (TYM[x] || x); };
  const MONTHLY = (l) => (l && l.inst && typeof monthlyAt === "function" ? Math.round(monthlyAt(l, l.inst.minDown)) : null);
  const WA = "201005891879";
  const wa = (msg) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg || T("السلام عليكم، عايز أستفسر عن عقار على قسطها.", "Hello, I would like to ask about a property on Qastha."));
  const hasPhoto = (l) => !!(l && l.photos && l.photos.length && l.photos[0] && l.photos[0].src);
  const photo = (l) => (hasPhoto(l) ? l.photos[0].src : "assets/demo/building.jpg");

  const IC = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.9c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.1-.3-.3-.3-.5-.3h-.5c-.2 0-.5.1-.7.4-.3.3-.8.9-.8 1.9s.7 2 1 2.2a8.4 8.4 0 0 0 3.5 3c1.6.6 2 .5 2.4.4.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1Z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  function published() {
    const list = (typeof listings !== "undefined" && Array.isArray(listings)) ? listings : [];
    const real = list.filter((l) => l && !l.rejected && !l.pending);
    const withPhoto = real.filter(hasPhoto);
    return (withPhoto.length ? withPhoto : real).slice(0, 3);
  }

  function card(l) {
    const mo = MONTHLY(l);
    const specs = [
      l.rooms ? T(l.rooms + " غرف", l.rooms + " rooms") : "",
      l.baths ? T(l.baths + " حمام", l.baths + " baths") : "",
      l.deal === "rent" ? T("للايجار", "For rent") : T("تقسيط", "Installments")
    ].filter(Boolean).join(" · ");
    const name = [
      l.type || T("وحدة", "Unit"),
      l.size ? NUM(l.size) + " " + T("م²", "m²") : "",
      CITY(l) ? "— " + CITY(l) : ""
    ].filter(Boolean).join(" ");
    return '<a class="q4-card" href="#/' + E(l.id) + '">' +
      '<img class="thumb" src="' + E(photo(l)) + '" alt="" loading="lazy">' +
      '<div class="body"><div class="nm">' + E(name) + '</div><div class="sp">' + E(specs) + '</div></div>' +
      '<div class="price"><b>' + NUM(PRICE(l)) + '</b>' +
      (mo != null ? '<span class="q4-pill">' + T("قسط " + NUM(mo) + "/شهر", NUM(mo) + " /mo") + '</span>' : '') +
      '</div></a>';
  }

  function govOptions() {
    const list = (typeof listings !== "undefined" && Array.isArray(listings)) ? listings : [];
    const seen = {};
    list.forEach((l) => { if (l && l.gov) seen[l.gov] = GOV(l.gov); });
    const govs = Object.keys(seen);
    if (!govs.length && typeof governorates !== "undefined" && Array.isArray(governorates)) {
      governorates.slice(0, 27).forEach((g) => { seen[g] = GOV(g); });
      return Object.keys(seen);
    }
    return govs;
  }

  function render() {
    const rows = published();
    const govs = govOptions();
    const typeOpts = ["شقة", "فيلا", "دوبلكس", "شاليه", "محل", "أرض", "مكتب"];

    const cards = rows.length
      ? rows.map(card).join("")
      : '<div class="q4-empty">' + T("مفيش وحدات منشورة لسه. أول ما تنزل وحدات هتظهر هنا.", "No published units yet.") + '</div>';

    const sel = (id, label, first, opts) =>
      '<div class="q4-f"><label for="' + id + '">' + label + '</label><select id="' + id + '">' +
      '<option value="">' + first + '</option>' +
      opts.map((o) => '<option value="' + E(o[0]) + '">' + E(o[1]) + '</option>').join("") +
      '</select></div>';

    return '<div class="q4">' +
      '<section class="q4-hero">' +
        '<img src="assets/demo/building-hero.jpg" alt="' + T("عمارة سكنية", "Residential building") + '">' +
        '<div class="q4-hero-in">' +
          '<span class="q4-kick">' + T("عقارات بالتقسيط · كل مصر", "Property in installments · all Egypt") + '</span>' +
          '<h1>' + T("اعرف قسط بيتك قبل ما تكلم حد", "Know your installment before you call anyone") + '</h1>' +
          '<p>' + T("وحدات مختارة بعناية وأسعار واضحة وقسط يناسبك.", "Hand-picked units, clear prices, an installment that fits you.") + '</p>' +
          '<div class="q4-btns"><a class="q4-b1" href="#/listings">' + T("تصفح الوحدات", "Browse units") + '</a>' +
          '<a class="q4-b2" href="#/calc">' + T("احسب قسطك", "Work out your installment") + '</a></div>' +
        '</div>' +
      '</section>' +

      '<div class="q4-filters" id="q4Filters">' +
        sel("q4Gov", T("المدينة", "City"), T("كل المحافظات", "All governorates"), govs.map((g) => [g, GOV(g)])) +
        sel("q4Type", T("نوع الوحدة", "Unit type"), T("كل الأنواع", "All types"), typeOpts.map((x) => [x, TY(x)])) +
        sel("q4Area", T("المساحة", "Area"), T("أي مساحة", "Any area"), [["0-100", "حتى 100 م²"], ["100-160", "100 - 160 م²"], ["160-220", "160 - 220 م²"], ["220-", "أكثر من 220 م²"]]) +
        sel("q4Budget", T("الميزانية", "Budget"), T("أي ميزانية", "Any budget"), [["1000000", "حتى 1 مليون"], ["3000000", "حتى 3 مليون"], ["6000000", "حتى 6 مليون"], ["10000000", "حتى 10 مليون"]]) +
        '<button class="q4-search" id="q4Go">' + T("ابحث", "Search") + '</button>' +
      '</div>' +

      '<div class="q4-chips" id="q4Chips">' +
        '<span class="chip on" data-chip="type" data-val="">' + T("الكل", "All") + '</span>' +
        typeOpts.slice(0, 3).map((x) => '<span class="chip" data-chip="type" data-val="' + E(x) + '">' + E(TY(x)) + '</span>').join("") +
      '</div>' +

      '<div class="q4-grid">' +
        '<div id="q4Units">' +
          '<div class="q4-head"><h2>' + T("وحدات متاحة الآن", "Units available now") + '</h2>' +
          '<a href="#/listings">' + T("عرض الكل", "See all") + '</a></div>' + cards +
        '</div>' +

        '<aside class="q4-calc" id="calc">' +
          '<h3>' + T("احسب قسطك", "Work out your installment") + '</h3>' +
          '<div class="sub">' + T("اعرف قسطك الشهري بسهولة، من غير مكالمة.", "Know your monthly installment, without a call.") + '</div>' +
          '<div class="q4-rows">' +
            '<div class="q4-row"><label for="q4P">' + T("سعر الوحدة", "Unit price") + '</label><input id="q4P" inputmode="numeric" value="4,150,000"></div>' +
            '<div class="q4-row"><label for="q4D">' + T("المقدم", "Down payment") + '</label><input id="q4D" inputmode="numeric" value="10%"></div>' +
            '<div class="q4-row"><label for="q4M">' + T("مدة التقسيط", "Term") + '</label><input id="q4M" inputmode="numeric" value="10 سنوات"></div>' +
          '</div>' +
          '<div class="q4-total"><span>' + T("القسط الشهري", "Monthly installment") + '</span>' +
          '<b><span id="q4Out">31,125</span><i>' + T("جنيه", "EGP") + '</i></b></div>' +
          '<a class="q4-wa" id="q4Wa" href="' + wa() + '" target="_blank" rel="noopener">' + IC.wa + T("تواصل واتساب", "WhatsApp us") + '</a>' +
        '</aside>' +
      '</div>' +

      '<div class="q4-strip">' +
        '<div class="it"><i>' + IC.check + '</i>' + T("كل الوحدات في مكان واحد", "Every unit in one place") + '</div>' +
        '<div class="it"><i>' + IC.check + '</i>' + T("أسعار واضحة ومحدثة", "Clear, current prices") + '</div>' +
        '<div class="it"><i>' + IC.check + '</i>' + T("حاسبة قسط فورية", "Instant installment calculator") + '</div>' +
      '</div>' +
    '</div>';
  }

  function bind() {
    /* #/calc: the hero button lands here, so scroll to the calculator on this page */
    if (location.hash === "#/calc") {
      setTimeout(function () {
        var box = document.getElementById("calc");
        if (!box) return;
        try { box.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { box.scrollIntoView(); }
        var inp = document.getElementById("q4P");
        if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
      }, 60);
    }
    /* filters: hand them to the site's own listings filter */
    const go = document.getElementById("q4Go");
    if (go) go.addEventListener("click", function () {
      const gov = (document.getElementById("q4Gov") || {}).value || "";
      const type = (document.getElementById("q4Type") || {}).value || "";
      const area = (document.getElementById("q4Area") || {}).value || "";
      const budget = (document.getElementById("q4Budget") || {}).value || "";
      let aMin = "", aMax = "";
      if (area) { const p = area.split("-"); aMin = p[0] || ""; aMax = p[1] || ""; }
      try {
        const base = (typeof F02 !== "undefined") ? F02 : {};
        F = Object.assign({}, base, {
          gov: gov || "all", type: type || "all", city: "all",
          aMin: aMin, aMax: aMax,
          pMin: "", pMax: budget || "", mMin: "", mMax: ""
        });
      } catch (e) {}
      if (location.hash === "#/listings") { if (typeof render === "function") render(true); }
      else location.hash = "#/listings";
    });

    /* mobile chips: the same filter, one tap */
    const chips = document.getElementById("q4Chips");
    if (chips) chips.addEventListener("click", function (e) {
      const b = e.target.closest(".chip"); if (!b) return;
      chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === b));
      const v = b.getAttribute("data-val") || "";
      try { F = Object.assign({}, (typeof F02 !== "undefined" ? F02 : {}), { type: v || "all", city: "all" }); } catch (err) {}
      if (location.hash === "#/listings") { if (typeof render === "function") render(true); }
      else location.hash = "#/listings";
    });

    /* calculator: the same arithmetic the site already uses */
    const p = document.getElementById("q4P"), d = document.getElementById("q4D"), m = document.getElementById("q4M");
    const out = document.getElementById("q4Out"), w = document.getElementById("q4Wa");
    if (p && d && m && out) {
      const n = (s) => Number(String(s).replace(/[^\d.]/g, "")) || 0;
      const paint = () => {
        const P = n(p.value), dpct = /%/.test(String(d.value)), D = dpct ? Math.round(P * Math.min(100, n(d.value)) / 100) : Math.min(P, n(d.value)), months = Math.max(1, n(m.value) * 12);
        const mo = Math.round(Math.max(0, P - D) / months);
        out.textContent = NUM(mo);
        if (w) w.href = wa(T("السلام عليكم، حاسب على قسطها: سعر " + NUM(P) + "، مقدم " + NUM(D) + "، القسط " + NUM(mo) + " جنيه. عايز أعرف أكتر.",
          "Hello, I used the Qastha calculator: price " + NUM(P) + ", down " + NUM(D) + ", installment " + NUM(mo) + ". I would like to know more."));
      };
      [p, d, m].forEach((el) => el.addEventListener("input", paint));
      paint();
    }
  }

  window.QasthaHome4 = { render: render, bind: bind };
  function claim() {
    window.homeHTML = render;
    window.bindHome = bind;
    try { if (typeof ROUTES === "object") { ROUTES[""] = render; ROUTES["home"] = render; ROUTES["calc"] = render; } } catch (e) {}
  }
  claim();
  window.addEventListener("hashchange", claim);
  document.addEventListener("DOMContentLoaded", claim);
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  window.addEventListener("load", function () {
    setTimeout(function () {
      var h = location.hash;
      if (h === "" || h === "#/" || h === "#/home") { try { window.scrollTo(0, 0); } catch (e) {} }
    }, 80);
  });
  setTimeout(function () {
    claim();
    const app = document.getElementById("app");
    const isHome = location.hash === "" || location.hash === "#/" || location.hash === "#/home";
    if (app && isHome && !app.querySelector(".q4") && typeof window.render === "function") {
      try { window.render(true); } catch (e) {}
    }
  }, 30);
})();
