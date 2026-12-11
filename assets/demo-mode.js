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
      featured: true, verified: true, discount: 4, added: "2026-12-10",
      photos: [photo("building", "عمارة سكنية", "Residential building"), photo("living", "غرفة المعيشة", "Living room"), photo("kitchen", "المطبخ", "Kitchen")] },
    { id: "demo-2", type: "شقة", sub: "std", status: "ready", gov: "الغربية", city: "طنطا",
      placeAr: "شارع الجيش، طنطا", placeEn: "El Geish St, Tanta",
      size: 95, garden: 0, floor: 2, rooms: 2, baths: 1, year: 2021, finish: "full",
      price: 780000, deal: "sale", cashOk: true, inst: inst(150000, 500000, 48),
      featured: false, verified: true, discount: 0, added: "2026-12-09",
      photos: [photo("living", "غرفة المعيشة", "Living room"), photo("building", "عمارة سكنية", "Residential building")] },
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
      featured: false, verified: true, discount: 0, added: "2026-12-07",
      photos: [photo("chalet", "تراس الشاليه", "Chalet terrace")] },
    { id: "demo-5", type: "شقة", sub: "std", status: "ready", gov: "الدقهلية", city: "المنصورة",
      placeAr: "شارع الجمهورية", placeEn: "El Gomhoria St",
      size: 75, garden: 0, floor: 4, rooms: 2, baths: 1, year: 2018, finish: "half",
      price: 620000, deal: "sale", cashOk: true, inst: inst(120000, 400000, 36),
      featured: false, verified: false, discount: 6, added: "2026-12-06",
      photos: [photo("building", "عمارة سكنية", "Residential building")] },
    { id: "demo-6", type: "شقة", sub: "furnished", status: "ready", gov: "الإسكندرية", city: "الإسكندرية",
      placeAr: "سموحة", placeEn: "Smouha",
      size: 110, garden: 0, floor: 5, rooms: 2, baths: 2, year: 2023, finish: "full",
      price: 9500, deal: "rent", cashOk: false, inst: null,
      featured: false, verified: true, discount: 0, added: "2026-12-05",
      photos: [photo("living", "غرفة المعيشة", "Living room")] }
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

  const realCount = () => listings.filter((x) => !x.demo).length;
  const demoRows = () => listings.filter((x) => x.demo);

  /* ---------- the label that sits above everything ---------- */
  let bar = null;
  function showBar() {
    if (bar) return;
    bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML =
      '<span class="db-tag">' + t("نسخة تجريبية", "Demo") + "</span>" +
      "<span>" + t("العقارات المعروضة تحت أمثلة للعرض، مش عقارات حقيقية.",
        "The properties shown are examples, not real listings.") + "</span>" +
      '<a href="#/add">' + t("عندك عقار؟ انشره", "Have a property? List it") + "</a>";
    document.body.prepend(bar);
    document.documentElement.classList.add("demo-mode");
  }
  function hideBar() {
    if (bar) { bar.remove(); bar = null; }
    document.documentElement.classList.remove("demo-mode");
  }

  /* ---------- keep the array honest ---------- */
  function syncDemo() {
    const hasReal = realCount() > 0;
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
  if (typeof window.cardHTML === "function") {
    const _card = window.cardHTML;
    window.cardHTML = function (l) {
      let h = _card.apply(this, arguments);
      if (l && l.demo) {
        h = h.replace('<div class="pc-media">',
          '<div class="pc-media"><span class="pc-demo">' + t("مثال توضيحي", "Sample") + "</span>");
      }
      return h;
    };
  }

  if (typeof window.detailHTML === "function") {
    const _detail = window.detailHTML;
    window.detailHTML = function (l) {
      let h = _detail.apply(this, arguments);
      if (l && l.demo) {
        const strip = '<div class="wrap"><div class="demo-strip">' +
          '<b>' + t("ده مثال توضيحي", "This is a sample listing") + "</b>" +
          "<span>" + t("البيانات والأسعار هنا للعرض بس، مش عقار حقيقي معروض للبيع. لو عندك عقار زيه، انشره في دقيقة.",
            "The details and prices here are for demonstration only, not a real property for sale. If you own a similar one, list it in a minute.") + "</span>" +
          '<a class="btn btn-gold btn-sm" href="#/add">' + t("أضف عقارك", "Add your property") + "</a></div></div>";
        h = strip + h;
      }
      return h;
    };
  }

  /* ---------- "price your own property" block ---------- */
  function calcBlock() {
    return '<section class="calc-own"><div class="wrap">' +
      '<div class="co-head"><span class="kicker"><i></i>' + t("احسبها بنفسك", "Work it out") + "</span>" +
      "<h2>" + t("قدّر قسط عقارك في ثانية", "Price your own property in a second") + "</h2>" +
      "<p>" + t("اكتب سعر العقار اللي في دماغك والمقدم اللي تقدر عليه، وشوف القسط الشهري على طول.",
        "Enter the price you have in mind and the down payment you can manage, and see the monthly installment straight away.") + "</p></div>" +
      '<div class="co-body">' +
      '<label class="co-f"><span>' + t("سعر العقار (جنيه)", "Property price (EGP)") + "</span>" +
      '<input id="coPrice" inputmode="numeric" value="1,200,000" aria-label="' + t("سعر العقار", "Property price") + '"></label>' +
      '<label class="co-f"><span>' + t("المقدم (جنيه)", "Down payment (EGP)") + "</span>" +
      '<input id="coDown" inputmode="numeric" value="300,000" aria-label="' + t("المقدم", "Down payment") + '"></label>' +
      '<label class="co-f"><span>' + t("المدة (شهور)", "Term (months)") + "</span>" +
      '<input id="coMonths" inputmode="numeric" value="60" aria-label="' + t("المدة", "Term") + '"></label>' +
      '<div class="co-out"><span>' + t("القسط الشهري", "Monthly installment") + "</span>" +
      '<b id="coOut">—</b></div></div>' +
      '<form class="co-lead" id="coLead">' +
      '<input id="coPhone" inputmode="tel" autocomplete="tel" placeholder="' + t("رقم موبايلك — نكلمك في عقار يناسب القسط ده", "Your mobile — we call you about properties that fit this installment") + '" aria-label="' + t("رقم الموبايل", "Mobile number") + '">' +
      '<button class="btn btn-gold" type="submit">' + t("سيب رقمك ونكلمك", "Leave your number") + "</button>" +
      '<a class="btn btn-ghost" href="#/valuation">' + t("قيّم عقارك", "Value my property") + "</a>" +
      "</form>" +
      '<div class="co-msg" id="coMsg" aria-live="polite"></div>' +
      "</div></section>";
  }

  function wireCalc(root) {
    const price = root.querySelector("#coPrice");
    const down = root.querySelector("#coDown");
    const months = root.querySelector("#coMonths");
    const out = root.querySelector("#coOut");
    if (!price || !out) return;
    const num = (v) => Number(String(v).replace(/[^\d]/g, "")) || 0;
    const paint = () => {
      const p = num(price.value), d = num(down.value), m = num(months.value) || 1;
      const monthly = Math.max(0, (p - d) / m);
      out.innerHTML = fmt(monthly) + ' <small>' + t("جنيه / شهر", "EGP / month") + "</small>";
    };
    [price, down, months].forEach((el) => {
      el.addEventListener("input", () => {
        if (el === price || el === down) {
          const v = num(el.value);
          el.value = v ? fmt(v) : "";
        }
        paint();
      });
    });
    paint();

    const form = root.querySelector("#coLead");
    const phone = root.querySelector("#coPhone");
    const msg = root.querySelector("#coMsg");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const ph = (phone.value || "").replace(/[\s-]/g, "");
      if (!/^\+?\d{10,15}$/.test(ph)) {
        msg.innerHTML = '<div class="errbox">' + t("اكتب رقم موبايل صحيح.", "Enter a valid mobile number.") + "</div>";
        return;
      }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = t("بنرسل...", "Sending...");
      const p = num(price.value), d = num(down.value), m = num(months.value) || 0;
      const monthly = Math.round(Math.max(0, (p - d) / (m || 1)));
      try {
        const H = { apikey: SB.key, Authorization: "Bearer " + SB.key, "Content-Type": "application/json", Prefer: "return=minimal" };
        const r = await fetch(SB.url + "/rest/v1/messages", {
          method: "POST", headers: H,
          body: JSON.stringify({
            topic: "callback",
            name: null,
            phone: ph,
            message: "طلب مكالمة من حاسبة الصفحة الرئيسية: سعر " + fmt(p) + "، مقدم " + fmt(d) + "، " + m + " شهر، القسط " + fmt(monthly) + " جنيه."
          })
        });
        if (!r.ok) throw new Error("m");
        msg.innerHTML = '<div class="okbox">' + t("وصلنا رقمك. هنكلمك على أقرب وقت.", "We have your number. We will call you shortly.") + "</div>";
        form.reset();
      } catch (err) {
        msg.innerHTML = '<div class="errbox">' + t("حصلت مشكلة في الإرسال. حاول تاني.", "Something went wrong. Please try again.") + "</div>";
        btn.disabled = false;
        btn.textContent = label;
      }
    });
  }

  /* ---------- hook into every render ---------- */
  const _render = window.render;
  window.render = function (keepScroll) {
    syncDemo();
    const out = _render.apply(this, arguments);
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

    /* one honest line under the hero numbers while the site runs on examples */
    if (isHome && demoRows().length) {
      const ro = document.querySelector(".readout");
      if (ro && !document.querySelector(".ro-demo")) {
        const note = document.createElement("p");
        note.className = "ro-demo";
        note.innerHTML = t("الأرقام دي محسوبة على الأمثلة اللي تحت، مش على عقارات حقيقية منشورة.",
          "These numbers are worked out on the examples below, not on real published listings.");
        ro.parentNode.insertBefore(note, ro.nextSibling);
      }
    } else {
      const old = document.querySelector(".ro-demo");
      if (old) old.remove();
    }
    if (isHome && !document.querySelector(".calc-own")) {
      const list = document.querySelector(".list");
      if (list && list.parentNode) {
        const holder = document.createElement("div");
        holder.innerHTML = calcBlock();
        const sec = holder.firstChild;
        list.parentNode.insertBefore(sec, list);
        wireCalc(sec);
      }
    }
    return out;
  };

  syncDemo();
})();
