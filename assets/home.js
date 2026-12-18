/* ==========================================================================
   Qastha — home page and listing page, one implementation.
   Presentation only. It never writes to the database.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- small helpers ---------- */
  const T = (ar, en) => (typeof t === "function" ? t(ar, en) : ar);
  const E = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const NUM = (n) => (typeof fmt === "function" ? fmt(n) : Math.round(Number(n) || 0).toLocaleString("en-US"));
  const PRICE = (l) => (typeof ep === "function" ? ep(l) : l.price);
  const MONTHLY = (l) => (l && l.inst && typeof monthlyAt === "function" ? monthlyAt(l, l.inst.minDown) : null);
  const CITY = (l) => (typeof cityName === "function" ? cityName(l) : (l.city || ""));
  const GOV = (g) => (typeof govName === "function" ? govName(g) : (g || ""));
  const TITLE = (l) => T(l.titleAr || "", l.titleEn || l.titleAr || "");
  const PIN = (typeof IC !== "undefined" && IC.pin) ? IC.pin
    : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>';
  const GLYPH = '<svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 42V15l15-6 15 6v27"/><path d="M19 42V31h10v11"/><path d="M17 21h4M27 21h4M17 27h4M27 27h4"/></svg>';

  /* ---------- one place to change the contact number ---------- */
  const CONTACT = { local: "01005891879", intl: "201005891879" };
  window.QAS_CONTACT = CONTACT;
  const PRETTY = CONTACT.local.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3");
  const waHref = (msg) => "https://wa.me/" + CONTACT.intl + "?text=" + encodeURIComponent(
    msg || T("السلام عليكم، عايز أستفسر عن عقار على قسطها.", "Hello, I would like to ask about a property on Qastha."));
  const telHref = "tel:" + CONTACT.local;
  const msgFor = (l) => T(
    "السلام عليكم، شفت " + (l.titleAr || "") + " على قسطها وعايز أعرف أكتر. كود الإعلان: " + String(l.id).toUpperCase(),
    "Hello, I saw " + (l.titleEn || l.titleAr || "") + " on Qastha and would like to know more. Listing code: " + String(l.id).toUpperCase());
  const WA_IC = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.9c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.1-.3-.3-.3-.5-.3h-.5c-.2 0-.5.1-.7.4-.3.3-.8.9-.8 1.9s.7 2 1 2.2a8.4 8.4 0 0 0 3.5 3c1.6.6 2 .5 2.4.4.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1Z"/></svg>';
  const TEL_IC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>';
  const contactRow = (l, cls) => `<div class="${cls || "cact"}">
      <a class="cact-wa" href="${waHref(msgFor(l))}" target="_blank" rel="noopener">${WA_IC}<span>${T("كلّمني", "WhatsApp")}</span></a>
      <a class="cact-tel" href="${telHref}" aria-label="${T("اتصال", "Call")} ${PRETTY}">${TEL_IC}<span class="n" dir="ltr">${PRETTY}</span></a>
    </div>`;

  const hasPhoto = (l) => !!(l && l.photos && l.photos.length && l.photos[0] && l.photos[0].src
    && !/icon-512|placeholder/i.test(l.photos[0].src));

  /* the neutral placeholder: a listing without a photo still shows its place and price */
  const placeholder = (l) => `<div class="ph">
    ${GLYPH}
    <span>${E(CITY(l))}${l && l.gov ? " · " + E(GOV(l.gov)) : ""}</span>
    <b><span class="n">${NUM(PRICE(l))}</span> ${T("جنيه", "EGP")}</b>
    <em>${T("من غير صور لسه", "No photos yet")}</em>
  </div>`;

  /* ---------- the listing card ---------- */
  function card(l) {
    const mo = MONTHLY(l);
    const specs = [
      l.size ? `<span><b class="n">${NUM(l.size)}</b> ${T("م²", "m²")}</span>` : "",
      l.rooms ? `<span><b class="n">${l.rooms}</b> ${T("غرف", "rooms")}</span>` : "",
      l.floor != null ? `<span>${l.floor === 0 ? T("أرضي", "Ground") : T("دور ", "Floor ") + `<b class="n">${l.floor}</b>`}</span>` : ""
    ].filter(Boolean).join("<i></i>");
    const badge = l.featured ? `<span class="tag">★ ${T("مميز", "Featured")}</span>`
      : (l.demo ? `<span class="tag">${T("مثال", "Sample")}</span>` : "");
    return `<div class="cw"><a class="card" href="#/${E(l.id)}" data-g="${E(l.gov || "")}">
      <div class="cm">
        ${placeholder(l).replace(/^<div class="ph"/, hasPhoto(l) ? '<div class="ph" hidden' : '<div class="ph"')}
        ${hasPhoto(l) ? `<img src="${E(l.photos[0].src)}" alt="${E(TITLE(l))}" loading="lazy" decoding="async" onerror="this.style.display='none';var q=this.previousElementSibling;if(q)q.hidden=false;">` : ""}
        ${badge}
      </div>
      <div class="cb">
        <div class="loc">${PIN}<span>${E(CITY(l))}${l.gov ? " · " + E(GOV(l.gov)) : ""}</span></div>
        <h3 class="ct">${E(TITLE(l))}</h3>
        <div class="cp"><b class="n">${NUM(PRICE(l))}</b><span>${T("جنيه", "EGP")}</span></div>
        <div class="ci">
          <span class="l">${l.deal === "rent" ? T("الإيجار", "Rent") : (mo != null ? T("القسط الشهري", "Monthly") : T("الدفع", "Payment"))}</span>
          <span class="v">${l.deal === "rent" ? T("شهري", "monthly") : (mo != null ? `<span class="n">${NUM(mo)}</span><small>${T("جنيه / شهر", "EGP / mo")}</small>` : T("كاش", "Cash"))}</span>
        </div>
        <div class="cs">${specs}</div>
      </div>
    </a>${contactRow(l)}</div>`;
  }


  /* ---------- install: the app on the home screen ---------- */
  let BIP = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); BIP = e;
    const b = document.querySelector("[data-install-btn]");
    if (b) b.removeAttribute("disabled");
  });
  function standalone() {
    try { return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; }
  }
  function installBlock() {
    if (standalone()) return "";
    return `<div class="instrow">
      <button type="button" class="inst-btn" data-install-btn><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></svg><span>${T("ثبّت قسطها", "Install Qastha")}</span></button>
      <span class="inst-how" hidden data-install-how>${T("من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية».", "From the browser menu choose “Add to Home screen”.")}</span>
    </div>`;
  }
  document.addEventListener("click", function (e) {
    const b = e.target && e.target.closest ? e.target.closest("[data-install-btn]") : null;
    if (!b) return;
    if (BIP) { BIP.prompt(); BIP = null; return; }
    const how = document.querySelector("[data-install-how]");
    if (how) how.hidden = false;
  });

  /* ---------- home ---------- */
  function heroBlock(l, total) {
    if (!l) {
      return `<section class="hero"><div class="hero-in"><div class="hero-empty">
        <span class="eyebrow"><i></i>${T("قسطها", "Qastha")}</span>
        <h2>${T("عقارات بالتقسيط، وأرقامها مكتوبة قبل أي مكالمة.", "Properties in installments, with the numbers written before any call.")}</h2>
        <p>${T("لسه مفيش عقارات منشورة. لو عندك شقة أو محل، انشره في دقيقة.", "Nothing is published yet. If you own a flat or a shop, list it in a minute.")}</p>
        <div class="hero-cta"><a class="btn-main" href="#/add">${T("أضف عقارك", "Add your property")}</a></div>
      </div></div></section>`;
    }
    const mo = MONTHLY(l);
    const p = PRICE(l);
    const meta = [
      l.inst ? `${T("مقدم من", "down from")} <b class="n">${NUM(l.inst.minDown)}</b>` : "",
      l.inst ? `<b class="n">${l.inst.months}</b> ${T("شهر", "months")}` : "",
      l.size ? `<b class="n">${NUM(l.size)}</b> ${T("م²", "m²")}` : "",
      l.rooms ? `<b class="n">${l.rooms}</b> ${T("غرف", "rooms")}` : ""
    ].filter(Boolean).join("<i></i>");
    const src = hasPhoto(l) ? l.photos[0].src : (typeof photo0 === "function" ? photo0(l).src : "hero.jpg");
    return `<section class="hero">
      <div class="hero-media">
        <img src="${E(src)}" alt="${E(TITLE(l))}" fetchpriority="high" decoding="async" onerror="this.style.display='none'">
      </div>
      <div class="hero-panel">
        <span class="eyebrow"><i></i>${l.deal === "rent" ? T("للايجار", "For rent") : T("للبيع", "For sale")} · ${E(CITY(l))}${l.demo ? " · " + T("مثال توضيحي", "Sample") : ""}</span>
        <h2>${E(TITLE(l))}</h2>
        <div class="hero-money">
          <span class="k">${mo != null ? T("السعر الإجمالي", "Total price") : T("السعر", "Price")}</span>
          <div class="v"><b class="n">${NUM(p)}</b><span>${T("جنيه", "EGP")}</span></div>
          ${mo != null ? `<div class="hero-inst"><em></em>${T("قسط", "Installment")} <b class="n">${NUM(mo)}</b> ${T("جنيه شهرياً", "EGP a month")}</div>` : ""}
        </div>
        <div class="hero-cta">
          <a class="btn-main" href="#/${E(l.id)}">${T("شوف العقار", "See the property")}</a>
        </div>
        <div class="hero-meta">${meta}</div>
        <a class="hero-more" href="#/listings">${T("كل العقارات ←", "All properties →")}</a>
      </div>
    </section>`;
  }

  function bandBlock() {
    return `<div class="band"><div class="band-in">
      <div><b>${T("الأرقام قبل المكالمة", "The numbers first")}</b><span>${T("السعر والمقدم والقسط الشهري مكتوبين على كل عقار.", "Price, down payment and monthly installment on every listing.")}</span></div>
      <div><b>${T("القسط على كل حاجة", "Installments on everything")}</b><span>${T("الشقة والمحل والأرض، والقسط محسوب على السعر المعلن.", "Flats, shops and land, calculated on the listed price.")}</span></div>
      <div><b>${T("الاتفاق مع المالك", "Agreed with the owner")}</b><span>${T("إحنا بنعرض ونوصّل، والاتفاق النهائي والأوراق مع المالك.", "We list and connect. The final agreement and paperwork are with the owner.")}</span></div>
    </div></div>`;
  }

  function emptyBlock() {
    return `<div class="hero-empty" style="padding:26px 0 10px">
      <h1 style="font-family:var(--fd);font-size:26px">${T("الموقع لسه بيبدأ", "The site is just starting")}</h1>
      <p style="margin-top:8px;font-size:14px;color:var(--ink2)">${T("مفيش عقارات منشورة دلوقتي. لو عندك عقار، انشره وهيكون أول حاجة الناس تشوفها.", "No properties are published yet. If you own one, list it and it will be the first thing buyers see.")}</p>
      <div class="hero-cta"><a class="btn-main" href="#/add">${T("أضف عقارك", "Add your property")}</a></div>
    </div>`;
  }

  function render() {
    const list = (typeof listings !== "undefined" && Array.isArray(listings)) ? listings : [];
    const feat = list.find((x) => x.featured && hasPhoto(x)) || list.find(hasPhoto) || list[0] || null;
    const govs = [];
    list.forEach((l) => { if (l.gov && govs.indexOf(l.gov) < 0) govs.push(l.gov); });
    const chips = govs.length > 1
      ? `<div class="chips" id="qgov">
          <button type="button" class="chip on" data-qgov="">${T("كل المحافظات", "All governorates")}</button>
          ${govs.map((g) => `<button type="button" class="chip" data-qgov="${E(g)}">${E(GOV(g))}</button>`).join("")}
        </div>` : "";
    const lead = `<div class="qlead"><h1>${T("شوف البيت اللي", "See the home")} <span class="qg">${T("قسطه على قدك", "your payment can reach")}</span></h1></div>`;
    return `<div class="qx">
      ${lead}
      ${heroBlock(feat, list.length)}
      <section class="sec"><div class="sec-in">
        <div class="sec-h">
          <h2>${T("معروض دلوقتي", "Available now")}</h2>
          <a class="more" href="#/listings">${T("كل العقارات ←", "All properties →")}</a>
        </div>
        ${list.length ? chips + `<div class="grid" id="qgrid">${list.map(card).join("")}</div>` : emptyBlock()}
      </div></section>
      ${bandBlock()}
    </div>`;
  }

  /* governorate filter: one tap, no page reload */
  document.addEventListener("click", function (e) {
    const b = e.target && e.target.closest ? e.target.closest("[data-qgov]") : null;
    if (!b) return;
    const wrap = b.parentNode;
    if (wrap) Array.prototype.forEach.call(wrap.querySelectorAll("[data-qgov]"), (x) => x.classList.toggle("on", x === b));
    const g = b.getAttribute("data-qgov") || "";
    Array.prototype.forEach.call(document.querySelectorAll("#qgrid .card"), (c) => {
      c.style.display = (!g || c.getAttribute("data-g") === g) ? "" : "none";
    });
  });

  /* ---------- listing page ---------- */
  function moneyBlock(l) {
    const p = PRICE(l);
    const mo = MONTHLY(l);
    const per = (typeof pricePerM2 === "function") ? pricePerM2(l) : null;
    const row = (k, v) => `<div class="mrow"><span class="k">${k}</span><span class="v">${v}</span></div>`;
    const egp = (n) => `<span class="n">${NUM(n)}</span><small>${T("جنيه", "EGP")}</small>`;
    const rows = [];
    if (l.deal === "rent") {
      rows.push(row(T("الإيجار الشهري", "Monthly rent"), egp(p)));
      if (l.size) rows.push(row(T("سعر المتر", "Price / m²"), egp(p / l.size)));
    } else {
      rows.push(row(T("السعر الإجمالي", "Total price"), egp(p)));
      if (l.inst) rows.push(row(T("المقدم من", "Down payment from"), egp(l.inst.minDown)));
      if (l.inst) rows.push(row(T("المدة", "Duration"), `<span class="n">${l.inst.months}</span><small>${T("شهر", "months")}</small>`));
      if (per) rows.push(row(T("سعر المتر", "Price / m²"), egp(per)));
      if (l.discount) rows.push(row(T("قبل الخصم", "Before discount"), egp(l.price)));
    }
    rows.push(row(T("كود الإعلان", "Listing code"), `<span dir="ltr">${E(String(l.id).toUpperCase())}</span>`));
    const top = mo != null
      ? `<div class="money-top"><span class="k">${T("القسط الشهري", "Monthly installment")}</span>
           <span class="v"><span class="n">${NUM(mo)}</span><small>${T("جنيه", "EGP")}</small></span></div>`
      : `<div class="money-top"><span class="k">${l.deal === "rent" ? T("الإيجار الشهري", "Monthly rent") : T("السعر", "Price")}</span>
           <span class="v"><span class="n">${NUM(p)}</span><small>${T("جنيه", "EGP")}</small></span></div>`;
    return `<div class="money">${top}${rows.join("")}
      <div class="mnote">${mo != null ? T("القسط محسوب على السعر المعلن، من غير فوائد.", "Calculated on the listed price, with no interest.") : ""}</div>
      <div class="dcontact">
        <a class="dwa" href="${waHref(msgFor(l))}" target="_blank" rel="noopener">${WA_IC}<span>${T("كلّمني", "WhatsApp")}</span></a>
        <a class="dtel" href="${telHref}">${TEL_IC}<span>${T("اتصال", "Call")}</span><b class="n" dir="ltr">${PRETTY}</b></a>
      </div>
      <button type="button" class="dreq" data-req="${E(String(l.id).toUpperCase())}" data-reqtitle="${E(l.titleAr || "")}">${T("اطلب العقار ده — هنكلمك", "Request this property — we will call you")}</button>
    </div>`;
  }

  function buildDetail(l, src) {
    const doc = new DOMParser().parseFromString('<div id="__r">' + src + "</div>", "text/html");
    const R = doc.getElementById("__r");
    if (!R) return src;
    const q = (s) => R.querySelector(s);
    const qa = (s) => Array.prototype.slice.call(R.querySelectorAll(s));

    const crumb = q(".crumb2");
    const galBtns = qa(".gallery [data-photo]");
    const facts = qa(".facts .fact");
    const calc = q("#calc");
    const fplan = q(".fplan-wrap");
    const tour = q(".tourbtn");
    const locpanel = q(".locpanel");
    const steps = q(".steps");
    const simIds = qa(".simsec .pgrid a").map((a) => String(a.getAttribute("href") || "").replace(/^#\//, ""))
      .filter((id) => typeof listings !== "undefined" && listings.some((x) => x.id === id));

    const flags = [
      l.verified ? `<span>✓ ${T("موثّق", "Verified")}</span>` : "",
      l.featured ? `<span>★ ${T("مميز", "Featured")}</span>` : "",
      l.discount ? `<span>${T("قبل الخصم", "Was")} <b class="n">${NUM(l.price)}</b></span>` : ""
    ].filter(Boolean).join("");

    const gal = galBtns.length
      ? `<div class="gal" data-gal>${galBtns.map((b, i) => b.outerHTML.replace(/<img /, (galBtns.length > 1 ? `<span class="galpill"><span data-gal-pill>${i + 1}</span>/${galBtns.length}</span>` : "") + "<img ")).join("")}</div>
         <div class="galnote">
           <span dir="rtl">${galBtns.length > 1 ? `${T("صورة", "Photo")} <b class="n" data-gal-cur>1</b> ${T("من", "of")} <span class="n">${galBtns.length}</span>` : T("صورة واحدة", "One photo")}</span>
           <span>${galBtns.length > 1 ? T("دوس على أي صورة تكبرها", "Tap a photo to enlarge") : ""}</span>
         </div>`
      : "";

    const firstFacts = facts.slice(0, 6);
    const restFacts = facts.slice(6);
    const factsHTML = firstFacts.length
      ? `<section class="dsec">
          <div class="dsec-h"><h2>${T("المواصفات", "The details")}</h2><span>${T("زي ما المالك كتبها", "As the owner listed them")}</span></div>
          <div class="facts">${firstFacts.map((f) => f.outerHTML).join("")}</div>
          ${restFacts.length ? `<details><summary>${T("باقي التفاصيل", "More details")}</summary><div class="dbody"><div class="facts">${restFacts.map((f) => f.outerHTML).join("")}</div></div></details>` : ""}
        </section>`
      : "";


    const why = `<section class="dsec why2">
      <div class="dsec-h"><h2>${T("ليه تشتري من هنا", "Why buy from here")}</h2></div>
      <ul class="why2-list">
        <li><span class="why2-ic">✓</span><div><b>${T("كل الأرقام قبل أي مكالمة", "Every number before you call")}</b><p>${T("القسط الشهري والمقدم والمدة مكتوبين على الإعلان، وتقدر تغيّر المقدم في الحاسبة وتشوف الفرق.", "The monthly installment, the down payment and the term are on the listing, and the calculator shows what a different down payment does.")}</p></div></li>
        <li><span class="why2-ic">✓</span><div><b>${T("الإعلان مراجَع", "The listing is reviewed")}</b><p>${l.verified ? T("الإعلان ده متحقق منه وعليه علامة موثّق.", "This listing has been checked and carries the verified mark.") : T("كل إعلان بيتراجع قبل ما ينزل، والمتحقق منه بس بياخد علامة موثّق.", "Every listing is reviewed before it goes up, and only the checked ones carry the verified mark.")}</p></div></li>
        <li><span class="why2-ic">✓</span><div><b>${T("بتتكلم مع حد، مش فورم", "You talk to a person, not a form")}</b><p>${T("واتساب أو مكالمة من فوق، وبنرتب معاك معاينة مع المالك. الاتفاق النهائي والأوراق بتتم مع المالك.", "WhatsApp or a call from the top of this page, and we arrange a viewing with the owner. The final agreement and the paperwork are handled with the owner.")}</p></div></li>
      </ul>
    </section>`;
    const simHTML = simIds.length
      ? `<section class="dsec simsec2">
          <div class="dsec-h"><h2>${T("عقارات قريبة", "Nearby properties")}</h2><a class="more" href="#/listings" style="font-size:12.5px;color:var(--gold)">${T("كل العقارات ←", "All →")}</a></div>
          <div class="simgrid">${simIds.slice(0, 3).map((id) => card(listings.find((x) => x.id === id))).join("")}</div>
        </section>`
      : "";

    return `<div class="qx">
      <div class="dx"><div class="dx-in">
        ${crumb ? crumb.outerHTML : `<a class="crumb" href="#/listings">← ${T("كل العقارات", "All properties")}</a>`}
        <div class="dgrid">
          <div class="dmain dtop">
            <div class="dhead">
              <span class="eyebrow"><i></i>${l.deal === "rent" ? T("للايجار", "For rent") : T("للبيع", "For sale")} · ${E(CITY(l))}${l.demo ? " · " + T("مثال توضيحي", "Sample") : ""}</span>
              <h1>${E(TITLE(l))}</h1>
              <div class="dloc">${PIN}<span>${E(CITY(l))}${l.gov ? "، " + E(GOV(l.gov)) : ""}${(l.placeAr || l.placeEn) ? " · " + E(T(l.placeAr, l.placeEn)) : ""}</span></div>
              ${flags ? `<div class="dflags">${flags}</div>` : ""}
              ${l.verified ? `<div class="vernote">${T("اتأكدنا من رقم المعلن قبل ما ننشر الوحدة.", "We confirmed the advertiser's number before this listing went up.")}</div>` : ""}
            </div>
            ${gal}
            ${moneyBlock(l)}
            ${why}
          </div>
          <aside class="dside">
            ${calc ? calc.outerHTML : ""}
          </aside>
          <div class="dmain dbottom">
            ${tour ? tour.outerHTML : ""}
            ${factsHTML}
            ${fplan ? `<details><summary>${T("مخطط الشقة التقريبي", "Indicative layout")}</summary><div class="dbody">${fplan.outerHTML}</div></details>` : ""}
            ${locpanel ? locpanel.outerHTML : ""}
            ${simHTML}
          </div>
        </div>
      </div></div>
    </div>`;
  }

  /* gallery counter */
  document.addEventListener("scroll", function (e) {
    const el = e.target;
    if (!el || !el.classList || !el.classList.contains("gal") || !el.children.length) return;
    const w = el.children[0].getBoundingClientRect().width + 8;
    const i = Math.min(el.children.length - 1, Math.round(Math.abs(el.scrollLeft) / w));
    const cur = el.parentNode.querySelector("[data-gal-cur]");
    if (cur) cur.textContent = String(i + 1);
  }, true);

  const origDetail = window.detailHTML;
  if (typeof origDetail === "function") {
    window.detailHTML = function (l) {
      const src = origDetail.apply(this, arguments);
      try { return buildDetail(l, src); } catch (e) { return src; }
    };
  }

  /* the listing card is the one card on the site: grids, search results, similar */
  window.cardHTML = function (l) { return '<div class="qx">' + card(l) + "</div>"; };

  /* every inner page gets the same type and palette */
  const _render = window.render;
  if (typeof _render === "function") {
    window.render = function () {
      const out = _render.apply(this, arguments);
      try {
        const main = document.querySelector("main");
        const first = main && main.firstElementChild;
        if (first && !first.classList.contains("qx")) first.classList.add("qx");
      } catch (e) {}
      return out;
    };
  }

  /* ---------- nothing shows until the new design is what is in the DOM ---------- */
  const __t0 = Date.now();
  function reveal() {
    try {
      const has = !!document.querySelector(".qx");
      const rows = (typeof listings !== "undefined" && Array.isArray(listings)) ? listings.length : 0;
      /* the first thing he sees must be the page with a property on it, not the
         empty state that flashes for a moment while the listings arrive */
      const ready = has && (rows > 0 || Date.now() - __t0 > 700);
      if (ready) document.documentElement.classList.add("qready");
    } catch (e) {}
  }
  const _r2 = window.render;
  if (typeof _r2 === "function") {
    window.render = function () {
      const out = _r2.apply(this, arguments);
      reveal();
      requestAnimationFrame(reveal);
      return out;
    };
  }
  setTimeout(reveal, 0); setTimeout(reveal, 120);

  /* ---------- wire the home in, the way every layer can see it ---------- */
  window.QasthaHome = { render: render, card: card };
  function claim() {
    window.homeHTML = render;
    try { if (typeof ROUTES === "object") { ROUTES[""] = render; ROUTES["home"] = render; } } catch (e) {}
  }
  claim();
  function isHome() { const h = location.hash || ""; return h === "" || h === "#/" || h === "#/home"; }
  window.addEventListener("hashchange", claim);
  document.addEventListener("DOMContentLoaded", claim);
  setTimeout(function () {
    claim();
    const app = document.getElementById("app");
    if (app && isHome() && !app.querySelector(".qx") && typeof window.render === "function") {
      try { window.render(true); } catch (e) {}
    }
  }, 0);
})();
