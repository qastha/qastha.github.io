/* Qastha — خريطة الوحدات على صفحة العقارات
   Leaflet + OpenStreetMap، من غير أي مفتاح مدفوع.
   بيتحمّل بس لما المستخدم يدوس «خريطة»، فمش بيبطّأ الصفحة على الموبايل. */
(function () {
  "use strict";

  /* اللغة بتتقرا وقت الاستخدام، عشان زرار الخريطة يتبدّل مع تبديل اللغة */
  var isAr = function () { return (document.documentElement.lang || "ar").indexOf("ar") === 0; };
  var T = function (a, e) { return isAr() ? a : e; };

  /* إحداثيات تقريبية لمراكز المدن والمحافظات (مش عنوان الوحدة) */
  var CITY = {
    "المحلة الكبرى": [30.9706, 31.1667], "طنطا": [30.7885, 31.0019], "كفر الزيات": [30.8216, 30.8181],
    "زفتى": [30.7133, 31.2453], "بسيون": [30.9408, 30.8139], "سمنود": [30.9611, 31.2433],
    "السنطة": [30.9094, 31.0181], "قطور": [30.9753, 30.9553], "ميت غمر": [30.7167, 31.2500],
    "المنصورة": [31.0409, 31.3785], "طلخا": [31.0539, 31.3767], "دكرنس": [31.0883, 31.5944],
    "الإسكندرية": [31.2001, 29.9187], "سموحة": [31.2156, 29.9444], "العجمي": [31.1150, 29.7600],
    "القاهرة الجديدة": [30.0086, 31.4913], "التجمع الخامس": [30.0080, 31.4913], "مدينة نصر": [30.0511, 31.3656],
    "المعادي": [29.9602, 31.2569], "مصر الجديدة": [30.0900, 31.3300], "الشيخ زايد": [30.0164, 30.9737],
    "6 أكتوبر": [29.9285, 30.9188], "حدائق أكتوبر": [29.9300, 30.8800], "سيدي عبد الرحمن": [31.0200, 28.7000],
    "العلمين": [30.8400, 28.9500], "الجونة": [27.3900, 33.6700], "الغردقة": [27.2579, 33.8116],
    "شرم الشيخ": [27.9158, 34.3300], "بورسعيد": [31.2653, 32.3019], "السويس": [29.9668, 32.5498],
    "الإسماعيلية": [30.5965, 32.2715], "دمياط": [31.4165, 31.8133], "الزقازيق": [30.5877, 31.5020],
    "بنها": [30.4667, 31.1833], "شبين الكوم": [30.5503, 31.0090], "الفيوم": [29.3084, 30.8428],
    "المنيا": [28.1099, 30.7503], "أسيوط": [27.1809, 31.1837], "سوهاج": [26.5591, 31.6957],
    "الأقصر": [25.6872, 32.6396], "أسوان": [24.0889, 32.8998], "قنا": [26.1551, 32.7160],
    "بنى سويف": [29.0661, 31.0994], "مرسى مطروح": [31.3543, 27.2373]
  };
  var GOV = {
    "الغربية": [30.8750, 31.0300], "الدقهلية": [31.0409, 31.3785], "الشرقية": [30.5877, 31.5020],
    "القليوبية": [30.4667, 31.1833], "المنوفية": [30.5503, 31.0090], "البحيرة": [30.8481, 30.5667],
    "كفر الشيخ": [31.1100, 30.9400], "الإسكندرية": [31.2001, 29.9187], "القاهرة": [30.0444, 31.2357],
    "الجيزة": [30.0131, 31.2089], "بورسعيد": [31.2653, 32.3019], "السويس": [29.9668, 32.5498],
    "الإسماعيلية": [30.5965, 32.2715], "دمياط": [31.4165, 31.8133], "الفيوم": [29.3084, 30.8428],
    "بنى سويف": [29.0661, 31.0994], "المنيا": [28.1099, 30.7503], "أسيوط": [27.1809, 31.1837],
    "سوهاج": [26.5591, 31.6957], "قنا": [26.1551, 32.7160], "الأقصر": [25.6872, 32.6396],
    "أسوان": [24.0889, 32.8998], "البحر الأحمر": [27.2579, 33.8116], "مطروح": [31.3543, 27.2373],
    "شمال سيناء": [31.1300, 33.8000], "جنوب سيناء": [27.9158, 34.3300], "الوادي الجديد": [25.4390, 30.5586],
    "الساحل الشمالي": [31.0200, 28.7000]
  };

  var loading = false, loaded = false, map = null, open = false, pending = null, lastSig = "";

  function allListings() {
    try { if (typeof listings !== "undefined" && listings) return listings; } catch (e) {}
    try { if (window.listings) return window.listings; } catch (e) {}
    return [];
  }

  function num(n) { try { return Number(n).toLocaleString(isAr() ? "ar-EG" : "en-US"); } catch (e) { return String(n); } }

  function coordsFor(l) {
    if (l && typeof l.lat === "number" && typeof l.lng === "number" && l.lat && l.lng) {
      return { ll: [l.lat, l.lng], exact: true };
    }
    var c = CITY[l && l.city]; if (c) return { ll: c, exact: false };
    var g = GOV[l && l.gov]; if (g) return { ll: g, exact: false };
    return null;
  }

  function loadLeaflet(cb) {
    if (loaded) { cb(); return; }
    if (loading) { pending = cb; return; }
    loading = true;
    var css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "assets/vendor/leaflet.css";
    document.head.appendChild(css);
    var s = document.createElement("script");
    s.src = "assets/vendor/leaflet.js";
    s.onload = function () { loaded = true; loading = false; cb(); if (pending) { var p = pending; pending = null; p(); } };
    s.onerror = function () { loading = false; };
    document.body.appendChild(s);
  }

  function visibleIds() {
    var out = [], a = document.querySelectorAll("#pgrid a[href^='#/'], .q4-grid a[href^='#/']");
    for (var i = 0; i < a.length; i++) {
      var h = a[i].getAttribute("href") || "";
      var id = h.replace(/^#\//, "");
      if (id && out.indexOf(id) < 0) out.push(id);
    }
    return out;
  }

  function draw() {
    var box = document.getElementById("q4MapBox");
    if (!box || !window.L) return;
    var byId = {};
    allListings().forEach(function (l) { byId[l.id] = l; });
    var ids = visibleIds(), pts = [], approx = 0;
    lastSig = ids.join(",");

    if (map) { try { map.remove(); } catch (e) {} map = null; }
    map = L.map(box, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18, minZoom: 5,
      attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    ids.forEach(function (id) {
      var l = byId[id]; if (!l) return;
      var c = coordsFor(l); if (!c) return;
      if (!c.exact) approx++;
      var title = l.titleAr || l.title || id;
      var price = l.price ? num(l.price) + " " + T("جنيه", "EGP") : "";
      var mk = L.circleMarker(c.ll, {
        radius: 9, color: "#152A20", weight: 2, fillColor: "#C9A961", fillOpacity: .95
      }).addTo(map);
      mk.bindPopup(
        '<div style="font-family:inherit;direction:rtl;text-align:right;min-width:150px">' +
        '<b style="display:block;margin-bottom:4px">' + title + '</b>' +
        (price ? '<span style="color:#8a7b52;font-size:12px">' + price + '</span>' : '') +
        '<a href="#/' + id + '" style="display:block;margin-top:8px;font-weight:700;color:#152A20">' +
        T("افتح الوحدة", "Open unit") + '</a></div>'
      );
      pts.push(c.ll);
    });

    if (pts.length) {
      map.fitBounds(pts, { padding: [30, 30], maxZoom: 12 });
    } else {
      map.setView([26.8206, 30.8025], 6);
    }
    var note = document.getElementById("q4MapNote");
    if (note) {
      note.textContent = pts.length
        ? T(approx === pts.length
            ? "العلامات على مراكز المدن تقريبًا، مش عنوان الوحدة بالظبط."
            : "علامات تقريبية لبعض الوحدات (مركز المدينة).",
            "Markers are approximate city centres, not exact addresses.")
        : T("مفيش وحدات بموقع على الخريطة في النتائج دي.", "No mapped units in these results.");
      note.hidden = false;
    }
  }

  function show(on) {
    var box = document.getElementById("q4MapBox"), grid = document.getElementById("pgrid");
    var btn = document.getElementById("q4MapBtn");
    if (!box) return;
    open = on;
    box.hidden = !on;
    document.body.classList.toggle("q4map-on", !!on);
    if (grid) grid.hidden = on;
    if (btn) { btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on ? "true" : "false"); }
    var t = btn && btn.querySelector(".q4-map-tx");
    if (t) t.textContent = on ? T("قائمة", "List") : T("خريطة", "Map");
    if (on) loadLeaflet(function () { setTimeout(draw, 30); });
  }

  function attach() {
    var fOpen = document.getElementById("fOpen");
    var grid = document.getElementById("pgrid");
    if (!fOpen || !grid) return;
    if (!document.getElementById("q4MapBox")) {
      var box = document.createElement("div");
      box.id = "q4MapBox"; box.className = "q4-mapbox"; box.hidden = true;
      box.setAttribute("dir", "ltr");
      grid.parentNode.insertBefore(box, grid);
      var note = document.createElement("div");
      note.id = "q4MapNote"; note.className = "q4-mapnote"; note.hidden = true;
      grid.parentNode.insertBefore(note, grid);
    }
    if (!document.getElementById("q4MapBtn")) {
      var b = document.createElement("button");
      b.id = "q4MapBtn"; b.type = "button"; b.className = "btn btn-ghost btn-sm q4-mapbtn";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2Z"/><path d="M9 3v16"/><path d="M15 5v16"/></svg><span class="q4-map-tx">' + T("خريطة", "Map") + "</span>";
      b.addEventListener("click", function () { show(!open); });
      fOpen.parentNode.insertBefore(b, fOpen.nextSibling);
    }
    var bt = document.getElementById("q4MapBtn");
    var tx = bt && bt.querySelector(".q4-map-tx");
    if (tx) tx.textContent = open ? T("قائمة", "List") : T("خريطة", "Map");
    if (open) { var sg = visibleIds().join(","); if (!map || sg !== lastSig) show(true); }
  }

  function boot() {
    if (location.hash.indexOf("#/listings") !== 0) return;
    setTimeout(attach, 250);
    setTimeout(attach, 900);
  }

  document.addEventListener("DOMContentLoaded", boot);
  window.addEventListener("hashchange", boot);
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { if (location.hash.indexOf("#/listings") === 0) attach(); }, 200); })
      .observe(app, { childList: true, subtree: true });
  }
  boot();
})();
