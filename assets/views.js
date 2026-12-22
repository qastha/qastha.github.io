/* =====================================================================
   Qastha v2 — views
   Overrides the presentation layer of app.js (header, footer, cards,
   home, detail) and adds the Pro subscription page.
   Loaded after app.js; it replaces the global view functions.
   ===================================================================== */
(function(){
  const QV = window.QV = {};
  const qs = new URLSearchParams(location.search);
  QV.preview = qs.get("preview")==="1";
  QV.demo = qs.get("demo")==="1";


  const money = n => fmt(n);
  const tab = (key,label,icon,cls)=>`<a href="#/${key}" class="${cls||""}">${icon}<span>${label}</span></a>`;
  /* brand mark in the new palette */
  IC.logo = '<svg class="logo" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#1E4A3F"/><path d="M9 19 L20 9 L31 19 V30 H24 V23 H16 V30 H9 Z" fill="#F4F1E8"/><rect x="18.6" y="19.2" width="2.8" height="6" rx="1" fill="#B23A16"/></svg>';

  const I = {
    home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.8 6.1 21l1.3-6.6L2.5 9.9l6.6-.8z"/></svg>',
    user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    tick:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    dash:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 12h12"/></svg>',
    spark:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>'
  };

  /* ================= header / footer ================= */
  const NAV2 = [
    ["", "الرئيسية","Home"],
    ["listings","عقارات","Properties"],
    ["brokers","للوسطاء","Brokers"]
  ];
  window.headerHTML = function(route){
    const links = NAV2.map(([r,ar,en])=>
      `<a href="#/${r}" class="${r===route?"active":""}${r==="pro"?" pro":""}">${t(ar,en)}</a>`).join("");
    const more = [
      ["request","اطلب عقار","Request a property"],
      ["tips","نصائح عقارية","Real estate tips"],
      ["valuation","تقييم عقارك","Valuation"],
      ["prices","الأسعار","Price history"],
      ["research","أبحاث","Research"]
    ].map(([r,ar,en])=>`<a href="#/${r}" class="${r===route?"active":""}">${t(ar,en)}</a>`).join("");
    return `<header class="topbar"><div class="wrap topbar-inner">
      <a class="brand" href="#/">${IC.logo}<span>${t("قسطها","Qastha")}<small>${t("عقارات بالتقسيط · كل مصر","Property in installments · all Egypt")}</small></span></a>
      <nav class="nav">${links}</nav>
      <span class="spacer"></span>
      <button class="iconbtn install-btn" data-act="install" aria-label="${t("ثبّت قسطها","Install Qastha")}" title="${t("ثبّت قسطها على شاشتك","Install Qastha")}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/></svg>
      </button>
      <button class="iconbtn" id="themeBtn" aria-label="${t("تبديل الوضع","Toggle theme")}">${theme==="dark"?IC.sun:IC.moon}</button>
      <button class="btn btn-ghost btn-sm" id="langBtn">${lang==="ar"?"EN":"عربي"}</button>
      <a class="btn btn-accent btn-sm addcta" href="#/add">${t("أضف عقارك","Add property")}</a>
      <a class="btn btn-sm wa-top" href="https://wa.me/201005891879" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.9c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.1-.3-.3-.3-.5-.3h-.5c-.2 0-.5.1-.7.4-.3.3-.8.9-.8 1.9s.7 2 1 2.2a8.4 8.4 0 0 0 3.5 3c1.6.6 2 .5 2.4.4.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1Z"/></svg><span class="wa-tx">${t("تواصل واتساب","WhatsApp us")}</span></a>
      <button class="iconbtn burger" id="burger" aria-label="${t("القائمة","Menu")}">${IC.menu}</button>
    </div></header>
    <div class="mobilemenu" id="mmenu">${links}${more}
      <div class="mm-row"><button type="button" data-act="theme">${theme==="dark"?t("الوضع الفاتح","Light mode"):t("الوضع الداكن","Dark mode")}</button><button type="button" data-act="lang">${lang==="ar"?"English":"عربي"}</button></div>
    </div>
    <nav class="tabbar" aria-label="${t("التنقل","Navigation")}">
      ${tab("", t("الرئيسية","Home"), I.home, route===""?"on":"")}
      ${tab("listings", t("عقارات","Properties"), I.search, route==="listings"?"on":"")}
      ${tab("add", t("أضف","Add"), I.plus, "mid")}
      ${tab("status", t("إعلاني","My listing"), I.user, route==="status"?"on":"")}
    </nav>`;
  };

  window.footerHTML = function(){
    return `<footer><div class="wrap">
      <div class="fcols">
        <div class="fcol">
          <div class="fbrand">${IC.logo}${t("قسطها","Qastha")}</div>
          <p>${t("قسطها منصة لعرض العقارات للبيع بالتقسيط في محافظات مصر كلها، بحاسبة أقساط لكل عقار، ومسار واضح من أول إعلان لحد ما العقار يتنقل.","Qastha lists properties for sale in installments across Egypt, with an installment calculator on every listing and a clear path from first listing to handover.")}</p>
          <a class="fwa" ${ctA(helpMsg())}>${t("تواصل معنا","Contact us")}</a>
        </div>
        <div class="fcol"><h4>${t("الموقع","The site")}</h4><ul>
          <li><a href="#/listings">${t("كل العقارات","All properties")}</a></li>
          <li><a href="#/add">${t("أضف عقارك","Add your property")}</a></li>
          <li><a href="#/brokers">${t("للوسطاء","For brokers")}</a></li>
          <li><a href="#/request">${t("اطلب عقار","Request a property")}</a></li>
          <li><a href="#/tips">${t("نصائح عقارية","Real estate tips")}</a></li>
          <li><a href="#/prices">${t("الأسعار","Price history")}</a></li>
          <li><a href="#/research">${t("أبحاث","Research")}</a></li>
        </ul></div>
        <div class="fcol"><h4>${t("تواصل","Contact")}</h4><ul>
          <li><a ${ctA(helpMsg())}>${t("الدعم والمساعدة","Help and support")}</a></li>
          <li><a href="#/status">${t("حالة إعلانك","Your listing status")}</a></li>
          <li><a href="mailto:mohamedelmasry129129@gmail.com" dir="ltr">mohamedelmasry129129@gmail.com</a></li>
          <li>${t("للشكاوى والتطوير:","Complaints &amp; suggestions:")} <a href="tel:01005891879" dir="ltr">01005891879</a></li>
        </ul></div>
      </div>
      <div class="fbottom">
        <span>${t("قسطها · الأسعار والشروط حسب إعلان المالك.","Qastha · Prices and terms are as stated by the owner.")}</span>
        <span class="sig" dir="ltr">BY MOHAMED ELMASRY</span>
        <span>© ${new Date().getFullYear()} ${t("قسطها","Qastha")}</span>
      </div>
    </div></footer>`;
  };

  window.trustHTML = function(){
    return `<div class="wrap"><div class="trust">
      <div class="titem"><span class="ticon">${IC.shield}</span><div><b>${t("الأسعار من المالك","Prices come from the owner")}</b><span>${t("كل الأسعار والشروط زي ما المالك معلنها، ومفيش أرقام بنخترعها.","Every price and term is as the owner listed it. We do not invent figures.")}</span></div></div>
      <div class="titem"><span class="ticon">${IC.check}</span><div><b>${t("احسب قبل ما تكلم حد","Work out the numbers first")}</b><span>${t("حاسبة أقساط على كل عقار: المقدم، المدة، والقسط الشهري.","A calculator on every listing: down payment, duration and monthly installment.")}</span></div></div>
      <div class="titem"><span class="ticon">${IC.chat}</span><div><b>${t("مسار واضح للطلب","A clear path for every request")}</b><span>${t("كود إعلان، صفحة متابعة، ورد على كل طلب.","A listing code, a status page, and a reply to every request.")}</span></div></div>
    </div></div>`;
  };

  /* ================= cards ================= */
  window.cardHTML = function(l){
    const flags=[];
    if(l.verified) flags.push(`<span class="flag ver">✓ ${t("موثّق","Verified")}</span>`);
    if(l.featured) flags.push(`<span class="flag feat">★ ${t("مميز","Featured")}</span>`);
    if(l.discount&&l.deal!=="rent") flags.push(`<span class="flag">${t(`خصم ${l.discount}%`,`${l.discount}% off`)}</span>`);
    const specs=[];
    specs.push(`<span>${t(`${l.size} متر`,`${l.size} m2`)}</span>`);
    if(["شقة","فيلا","شاليه","فنادق","قصور"].includes(l.type)&&l.rooms>0) specs.push(`<span>${t(arUnit(l.rooms,"غرفة واحدة","غرفتين","غرف","غرفة"),`${l.rooms} rooms`)}</span>`);
    if(["شقة","مبنى"].includes(l.type)&&l.floor!=null) specs.push(`<span>${l.floor===0?t("أرضي","Ground"):t(`دور ${l.floor}`,`Floor ${l.floor}`)}</span>`);
    if(l.finish) specs.push(`<span>${finishName(l.finish)}</span>`);
    let ledger="";
    if(l.deal==="rent"){
      ledger=`<div class="ledger">
        <div class="lg"><span>${t("الإيجار","Rent")}</span><b>${money(l.price)}<small> ${t("ج/شهر","EGP/mo")}</small></b></div>
        <div class="lg"><span>${t("المساحة","Size")}</span><b>${l.size}<small> ${t("م","m²")}</small></b></div>
        <div class="lg"><span>${t("السعر للمتر","Per m²")}</span><b>${money(l.price/l.size)}</b></div>
      </div>`;
    } else if(l.inst){
      ledger=`<div class="ledger">
        <div class="lg"><span>${t("المقدم من","Down from")}</span><b>${money(l.inst.minDown)}</b></div>
        <div class="lg"><span>${t("القسط الشهري","Monthly")}</span><b>${money(monthlyAt(l,l.inst.minDown))}</b></div>
        <div class="lg"><span>${t("المدة","Duration")}</span><b>${l.inst.months}<small> ${t("شهر","mo")}</small></b></div>
      </div>`;
    } else {
      ledger=`<div class="ledger">
        <div class="lg"><span>${t("الدفع","Payment")}</span><b>${t("كاش","Cash")}</b></div>
        <div class="lg"><span>${t("المساحة","Size")}</span><b>${l.size}<small> ${t("م","m²")}</small></b></div>
        <div class="lg"><span>${t("السعر للمتر","Per m²")}</span><b>${money(pricePerM2(l))}</b></div>
      </div>`;
    }
    return `<a class="pcard" href="#/${l.id}">
      <div class="pcard-media">
        <img src="${photo0(l).src}" alt="${esc(t(photo0(l).ar,photo0(l).en))}" loading="lazy" decoding="async">
        <div class="pcard-flags">${flags.join("")}</div>
        ${l.photos&&l.photos.length>1?`<span class="pcard-pc"><i></i>${l.photos.length} ${t("صور","photos")}</span>`:""}
      </div>
      <div class="pcard-body">
        <div class="pcard-top">
          <div class="pcard-price">${l.deal==="rent"?`${money(l.price)}<small>${t("جنيه / شهر","EGP / month")}</small>`:`${money(ep(l))}<small>${t("جنيه","EGP")}${l.discount?` · ${t("قبل الخصم","was")} ${money(l.price)}`:""}</small>`}</div>
          <span class="pcard-type">${t(l.type,typeEn(l.type))}</span>
        </div>
        <div class="pcard-title">${esc(t(l.titleAr,l.titleEn))}</div>
        <div class="pcard-loc">${IC.pin}<span>${esc(cityName(l))}، ${esc(govName(l.gov))}</span></div>
        <div class="pcard-specs">${specs.join("")}</div>
        ${ledger}
        ${l.inst?`<div class="pcard-share"><span>${t("المقدم","Down")} ${Math.round(l.inst.minDown/ep(l)*100)}% ${t("من السعر","of price")}</span><i><b style="width:${Math.max(4,Math.min(100,Math.round(l.inst.minDown/ep(l)*100)))}%"></b></i></div>`:""}
        <div class="pcard-foot">
          <span class="pcard-more">${t("التفاصيل","View details")}${IC.arrow}</span>
          <span class="pcard-loc">${t("كود","Code")} ${esc(l.id.toUpperCase())}</span>
        </div>
      </div></a>`;
  };

  /* ================= home ================= */
  const B = QV.board = {m:9000, down:300000, months:60};
  const affordable = ()=> B.down + B.m*B.months;
  const matchCount = ()=> listings.filter(l=> l.deal!=="rent" && ep(l)<=affordable()).length;

  function boardHTML(){
    const months=[12,24,36,48,60,84];
    return `<div class="board" id="board">
      <div class="board-head"><h3>${t("اعرف اللي تقدر عليه","Work out what you can afford")}</h3><span>${t("من غير ما تكلم حد","No calls needed")}</span></div>
      <div class="board-figure" id="bMonthlyNum">${money(B.m)}<small>${t("جنيه / شهر","EGP / month")}</small></div>
      <div class="brow">
        <div class="brow-top"><span>${t("القسط الشهري","Monthly installment")}</span><b id="bMonthlyLbl">${money(B.m)}</b></div>
        <input class="bslider" id="bMonthly" type="range" min="1000" max="40000" step="500" value="${B.m}" aria-label="${t("القسط الشهري","Monthly installment")}">
      </div>
      <div class="brow">
        <div class="brow-top"><span>${t("المقدم اللي معاك","Down payment you have")}</span><b id="bDownLbl">${money(B.down)}</b></div>
        <input class="bslider" id="bDown" type="range" min="0" max="1500000" step="10000" value="${B.down}" aria-label="${t("المقدم","Down payment")}">
      </div>
      <div class="brow">
        <div class="brow-top"><span>${t("مدة التقسيط","Installment period")}</span></div>
        <div class="bseg" id="bMonths">${months.map(n=>`<button type="button" data-m="${n}" class="${n===B.months?"on":""}">${n}</button>`).join("")}</div>
      </div>
      <div class="board-out">
        <div class="bo-k">${t("بيوصل معاك لـ","You can reach")}</div>
        <div class="bo-v" id="bTotal">${money(affordable())} <small style="font-size:12px;font-family:var(--f-body);color:var(--muted)">${t("جنيه","EGP")}</small></div>
        <div class="bo-n" id="bCount">${t("عقار متاح في النطاق ده","properties in this range")}</div>
      </div>
      <a class="btn btn-primary" id="bGo" href="#/listings">${t("شوف العقارات اللي في النطاق","See properties in this range")}</a>
    </div>`;
  }

  function govGridHTML(){
    const counts = {};
    listings.forEach(l=>{ counts[l.gov]=(counts[l.gov]||0)+1; });
    return `<section class="govsec"><div class="wrap">
      <div class="govhead">
        <div><span class="kicker">${t("التغطية","Coverage")}</span><h2>${t("27 محافظة والساحل","27 governorates and the coast")}</h2>
          <p>${t("اختار محافظتك وشوف اللي فيها. بنضيف عقارات جديدة كل ما مالك يبعتلنا.","Pick your governorate and see what is there. New properties appear as owners send them.")}</p></div>
        <a class="linkish" href="#/listings">${t("كل العقارات","All properties")}</a>
      </div>
      <div class="govgrid">${allGovs.map(g=>{
        const n=counts[g[0]]||0;
        return `<button type="button" class="govtile${n?"":" empty"}" data-gov="${esc(g[0])}"><span>${esc(t(g[0],g[1]))}</span>${n?`<b>${n}</b>`:""}</button>`;
      }).join("")}</div>
    </div></section>`;
  }

  /* purpose-drawn scene: the property, lit up, with the numbers pinned to it */
  function sceneCardHTML(){
    const l = (typeof listings!=="undefined" && listings.length) ? listings[0] : null;
    const price = l ? money(ep(l)) : "3,200,000";
    const down  = (l && l.inst) ? money(l.inst.minDown) : "250,000";
    const mo    = (l && l.inst) ? money(monthlyAt(l, l.inst.minDown)) : "14,233";
    const wins = [[162,122],[196,122],[230,122],[162,168],[196,168],[230,168],[162,213],[230,213]]
      .map((p,i)=>`<rect class="win" x="${p[0]}" y="${p[1]}" width="22" height="26" rx="3" style="--d:${(i*0.45).toFixed(2)}s"/>`).join("");
    return `<div class="scene-card" aria-hidden="true">
      <svg class="scene-art" viewBox="8 26 404 250" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="scbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#153C31"/><stop offset="1" stop-color="#081B15"/></linearGradient>
          <radialGradient id="scglow" cx="50%" cy="66%" r="55%"><stop offset="0" stop-color="#E9C565" stop-opacity=".26"/><stop offset="1" stop-color="#E9C565" stop-opacity="0"/></radialGradient>
          <pattern id="scdots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r="1" fill="#EDE7DA" opacity=".08"/></pattern>
        </defs>
        <rect x="0" y="0" width="420" height="340" fill="url(#scbg)"/>
        <rect width="420" height="340" fill="url(#scdots)"/>
        <circle class="sc-glow" cx="210" cy="215" r="150" fill="url(#scglow)"/>
        <g stroke="#EDE7DA" stroke-opacity=".15" fill="none" stroke-width="1.2">
          <rect x="26" y="196" width="44" height="74" rx="3"/><rect x="78" y="170" width="34" height="100" rx="3"/>
          <rect x="312" y="182" width="40" height="88" rx="3"/><rect x="358" y="206" width="36" height="64" rx="3"/>
        </g>
        <g class="sc-plan">
          <rect x="16" y="38" width="106" height="88" rx="10" fill="#0A241D" fill-opacity=".9" stroke="#E9C565" stroke-opacity=".34"/>
          <g class="sc-planline" fill="none" stroke="#EDE7DA" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round">
            <path d="M30 56 H108 V110 H30 Z"/><path d="M70 56 V86"/><path d="M70 98 H108"/><line class="sc-scan" x1="31" y1="57" x2="31" y2="109" stroke="#E9C565" stroke-opacity=".55" stroke-width="1.4"/>
          </g>
          <text x="69" y="140" text-anchor="middle" direction="rtl" class="sc-txt" font-size="10" fill-opacity=".62">${t("مخطط الدور","Floor plan")}</text>
        </g>
        <line x1="18" y1="270" x2="402" y2="270" stroke="#EDE7DA" stroke-opacity=".22"/>
        <ellipse cx="210" cy="272" rx="92" ry="6" fill="#000" opacity=".28"/>
        <g class="sc-bld" transform="translate(210,272) scale(1.22) translate(-210,-272)">
          <rect x="150" y="110" width="120" height="160" rx="6" fill="#0C2B23" stroke="#EDE7DA" stroke-opacity=".42" stroke-width="1.5"/>
          <rect x="144" y="103" width="132" height="9" rx="4" fill="#0C2B23" stroke="#EDE7DA" stroke-opacity=".42" stroke-width="1.5"/>
          <g stroke="#EDE7DA" stroke-opacity=".34" stroke-width="1.2" fill="#0A241D">
            <rect x="143" y="160" width="134" height="7" rx="2"/><rect x="143" y="205" width="134" height="7" rx="2"/>
          </g>
          ${wins}
          <path d="M196 270 v-17 a14 14 0 0 1 28 0 v17" fill="#0A241D" stroke="#E9C565" stroke-opacity=".55" stroke-width="1.5"/>
          <circle cx="210" cy="252" r="2.2" fill="#E9C565" fill-opacity=".85"/>
        </g>
        
        <g class="sc-chips">
          <rect x="150" y="42" width="120" height="28" rx="14" fill="#E9C565" fill-opacity=".14" stroke="#E9C565" stroke-opacity=".45"/>
          <text x="210" y="61" text-anchor="middle" direction="rtl" class="sc-txt">${price} ${t("جنيه","EGP")}</text>
          <rect x="12" y="184" width="120" height="28" rx="14" fill="#E9C565" fill-opacity=".14" stroke="#E9C565" stroke-opacity=".45"/>
          <text x="72" y="203" text-anchor="middle" direction="rtl" class="sc-txt">${t("مقدم","down")} ${down}</text>
          <rect x="288" y="118" width="120" height="28" rx="14" fill="#E9C565" fill-opacity=".14" stroke="#E9C565" stroke-opacity=".45"/>
          <text x="348" y="137" text-anchor="middle" direction="rtl" class="sc-txt">${mo} ${t("جنيه/شهر","EGP/mo")}</text>
        </g>
        
        <g class="sc-lines" fill="none" stroke="#E9C565" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="4 5">
          <path d="M210 70 V104"/><path d="M132 198 L158 244"/><path d="M288 138 L274 152"/>
        </g>
      </svg>
    </div>`;
  }

  window.homeHTML = function(){
    const all = applyFilters({...F02});
    const shown = all.slice(0,6);
    return `
    <section class="hero2"><div class="wrap hero2-grid">
      <div class="hero2-copy">
        <span class="kicker2"><i></i>${t("عقارات بالتقسيط · كل مصر","Property in installments · all Egypt")}</span>
        <h1>${t("ابدأ من القسط اللي","Start from the installment you can")}<br><em>${t("تقدر عليه","actually pay")}</em></h1>
        <p class="lede">${t("حدد القسط والمقدم والمدة، وقسطها يوريك العقارات اللي داخلة في نطاقك، بحساب واضح لكل عقار قبل أي مكالمة.","Set the monthly installment, the down payment and the period. Qastha shows the properties that fit, with the numbers laid out before you call anyone.")}</p>
        <div class="hero2-actions">
          <a class="btn btn-accent" href="#/add">${t("أضف عقارك","Add your property")}</a>
          <a class="btn btn-ghost" href="#/listings">${t("شوف العقارات المتاحة","Browse properties")}</a>
        </div>
        <div class="hero2-facts">
          <div><b>${all.length}</b><span>${t("عقار معروض","properties listed")}</span></div>
          <div><b>27</b><span>${t("محافظة","governorates")}</span></div>
          <div><b>0%</b><span>${t("فوائد على التقسيط","interest on installments")}</span></div>
          <div><b>30</b><span>${t("سنة أقصى مدة","years max period")}</span></div>
        </div>
      </div>
      ${sceneCardHTML()}
      ${boardHTML()}
    </div></section>
    ${typeof stripHTML==="function"?stripHTML():""}
    ${govGridHTML()}
    <section class="section"><div class="wrap">
      <div class="section-head">
        <div><span class="kicker">${t("معروض دلوقتي","On the market")}</span><h2>${t("أحدث العقارات","Latest properties")}</h2></div>
        <span class="spacer"></span>
        <a class="linkish" href="#/listings">${t("شوف الكل","See all")}</a>
      </div>
      ${shown.length?`<div class="pgrid">${shown.map(cardHTML).join("")}</div>`:`
        <div class="empty2">
          <div class="e-ic">${I.search}</div>
          <h3>${t("الموقع لسه بيبدأ","The site is just starting")}</h3>
          <p>${t("مفيش عقارات منشورة دلوقتي. لو عندك عقار، انشره وهيبقى أول حاجة الناس تشوفها.","No properties are published yet. If you own one, list it and it will be the first thing buyers see.")}</p>
          <div class="btnrow" style="justify-content:center">
            <a class="btn btn-accent" href="#/add">${t("أضف عقارك","Add your property")}</a>
            <a class="btn btn-ghost" href="#/request">${t("اطلب عقار","Request a property")}</a>
          </div>
        </div>`}
    </div></section>`;
  };

  /* ---- home bindings ---- */
  window.bindHome = function(rerender){
    const bm=document.getElementById("bMonthly"), bd=document.getElementById("bDown");
    if(bm){
      const paint=(el)=>{
        const min=Number(el.min),max=Number(el.max),v=Number(el.value);
        el.style.setProperty("--fill", ((v-min)/(max-min)*100).toFixed(1)+"%");
      };
      const sync=()=>{
        document.getElementById("bMonthlyNum").innerHTML = `${money(B.m)}<small>${t("جنيه / شهر","EGP / month")}</small>`;
        document.getElementById("bMonthlyLbl").textContent = money(B.m);
        document.getElementById("bDownLbl").textContent = money(B.down);
        document.getElementById("bTotal").innerHTML = `${money(affordable())} <small style="font-size:12px;font-family:var(--f-body);color:var(--muted)">${t("جنيه","EGP")}</small>`;
        const c=matchCount();
        document.getElementById("bCount").textContent = c ? t(arCount(c) + " متاح في النطاق ده",c===1?"1 property in this range":`${c} properties in this range`) : t("مفيش عقار في النطاق ده دلوقتي — هنبلغك أول ما ينزل","Nothing in this range yet — we will tell you when one lands");
        paint(bm); paint(bd);
      };
      bm.addEventListener("input",()=>{ B.m=Number(bm.value); sync(); });
      bd.addEventListener("input",()=>{ B.down=Number(bd.value); sync(); });
      document.getElementById("bMonths").addEventListener("click",e=>{
        const b=e.target.closest("button"); if(!b) return;
        B.months=Number(b.dataset.m);
        document.querySelectorAll("#bMonths button").forEach(x=>x.classList.toggle("on",x===b));
        sync();
      });
      document.getElementById("bGo").addEventListener("click",e=>{
        F={...F02, deal:"sale", pMax:String(affordable()), mMax:String(B.m), sort:"pa"};
        e.preventDefault(); render(true);
        const r=document.querySelector(".pgrid")||document.querySelector(".empty2");
        if(r) r.scrollIntoView({behavior:"smooth",block:"start"});
      });
      sync();
    }
    document.querySelectorAll("[data-gov]").forEach(b=>b.addEventListener("click",()=>{
      F={...F02, gov:b.dataset.gov};
      render(true);
      const r=document.querySelector(".pgrid")||document.querySelector(".empty2");
      if(r) r.scrollIntoView({behavior:"smooth",block:"start"});
    }));
  };

  /* ================= listings page ================= */
  let FOPEN = false;
  const arCount = (n) => {
    const k = n % 100;
    if (n === 1) return "عقار واحد";
    if (n === 2) return "عقارين";
    if (k >= 3 && k <= 10) return `${n} عقارات`;
    return `${n} عقار`;
  };
  const propCount = (n) => t(arCount(n), n === 1 ? "1 property" : `${n} properties`);
  /* when everything on screen is a sample listing, say it next to the count */
  const propCountTxt = (arr) => propCount((arr || []).length) +
    ((arr && arr.length && arr.every((l) => l && l.demo)) ? t(" · نماذج توضيحية", " · sample listings") : "");
  /* the cities of one governorate: the towns we know plus whatever the listings actually use */
  const cityOptionsFor = (gov) => {
    const pool=[];
    const add=c=>{ if(c&&pool.indexOf(c)<0) pool.push(c); };
    if(gov!=="all"){
      try{ (MAJOR[gov]||[]).forEach(add); }catch(e){}
      try{ if(gov==="الغربية") gharbiaCities.forEach(c=>add(c[0])); }catch(e){}
    }
    listings.forEach(l=>{ if(l.city&&(gov==="all"||l.gov===gov)) add(l.city); });
    return [{value:"all",label:t("كل المدن","All cities")},...pool.map(c=>({value:c,label:t(c,cityEn(c,gov))}))];
  };
  window.listingsHTML = function(){
    const shown=applyFilters(F);
    const govOptions=[{value:"all",label:t("كل المحافظات","All governorates")},...allGovs.map(g=>({value:g[0],label:t(g[0],g[1])}))];
    const typeOptions=[{value:"all",label:t("كل الأنواع","All types")},...types.map(x=>({value:x.v,label:t(x.v,x.en)}))];
    const dealOptions=[{value:"all",label:t("بيع وإيجار","Sale and rent")},{value:"sale",label:t("بيع","Sale")},{value:"rent",label:t("إيجار","Rent")}];
    const roomOptions=[{value:"all",label:t("أي عدد","Any")},...["1","2","3","4"].map(n=>({value:n,label:n})),{value:"5",label:"5+"}];
    const sortOptions=[{value:"new",label:t("الأحدث","Newest")},{value:"pa",label:t("الأقل سعرًا","Lowest price")},{value:"pd",label:t("الأعلى سعرًا","Highest price")},{value:"sd",label:t("الأكبر مساحة","Largest")}];
    const cityOptions=cityOptionsFor(F.gov);
    const fActive=["deal","type","gov","rooms"].filter(k=>F[k]&&F[k]!=="all").length+["pMin","pMax","mMin","mMax","dMin","dMax","aMin"].filter(k=>String(F[k]||"").trim()!=="").length;
    return `<div class="wrap" style="padding-top:26px">
      <div class="section-head listhead"><div><span class="kicker">${t("بحث","Search")}</span><h1>${t("عقارات معروضة","Properties on the market")}</h1></div>
        <span class="spacer"></span><a class="linkish" href="#/request">${t("مش لاقي اللي بتدور عليه؟","Cannot find what you want?")}</a></div>
      <div class="qbar"><div class="qbox">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="qIn" type="search" autocomplete="off" dir="auto" enterkeyhint="search" value="${esc(Qraw)}" aria-label="${t("ابحث بالكلام","Search in words")}" placeholder="${t("اكتب طلبك بالكلام","Type your request in plain words")}">
        <button type="button" class="qclr" id="qClear"${Qraw?"":" hidden"} aria-label="${t("امسح البحث","Clear search")}">✕</button>
      </div><div class="qchips" id="qChips">${qChipsHTML()}</div></div>
      <div class="fbar">
        <button type="button" class="fbtn" id="fOpen">${t("فلتر","Filters")}<b class="fcount" id="fActive"${fActive?"":" hidden"}>${fActive||""}</b></button>
        <span class="fcount-txt" id="fcountTxt">${propCountTxt(shown)}</span>
      </div>
      ${shown.length?`<div class="pgrid" id="pgrid">${shown.map(cardHTML).join("")}</div>`:
        (listings.length===0?`
        <div class="empty2"><div class="e-ic">${I.plus}</div>
          <h3>${t("لسه مفيش عقارات على الموقع","No properties on the site yet")}</h3>
          <p>${t("قسطها لسه بتبدأ، وأول إعلان بينزل بيظهر هنا على طول. لو عندك عقار، انشره دلوقتي والنشر مجاني لفترة محدودة.","Qastha is just starting, and the first listing goes up right here. If you own a property, post it now, free for a limited period.")}</p>
          <div class="btnrow" style="justify-content:center">
            <a class="btn btn-accent" href="#/add">${t("أضف عقارك","Add your property")}</a>
            <a class="btn btn-ghost" href="#/request">${t("اطلب عقار","Request a property")}</a>
          </div>
        </div>`:`
        <div class="empty2"><div class="e-ic">${I.search}</div>
          <h3>${t("مفيش نتايج بالفلتر ده","Nothing matches these filters")}</h3>
          <p>${t("غيّر الفلتر، أو اطلب العقار اللي بتدور عليه ونبلغك أول ما ينزل.","Change the filters, or tell us what you are looking for and we will tell you when it lands.")}</p>
          <div class="btnrow" style="justify-content:center">
            <button type="button" class="btn btn-ghost" id="clearFilters2">${t("امسح الفلتر","Clear the filters")}</button>
            <a class="btn btn-accent" href="#/request">${t("اطلب عقار","Request a property")}</a>
          </div>
        </div>`)}
      <div class="fsheet" id="fSheet"${FOPEN?"":" hidden"}>
        <div class="fsheet-in">
          <div class="fsheet-h"><b>${t("فلتر النتائج","Filter results")}</b><button type="button" id="fClose" aria-label="${t("إغلاق","Close")}">✕</button></div>
          <div class="frow"><span class="flbl">${t("السعر الإجمالي (جنيه)","Total price (EGP)")}</span>
            <div class="numwrap">${numfield("pMin",t("من","From"),F.pMin)}${numfield("pMax",t("لحد","To"),F.pMax)}</div></div>
          <div class="frow"><span class="flbl">${t("القسط الشهري (جنيه)","Monthly installment (EGP)")}</span>
            <div class="numwrap">${numfield("mMin",t("من","From"),F.mMin)}${numfield("mMax",t("لحد","To"),F.mMax)}</div></div>
          <div class="frow"><span class="flbl">${t("المقدم (جنيه)","Down payment (EGP)")}</span>
            <div class="numwrap">${numfield("dMin",t("من","From"),F.dMin)}${numfield("dMax",t("لحد","To"),F.dMax)}</div></div>
          <div class="frow"><span class="flbl">${t("المساحة من (متر)","Size from (m2)")}</span>
            <div class="numwrap">${numfield("aMin",t("أقل مساحة","Smallest"),F.aMin)}</div></div>
          <div class="frow"><span class="flbl">${t("الغرف","Rooms")}</span>${chips("rooms",roomOptions,F.rooms)}</div>
          <div class="frow"><span class="flbl">${t("النوع","Type")}</span>${chips("type",typeOptions,F.type)}</div>
          <div class="frow"><span class="flbl">${t("المحافظة","Governorate")}</span>${chips("gov",govOptions,F.gov)}</div>
          <div class="frow" id="fCityRow"><span class="flbl">${t("المدينة","City")}</span>${chips("city",cityOptions,F.city)}</div>
          <div class="frow"><span class="flbl">${t("الترتيب","Sort")}</span>${chips("sort",sortOptions,F.sort)}</div>
          <div class="fsheet-f">
            <button type="button" class="fclear" id="clearFilters">${t("مسح","Clear")}</button>
            <button type="button" class="btn-main" id="fDone">${t("عرض " + arCount(shown.length),shown.length===1?"Show 1 property":`Show ${shown.length} properties`)}</button>
          </div>
        </div>
      </div>
    </div>`;
  };
  window.bindListings = function(rerender){
    /* a sheet that was moved to the body by an earlier render would otherwise stay there as a duplicate */
    document.querySelectorAll("body > .fsheet").forEach(e=>e.remove());
    const sheet=document.getElementById("fSheet");
    const refresh=()=>{
      const shown=applyFilters(F);
      const g=document.getElementById("pgrid");
      if(g){ g.innerHTML = shown.length ? shown.map(cardHTML).join("") :
        `<div class="fempty">${t("مفيش عقار بالفلتر ده. جرّب توسّع النطاق.","Nothing matches these filters. Try widening the range.")}</div>`; }
      const c=document.getElementById("fcountTxt"); if(c) c.textContent=propCountTxt(shown);
      const d=document.getElementById("fDone"); if(d) d.textContent=t("عرض " + arCount(shown.length),shown.length===1?"Show 1 property":`Show ${shown.length} properties`);
      const n=["deal","type","gov","rooms"].filter(k=>F[k]&&F[k]!=="all").length+["pMin","pMax","mMin","mMax","dMin","dMax","aMin"].filter(k=>String(F[k]||"").trim()!=="").length;
      const b=document.getElementById("fActive"); if(b){ b.textContent=n||""; b.hidden=!n; }
    };
    const qi=document.getElementById("qIn");
    if(qi){
      let tm=null;
      const applyQ=()=>{
        Qraw=qi.value; QF=parseSearch(Qraw); Q=QF.free||""; Q_loose=false;
        /* the search only overrides the fields it names, so the buyer's filter is kept */
        const qf={code:QF.code,deal:QF.deal,type:QF.type,gov:QF.gov,city:QF.city,rooms:QF.rooms,
                  aMin:QF.aMin,aMax:QF.aMax,pMin:QF.pMin,pMax:QF.pMax,mMin:QF.mMin,mMax:QF.mMax,dMin:QF.dMin,dMax:QF.dMax};
        F={...F};
        Object.keys(QPATCH).forEach(k=>{ F[k]=QPATCH[k]; });
        QPATCH={};
        Object.keys(qf).forEach(k=>{ const v=qf[k]; if(v!==undefined&&v!==null&&String(v).trim()!==""){ QPATCH[k]=F[k]; F[k]=v; } });
        refresh();
        const c=document.getElementById("qChips"); if(c) c.innerHTML=qChipsHTML();
        const cl=document.getElementById("qClear"); if(cl) cl.hidden=!Qraw;
      };
      qi.addEventListener("input",()=>{ clearTimeout(tm); tm=setTimeout(applyQ,180); });
      qi.addEventListener("search",applyQ);
      qi.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); clearTimeout(tm); applyQ(); qi.blur(); } });
      const qc=document.getElementById("qClear"); if(qc) qc.addEventListener("click",()=>{ qi.value=""; applyQ(); qi.focus(); });
      const qch=document.getElementById("qChips");
      if(qch) qch.addEventListener("click",e=>{
        const b=e.target.closest("[data-q]"); if(!b) return;
        qi.value=b.dataset.q; applyQ(); qi.focus();
      });
      if(Qraw) applyQ();
    }
    const open=()=>{ if(sheet){ if(sheet.parentNode!==document.body) document.body.appendChild(sheet); sheet.hidden=false; FOPEN=true; document.documentElement.style.overflow="hidden"; document.documentElement.classList.add("fs-open"); } };
    const close=()=>{ if(sheet){ sheet.hidden=true; FOPEN=false; document.documentElement.style.overflow=""; document.documentElement.classList.remove("fs-open"); } };
    const o=document.getElementById("fOpen"); if(o) o.addEventListener("click",open);
    const x=document.getElementById("fClose"); if(x) x.addEventListener("click",close);
    const dn=document.getElementById("fDone"); if(dn) dn.addEventListener("click",close);
    if(sheet) sheet.addEventListener("click",e=>{ if(e.target===sheet) close(); });
    if(FOPEN) open();
    document.querySelectorAll("#fSheet .chips").forEach(box=>{
      box.addEventListener("click",e=>{
        const b=e.target.closest(".chip"); if(!b) return;
        const nm=box.dataset.name;
        if(nm in QPATCH) delete QPATCH[nm];
        if(nm==="gov"){
          F={...F,gov:b.dataset.value,city:"all"};
          box.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c===b));
          const cbox=document.querySelector("#fCityRow .chips");
          if(cbox) cbox.innerHTML=cityOptionsFor(F.gov).map(o=>
            `<button type="button" class="chip${o.value==="all"?" on":""}" data-value="${esc(String(o.value))}">${esc(o.label)}</button>`).join("");
          refresh(); return;
        }
        F={...F,[nm]:b.dataset.value};
        box.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c===b));
        refresh();
      });
    });
    document.querySelectorAll("#fSheet [data-num]").forEach(inp=>{
      inp.addEventListener("input",()=>{ F={...F,[inp.dataset.num]:inp.value}; refresh(); });
    });
    const clr=()=>{ F={...F02}; Q=""; QF={}; Qraw=""; Q_loose=false; FOPEN=false; rerender(true); };
    const cf=document.getElementById("clearFilters"); if(cf) cf.addEventListener("click",clr);
    const cf2=document.getElementById("clearFilters2"); if(cf2) cf2.addEventListener("click",clr);
  };

  /* ================= detail ================= */
  /* ---------- indicative floor plan (drawn from the listing data) ---------- */
  function floorPlanHTML(l){
    if(!l || !l.size || !(l.rooms>0)) return "";
    const R=[
      [12,12,150,128,t("المعيشة","Living")],
      [170,12,158,74,t("غرفة 1","Bedroom 1")],
      [170,94,158,46,t("غرفة 2","Bedroom 2")],
      [12,148,80,80,t("المطبخ","Kitchen")],
      [100,148,52,80,t("الحمام","Bath")],
      [160,164,168,64,t("البلكونة","Balcony")]
    ];
    const rooms = R.map(r=>`<rect class="rm" data-n="${esc(r[4])}" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="3"/>`).join("");
    const labels = R.map(r=>`<text class="rmt" x="${r[0]+r[2]/2}" y="${r[1]+r[3]/2+4}" text-anchor="middle" direction="rtl">${esc(r[4])}</text>`).join("");
    const furn = `<g>
      <rect class="rf" x="30" y="104" width="86" height="16" rx="4"/>
      <rect class="rf" x="30" y="86" width="30" height="14" rx="4"/>
      <rect class="rl" x="34" y="24" width="70" height="0.1"/>
      <rect class="rf" x="200" y="26" width="88" height="46" rx="5"/>
      <rect class="rl" x="204" y="40" width="80" height="0.1"/>
      <rect class="rf" x="200" y="104" width="70" height="30" rx="5"/>
      <rect class="rf" x="20" y="156" width="58" height="11" rx="3"/>
      <rect class="rf" x="20" y="156" width="11" height="50" rx="3"/>
      <rect class="rf" x="108" y="156" width="36" height="26" rx="6"/>
      <circle class="rf" cx="122" cy="202" r="7"/>
      <path class="rl" d="M168 172 L320 172 M168 196 L320 196 M168 220 L320 220"/>
    </g>`;
    return `<div class="panel fplan-wrap">
      <div class="fp-head"><h3>${t("مخطط الشقة","Apartment layout")}</h3><span class="fplan-cap">${t("دوس على أي غرفة","Tap a room")}</span></div>
      <svg class="fplan" viewBox="0 0 340 240" role="img" aria-label="${t("مخطط تقريبي للشقة","Indicative apartment layout")}"><g>${rooms}</g><g>${furn}</g><g>${labels}</g></svg>
      <p class="tinynote">${t("مخطط تقريبي مبني على بيانات الإعلان (عدد الغرف والمساحة)، مش مخطط هندسي معتمد.","An indicative layout built from the listing data (rooms and area), not a certified architectural plan.")}</p>
    </div>`;
  }

  window.detailHTML = function(l){
    const facts=[
      [t("نوع الإعلان","Deal"),dealName(l.deal)],
      [t("النوع","Type"),t(l.type,typeEn(l.type))],
      ...(l.type==="شقة"?[[t("نوع الشقة","Apartment kind"),subName(l.sub)]]:[]),
      [t("المساحة","Area"),t(`${l.size} متر`,`${l.size} m2`)],
      ...(l.garden>0?[[t("الجاردن","Garden"),t(`${l.garden} متر`,`${l.garden} m2`)]]:[]),
      ...(["شقة","مبنى"].includes(l.type)&&l.floor!=null?[[t("الدور","Floor"),l.floor===0?t("الأرضي","Ground floor"):t(`الدور ${l.floor}${l.elevator?"، فيه أسانسير":"، بدون أسانسير"}`,`Floor ${l.floor}${l.elevator?", with an elevator":", no elevator"}`)]]:[]),
      ...(l.rooms>0?[[t("الغرف","Rooms"),String(l.rooms)]]:[]),
      ...(l.baths>0?[[t("الحمامات","Bathrooms"),String(l.baths)]]:[]),
      [t("التشطيب","Finishing"),finishName(l.finish)],
      ...(l.year>0?[[t("سنة البناء","Year built"),String(l.year)]]:[]),
      [t("حالة العقار","Status"),statusName(l.status)],
      ...(l.status==="construction"&&l.expected?[[t("التسليم المتوقع","Expected delivery"),monthYear(l.expected)]]:[]),
      ...(l.placeAr||l.placeEn?[[t("الموقع","Location"),t(l.placeAr,l.placeEn)]]:[]),
      ...l.extra.map(x=>[t(x.ar,x.en),t(x.vAr,x.vEn)])
    ];
    const ledger = l.deal==="rent"
      ? `<div class="ledger"><div class="lg"><span>${t("الإيجار الشهري","Monthly rent")}</span><b>${money(l.price)}<small> ${t("ج","EGP")}</small></b></div><div class="lg"><span>${t("المساحة","Size")}</span><b>${l.size}<small> ${t("م","m²")}</small></b></div><div class="lg"><span>${t("للمتر","Per m²")}</span><b>${money(l.price/l.size)}</b></div></div>`
      : l.inst
      ? `<div class="ledger"><div class="lg"><span>${t("المقدم من","Down from")}</span><b>${money(l.inst.minDown)}</b></div><div class="lg"><span>${t("القسط الشهري","Monthly")}</span><b>${money(monthlyAt(l,l.inst.minDown))}</b></div><div class="lg"><span>${t("المدة","Duration")}</span><b>${l.inst.months}<small> ${t("شهر","mo")}</small></b></div></div>`
      : `<div class="ledger"><div class="lg"><span>${t("الدفع","Payment")}</span><b>${t("كاش","Cash")}</b></div><div class="lg"><span>${t("المساحة","Size")}</span><b>${l.size}<small> ${t("م","m²")}</small></b></div><div class="lg"><span>${t("للمتر","Per m²")}</span><b>${money(pricePerM2(l))}</b></div></div>`;
    return `<div class="wrap" style="padding-top:14px">
      <a class="crumb2" href="#/listings">${IC.arrow}${t("كل العقارات","All properties")}</a>
      <div class="dgrid">
        <div class="dmain">
          <div class="dhead2">
            <h1>${esc(t(l.titleAr,l.titleEn))}</h1>
            <div class="loc">${IC.pin}<span>${esc(cityName(l))}، ${esc(govName(l.gov))}${l.placeAr||l.placeEn?" · "+esc(t(l.placeAr,l.placeEn)):""}</span></div>
            <div class="pricerow">
              <span class="bigprice">${l.deal==="rent"?money(l.price):money(ep(l))}</span>
              <span class="per">${l.deal==="rent"?t("جنيه / شهر","EGP / month"):t("جنيه إجمالي","EGP total")}${l.discount?` · ${t("قبل الخصم","was")} ${money(l.price)}`:""}${l.deal!=="rent"?` · ${money(pricePerM2(l))} ${t("للمتر","per m²")}`:""}</span>
              ${l.verified?`<span class="flag ver">✓ ${t("موثّق","Verified")}</span>`:""}
              ${l.featured?`<span class="flag feat">★ ${t("مميز","Featured")}</span>`:""}
            </div>
            <div style="margin-top:14px">${ledger}</div>
          </div>
          <div class="gallery">
            <button type="button" class="gmain" data-photo="0" aria-label="${esc(t(photo0(l).ar,photo0(l).en))}"><img src="${photo0(l).src}" alt="${esc(t(photo0(l).ar,photo0(l).en))}">${l.photos.length>1?`<span class="gcount">${t(arUnit(l.photos.length,"صورة واحدة","صورتين","صور","صورة"),`${l.photos.length} photos`)}</span>`:""}</button>
            ${l.photos.length>1?`<div class="gthumbs">${l.photos.slice(1).map((p,i)=>`<button type="button" data-photo="${i+1}" aria-label="${esc(t(p.ar,p.en))}"><img src="${p.src}" alt="${esc(t(p.ar,p.en))}" loading="lazy"></button>`).join("")}</div>`:""}
          </div>
          ${floorPlanHTML(l)}
          ${l.tour?`<a class="tourbtn" href="${esc(l.tour)}" target="_blank" rel="noopener noreferrer"><span class="tour-ic">360°</span>${t("شوف جولة افتراضية للعقار","Take a virtual tour")}</a>`:""}
          <div class="panel" style="margin-top:14px"><h3>${t("تفاصيل العقار","Property details")}</h3>
            <div class="facts">${facts.map(([k,v])=>`<div class="fact"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join("")}</div>
            <p class="tinynote">${t("كل التفاصيل حسب إعلان المالك.","All details are as stated by the owner.")}</p>
          </div>
          <div class="panel"><h3>${t("السعر","Price")}</h3>
            <div class="rows">
              ${l.deal==="rent"?"":`<div class="rowline"><span class="rn">${t("سعر المتر","Price per m2")}</span><span class="rv">${l.discount?`<s class="old">${money(l.price/l.size)}</s> `:""}${money(pricePerM2(l))}</span></div>`}
              <div class="rowline"><span class="rn">${l.deal==="rent"?t("الإيجار الشهري","Monthly rent"):t("الإجمالي","Total")}<span class="rd">${t(`${l.size} متر`,`${l.size} m2`)}</span></span><span class="rv">${l.deal==="rent"?money(l.price):money(ep(l))}</span></div>
              ${l.inst?`<div class="rowline"><span class="rn">${t("أقل مقدم","Minimum down")}</span><span class="rv">${money(l.inst.minDown)}</span></div>`:""}
              <div class="rowline"><span class="rn">${t("كود الإعلان","Listing code")}</span><span class="rv" dir="ltr">${esc(l.id.toUpperCase())}</span></div>
            </div>
          </div>
        </div>
        <aside class="dside">
          ${l.inst?calcHTML(l):`<div class="panel"><h3>${t("الدفع","Payment")}</h3><p style="margin-bottom:14px">${l.deal==="rent"?t("للإيجار. الإيجار شهري، والاتفاق النهائي بيتم مع المالك.","For rent. The rent is monthly, and the final agreement is made with the owner."):t("كاش.","Cash.")}</p><a class="btn btn-primary" style="width:100%" ${ctA(t(`السلام عليكم، عايز أعرف أكتر عن ${l.titleAr}.`,`Hello, I would like to know more about "${l.titleEn}".`))}>${t("تواصل معنا","Contact us")}</a></div>`}
          <div class="panel"><h3>${t("خطوة بخطوة","Next steps")}</h3>
            <ol class="steps">
              <li>${t("شوف الأرقام في الحاسبة وحدد المقدم اللي يناسبك.","Check the calculator and pick the down payment that fits you.")}</li>
              <li>${t("ابعتلنا برقم الإعلان، وبنرتب معاينة مع المالك.","Send us the listing code and we arrange a viewing with the owner.")}</li>
              <li>${t("الاتفاق النهائي والأوراق بيتم مع المالك.","The final agreement and paperwork are handled with the owner.")}</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>`;
  };

  /* ---------- similar properties on the detail page ---------- */
  (function(){
    const _d = window.detailHTML;
    window.detailHTML = function(l){
      let html = _d(l);
      let sim = listings.filter(x=>x.id!==l.id && (x.gov===l.gov || x.type===l.type));
      sim = sim.sort((a,b)=>{
        const ka=(a.gov===l.gov?0:1)+(a.type===l.type?0:1), kb=(b.gov===l.gov?0:1)+(b.type===l.type?0:1);
        return ka-kb || Math.abs(a.size-l.size)-Math.abs(b.size-l.size);
      }).slice(0,3);
      const marker = `<div class="panel" style="margin-top:14px"><h3>${t("تفاصيل العقار","Property details")}</h3>`;
      const addr = Array.from(new Set([cityName(l),govName(l.gov),t(l.placeAr,l.placeEn)].filter(Boolean))).join("، ");
      const locCard = `<div class="panel locpanel">
        <h3>${t("الموقع","Location")}</h3>
        <p class="locline">${IC.pin}<span>${esc(addr)}</span></p>
        <a class="btn btn-ghost btn-sm locbtn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr+"، مصر")}" target="_blank" rel="noopener noreferrer">${t("افتح الموقع في خرائط جوجل","Open the location in Google Maps")}</a>
      </div>`;
      if(html.indexOf(marker)>-1) html = html.replace(marker, locCard+marker);
      if(!sim.length) return html;
      const sec = `<section class="section simsec">
        <div class="section-head"><div><span class="kicker">${t("قريب من العقار ده","Nearby")}</span><h2>${t("عقارات مشابهة","Similar properties")}</h2></div><a class="linkish" href="#/listings">${t("كل العقارات","All properties")}</a></div>
        <div class="pgrid">${sim.map(x=>window.cardHTML(x)).join("")}</div>
      </section>`;
      const i = html.lastIndexOf("</div>");
      return i<0 ? html : html.slice(0,i) + sec + html.slice(i);
    };
  })();

  /* ================= brokers page ================= */
  window.brokersHTML = function(){
    if(BR.sent) return `<div class="wrap"><div class="prohead"><span class="kicker2"><i></i>${t("للوسطاء","Brokers")}</span><h1>${t("وصلنا طلبك","We got your request")}</h1><p>${t("هنكلمك على رقمك ونفعّلك حساب الوسيط.","We will call you and activate your broker account.")}</p><div class="hero2-actions" style="justify-content:center"><a class="btn btn-accent" href="#/add">${t("أضف عقارك","Add your property")}</a><a class="btn btn-ghost" href="#/">${t("الرئيسية","Home")}</a></div></div></div>`;
    const govOpts=`<option value="all">${t("كل المحافظات","All governorates")}</option>`+allGovs.map(g=>`<option value="${esc(g[0])}" ${BR.gov===g[0]?"selected":""}>${esc(t(g[0],g[1]))}</option>`).join("");
    return `<div class="wrap">
      <div class="prohead">
        <span class="kicker2"><i></i>${t("للوسطاء والمكاتب","For brokers and offices")}</span>
        <h1>${t("عقاراتك توصل لمشتري بيدور على التقسيط","Your properties reach buyers who search by installment")}</h1>
        <p>${t("كل عقار بياخد صفحة كاملة وحاسبة أقساط، والزائر بيوصل وهو عارف القسط الشهري. ولو عندك عقارات كتير، سجّل كوسيط وارفعهم كلهم من حساب واحد.","Every property gets a full page and an installment calculator, so visitors arrive already knowing the monthly payment. If you have many properties, register as a broker and list them all from one account.")}</p>
        <div class="hero2-actions" style="justify-content:center">
          <a class="btn btn-accent" href="#/contact" data-ct="broker" data-ctmsg="${esc(t("السلام عليكم، أنا وسيط وعايز أسجل على قسطها.","Hello, I am a broker and would like to register on Qastha."))}">${t("كلمنا الأول","Talk to us first")}</a>
          <a class="btn btn-ghost" href="#/add">${t("أضف عقارك","Add your property")}</a>
        </div>
      </div>
      <div class="prosteps" style="margin-top:26px">
        <div class="pstep"><b><i>1</i>${t("سجّل بياناتك","Register")}</b><p>${t("ابعت اسمك ورقمك وعدد العقارات اللي عندك من الفورم تحت.","Send your name, number and how many properties you have in the form below.")}</p></div>
        <div class="pstep"><b><i>2</i>${t("نجهز حسابك","We set up your account")}</b><p>${t("بنكلمك ونفتحلك حساب وسيط.","We call you and open your broker account.")}</p></div>
        <div class="pstep"><b><i>3</i>${t("ارفع واشتغل","Upload and go")}</b><p>${t("ارفع عقاراتك بنفسك أو ابعت الشيت ونجهزه، وكل استفسار بيوصلك.","Upload them yourself or send the sheet and we prepare it; every enquiry reaches you.")}</p></div>
      </div>
      <section class="section">
        <div class="section-head"><div><span class="kicker">${t("تسجيل","Sign up")}</span><h2>${t("سجّل كوسيط","Register as a broker")}</h2></div></div>
        <form id="brForm" novalidate><div class="panel">
          <div id="brErr"></div>
          <div class="fgrid">
            <div class="fblock"><span class="flabel">${t("الاسم","Name")} <b class="req">*</b></span><input class="inpt" type="text" data-br="name" value="${esc(BR.name)}"></div>
            <div class="fblock"><span class="flabel">${t("رقم التليفون","Phone number")} <b class="req">*</b></span><input class="inpt" type="tel" inputmode="tel" dir="ltr" data-br="phone" value="${esc(BR.phone)}" placeholder="01xxxxxxxxx"></div>
            <div class="fblock"><span class="flabel">${t("المكتب أو الشركة (اختياري)","Office or company (optional)")}</span><input class="inpt" type="text" data-br="office" value="${esc(BR.office)}"></div>
            <div class="fblock"><span class="flabel">${t("المحافظة","Governorate")}</span><select class="inpt" data-br="gov">${govOpts}</select></div>
            <div class="fblock"><span class="flabel">${t("عدد العقارات اللي عندك","Number of properties")}</span><input class="inpt" type="number" inputmode="numeric" min="1" max="2000" dir="ltr" data-br="count" value="${esc(BR.count)}" placeholder="10"></div>
            <div class="fblock"><span class="flabel">${t("ملاحظات (اختياري)","Notes (optional)")}</span><input class="inpt" type="text" data-br="note" value="${esc(BR.note)}"></div>
          </div>
          <div class="btnrow" style="margin-top:16px"><button type="submit" class="btn btn-accent">${t("ابعت الطلب","Send request")}</button><a class="btn btn-ghost" href="#/">${t("الرئيسية","Home")}</a></div>
          <p class="tinynote" style="margin-top:14px">${t("رقم تليفونك مش بيظهر للزوار، وبنستخدمه للتواصل معاك بس.","Your phone number is never shown to visitors; we only use it to reach you.")}</p>
        </div></form>
      </section>
      <section class="section" style="padding-top:0">
        <div class="section-head"><div><span class="kicker">${t("أسئلة","Questions")}</span><h2>${t("أسئلة الوسطاء","Broker questions")}</h2></div></div>
        <div class="panel faq">
          <details><summary>${t("التسجيل كوسيط بيدفع حاجة؟","Does registering as a broker cost anything?")}</summary><p>${t("التسجيل ورفع العقارات مجاني. أي رسوم على الإعلان أو على البيع بتتفق مكتوبة معاك قبل ما الإعلان ينشر.","Registering and uploading properties is free. Any fee on a listing or a sale is agreed with you in writing before the listing goes live.")}</p></details>
          <details><summary>${t("رقمي هيظهر للزوار؟","Will my number be shown to visitors?")}</summary><p>${t("لا. أرقام التليفونات مش بتظهر على الموقع.","No. Phone numbers are not shown on the site.")}</p></details>
          <details><summary>${t("مين بيتكلم مع المشتري؟","Who talks to the buyer?")}</summary><p>${t("الاستفسارات بتوصلنا إحنا، وبنجهزلك بيانات المشتري اللي عايز العقار.","Enquiries come to us, and we pass you the details of the buyer who wants the property.")}</p></details>
          <details><summary>${t("بتقبلوا عقارات من كل المحافظات؟","Do you accept properties from every governorate?")}</summary><p>${t("أيوه، الموقع بيغطي محافظات مصر كلها.","Yes, the site covers every governorate in Egypt.")}</p></details>
          <details><summary>${t("كام صورة أقدر أرفع للعقار؟","How many photos can I upload per property?")}</summary><p>${t("صورة واحدة على الأقل، وكل ما تحط صور أكتر الإعلان يبقى أوضح للمشتري.","At least one photo, and the more photos you add the clearer the listing is for a buyer.")}</p></details>
        </div>
      </section>
    </div>`;
  };

  /* ============ preview only: sample listing-status result ============ */
  const STEPS_D=["تم الإرسال","قيد المراجعة","تم الدفع","منشور"];
  const stepBarD = i => `<div class="opsSteps">${STEPS_D.map((s,k)=>
    `<div class="opsStep ${k<i?"done":(k===i?"on":"")}">${s}</div>`).join("")}</div>`;
  QV.demoStatusLookup = function(v){
    if(!QV.preview) return null;
    const q = String(v||"").trim().toUpperCase().replace(/\s+/g,"");
    const map = {
      "QS-12345":{ref:"QS-12345",idx:1,pill:`<span class="opsPill wait">قيد المراجعة</span>`,
        title:"شقة 120 متر في المحلة الكبرى",
        note:"بنراجع بيانات الإعلان والصور، وبنرد عليك على رقمك. عادةً في نفس اليوم."},
      "QS-12300":{ref:"QS-12300",idx:3,pill:`<span class="opsPill live">منشور</span>`,
        title:"شقة 95 متر في طنطا",
        note:"إعلانك ظاهر على الموقع دلوقتي، وتقدر تشوفه من صفحة العقارات."}
    };
    const d = map[q]; if(!d) return null;
    return `<div class="opsCard" style="margin-top:18px">
      <div class="opsTop"><b class="opsRef" dir="ltr">${d.ref}</b>${d.pill}</div>
      ${stepBarD(d.idx)}
      <div class="opsBody"><div>${d.title}</div><div class="opsNote">${d.note}</div></div>
      <div class="opsBody" style="margin-top:6px"><a class="linkish" href="#/listings">تصفح العقارات</a></div>
    </div>`;
  };

  /* ============ add page: three-step strip above the form ============ */
  (function(){
    const base = (typeof ROUTES==="object") && ROUTES["add"];
    if(typeof base!=="function") return;
    ROUTES["add"] = function(){
      const h = base();
      if(typeof h!=="string" || h.indexOf('<form id="addForm"')<0) return h;
      const strip = `<div class="astrip">
        <div class="as"><b><i>1</i>${t("املأ البيانات وارفع الصور","Fill it in and add photos")}</b><span>${t("دقيقتين، وصور واضحة للعقار.","Two minutes, with clear photos.")}</span></div>
        <div class="as"><b><i>2</i>${t("بنراجع ونكلمك","We review and call you")}</b><span>${t("بنتأكد من البيانات قبل النشر.","We check the details before publishing.")}</span></div>
        <div class="as"><b><i>3</i>${t("إعلانك ينزل بكود متابعة","It goes live with a code")}</b><span>${t("تتابع حالته من صفحة إعلاني.","Track it from the My listing page.")}</span></div>
      </div>`;
      return h.replace('<form id="addForm"', strip+'<form id="addForm"');
    };
  })();

  /* ================= routing glue ================= */
  ROUTES["listings"]=window.listingsHTML;
  ROUTES["pro"]=function(){ setTimeout(function(){ location.replace(location.pathname+location.search+"#/"); },0); return window.homeHTML(); };
  ROUTES["brokers"]=window.brokersHTML;
  ROUTES[""]=window.homeHTML;

  /* preview ribbon */
  if(QV.preview||QV.demo){
    document.body.classList.add("pv");
    const bar=document.createElement("div");
    bar.className="pvbar";
    bar.innerHTML = QV.preview
      ? `نسخة معاينة · <b>مش منشورة</b> · بيانات تجريبية للعرض`
      : `نسخة معاينة ببيانات تجريبية · <b>مش بيانات حقيقية</b>`;
    document.body.prepend(bar);
  }

  /* ---------- wrap render() so the new routes get their bindings ---------- */
  const _render = window.render;
  window.render = function(keepScroll){
    const r = currentRoute();
    /* status/admin are mounted by the ops script; rendering home over them
       (which the async listings load used to do) wiped the page. */
    /* ops pages (status/admin/inbox) render inside the normal shell now: paint the
       header/tabbar/footer, then the ops script swaps its own panel into <main>. */
    if(r==="status"||r==="admin"||r==="inbox"||r==="stats"){
      /* ops pages live inside the normal shell. Paint the header/tabbar/footer once,
         then let the ops script put its panel into <main>. If the panel is already
         there, leave it alone so a late re-render (demo sync, listings load) can't
         wipe what the owner is typing into. */
      if(document.querySelector("#app main #opsRoot")) return;
      if(!document.querySelector("#app main")) _render(keepScroll);
      if(typeof window.opsRoute==="function") window.opsRoute();
      return;
    }
    _render(keepScroll);
    if(!keepScroll){ try{ window.scrollTo(0,0); }catch(e){} }
    if(r==="listings") window.bindListings(function(){ window.render(true); });
  };

  /* default look: light paper (only when the visitor has not picked one) */
  try{ if(!localStorage.getItem("qastha-theme")) theme = "light"; }catch(e){ theme = "light"; }
  document.documentElement.setAttribute("data-theme", theme);
  window.render(true);
})();
