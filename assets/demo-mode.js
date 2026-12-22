/* =====================================================================
   Qastha — demo inventory + "price your own property" helper.
   Presentation only: it never writes a listing to the database.

   Rules it enforces:
   - Demo listings exist ONLY while the site has zero published listings.
     The moment a real listing loads, every demo row is removed and the
     demo banner disappears.
   - Everything demo is labelled: a fixed banner, a badge on every card,
     and a strip on the listing page.
   ===================================================================== */
(function () {
  if (typeof listings === "undefined") return;

  const PH = (n) => "assets/demo/" + n + ".jpg";
  const photo = (n, ar, en) => ({ src: PH(n), ar: ar, en: en });
  const inst = (min, max, months) => ({
    minDown: min, maxDown: max, months: months,
    presets: [min, Math.round((min * 1.6) / 1e4) * 1e4, min * 2]
  });

  const ROWS = [
    { id: "demo-1", type: "شقة", sub: "std", status: "ready", gov: "الغربية", city: "المحلة الكبرى",
      placeAr: "شارع البحر، المحلة الكبرى", placeEn: "El Bahr St, El-Mahalla",
      size: 120, garden: 0, floor: 3, rooms: 3, baths: 2, year: 2019, finish: "lux",
      price: 1150000, deal: "sale", cashOk: true, inst: inst(250000, 800000, 60),
      featured: true, verified: false, discount: 4, added: "2026-12-10",
      photos: [photo("building-hero", "عمارة سكنية", "Residential building"), photo("living", "غرفة المعيشة", "Living room"), photo("kitchen", "المطبخ", "Kitchen")] },
    { id: "demo-2", type: "شقة", sub: "std", status: "ready", gov: "الغربية", city: "طنطا",
      placeAr: "شارع الجيش، طنطا", placeEn: "El Geish St, Tanta",
      size: 95, garden: 0, floor: 2, rooms: 2, baths: 1, year: 2021, finish: "full",
      price: 780000, deal: "sale", cashOk: true, inst: inst(150000, 500000, 48),
      featured: false, verified: false, discount: 0, added: "2026-12-09",
      photos: [photo("living", "غرفة المعيشة", "Living room"), photo("kitchen-b", "المطبخ", "Kitchen")] },
    { id: "demo-3", type: "شقة", sub: "duplex", status: "ready", gov: "القاهرة", city: "القاهرة الجديدة",
      placeAr: "التجمع الخامس", placeEn: "Fifth Settlement",
      size: 140, garden: 0, floor: 1, rooms: 3, baths: 3, year: 2022, finish: "ultra",
      price: 3200000, deal: "sale", cashOk: false, inst: inst(900000, 2400000, 84),
      featured: true, verified: false, discount: 0, added: "2026-12-08",
      photos: [photo("kitchen", "المطبخ", "Kitchen"), photo("living", "غرفة المعيشة", "Living room")] },
    { id: "demo-4", type: "شاليه", sub: "std", status: "ready", gov: "الساحل الشمالي", city: "سيدي عبد الرحمن",
      placeAr: "قرية على البحر", placeEn: "Beachfront village",
      size: 90, garden: 20, floor: 0, rooms: 2, baths: 2, year: 2020, finish: "full",
      price: 2600000, deal: "sale", cashOk: true, inst: inst(600000, 1800000, 60),
      featured: false, verified: false, discount: 0, added: "2026-12-07",
      photos: [photo("chalet", "تراس الشاليه", "Chalet terrace"), photo("chalet-b", "تراس الشاليه", "Chalet terrace")] },
    { id: "demo-5", type: "شقة", sub: "std", status: "ready", gov: "الدقهلية", city: "المنصورة",
      placeAr: "شارع الجمهورية", placeEn: "El Gomhoria St",
      size: 75, garden: 0, floor: 4, rooms: 2, baths: 1, year: 2018, finish: "half",
      price: 620000, deal: "sale", cashOk: true, inst: inst(120000, 400000, 36),
      featured: false, verified: false, discount: 6, added: "2026-12-06",
      photos: [photo("building-b", "عمارة سكنية", "Residential building"), photo("kitchen", "المطبخ", "Kitchen")] },
    { id: "demo-6", type: "شقة", sub: "furnished", status: "ready", gov: "الإسكندرية", city: "الإسكندرية",
      placeAr: "سموحة", placeEn: "Smouha",
      size: 110, garden: 0, floor: 5, rooms: 2, baths: 2, year: 2023, finish: "full",
      price: 9500, deal: "rent", cashOk: false, inst: null,
      featured: false, verified: false, discount: 0, added: "2026-12-05",
      photos: [photo("kitchen-b", "المطبخ", "Kitchen"), photo("living", "غرفة المعيشة", "Living room")] }
  ];

  function build() {
    return ROWS.map((r) => {
      const tn = (types.find((x) => x.v === r.type) || {}).en || r.type;
      return Object.assign({}, r, {
        demo: true,
        titleAr: r.type + " " + r.size + " متر في " + r.city,
        titleEn: r.size + " m2 " + tn + " in " + r.city,
        expected: "", deliveryAr: "حسب اتفاق المالك", deliveryEn: "As agreed with the owner",
        introAr: "مثال توضيحي للعرض فقط.", introEn: "Sample listing for demonstration only.",
        areaKind: "", extra: [], tour: "", now: null
      });
    });
  }


  /* English mode used to inherit Arabic city names inside titles and addresses.
     Rebuild the English side from parts we can name in English. */
  const AR = /[\u0600-\u06FF]/;
  function fixEnglish(l){
    if(!l) return;
    const govEn = ((typeof allGovs!=="undefined" ? allGovs : []).find(function(g){ return g[0]===l.gov; })||[])[1] || l.gov;
    const tn = (typeof typeEn!=="undefined" && typeof typeEn==="function") ? typeEn(l.type) : l.type;
    if(typeof l.titleEn!=="string" || AR.test(l.titleEn)) l.titleEn = l.size + " m2 " + tn + " in " + govEn;
    if(typeof l.placeEn!=="string" || !l.placeEn || AR.test(l.placeEn)) l.placeEn = govEn;
    if(typeof l.introEn!=="string" || AR.test(l.introEn)) l.introEn = l.titleEn;
  }

  const realCount = () => listings.filter((x) => !x.demo).length;
  const demoRows = () => listings.filter((x) => x.demo);

  /* ---------- the label that sits above everything ---------- */
  let bar = null;
  const OPS = /^#\/(inbox|admin|status|stats)/;
  function barHTML() {
    return '<a href="#/add" class="db-line">' +
      t("إعلانات نموذجية — إعلانك يبقى هنا زيها", "Sample listings — yours can be here too") +
      "</a>";
  }
  function showBar() {
    if (bar) return;
    if (OPS.test(location.hash || "")) return;   /* owner pages stay clean */
    bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML = barHTML();
    document.body.prepend(bar);
    document.documentElement.classList.add("demo-mode");
    sizeBar();
  }
  /* the bar wraps to two lines on narrow screens; measure it so nothing hides under it */
  function sizeBar() {
    if (!bar) return;
    const h = Math.ceil(bar.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--dbh", h + "px");
  }
  window.addEventListener("resize", sizeBar);
  /* the strip is fixed, so it gets out of the way when the reader scrolls down */
  (function () {
    var last = 0;
    window.addEventListener("scroll", function () {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var hide = y > last && y > 90;
      document.documentElement.classList.toggle("db-hidden", hide);
      last = y;
    }, { passive: true });
  })();
  /* fonts and the first paint can change the bar height after it is built */
  [120, 400, 1200, 2500].forEach(function (ms) { setTimeout(sizeBar, ms); });
  window.addEventListener("load", sizeBar);
  function hideBar() {
    if (bar) { bar.remove(); bar = null; }
    document.documentElement.classList.remove("demo-mode");
  }

  /* ---------- keep the array honest ---------- */
  function syncDemo() {
    listings.forEach(fixEnglish);
    const hasReal = realCount() > 0;
    if (OPS.test(location.hash || "")) { hideBar(); return false; }
    if (hasReal) {
      const rows = demoRows();
      if (rows.length) {
        for (let i = listings.length - 1; i >= 0; i--) if (listings[i].demo) listings.splice(i, 1);
      }
      hideBar();
      return false;
    }
    if (!demoRows().length) build().forEach((r) => listings.push(r));
    showBar();
    return true;
  }

  /* ---------- labels on cards and on the listing page ---------- */
  /* the live card renderer comes from a deferred script, so wrap it whenever it lands */
  function wrapCard() {
    if (typeof window.cardHTML !== "function" || window.cardHTML.__demoWrapped) return;
    const _card = window.cardHTML;
    const wrapped = function (l) {
      let h = _card.apply(this, arguments);
      if (l && l.demo) {
        h = h.replace('<div class="pc-body">',
          '<div class="pc-body"><div class="pc-demo-line">' +
          t("نموذج توضيحي — مش عقار حقيقي", "Sample listing — not a real property") + "</div>");
      }
      return h;
    };
    wrapped.__demoWrapped = true;
    window.cardHTML = wrapped;
  }
  try {
    let _ch = window.cardHTML;
    Object.defineProperty(window, "cardHTML", {
      configurable: true,
      get: function () { return _ch; },
      set: function (v) { _ch = v; try { wrapCard(); } catch (e) {} }
    });
  } catch (e) {}
  wrapCard();
  setTimeout(wrapCard, 0);
  setTimeout(wrapCard, 400);
  document.addEventListener("DOMContentLoaded", wrapCard);
  window.addEventListener("load", wrapCard);

  if (typeof window.detailHTML === "function") {
    const _detail = window.detailHTML;
    window.detailHTML = function (l) {
      let h = _detail.apply(this, arguments);
      if (l && l.demo) {
        const strip = '<div class="wrap"><details class="demo-line">' +
          '<summary><b>' + t("ده مثال توضيحي", "This is a sample listing") + '</b>' +
          '<span class="dl-tx">' + t("البيانات والأسعار للعرض بس، مش عقار حقيقي.", "Details and prices are for demonstration only, not a real property.") + "</span>" +
          '<span class="dl-more">' + t("التفاصيل", "Details") + "</span></summary>" +
          '<div class="dl-body">' + t("البيانات والأسعار هنا للعرض بس، مش عقار حقيقي معروض للبيع. لو عندك عقار زيه، انشره في دقيقة.",
            "The details and prices here are for demonstration only, not a real property for sale. If you own a similar one, list it in a minute.") +
          ' <a href="#/add">' + t("أضف عقارك", "Add your property") + "</a></div></details></div>";
        h = strip + h;
      }
      return h;
    };
  }

  /* ---------- hook into every render ---------- */
  const _render = window.render;
  window.render = function (keepScroll) {
    syncDemo();
    setTimeout(sizeBar, 0);
    const out = _render.apply(this, arguments);
    try{ if (bar) { bar.innerHTML = barHTML(); sizeBar(); } }catch(e){}
    const route = (typeof currentRoute === "function") ? currentRoute() : "";
    const isHome = route === "" || route === "home";

    /* a demo listing must never offer a "contact the owner" action */
    const viewed = listings.find(function (x) { return x.id === route; });
    if (viewed && viewed.demo) {
      document.querySelectorAll(".dside [data-ct]").forEach(function (el) {
        const a = document.createElement("a");
        a.className = "btn btn-gold";
        a.style.width = "100%";
        a.href = "#/add";
        a.textContent = t("عندك عقار زيه؟ انشره", "Own a place like this? List it");
        el.replaceWith(a);
      });
    }

    return out;
  };

  /* demo rows must never reach the real view counter */
  try {
    if (typeof OWN !== "undefined" && OWN && typeof OWN.track === "function") {
      const _track = OWN.track.bind(OWN);
      OWN.track = function (id) {
        if (listings.some(function (x) { return x.id === id && x.demo; })) return;
        return _track(id);
      };
    }
  } catch (e) {}

  syncDemo();
  /* first paint may have happened before the demo rows existed */
  const _first = () => { if (demoRows().length) { try { window.render(true); } catch (e) {} } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _first); else _first();
})();


/* كل كارت مثال عليه علامة واضحة، وبتختفي لوحدها لما تبقى فيه إعلانات حقيقية */
(function () {
  function curTxt() { var L = ""; try { L = (typeof lang !== "undefined" && lang) ? lang : document.documentElement.lang; } catch (e) { L = document.documentElement.lang; } return String(L || "ar").indexOf("ar") === 0 ? "مثال للعرض" : "Sample"; }
  function mark() {
    var txt = curTxt();
    var cards = document.querySelectorAll('a.card[href^="#/demo-"], a.q4-card[href^="#/demo-"]');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var cur = c.querySelector(".demo-flag"); if (cur) { if (cur.textContent !== txt) cur.textContent = txt; continue; }
      var s = document.createElement("span");
      s.className = "demo-flag";
      s.textContent = txt;
      c.appendChild(s);
    }
  }
  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(mark, 120); }
  document.addEventListener("DOMContentLoaded", soon);
  window.addEventListener("hashchange", soon);
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(soon).observe(app, { childList: true, subtree: true });
  soon();
})();
