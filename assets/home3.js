/* ==========================================================================
   Qastha v3 — the professional home (hero · numbers · properties · search ·
   calculator · why · contact). Presentation only: it never writes to the
   database, and it keeps the site's own search and calculator logic intact.
   Loads after home.js and takes over the home route only.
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
  const MONTHLY = (l) => (l && l.inst && typeof monthlyAt === "function" ? monthlyAt(l, l.inst.minDown) : null);
  const WA = "201005891879";
  const wa = (msg) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg || T("السلام عليكم، عايز أستفسر عن عقار على قسطها.", "Hello, I would like to ask about a property on Qastha."));
  const hasPhoto = (l) => !!(l && l.photos && l.photos.length && l.photos[0] && l.photos[0].src
    && !/icon-512|placeholder/i.test(l.photos[0].src));

  const I = {
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.9c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.1-.3-.3-.3-.5-.3h-.5c-.2 0-.5.1-.7.4-.3.3-.8.9-.8 1.9s.7 2 1 2.2a8.4 8.4 0 0 0 3.5 3c1.6.6 2 .5 2.4.4.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1Z"/></svg>',
    pin: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12.5 5 5L20 6.5"/></svg>',
    calc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8M8 11h2M12 11h2M16 11h.01M8 15h2M12 15h2M16 15h.01M8 19h6"/></svg>',
    money: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12Z"/></svg>',
    bolt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    house: '<svg width="42" height="42" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 42V15l15-6 15 6v27"/><path d="M19 42V31h10v11"/><path d="M17 21h4M27 21h4M17 27h4M27 27h4"/></svg>'
  };

  /* ---------------- the numbers: computed from the site's own data ---------------- */
  function stats() {
    const list = (typeof listings !== "undefined" && Array.isArray(listings)) ? listings : [];
    const real = list.filter((l) => !l.demo);
    const sale = real.filter((l) => l.deal !== "rent" && l.inst);
    const monthly = sale.map((l) => MONTHLY(l)).filter((n) => n != null && n > 0);
    const avg = monthly.length ? Math.round(monthly.reduce((a, b) => a + b, 0) / monthly.length) : null;
    const terms = sale.map((l) => Number(l.inst.months) || 0).filter(Boolean);
    const maxTerm = terms.length ? Math.max.apply(null, terms) : 360;
    const govs = (typeof governorates !== "undefined" ? governorates.length : 27);

    if (!real.length) {
      /* nothing published yet: show what the platform itself is, never a made-up figure */
      return { zero: true, cells: [
        { v: String(govs), l: T("محافظة في مصر", "governorates in Egypt") },
        { v: String(Math.round(maxTerm / 12)), l: T("سنة أقصى مدة تقسيط", "years, longest term") },
        { v: "0%", l: T("فوائد على التقسيط", "interest on installments") }
      ], note: T("الإعلانات اللي تحت أمثلة للعرض. أول ما تنزل إعلانات حقيقية الأرقام دي بتتحسب لوحدها.",
                 "The listings below are samples. As soon as real listings are published, these numbers update themselves.") };
    }
    return { zero: false, cells: [
      { v: NUM(real.length), l: T("عقار منشور", "properties listed") },
      { v: String(govs), l: T("محافظة مغطاة", "governorates covered") },
      { v: avg != null ? NUM(avg) : "—", l: T("متوسط القسط الشهري", "average monthly installment"), small: avg != null ? T("جنيه", "EGP") : "" },
      { v: String(Math.round(maxTerm / 12)), l: T("سنة أقصى مدة تقسيط", "years, longest term") }
    ], note: T("الأرقام دي محسوبة من الإعلانات المنشورة على الموقع، مش أرقام دعاية.", "These figures are computed from the listings published on the site, not marketing numbers.") };
  }

  /* ---------------- the card: the installment is on the card, not hidden ---------------- */
  function card(l) {
    const mo = MONTHLY(l);
    const p = PRICE(l);
    const specs = [
      l.size ? `<span><b class="n">${NUM(l.size)}</b> ${T("م²", "m²")}</span>` : "",
      l.rooms ? `<span><b class="n">${l.rooms}</b> ${T("غرف", "rooms")}</span>` : "",
      l.floor != null ? `<span>${l.floor === 0 ? T("أرضي", "Ground") : T("دور ", "Floor ") + `<b class="n">${l.floor}</b>`}</span>` : ""
    ].filter(Boolean).join("");
    const tags = [
      l.featured ? `<span class="v3tag gold">★ ${T("مميز", "Featured")}</span>` : "",
      l.demo ? `<span class="v3tag">${T("مثال", "Sample")}</span>` : "",
      l.deal === "rent" ? `<span class="v3tag">${T("للايجار", "For rent")}</span>` : ""
    ].filter(Boolean).join("");
    const inst = l.deal === "rent"
      ? `<div class="v3inst"><span class="k">${T("الإيجار الشهري", "Monthly rent")}</span><span class="v n">${NUM(l.price)}<small>${T("جنيه", "EGP")}</small></span></div>`
      : (mo != null
        ? `<div class="v3inst"><span class="k">${T("القسط الشهري", "Monthly installment")}</span><span class="v n">${NUM(mo)}<small>${T("جنيه / شهر", "EGP / mo")}</small></span></div>`
        : `<div class="v3inst"><span class="k">${T("الدفع", "Payment")}</span><span class="v">${T("كاش", "Cash")}</span></div>`);
    const price = l.deal === "rent"
      ? `<b class="n">${NUM(l.price)}</b><span>${T("جنيه / شهر", "EGP / month")}</span>`
      : `${l.discount ? `<s class="n">${NUM(l.price)}</s>` : ""}<b class="n">${NUM(p)}</b><span>${T("جنيه", "EGP")}</span>`;
    return `<article class="v3c">
      <div class="v3m">
        ${hasPhoto(l) ? `<img src="${E(l.photos[0].src)}" alt="${E(T(l.titleAr || "", l.titleEn || l.titleAr || ""))}" loading="lazy" decoding="async" onerror="this.style.display='none'">`
          : `<div class="v3ph">${I.house}<b class="n">${NUM(p)} ${T("جنيه", "EGP")}</b><span>${E(CITY(l))}</span></div>`}
        <div class="v3tags">${tags}</div>
      </div>
      <div class="v3b">
        <div class="v3loc">${I.pin}<span>${E(CITY(l))}${l.gov ? " · " + E(GOV(l.gov)) : ""}</span></div>
        <h3>${E(T(l.titleAr || "", l.titleEn || l.titleAr || ""))}</h3>
        <div class="v3price">${price}</div>
        ${inst}
        <div class="v3specs">${specs}</div>
        <div class="v3acts">
          <a class="calc" href="#/${E(l.id)}" data-calc="${E(l.id)}">${I.calc}<span>${T("احسب القسط", "Work out the installment")}</span></a>
          <a class="wa" href="${wa(T("السلام عليكم، شفت " + (l.titleAr || "") + " على قسطها وعايز أعرف أكتر.", "Hello, I saw " + (l.titleEn || l.titleAr || "") + " on Qastha and would like to know more."))}" target="_blank" rel="noopener" aria-label="${T("كلّم على واتساب", "Message on WhatsApp")}">${I.wa}</a>
        </div>
      </div>
    </article>`;
  }

  /* ---------------- plain-language search (kept in step with the site's filters) ---------------- */
  const AR_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9", "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9" };
  const norm = (s) => String(s || "").replace(/[٠-٩۰-۹]/g, (d) => AR_DIGITS[d] || d).toLowerCase();
  const CAP = /(تحت|لحد|لحدّ|اقل|أقل|حدود|لحد|max|under|below|up to|less than|budget)/;
  const FLOOR = /(فوق|اكتر|أكتر|اكثر|أكثر|من|above|over|from|more than|starting)/;

  function parseWords(q) {
    const s = " " + norm(q).replace(/[,٬]/g, "").replace(/\s+/g, " ") + " ";
    const out = {};
    if (/(ايجار|إيجار|للايجار|rent)/.test(s)) out.deal = "rent";
    else if (/(بيع|للبيع|sale|buy)/.test(s)) out.deal = "sale";

    const TYPES = [["شقة", ["شقة", "شقق", "apartment", "flat"]], ["فيلا", ["فيلا", "فيلل", "villa"]],
      ["أرض", ["ارض", "أرض", "land", "plot"]], ["محلات", ["محل", "محلات", "shop", "store"]],
      ["شاليه", ["شاليه", "chalet"]], ["مبنى", ["مبنى", "عمارة", "building"]], ["قصور", ["قصر", "palace"]],
      ["فنادق", ["فندق", "hotel"]]];
    for (let i = 0; i < TYPES.length; i++) {
      if (TYPES[i][1].some((w) => s.indexOf(" " + w) >= 0 || s.indexOf(w + " ") >= 0)) { out.type = TYPES[i][0]; break; }
    }

    /* place: a city name wins over a governorate name */
    const cityTable = (typeof CITY_EN === "object" && CITY_EN) ? Object.keys(CITY_EN) : [];
    const govTable = (typeof allGovs !== "undefined" ? allGovs : []);
    const hit = (name) => {
      const n = norm(name).trim();
      if (!n) return false;
      return s.indexOf(" " + n + " ") >= 0 || s.indexOf(" " + n) >= 0 || s.indexOf(n + " ") >= 0;
    };
    for (let i = 0; i < cityTable.length; i++) {
      if (hit(cityTable[i])) { out.city = cityTable[i]; break; }
    }
    for (let i = 0; i < govTable.length; i++) {
      if (hit(govTable[i][0]) || hit(govTable[i][1])) { out.gov = govTable[i][0]; break; }
    }
    if (out.city && typeof cityList === "function") {
      const g = govTable.filter((g) => cityList(g[0]).indexOf(out.city) >= 0)[0];
      if (g) out.gov = g[0];
    }

    /* numbers, with their unit and their direction */
    const re = /(\d+(?:\.\d+)?)\s*(مليون|الف|ألف|k|m|million|thousand|متر|م2|m2|غرف|غرفة|rooms?|bedrooms?)?/g;
    let m;
    while ((m = re.exec(s))) {
      let v = parseFloat(m[1]);
      const unit = (m[2] || "").trim();
      const before = s.slice(Math.max(0, m.index - 26), m.index);
      if (/مليون|million/.test(unit)) v *= 1e6;
      else if (/الف|ألف|thousand|k/.test(unit)) v *= 1e3;
      else if (/^(m|م)$/.test(unit) && v < 1000) v *= 1e6;
      if (/متر|م2|m2/.test(unit)) { out.aTarget = String(Math.round(v)); continue; }
      if (/غرف|غرفة|rooms?|bedrooms?/.test(unit)) { out.rooms = String(Math.min(5, Math.max(1, Math.round(v)))); continue; }
      if (v < 1000 && !/مليون|million|الف|ألف|k/.test(unit)) continue; /* 3 غرف, 120 متر etc. */
      const cap = CAP.test(before), floor = !cap && FLOOR.test(before);
      if (/قسط|شهري|monthly|installment/.test(before)) { if (cap) out.mMax = String(v); else if (floor) out.mMin = String(v); else out.mMax = String(v); }
      else if (/مقدم|down/.test(before)) { if (floor) out.dMin = String(v); else out.dMax = String(v); }
      else { if (floor) out.pMin = String(v); else out.pMax = String(v); }
    }
    return out;
  }

  /* the site's own parser wins when the published build has one */
  function searchFilters(q) {
    try {
      if (typeof parseSearch === "function") {
        const r = parseSearch(q);
        const obj = r && r.filters ? r.filters : r;
        if (obj && typeof obj === "object") {
          const keep = {};
          Object.keys(obj).forEach((k) => { if (k in F02) keep[k] = obj[k]; });
          if (Object.keys(keep).length) return keep;
        }
      }
    } catch (e) {}
    return parseWords(q);
  }

  function runSearch(q, fromListings) {
    const f = searchFilters(q);
    try { F = Object.assign({}, F02, f); } catch (e) {}
    if (typeof listings !== "undefined" && Array.isArray(listings) && !listings.length) { /* nothing to filter */ }
    if (location.hash === "#/listings") { if (typeof render === "function") render(true); }
    else location.hash = "#/listings";
    return f;
  }

  /* ---------------- sections ---------------- */
  function heroHTML(st) {
    return `<section class="v3h">
      <div class="v3h-in">
        <div class="v3h-media">
          <img src="assets/demo/building-hero.jpg" alt="${T('عمارة سكنية جديدة', 'A new residential building')}" width="1100" height="620" fetchpriority="high" decoding="async">
          <span class="cap">${T("عمارة سكنية · المحلة الكبرى", "Residential building · El-Mahalla El-Kubra")}</span>
        </div>
        <div class="v3h-copy">
          <span class="eyebrow"><i></i>${T("قسطها · عقارات بالتقسيط في محافظات مصر", "Qastha · properties in installments, all over Egypt")}</span>
          <h1>${T("اعرف قسط بيتك", "Know your installment")}<em>${T("قبل ما تكلم حد", "before you call anyone")}</em></h1>
          <p class="lede">${T("اكتب اللي بتدور عليه بالكلام العادي، والموقع يفهمه ويوريك العقارات اللي على قدك، ومع كل إعلان السعر والمقدم والقسط الشهري وحاسبة تظبطها بنفسك.",
                     "Type what you are looking for in plain words. Qastha understands it and shows the properties that fit, with the price, the down payment and the monthly installment on every listing, plus a calculator you can adjust yourself.")}</p>
          <form class="search" id="v3HeroForm" role="search">
            <div class="box">${I.search}
              <input id="v3HeroQ" type="search" autocomplete="off" enterkeyhint="search"
                placeholder="${T("اكتب طلبك بالكلام", "Type your request in plain words")}"
                aria-label="${T("ابحث بالكلام", "Search in plain words")}">
            </div>
            <button class="go" type="submit">${T("ابحث", "Search")}</button>
          </form>
          <div class="cta">
            <a class="btn btn-p" href="#/listings">${T("شوف كل العقارات", "Browse properties")}</a>
            <a class="btn btn-g" href="#/add">${T("أضف عقارك مجانًا", "List your property free")}</a>
          </div>
        </div>
      </div>
      <div class="stats${st.cells.length === 3 ? " three" : ""}">
        ${st.cells.map((c) => `<div class="stat"><b>${E(c.v)}${c.small ? `<small>${E(c.small)}</small>` : ""}</b><span>${E(c.l)}</span></div>`).join("")}
        <div class="stats-note">${E(st.note)}</div>
      </div>
    </section>`;
  }

  function propsHTML(list) {
    const govs = [];
    list.forEach((l) => { if (l.gov && govs.indexOf(l.gov) < 0) govs.push(l.gov); });
    const chips = govs.length > 1
      ? `<div class="chips" id="v3Gov"><button type="button" class="chip on" data-gov="">${T("كل المحافظات", "All governorates")}</button>${govs.map((g) => `<button type="button" class="chip" data-gov="${E(g)}">${E(GOV(g))}</button>`).join("")}</div>`
      : "";
    const grid = list.length
      ? `<div class="grid" id="v3Grid">${list.map((l) => `<div data-gov="${E(l.gov || "")}">${card(l)}</div>`).join("")}</div>`
      : `<div class="empty"><b>${T("الموقع لسه بيبدأ", "The site is just starting")}</b>
          <p>${T("مفيش عقارات منشورة دلوقتي. لو عندك شقة أو محل، انشره في دقيقة وهيكون أول حاجة الناس تشوفها.", "Nothing is published yet. If you own a flat or a shop, list it in a minute and it will be the first thing buyers see.")}</p>
          <a class="btn btn-p" href="#/add">${T("أضف عقارك", "Add your property")}</a></div>`;
    return `<section class="sec" id="properties"><div class="w">
      <div class="sec-h">
        <div><span class="k">${T("العقارات", "Properties")}</span><h2>${T("معروض دلوقتي", "On the market now")}</h2>
        <p class="sub">${T("كل عقار بكارت واحد: السعر، المقدم، والقسط الشهري — قبل أي مكالمة.", "Every property in one card: price, down payment and monthly installment, before any call.")}</p></div>
        <a class="more" href="#/listings">${T("كل العقارات ←", "All properties →")}</a>
      </div>
      ${chips}
      ${grid}
      ${list.length ? `<div class="more-row"><a class="btn btn-g" href="#/listings">${T("شوف كل العقارات", "See every property")}</a></div>` : ""}
    </div></section>`;
  }

  function searchHTML() {
    const govOpts = (typeof allGovs !== "undefined" ? allGovs : []).map((g) => `<option value="${E(g[0])}">${E(T(g[0], g[1]))}</option>`).join("");
    const typeOpts = (typeof types !== "undefined" ? types : []).map((x) => `<option value="${E(x.v)}">${E(T(x.v, x.en))}</option>`).join("");
    return `<section class="sec" id="search"><div class="w">
      <div class="sec-h"><div><span class="k">${T("البحث", "Search")}</span><h2>${T("ابحث بالطريقة اللي تريحك", "Search the way you like")}</h2></div></div>
      <div class="duo">
        <div class="panel">
          <h3>${T("اكتب بالكلام", "Type in plain words")}</h3>
          <p class="hint">${T("مش لازم تعرف تفلتر. اكتب طلبك زي ما هتقوله لصاحب المكتب: النوع، المكان، المساحة، والقسط اللي تقدر عليه.", "You do not need to know how to filter. Write it the way you would say it to an agent: type, place, size and the installment you can pay.")}</p>
          <form class="search" id="v3SecForm" role="search">
            <div class="box">${I.search}
              <input id="v3SecQ" type="search" autocomplete="off" enterkeyhint="search" placeholder="${T("اكتب طلبك بالكلام", "Type your request in plain words")}" aria-label="${T("ابحث بالكلام", "Search in plain words")}">
            </div>
            <button class="go" type="submit">${T("ابحث", "Search")}</button>
          </form>
          <ul>
            <li>${I.check}<span>${T("بيفهم العربي والإنجليزي، والأرقام العربية (١٤٠ = 140).", "Understands Arabic and English, and Arabic-Indic digits (١٤٠ = 140).")}</span></li>
            <li>${I.check}<span>${T("بيفهم الاتجاه: «لحد ١٥ ألف» سقف، و«فوق ١٥ ألف» أرضية.", "Understands direction: “up to 15k” is a cap, “over 15k” is a floor.")}</span></li>
            <li>${I.check}<span>${T("وبيوريك إيه اللي فهمه من كلامك، تقدر تعدله في الفلاتر.", "It shows what it understood, and you can adjust it in the filters.")}</span></li>
          </ul>
        </div>
        <div class="panel">
          <h3>${T("أو فلتر بالتفصيل", "Or filter in detail")}</h3>
          <p class="hint">${T("اختار المحافظة والنوع والميزانية، وهنوريك العقارات المطابقة على طول.", "Pick the governorate, the type and the budget, and matching properties appear straight away.")}</p>
          <form class="fields" id="v3FilterForm">
            <label>${T("المحافظة", "Governorate")}<select id="v3GovSel"><option value="all">${T("كل المحافظات", "All governorates")}</option>${govOpts}</select></label>
            <label>${T("النوع", "Type")}<select id="v3TypeSel"><option value="all">${T("كل الأنواع", "All types")}</option>${typeOpts}</select></label>
            <label>${T("أقصى ميزانية (جنيه)", "Max budget (EGP)")}<input id="v3Budget" type="number" inputmode="numeric" min="0" placeholder="0"></label>
            <label>${T("أقصى قسط شهري (جنيه)", "Max monthly installment (EGP)")}<input id="v3Monthly" type="number" inputmode="numeric" min="0" placeholder="0"></label>
            <div style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn-p" type="submit" style="flex:1 1 160px">${T("شوف النتايج", "Show results")}</button>
              <a class="btn btn-g" href="#/request" style="flex:1 1 160px">${T("مش لاقيه؟ اطلبه", "Not there? Request it")}</a>
            </div>
          </form>
        </div>
      </div>
    </div></section>`;
  }

  function calcHTML() {
    const list = (typeof listings !== "undefined" && Array.isArray(listings)) ? listings.filter((l) => !l.demo && l.deal !== "rent" && l.inst) : [];
    const seed = list[0] || null;
    const price = seed ? Math.round(PRICE(seed)) : 1200000;
    const down = seed ? Number(seed.inst.minDown) || Math.round(price * 0.2) : 300000;
    const months = seed ? Number(seed.inst.months) || 60 : 60;
    const mon = [12, 24, 36, 48, 60, 84, 120];
    return `<section class="sec" id="calc"><div class="w">
      <div class="sec-h"><div><span class="k">${T("الحاسبة", "Calculator")}</span><h2>${T("احسب القسط بنفسك", "Work out the installment yourself")}</h2>
      <p class="sub">${T("حط سعر العقار والمقدم والمدة، وشوف القسط الشهري على طول. الحساب على السعر المعلن، من غير فوائد.", "Put the price, the down payment and the term, and see the monthly installment straight away. Calculated on the listed price, with no interest.")}</p></div>
      <a class="more" href="#/listings">${T("شوف الحاسبة على أي إعلان ←", "See it on any listing →")}</a></div>
      <div class="calcbox">
        <div class="calc-in">
          <div class="row"><label for="v3cPrice">${T("سعر العقار (جنيه)", "Property price (EGP)")}</label>
            <div class="inp"><input id="v3cPrice" type="number" inputmode="numeric" min="0" value="${price}"><span>${T("جنيه", "EGP")}</span></div></div>
          <div class="row"><label for="v3cDown">${T("المقدم (جنيه)", "Down payment (EGP)")}</label>
            <div class="inp"><input id="v3cDown" type="number" inputmode="numeric" min="0" value="${down}"><span>${T("جنيه", "EGP")}</span></div></div>
          <div class="row"><label for="v3cMonths">${T("المدة (شهور)", "Term (months)")}</label>
            <div class="inp"><input id="v3cMonths" type="number" inputmode="numeric" min="1" max="360" value="${months}"><span>${T("شهر", "months")}</span></div>
            <div class="quick" id="v3cQuick">${mon.map((m) => `<button type="button" data-m="${m}" class="${m === months ? "on" : ""}">${m}</button>`).join("")}</div></div>
        </div>
        <div class="calc-out">
          <span class="k">${T("القسط الشهري", "Monthly installment")}</span>
          <div class="big"><span class="n" id="v3cOut">—</span><small>${T("جنيه / شهر", "EGP / month")}</small></div>
          <div class="lines">
            <div class="line"><span>${T("السعر", "Price")}</span><b class="n" id="v3cPriceOut">—</b></div>
            <div class="line"><span>${T("المقدم", "Down payment")}</span><b class="n" id="v3cDownOut">—</b></div>
            <div class="line"><span>${T("الباقي على الأقساط", "Financed balance")}</span><b class="n" id="v3cBalOut">—</b></div>
            <div class="line"><span>${T("إجمالي المدفوع", "Total paid")}</span><b class="n" id="v3cTotOut">—</b></div>
          </div>
          <p class="note">${T("الأرقام دي حسابك إنت، مش عرض من البائع. الاتفاق النهائي مع المالك.", "These numbers are your own calculation, not the seller's offer. The final agreement is with the owner.")}</p>
          <a class="btn btn-wa" id="v3cWa" href="${wa()}" target="_blank" rel="noopener">${I.wa}<span>${T("كلّمنا على واتساب", "Message us on WhatsApp")}</span></a>
        </div>
      </div>
    </div></section>`;
  }

  function whyHTML() {
    const items = [
      { ic: I.money, t: T("الأرقام قبل المكالمة", "The numbers before the call"), p: T("السعر والمقدم والقسط الشهري مكتوبين على كل إعلان، من غير ما تسأل حد.", "Price, down payment and monthly installment are on every listing, before you ask anyone.") },
      { ic: I.calc, t: T("حاسبة على كل عقار", "A calculator on every property"), p: T("غيّر المقدم والمدة وشوف القسط بيتحرك إزاي، على السعر المعلن من غير فوائد.", "Change the down payment and the term and watch the installment move, on the listed price with no interest.") },
      { ic: I.shield, t: T("الإعلان بيتراجع قبل ما ينزل", "Every listing is reviewed"), p: T("مفيش إعلان بينزل لوحده، والإعلانات اللي بتتأكد بتاخد علامة «موثّق».", "Nothing goes up unreviewed, and the ones we check carry a verified mark.") },
      { ic: I.chat, t: T("بتتكلم مع حد، مش فورم", "You talk to a person"), p: T("واتساب أو مكالمة من الموقع، وبنرتب معاك معاينة. الاتفاق والأوراق مع المالك.", "WhatsApp or a call from the site, and we arrange a viewing. The agreement and paperwork stay with the owner.") }
    ];
    return `<section class="sec" id="why"><div class="w">
      <div class="sec-h"><div><span class="k">${T("ليه قسطها", "Why Qastha")}</span><h2>${T("ليه تشتري من قسطها", "Why buy through Qastha")}</h2></div></div>
      <div class="why">${items.map((x) => `<article><div class="ic">${x.ic}</div><h3>${x.t}</h3><p>${x.p}</p></article>`).join("")}</div>
    </div></section>`;
  }

  function contactHTML() {
    const tel = "01005891879";
    return `<section class="contact" id="contact"><div class="w"><div class="in">
      <div>
        <h2>${T("عندك عقار للبيع أو للإيجار؟", "Own a property to sell or rent?")}</h2>
        <p>${T("انشره على قسطها في دقيقة، والنشر مجاني لفترة محدودة. بنراجع كل إعلان قبل ما ينزل، وبنوصل المشتري بصاحب العقار على طول.", "List it on Qastha in a minute, free for a limited period. We review every listing before it goes up, and connect the buyer straight to the owner.")}</p>
        <a class="tel" href="tel:${tel}">${T("اتصل بينا:", "Call us:")} <b dir="ltr">${tel}</b></a>
      </div>
      <div class="v3acts">
        <a class="btn btn-wa" href="${wa(T("السلام عليكم، عندي عقار وعايز أنشره على قسطها.", "Hello, I have a property and would like to list it on Qastha."))}" target="_blank" rel="noopener">${I.wa}<span>${T("واتساب", "WhatsApp")}</span></a>
        <a class="btn btn-p" href="#/add">${T("أضف عقارك", "Add your property")}</a>
        <a class="btn btn-g" href="#/brokers">${T("للوسطاء والمكاتب", "For brokers and offices")}</a>
      </div>
    </div></div></section>`;
  }

  /* ---------------- render + bind ---------------- */
  function render() {
    const list = (typeof listings !== "undefined" && Array.isArray(listings)) ? listings.slice() : [];
    const st = stats();
    return `<div class="qx v3">
      ${heroHTML(st)}
      ${propsHTML(list)}
      ${searchHTML()}
      ${calcHTML()}
      ${whyHTML()}
      ${contactHTML()}
      <a class="v3-fab" href="${wa()}" target="_blank" rel="noopener" aria-label="${T("كلّمنا على واتساب", "Message us on WhatsApp")}">${I.wa}</a>
    </div>`;
  }

  function bind() {
    /* the WhatsApp button only appears once the reader has left the hero */
    const fab = document.querySelector(".v3-fab");
    if (fab) {
      const show = () => fab.classList.toggle("show", (window.scrollY || 0) > 520);
      show();
      window.removeEventListener("scroll", window.__v3fab || function(){});
      window.__v3fab = show;
      window.addEventListener("scroll", show, { passive: true });
    }
    /* hero search */
    const hf = document.getElementById("v3HeroForm");
    if (hf) hf.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = (document.getElementById("v3HeroQ") || {}).value || "";
      runSearch(q);
    });
    /* section search */
    const sf = document.getElementById("v3SecForm");
    if (sf) sf.addEventListener("submit", (e) => {
      e.preventDefault();
      runSearch((document.getElementById("v3SecQ") || {}).value || "");
    });

    /* detailed filters */
    const ff = document.getElementById("v3FilterForm");
    if (ff) ff.addEventListener("submit", (e) => {
      e.preventDefault();
      const g = (document.getElementById("v3GovSel") || {}).value || "all";
      const ty = (document.getElementById("v3TypeSel") || {}).value || "all";
      const b = (document.getElementById("v3Budget") || {}).value || "";
      const mo = (document.getElementById("v3Monthly") || {}).value || "";
      try {
        F = Object.assign({}, F02, {
          gov: g, type: ty,
          city: "all",
          pMax: b ? String(Math.round(Number(b))) : "",
          mMax: mo ? String(Math.round(Number(mo))) : ""
        });
      } catch (err) {}
      if (location.hash === "#/listings") { if (typeof render === "function") render(true); }
      else location.hash = "#/listings";
    });

    /* governorate chips: one tap, no reload */
    const chips = document.getElementById("v3Gov");
    if (chips) chips.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === b));
      const g = b.getAttribute("data-gov") || "";
      document.querySelectorAll("#v3Grid > [data-gov]").forEach((c) => {
        c.style.display = (!g || c.getAttribute("data-gov") === g) ? "" : "none";
      });
    });

    /* "work out the installment" on a card: open the listing, land on its calculator */
    document.querySelectorAll("[data-calc]").forEach((a) => a.addEventListener("click", () => {
      const id = a.getAttribute("data-calc");
      let tries = 0;
      const jump = () => {
        const el = document.getElementById("calc");
        if (el && location.hash === "#/" + id) { el.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
        if (tries++ < 12) setTimeout(jump, 120);
      };
      setTimeout(jump, 160);
    }));

    /* calculator */
    const p = document.getElementById("v3cPrice"), d = document.getElementById("v3cDown"), m = document.getElementById("v3cMonths");
    const out = document.getElementById("v3cOut");
    if (p && d && m && out) {
      const nf = (x) => NUM(Math.max(0, Math.round(Number(x) || 0)));
      const paint = () => {
        const P = Math.max(0, Number(p.value) || 0);
        const D = Math.min(P, Math.max(0, Number(d.value) || 0));
        const M = Math.max(1, Math.round(Number(m.value) || 1));
        const bal = Math.max(0, P - D);
        const mo = Math.round(bal / M);
        out.textContent = nf(mo);
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = nf(v) + " " + T("جنيه", "EGP"); };
        set("v3cPriceOut", P); set("v3cDownOut", D); set("v3cBalOut", bal); set("v3cTotOut", D + mo * M);
        if (D + mo * M !== P) { const te = document.getElementById("v3cTotOut"); if (te) te.textContent = "\u2248 " + nf(D + mo * M) + " " + T("\u062c\u0646\u064a\u0647", "EGP"); }
        const q = document.getElementById("v3cQuick");
        if (q) q.querySelectorAll("button").forEach((b) => b.classList.toggle("on", Number(b.getAttribute("data-m")) === M));
        const w = document.getElementById("v3cWa");
        if (w) w.href = wa(T("السلام عليكم، حاسب على قسطها: سعر " + nf(P) + "، مقدم " + nf(D) + "، " + M + " شهر، القسط " + nf(mo) + " جنيه. عايز أعرف أكتر.",
          "Hello, I used the Qastha calculator: price " + nf(P) + ", down " + nf(D) + ", " + M + " months, installment " + nf(mo) + ". I would like to know more."));
      };
      [p, d, m].forEach((el) => el.addEventListener("input", paint));
      const q = document.getElementById("v3cQuick");
      if (q) q.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        m.value = b.getAttribute("data-m"); paint();
      });
      paint();
    }
  }

  /* ---------------- take over the home route, after every other layer ---------------- */
  window.QasthaHome3 = { render: render, bind: bind, parseWords: parseWords };
  function claim() {
    window.homeHTML = render;
    window.bindHome = bind;
    try { if (typeof ROUTES === "object") { ROUTES[""] = render; ROUTES["home"] = render; } } catch (e) {}
  }
  claim();
  window.addEventListener("hashchange", claim);
  document.addEventListener("DOMContentLoaded", claim);
  setTimeout(function () {
    claim();
    const app = document.getElementById("app");
    const isHome = location.hash === "" || location.hash === "#/" || location.hash === "#/home";
    if (app && isHome && !app.querySelector(".v3") && typeof window.render === "function") {
      try { window.render(true); } catch (e) {}
    }
  }, 30);
})();
