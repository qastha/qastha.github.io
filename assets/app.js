"use strict";
/* ============ data ============ */
const GPG = "https://www.globalpropertyguide.com/middle-east/egypt/price-history";
const KF = "https://www.knightfrank.ae/newsroom/article/2025/7/egypt-construction-landscape-overview";
const MAX_FLOOR = 40;
const types = [{v:"شقة",en:"Apartment"},{v:"فيلا",en:"Villa"},{v:"قصور",en:"Palaces"},{v:"أرض",en:"Land"},{v:"مبنى",en:"Building"},{v:"شاليه",en:"Chalet"},{v:"فنادق",en:"Hotels"},{v:"محلات",en:"Shops"}];
const gharbiaCities = [["طنطا","Tanta"],["المحلة الكبرى","El-Mahalla El-Kubra"],["كفر الزيات","Kafr El-Zayat"],["زفتى","Zefta"],["السنطة","El-Santa"],["بسيون","Basyoun"],["قطور","Qutur"],["سمنود","Samannoud"]];
const CITY_EN = {"طنطا": "Tanta", "المحلة الكبرى": "El-Mahalla El-Kubra", "كفر الزيات": "Kafr El-Zayat", "زفتى": "Zefta", "السنطة": "El-Santa", "بسيون": "Basyoun", "قطور": "Qutur", "سمنود": "Samannoud", "القاهرة الجديدة": "New Cairo", "التجمع الخامس": "Fifth Settlement", "الرحاب": "Rehab", "مدينتي": "Madinaty", "الشروق": "El-Shorouk", "بدر": "Badr", "مدينة نصر": "Nasr City", "مصر الجديدة": "Heliopolis", "المعادي": "Maadi", "المقطم": "Mokattam", "حلوان": "Helwan", "15 مايو": "15 May", "العاصمة الإدارية": "New Administrative Capital", "وسط البلد": "Downtown", "الزمالك": "Zamalek", "شبرا": "Shubra", "الزيتون": "El-Zaytoun", "المطرية": "El-Matareya", "عين شمس": "Ain Shams", "المرج": "El-Marg", "حدائق القبة": "Hadayek El-Kobba", "البساتين": "El-Basateen", "دار السلام": "Dar El-Salam", "العلمين الجديدة": "New Alamein", "الضبعة": "El-Dabaa", "سيدي عبد الرحمن": "Sidi Abdel Rahman", "رأس الحكمة": "Ras El-Hekma", "مارينا": "Marina", "سيدي كرير": "Sidi Kerir", "الإسكندرية": "Alexandria", "برج العرب": "Borg El-Arab", "العجمي": "Agami", "المنتزه": "El-Montazah", "سموحة": "Smouha", "المنصورة": "Mansoura", "طلخا": "Talkha", "ميت غمر": "Mit Ghamr", "السنبلاوين": "El-Senbellawein", "أجا": "Aga", "دكرنس": "Dekernes", "القاهرة": "Cairo", "الجيزة": "Giza", "الساحل الشمالي": "North Coast", "الدقهلية": "Dakahlia", "الغربية": "Gharbia", "6 أكتوبر": "6th of October", "الشيخ زايد": "Sheikh Zayed", "الهرم": "Haram", "فيصل": "Faisal", "إمبابة": "Imbaba", "العياط": "El-Ayyat"};
const cityEn = (c,g)=>{ const k=String(c||"").trim(); if(CITY_EN[k]) return CITY_EN[k]; const ge=(typeof allGovs!=="undefined"?(allGovs.find(x=>x[0]===g)||[])[1]:""); return ge||k; };

const finishes = [["shell","عظم","Shell"],["half","نص تشطيب","Semi-finished"],["full","تشطيب كامل","Fully finished"],["lux","سوبر لوكس","Super lux"],["ultra","الترا سوبر لوكس","Ultra super lux"]];
const statuses = [["ready","جاهز","Ready"],["construction","تحت الإنشاء","Under construction"]];
const subs = [
 ["std","شقة عادية","Standard apartment","",""],
 ["duplex","دوبلكس","Duplex","دورين متصلين بسلم داخلي.","Two floors connected by an internal staircase."],
 ["triplex","تريبلكس","Triplex","تلات أدوار متصلين بسلم داخلي.","Three floors connected by an internal staircase."],
 ["roof","روف","Roof apartment","شقة في السطح، غالبًا مع مساحة سطح مكشوفة.","An apartment on the roof, usually with an open roof area."],
 ["penthouse","بنتهاوس","Penthouse","شقة في آخر دور في البرج، غالبًا بتراس.","An apartment on the top floor of the building, usually with a terrace."],
 ["garden","شقة بجاردن","Garden apartment","شقة في الدور الأرضي بحديقة خاصة.","A ground-floor apartment with a private garden."],
 ["studio","استوديو","Studio","غرفة واحدة مفتوحة بحمام ومطبخ.","One open room with a bathroom and kitchen."],
 ["furnished","شقة مفروشة","Furnished apartment","شقة مفروشة وجاهزة للسكن.","A furnished, move-in ready apartment."],
 ["room","غرفة للإيجار","Room for rent","غرفة واحدة للإيجار داخل شقة.","A single room for rent inside an apartment."]
];
const RENT_SUBS=["furnished","room"];
const subsFor=deal=>subs.filter(x=>deal==="rent"||!RENT_SUBS.includes(x[0]));
const governorates = [["القاهرة","Cairo"],["الجيزة","Giza"],["الإسكندرية","Alexandria"],["القليوبية","Qalyubia"],["الشرقية","Sharqia"],["الدقهلية","Dakahlia"],["الغربية","Gharbia"],["المنوفية","Monufia"],["كفر الشيخ","Kafr El-Sheikh"],["البحيرة","Beheira"],["دمياط","Damietta"],["بورسعيد","Port Said"],["الإسماعيلية","Ismailia"],["السويس","Suez"],["شمال سيناء","North Sinai"],["جنوب سيناء","South Sinai"],["الفيوم","Faiyum"],["بني سويف","Beni Suef"],["المنيا","Minya"],["أسيوط","Asyut"],["سوهاج","Sohag"],["قنا","Qena"],["الأقصر","Luxor"],["أسوان","Aswan"],["البحر الأحمر","Red Sea"],["الوادي الجديد","New Valley"],["مطروح","Matrouh"]];
const regions = [["الساحل الشمالي","North Coast"]];
const allGovs = [...governorates,...regions];
const COASTAL = ["الساحل الشمالي","مطروح","البحر الأحمر","جنوب سيناء","شمال سيناء","بورسعيد","دمياط","الإسكندرية"];
const SVGW='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const areaKinds = [
 ["agri","زراعية","Agricultural",SVGW+'<path d="M12 21V9"/><path d="M12 13c-3.5 0-5.5-2-5.5-5.5 3.500 0 5.500 2 5.500 5.500Z"/><path d="M12 16c3.500 0 5.500-2 5.500-5.500-3.500 0-5.500 2-5.500 5.500Z"/><path d="M12 9c0-2.500 1-4.500 3-6"/></svg>'],
 ["coastal","ساحلية","Coastal",SVGW+'<path d="M2 8c2.500-2 4.500-2 7 0s4.500 2 7 0 4-2 6 0"/><path d="M2 13c2.500-2 4.500-2 7 0s4.500 2 7 0 4-2 6 0"/><path d="M2 18c2.500-2 4.500-2 7 0s4.500 2 7 0 4-2 6 0"/></svg>'],
 ["mountain","جبلية","Mountain",SVGW+'<path d="m3 20 6-11 4 7 3-4 5 8Z"/></svg>']
];
const kindName = k=>{const f=areaKinds.find(x=>x[0]===k);return f?t(f[1],f[2]):""};
const kindMatch = (l,k)=> k==="all"||l.areaKind===k||(k==="coastal"&&COASTAL.includes(l.gov));
const kindChipsHTML = (name,val,withAny,anyLabel)=> `<div class="chips" data-name="${name}">`+(withAny?`<button type="button" class="chip${val==="all"||val===""?" on":""}" data-value="${name==="add-areaKind"?"":"all"}">${esc(anyLabel)}</button>`:"")+areaKinds.map(k=>`<button type="button" class="chip${val===k[0]?" on":""}" data-value="${k[0]}" style="display:inline-flex;align-items:center;gap:6px">${k[3]}${esc(t(k[1],k[2]))}</button>`).join("")+`</div>`;
const dealName = d=> d==="rent"?t("إيجار","Rent"):t("بيع","Sale");
const cityList = g=> g==="الغربية"?gharbiaCities.map(c=>c[0]):((typeof MAJOR!=="undefined"&&MAJOR[g])||[]);
const cityLabel = c=>{const f=gharbiaCities.find(x=>x[0]===c);return f?t(f[0],f[1]):c};
const yearly = [
 {ar:"2021",en:"2021",nominal:"+3.6%",realAr:"نقص 2.2%",realEn:"down 2.2%"},
 {ar:"2022",en:"2022",nominal:"+25.4%",realAr:"زيادة 3.4%",realEn:"up 3.4%"},
 {ar:"2023",en:"2023",nominal:"+41.9%",realAr:"زيادة 6.1%",realEn:"up 6.1%"},
 {ar:"2024",en:"2024",nominal:"+18.2%",realAr:"نقص 4.8%",realEn:"down 4.8%"},
 {ar:"أكتوبر 2025 (مقارنة بأكتوبر 2024)",en:"October 2025 (vs October 2024)",nominal:"+13.25%",realAr:"زيادة 0.67%",realEn:"up 0.67%"}
];
const listings = [];
/* ============ state / helpers ============ */
const LS_LANG="qastha-lang", LS_THEME="qastha-theme";
let lang = "ar", theme = null;
try{ lang = localStorage.getItem(LS_LANG)==="en" ? "en" : "ar"; }catch(e){}
try{ theme = localStorage.getItem(LS_THEME); }catch(e){}
if(theme!=="light"&&theme!=="dark") theme = "dark";
const t = (ar,en)=> lang==="ar"?ar:en;
const fmt = n=> Math.round(n).toLocaleString("en-US");
const egp = n=> t(`${fmt(n)} جنيه`,`EGP ${fmt(n)}`);
const monthlyHTML=(m,months)=>`<span class="cm-line"><span class="cm-num">${egp(m)}</span><span class="cm-per">${t(`الشهر / ${months}`,`month / ${months}`)}</span></span><span class="cm-sub">${t("قسط متساوي","equal installments")}</span>`;
const fitMonthly=()=>{const el=document.getElementById("cMonthly"); if(!el) return; const line=el.querySelector(".cm-line"); if(!line) return; el.classList.toggle("cm-tight", line.scrollWidth>el.clientWidth-2);};
const ctA = (txt,topic)=> `href="#/contact" data-ct="${esc(topic||"general")}" data-ctmsg="${esc(txt||"")}"`;
const num = s=> (s===""||s===null||s===undefined||isNaN(Number(s))) ? null : Number(s);
const esc = s=> String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const finishName = k=>{const f=finishes.find(x=>x[0]===k);return f?t(f[1],f[2]):""};
const statusName = k=>{const f=statuses.find(x=>x[0]===k);return f?t(f[1],f[2]):""};
const subName = k=>{const f=subs.find(x=>x[0]===k);return f?t(f[1],f[2]):""};
const subHelp = k=>{const f=subs.find(x=>x[0]===k);return f?t(f[3],f[4]):""};
const govName = g=>{const f=allGovs.find(x=>x[0]===g);return f?t(f[0],f[1]):g};
const cityName = l=>{const f=gharbiaCities.find(x=>x[0]===l.city);if(f)return t(f[0],f[1]);return lang==="ar"?l.city:cityEn(l.city,l.gov)};
const monthYear = v=> v?`${v.slice(5,7)}/${v.slice(0,4)}`:"";
const canCash = l=> l.deal!=="rent" && (!l.inst || !!l.cashOk);
const ep = l=> l.now!=null ? l.now : l.price*(1-(l.discount||0)/100);
const pricePerM2 = l=> ep(l)/l.size;
const monthlyAt = (l,down)=> l.inst ? (ep(l)-down)/l.inst.months : 0;
const ppmHTML = l=> l.deal==="rent"?"":(l.discount?`<s class="old">${fmt(l.price/l.size)}</s> `:"")+fmt(pricePerM2(l));
const priceHTML = l=> l.deal==="rent" ? `${egp(l.price)} <small>${t("/ شهر","/ month")}</small>` : l.discount ? `<s class="old">${egp(l.price)}</s> ${egp(ep(l))}` : egp(l.price);
const typeEn = v=> types.find(x=>x.v===v).en;
/* where a listing's WhatsApp CTA goes: the owner's number when the listing carries
   one, otherwise the site's own contact number */
const SITE_WA = "201005891879";
const waNumber = l=>{
  const d=String((l&&(l.phone||l.contact))||"").replace(/[^0-9]/g,"");
  if(d.length>=10){ if(d.indexOf("0")===0) return "20"+d.slice(1); return d; }
  return SITE_WA;
};
/* ============ icons (inline SVG) ============ */
const IC = {
 pin:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
 area:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M3 12h18"/></svg>',
 bed:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M2 17h20"/></svg>',
 bath:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16a1 1 0 0 1 1 1 6 6 0 0 1-6 6H9a6 6 0 0 1-6-6 1 1 0 0 1 1-1Zm2 0V5a2 2 0 0 1 4 0"/></svg>',
 floor:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M10 7h2M10 11h2M10 15h2M14 7h2M14 11h2M14 15h2"/></svg>',
 finish:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h12v4H4zM16 5h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-7v3M11 13h2v8h-2z"/></svg>',
 wa:'<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.4-3c-.3-.4 0-.5.2-.8l.4-.5c.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.2-.2 3.9a12 12 0 0 0 4.6 4.4c1.7.8 2.4.9 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2z"/></svg>',
 sun:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 moon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
 menu:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 chev:'<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
 arrow:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
 check:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
 shield:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/></svg>',
 mail:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
 chat:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4c-1.5 0-3-.4-4.2-1.1L3 20l1.3-5.2A8.4 8.4 0 1 1 21 11.5z"/></svg>',
 logo:'<svg class="logo" viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#E9C565"/><path d="M9 19 L20 9 L31 19 V30 H24 V23 H16 V30 H9 Z" fill="#0A0F0C"/></svg>'
};
/* ============ shared messages ============ */
const addMsg = ()=> t(
 ["السلام عليكم، عايز أضيف عقاري على قسطها.","","النوع (شقة / فيلا / قصور / أرض / مبنى / شاليه / فنادق / محلات) ونوع الإعلان (بيع / إيجار):","نوع الشقة (عادية / دوبلكس / تريبلكس / روف / بنتهاوس / جاردن / استوديو):","المحافظة والمدينة والمنطقة والشارع:","المساحة:","الدور (لحد 40):","جاردن (لو فيه: المساحة):","عدد الغرف والحمامات:","التشطيب:","سنة البناء:","السعر:","الدفع (كاش / تقسيط) والمقدم وعدد الشهور:","الحالة (جاهز / تحت الإنشاء):","موعد الاستلام (التاريخ المتوقع لو تحت الإنشاء):","التصالح والأوراق:","رقم للتواصل:","","وهبعت الصور في نفس الشات."].join("\n"),
 ["Hello, I would like to add my property to Qastha.","","Type (apartment / villa / palace / land / building / chalet / hotel / shop) and deal (sale / rent):","Apartment kind (standard / duplex / triplex / roof / penthouse / garden / studio):","Governorate, city, area and street:","Size:","Floor (up to 40):","Garden (if any: size):","Rooms and bathrooms:","Finishing:","Year built:","Price:","Payment (cash / installments), down payment and months:","Status (ready / under construction):","Delivery date (expected date if under construction):","Reconciliation and papers:","Contact number:","","I will send the photos in this chat."].join("\n"));
const helpMsg = ()=> t("السلام عليكم، عندي سؤال أو مشكلة بخصوص قسطها:","Hello, I have a question or problem about Qastha:");
const askMsg = ()=> t("السلام عليكم، عايز أسأل عن قسطها.","Hello, I have a question about Qastha.");
/* ============ filter model ============ */
const F02 = {code:"",deal:"all",kind:"all",gov:"all",city:"all",type:"all",rooms:"all",baths:"all",finish:"all",pay:"all",aMin:"",aMax:"",aTarget:"",sub:"all",status:"all",dYear:"",gMin:"",fMin:"",fMax:"",pMin:"",pMax:"",mMin:"",mMax:"",dMin:"",dMax:"",sort:"new"};
let F = {...F02};

/* ================= free-text search (one box -> filters) ================= */
let Q = "", QF = {}, Qraw = "", Q_loose = false;
let QPATCH = {};   /* the fields the current search overrode, so they can be handed back */
const Q_TYPES = {"شقه":"شقة","شقق":"شقة","apartment":"شقة","apartments":"شقة","flat":"شقة","فيلا":"فيلا","فيلات":"فيلا","villa":"فيلا","villas":"فيلا","قصر":"قصور","قصور":"قصور","palace":"قصور","ارض":"أرض","اراضي":"أرض","land":"أرض","مبني":"مبنى","building":"مبنى","شاليه":"شاليه","شاليهات":"شاليه","chalet":"شاليه","فندق":"فنادق","فنادق":"فنادق","hotel":"فنادق","محل":"محلات","محلات":"محلات","shop":"محلات","روف":"شقة","دوبلكس":"شقة","استوديو":"شقة","studio":"شقة","duplex":"شقة","roof":"شقة"};
const Q_ALIAS = {
 "المحله":{city:"المحلة الكبرى",gov:"الغربية"},"mahalla":{city:"المحلة الكبرى",gov:"الغربية"},"el mahalla":{city:"المحلة الكبرى",gov:"الغربية"},
 "طنطا":{city:"طنطا",gov:"الغربية"},"tanta":{city:"طنطا",gov:"الغربية"},
 "اسكندريه":{city:"الإسكندرية",gov:"الإسكندرية"},"alexandria":{city:"الإسكندرية",gov:"الإسكندرية"},"alex":{city:"الإسكندرية",gov:"الإسكندرية"},
 "سموحه":{city:"سموحة",gov:"الإسكندرية"},"smouha":{city:"سموحة",gov:"الإسكندرية"},
 "المنصوره":{city:"المنصورة",gov:"الدقهلية"},"mansoura":{city:"المنصورة",gov:"الدقهلية"},
 "التجمع":{city:"التجمع الخامس",gov:"القاهرة"},"التجمع الخامس":{city:"التجمع الخامس",gov:"القاهرة"},
 "قاهره الجديده":{city:"القاهرة الجديدة",gov:"القاهرة"},"new cairo":{city:"القاهرة الجديدة",gov:"القاهرة"},
 "مدينه نصر":{city:"مدينة نصر",gov:"القاهرة"},"nasr city":{city:"مدينة نصر",gov:"القاهرة"},
 "المعادي":{city:"المعادي",gov:"القاهرة"},"maadi":{city:"المعادي",gov:"القاهرة"},
 "6 اكتوبر":{city:"6 أكتوبر",gov:"الجيزة"},"اكتوبر":{city:"6 أكتوبر",gov:"الجيزة"},"october":{city:"6 أكتوبر",gov:"الجيزة"},
 "زايد":{city:"الشيخ زايد",gov:"الجيزة"},"zayed":{city:"الشيخ زايد",gov:"الجيزة"},
 "سيدي عبد الرحمن":{city:"سيدي عبد الرحمن",gov:"الساحل الشمالي"},"sidi abdel rahman":{city:"سيدي عبد الرحمن",gov:"الساحل الشمالي"},
 "الساحل":{gov:"الساحل الشمالي"},"sahel":{gov:"الساحل الشمالي"},"الساحل الشمالي":{gov:"الساحل الشمالي"},"north coast":{gov:"الساحل الشمالي"},
 "العاصمه الاداريه":{city:"العاصمة الإدارية",gov:"القاهرة"},"new capital":{city:"العاصمة الإدارية",gov:"القاهرة"}
};
const Q_STOP = ["شقه","شقق","apartment","apartments","flat","فيلا","villa","villas","شاليه","chalet","ارض","land","مبني","building","محل","محلات","shop","shops","فندق","فنادق","hotel","قصور","قصر","palace","في","فى","in","of","with","علي","على","و","and","متر","مترا","م2","m2","sqm","meter","meters","غرف","غرفه","غرفة","rooms","room","bedrooms","bed","تقسيط","قسط","قسطها","مقدم","دفعه","تحت","اقل","لحد","حدود","فوق","اكتر","اكثر","من","ل","الي","الى","بيع","لبيع","للبيع","ايجار","للايجار","rent","sale","جنيه","جنيهات","egp","الف","مليون","million","thousand","k","m","شهر","شهري","monthly","installment","per","month","budget","max","min","under","below","above","over","مساحه","size","غرفه"];
function qNorm(s){ return String(s==null?"":s)
  .replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-0x0660))
  .replace(/[\u06F0-\u06F9]/g,c=>String(c.charCodeAt(0)-0x06F0))
  .replace(/[\u064B-\u0652\u0640]/g,"").replace(/[إأآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
  .toLowerCase()
  /* keep the numbers a buyer types intact: «1,150,000» and «1.5 مليون» are both amounts */
  .replace(/(\d)[.,](\d{3})(?!\d)/g,"$1$2").replace(/(\d)[.,](\d{3})(?!\d)/g,"$1$2")
  .replace(/(\d)[.,،٫](\d)/g,"$1\u0001$2")
  .replace(/[.,،]/g," ").replace(/\u0001/g,".").replace(/\s+/g," ").trim(); }
function qMoney(n,u){ const v=Number(String(n).replace(/,/g,"")); if(!v) return null;
  if(/مليون|million/.test(u)) return Math.round(v*1e6); if(/الف|thousand/.test(u)) return Math.round(v*1e3);
  if(u==="k") return Math.round(v*1e3); if(u==="m") return Math.round(v*1e6); return Math.round(v); }
/* Arabic plural for a count of properties: 1 عقار واحد · 2 عقارين · 3–10 عقارات · 11+ عقارًا */
function arProps(n){ n=Number(n)||0; const k=n%100;
  if(n===1) return "عقار واحد";
  if(n===2) return "عقارين";
  if(k>=3&&k<=10) return `${n} عقارات`;
  return `${n} عقارًا`; }
function arUnit(n,one,two,few,many){ n=Number(n)||0; const k=n%100;
  if(n===1) return one;
  if(n===2) return two;
  if(k>=3&&k<=10) return n+" "+few;
  return n+" "+many; }
function arPhotoCount(n){ n=Number(n)||0; const k=n%100;
  if(n===0) return "";
  if(n===1) return "صورة واحدة";
  if(n===2) return "صورتين";
  if(k>=3&&k<=10) return `${n} صور`;
  return `${n} صورة`; }
function arPhotos(n){ n=Number(n)||0; const k=n%100;
  if(n===1) return "صورة واحدة مختارة";
  if(n===2) return "صورتين مختارتين";
  if(k>=3&&k<=10) return `${n} صور مختارة`;
  return `${n} صورة مختارة`; }
function arPropsMatch(n){ n=Number(n)||0; const k=n%100;
  if(n===1) return "عقار واحد مطابق";
  if(n===2) return "عقارين مطابقين";
  if(k>=3&&k<=10) return `${n} عقارات مطابقة`;
  return `${n} عقارًا مطابقًا`; }
let Q_TABLES=null;
function qTables(){
  if(Q_TABLES) return Q_TABLES;
  const cities={}, govs={};
  try{ gharbiaCities.forEach(c=>{ cities[qNorm(c[0])]={city:c[0],gov:"الغربية"}; cities[qNorm(c[1])]={city:c[0],gov:"الغربية"}; }); }catch(e){}
  try{ Object.keys(MAJOR).forEach(g=>MAJOR[g].forEach(c=>{ const k=qNorm(c); if(!cities[k]) cities[k]={city:c,gov:g}; })); }catch(e){}
  try{ allGovs.forEach(g=>{ govs[qNorm(g[0])]=g[0]; govs[qNorm(g[1])]=g[0]; }); }catch(e){}
  Q_TABLES={cities,govs}; return Q_TABLES;
}
function parseSearch(raw){
  const q=qNorm(raw), out={}; if(!q) return out;
  /* a listing code is not an amount: QS-50955 must find the listing, not filter a price */
  const code=q.replace(/\s+/g,"").match(/^(qs-?(\d{3,})|demo-\d+)$/);
  if(code){ out.code=/^demo-/.test(code[1])?code[1]:("qs-"+code[2]); return out; }
  const {cities,govs}=qTables(); let work=q;
  const eat=re=>{ const m=work.match(re); if(m){ work=work.replace(m[0]," "); return m; } return null; };
  if(/ايجار|للايجار|rent/.test(q)) out.deal="rent"; else if(/بيع|لبيع|sale|buy|purchase/.test(q)) out.deal="sale";
  /* a place name must never be read as a property type: «المحله» contains «محل» */
  let qType=q;
  { const locs=Object.assign({},Q_ALIAS,cities), keys=[];
    for(const k in locs) keys.push(k);
    for(const k in govs) keys.push(k);
    keys.sort((a,b)=>b.length-a.length).forEach(k=>{ if(k&&k.length>2) qType=qType.split(k).join(" "); }); }
  for(const k in Q_TYPES){ if(qType.includes(k)){ out.type=Q_TYPES[k]; break; } }
  const sz=eat(/(\d{2,4})\s*(?:متر|م2|م٢|m2|m²|sqm|meter|meters)/)||eat(/(?:مساحه|size)\s*(\d{2,4})/);
  if(sz){ const n=Number(sz[1]);
    if(/(من|اكتر من|فوق|over|from|above)\s*\d{2,4}\s*(?:متر|م2|m2|sqm)/.test(q)) out.aMin=String(n);
    else { out.aMin=String(Math.round(n*0.85)); out.aMax=String(Math.round(n*1.15)); } }
  const rm=eat(/(\d)\s*(?:غرف|غرفه|اوض|اوضه|rooms?|bedrooms?|bed)/); if(rm) out.rooms=String(Number(rm[1]));
  let hit=null; const pool=Object.assign({},Q_ALIAS,cities);
  for(const k in pool){ if(k&&q.includes(k)&&(!hit||k.length>hit.key.length)) hit=Object.assign({key:k},pool[k]); }
  if(hit){ out.city=hit.city; if(!out.gov&&hit.gov) out.gov=hit.gov; work=work.replace(new RegExp(hit.key,"g")," "); }
  else { let gh=null; for(const k in govs){ if(k.length>2&&q.includes(k)&&(!gh||k.length>gh.length)) gh=k; }
    if(gh){ out.gov=govs[gh]; work=work.replace(new RegExp(gh,"g")," "); }
    else { let ah=null; for(const k in Q_ALIAS){ if(Q_ALIAS[k].gov&&k.length>2&&q.includes(k)&&(!ah||k.length>ah.length)) ah=k; } if(ah){ out.gov=Q_ALIAS[ah].gov; work=work.replace(new RegExp(ah,"g")," "); } } }
  const re=/(\d[\d,\.]*)\s*(مليون|الف|million|thousand|k|m)?/g; let mm; const money=[];
  while((mm=re.exec(work))){ const v=qMoney(mm[1],mm[2]||""); if(!v) continue; money.push({v,before:work.slice(Math.max(0,mm.index-18),mm.index),unit:mm[2]||""}); }
  for(const m of money){
    const b=m.before;
    const down=/(تحت|اقل|لحد|حدود|max|under|below|budget)/.test(b);
    const up=/(فوق|اكتر|اكثر|ابدا من|from|above|over|min|at least)/.test(b) && !down;
    if(/مقدم|دفعه|down|deposit/.test(b)){ out[up?"dMin":"dMax"]=String(m.v); continue; }
    if(/قسط|شهري|monthly|installment|per month/.test(b)){ out[up?"mMin":"mMax"]=String(m.v); continue; }
    if(up){ out.pMin=String(m.v); continue; }
    if(down){ out.pMax=String(m.v); continue; }
    if(m.unit) out.pMax=String(m.v);
  }
  let rest=work.replace(/(^| )و(?=[\u0600-\u06FF])/g," ");
  Q_STOP.forEach(w=>{ rest=rest.replace(new RegExp("(^| )"+w+"($| )","g")," "); });
  rest=rest.replace(/(^| )و(?=[\u0600-\u06FF])/g," ");
  Q_STOP.forEach(w=>{ rest=rest.replace(new RegExp("(^| )"+w+"($| )","g")," "); });
  rest=rest.replace(/\d[\d,\.]*/g," ").replace(/(^| )(في|فى|in|of|with|علي|على)($| )/g," ").replace(/\s+/g," ").trim();
  if(rest.length>1) out.free=rest;
  return out;
}
function qBlob(l){ return JSON.stringify([l.titleAr,l.titleEn,l.placeAr,l.placeEn,l.city,l.gov,l.type]).toLowerCase(); }
function qChipsHTML(){
  const p=QF, ch=[];
  const typeEn={"شقة":"Apartment","فيلا":"Villa","قصور":"Palace","أرض":"Land","مبنى":"Building","شاليه":"Chalet","فنادق":"Hotel","محلات":"Shop"};
  if(p.type) ch.push(t(p.type,typeEn[p.type]||p.type));
  if(p.aMin) ch.push(t("مساحة "+p.aMin+" لـ "+p.aMax+" متر","area "+p.aMin+"-"+p.aMax+" m2"));
  if(p.city) ch.push(t(p.city,cityEn(p.city,p.gov)));
  else if(p.gov) ch.push(t(p.gov,(allGovs.find(x=>x[0]===p.gov)||[])[1]||p.gov));
  if(p.rooms) ch.push(t(p.rooms+" غرف",p.rooms+(Number(p.rooms)>1?" rooms":" room")));
  const n=v=>Number(v).toLocaleString("en-US");
  if(p.pMax) ch.push(t("السعر لحد "+n(p.pMax)+" جنيه","price up to "+n(p.pMax)));
  if(p.pMin) ch.push(t("السعر فوق "+n(p.pMin)+" جنيه","price from "+n(p.pMin)));
  if(p.mMax) ch.push(t("القسط لحد "+n(p.mMax)+" جنيه","monthly up to "+n(p.mMax)));
  if(p.mMin) ch.push(t("القسط فوق "+n(p.mMin)+" جنيه","monthly from "+n(p.mMin)));
  if(p.dMax) ch.push(t("المقدم لحد "+n(p.dMax)+" جنيه","down up to "+n(p.dMax)));
  if(p.dMin) ch.push(t("المقدم فوق "+n(p.dMin)+" جنيه","down from "+n(p.dMin)));
  if(p.deal) ch.push(p.deal==="rent"?t("إيجار","Rent"):t("بيع","Sale"));
  const items=ch.map(x=>({label:x,apply:true}));
  if(p.free) items.push({label:Q_loose?t("مش لاقي «"+p.free+"» — دي نتايج باقي البحث","No match for \u201c"+p.free+"\u201d — showing the rest"):("«"+p.free+"»"),apply:false});
  return items.map(it=> it.apply
    ? `<button type="button" class="qc" data-q="${esc(it.label)}" title="${esc(t("دوّر على "+it.label,"Search for "+it.label))}">${esc(it.label)}</button>`
    : `<span class="qc${Q_loose?" no":""}">${esc(it.label)}</span>`).join("");
}

const areaChips = [["30-50",30,50],["50-100",50,100],["100-150",100,150],["150-200",150,200],["200-250",200,250],["250-300",250,300],["300-400",300,400],["400-",400,null]];
const floorChips = [["g",0,0],["1-5",1,5],["6-10",6,10],["11-15",11,15],["16-20",16,20],["21-30",21,30],["31-40",31,40]];
function applyFilters(f){
  let aMin=num(f.aMin), aMax=num(f.aMax);
  const target=num(f.aTarget);
  if(target){ aMin=Math.floor(target*0.9); aMax=Math.ceil(target*1.1); }
  const dYear=num(f.dYear),gMin=num(f.gMin),fMin=num(f.fMin),fMax=num(f.fMax),pMin=num(f.pMin),pMax=num(f.pMax),mMin=num(f.mMin),mMax=num(f.mMax),dMin=num(f.dMin),dMax=num(f.dMax);
  let out = listings.filter(l=>
    (f.deal==="all"||l.deal===f.deal)&&kindMatch(l,f.kind)&&(f.gov==="all"||l.gov===f.gov)&&(f.city==="all"||l.city===f.city)&&(f.type==="all"||l.type===f.type)&&
    (f.rooms==="all"||(f.rooms==="5"?l.rooms>=5:l.rooms===Number(f.rooms)))&&
    (f.baths==="all"||(f.baths==="3"?l.baths>=3:l.baths===Number(f.baths)))&&
    (f.finish==="all"||l.finish===f.finish)&&(f.pay==="all"||(f.pay==="inst"?!!l.inst:canCash(l)))&&
    (aMin===null||l.size>=aMin)&&(aMax===null||l.size<=aMax)&&
    (f.sub==="all"||l.sub===f.sub)&&(f.status==="all"||l.status===f.status)&&
    (dYear===null||l.status==="construction"&&!!l.expected&&Number(l.expected.slice(0,4))<=dYear)&&
    (gMin===null||l.garden>=gMin)&&(fMin===null||l.floor>=fMin)&&(fMax===null||l.floor<=fMax)&&
    (pMin===null||ep(l)>=pMin)&&(pMax===null||ep(l)<=pMax)&&
    (mMin===null||!!l.inst&&monthlyAt(l,l.inst.minDown)>=mMin)&&
    (mMax===null||!!l.inst&&monthlyAt(l,l.inst.minDown)<=mMax)&&
    (dMin===null||!!l.inst&&l.inst.minDown>=dMin)&&
    (dMax===null||!!l.inst&&l.inst.minDown<=dMax));
  if(f.code) out=out.filter(l=>l.id===f.code);
  if(Q){ const kept=out.filter(l=>qBlob(l).includes(Q)); if(kept.length){ out=kept; Q_loose=false; } else { Q_loose=true; } }
  const by={new:(a,b)=>b.added.localeCompare(a.added),pa:(a,b)=>ep(a)-ep(b),pd:(a,b)=>ep(b)-ep(a),sd:(a,b)=>b.size-a.size};
  out.sort(by[f.sort]||by.new);
  return [...out.filter(l=>l.featured),...out.filter(l=>!l.featured)];
}
/* ============ building blocks ============ */
const chips = (name,opts,val)=> `<div class="chips" data-name="${name}">`+opts.map(o=>
  `<button type="button" class="chip${String(o.value)===String(val)?" on":""}" data-value="${esc(String(o.value))}">${esc(o.label)}</button>`).join("")+`</div>`;
const fblock = (label,inner)=> `<div class="fblock"><span class="flabel">${label}</span>${inner}</div>`;
const numfield = (name,label,val,ph)=> `<label class="numfield"><span>${esc(label)}</span><input type="number" inputmode="numeric" min="0" data-num="${name}" value="${esc(val)}" placeholder="${ph||""}"></label>`;
const photo0=l=>(l.photos&&l.photos[0])||{src:"icon-512.png",ar:"",en:""};
function cardHTML(l){
  const floorTxt = l.floor===0 ? t("أرضي","Ground") : t(`الدور ${l.floor}`,`Floor ${l.floor}`);
  const badges = [];
  if(l.verified) badges.push(`<span class="badge ver" title="${t("موثّق","Verified")}">✓ ${t("موثّق","Verified")}</span>`);
  if(l.featured) badges.push(`<span class="badge feat" title="${t("إعلان مميز","Featured")}">★<span class="sr">${t("إعلان مميز","Featured")}</span></span>`);
  if(l.discount&&l.deal!=="rent") badges.push(`<span class="badge disc">${t(`خصم <bdi dir="ltr">${l.discount}%</bdi>`,`${l.discount}% off`)}</span>`);
  if(l.deal==="rent") badges.push(`<span class="badge inst">${t("إيجار","For rent")}</span>`);
  else badges.push(`<span class="badge ${l.inst?"inst":""}">${l.status==="construction"?t("تحت الإنشاء","Under construction"):l.inst?t("بالتقسيط","Installments"):t("كاش","Cash")}</span>`);
  if(l.deal!=="rent"&&l.inst&&l.cashOk) badges.push(`<span class="badge">${t("كاش","Cash")}</span>`);
  if(l.sub!=="std"&&l.type==="شقة") badges.push(`<span class="badge kind">${subName(l.sub)}</span>`);
  badges.push(`<span class="badge">${t(l.type,typeEn(l.type))}</span>`);
  return `<a class="card${l.featured?" featured":""}" href="#/${l.id}">
    <div class="card-media"><img src="${photo0(l).src}" alt="${esc(t(photo0(l).ar,photo0(l).en))}" loading="lazy"><div class="badges">${badges.join("")}</div></div>
    <div class="card-body">
      <div class="card-price">${priceHTML(l)} ${l.deal==="rent"?"":`<small>${t(`${ppmHTML(l)} جنيه/متر`,`EGP ${ppmHTML(l)}/m2`)}</small>`}</div>
      <div class="card-title">${esc(t(l.titleAr,l.titleEn))}</div>
      <div class="card-loc">${IC.pin}<span>${esc(cityName(l))}، ${esc(govName(l.gov))}</span></div>
      <div class="attrs">
        <span class="attr">${IC.area}${t(`${l.size} متر`,`${l.size} m2`)}</span>
        ${["شقة","فيلا","شاليه","فنادق","قصور"].includes(l.type)&&l.rooms>0?`<span class="attr">${IC.bed}${t(arUnit(l.rooms,"غرفة واحدة","غرفتين","غرف","غرفة"),`${l.rooms} rooms`)}</span>${l.baths>0?`<span class="attr">${IC.bath}${t(arUnit(l.baths,"حمام واحد","حمامتين","حمامات","حمام"),`${l.baths} bath`)}</span>`:""}`:""}
        ${["شقة","مبنى"].includes(l.type)&&l.floor!=null?`<span class="attr">${IC.floor}${floorTxt}</span>`:""}
        <span class="attr">${IC.finish}${finishName(l.finish)}</span>
        ${l.status==="construction"&&l.expected?`<span class="attr">${t(`التسليم ${monthYear(l.expected)}`,`Delivery ${monthYear(l.expected)}`)}</span>`:""}
        ${l.garden>0?`<span class="attr">${t(`جاردن ${l.garden} متر`,`Garden ${l.garden} m2`)}</span>`:""}
      </div>
      ${l.inst?`<div class="inst-line">${IC.check}${t(`المقدم من ${fmt(l.inst.minDown)} · القسط ${fmt(monthlyAt(l,l.inst.minDown))} جنيه/شهر`,`Down from ${fmt(l.inst.minDown)} · EGP ${fmt(monthlyAt(l,l.inst.minDown))}/month`)}</div>`:""}
      <span class="card-more">${t("التفاصيل","Details")}${IC.arrow}</span>
    </div></a>`;
}
/* ============ header / footer ============ */
const NAV = [["",t("الرئيسية","Home")],["request",t("اطلب عقار","Request a property")],["tips",t("نصائح عقارية","Real estate tips")],["valuation",t("تقييم","Valuation")],["research",t("أبحاث ودراسات","Research")],["prices",t("الأسعار","Prices")],["brokers",t("للوسطاء","Brokers")]];
function headerHTML(route){
  const links = NAV.map(([r,lbl])=>`<a href="#/${r}" class="${r===route?"active":""}">${lbl}</a>`).join("");
  return `<header class="topbar"><div class="wrap topbar-inner">
    <a class="brand" href="#/">${IC.logo}<span>${t("قسطها","Qastha")}<small>${t("عقارات للبيع بالتقسيط","Properties in installments")}</small></span></a>
    <nav class="nav">${links}</nav>
    <span class="spacer"></span>
    <button class="iconbtn install-btn" data-act="install" aria-label="ثبّت قسطها على شاشتك" title="ثبّت قسطها على شاشتك"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/></svg></button>
    <button class="iconbtn" id="themeBtn" aria-label="${theme==="dark"?t("الوضع الفاتح","Light mode"):t("الوضع الداكن","Dark mode")}">${theme==="dark"?IC.sun:IC.moon}</button>
    <button class="btn btn-ghost btn-sm" id="langBtn">${lang==="ar"?"English":"عربي"}</button>
    <a class="btn btn-accent btn-sm" href="#/add"><span class="cta-txt">${t("أضف عقارك","Add your property")}</span></a>
    <button class="iconbtn burger" id="burger" aria-label="${t("القائمة","Menu")}">${IC.menu}</button>
  </div></header>
  <div class="installbar"><div class="wrap ib-in">
    <span class="ib-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/></svg></span>
    <div class="ib-tx"><b>${t("ثبّت قسطها على شاشتك","Install Qastha on your phone")}</b><small>${t("تفتح أسرع، وتشتغل من غير نت","Opens faster, works offline")}</small></div>
    <button class="btn btn-accent btn-sm" data-act="install">${t("تثبيت","Install")}</button>
    <button class="ib-x" data-act="install-hide" aria-label="${t("إغلاق","Close")}">×</button>
  </div></div>
  <div class="mobilemenu" id="mmenu">${links}<button class="btn btn-accent mminstall" data-act="install"><svg width="17" height="17" style="margin-inline-end:6px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/></svg>${t("ثبّت قسطها على شاشتك","Install Qastha")}</button><div class="mm-row"><button type="button" data-act="theme">${theme==="dark"?t("الوضع الفاتح","Light mode"):t("الوضع الداكن","Dark mode")}</button><button type="button" data-act="lang">${lang==="ar"?"English":"عربي"}</button></div></div>`;
}
function footerHTML(){
  return `<footer><div class="wrap">
    <div class="fcols">
      <div class="fcol">
        <div class="fbrand">${IC.logo}${t("قسطها","Qastha")}</div>
        <p>${t("قسطها منصة لعرض العقارات للبيع بالتقسيط، بتجمع الملاك والمشترين في مكان واحد، مع حاسبة أقساط لكل عقار.","Qastha lists properties for sale in installments, bringing owners and buyers together, with an installment calculator for every property.")}</p>
        <a class="fwa" ${ctA(askMsg())}>${t("تواصل معنا","Contact us")}</a>
      </div>
      <div class="fcol"><h4>${t("روابط مهمة","Quick links")}</h4><ul>
        ${NAV.map(([r,lbl])=>`<li><a href="#/${r}">${lbl}</a></li>`).join("")}
      </ul></div>
      <div class="fcol"><h4>${t("تواصل معنا","Contact")}</h4><ul>
        <li><a ${ctA(helpMsg())}>${t("الدعم والمساعدة","Help and support")}</a></li>
        <li><a href="#/add">${t("أضف عقارك","Add your property")}</a></li>
        <li><a href="mailto:mohamedelmasry129129@gmail.com" dir="ltr">mohamedelmasry129129@gmail.com</a></li>
         <li>${t("للشكاوى والتطوير:","Complaints &amp; suggestions:")} <a href="tel:01005891879" dir="ltr">01005891879</a></li>
      </ul></div>
    </div>
    <div class="fbottom"><span>${t("قسطها · الأسعار والشروط حسب إعلان المالك.","Qastha · Prices and terms are as stated in the owner's listing.")}</span><span class="sig" dir="ltr">BY MOHAMED ELMASRY</span><span>© ${new Date().getFullYear()} ${t("قسطها","Qastha")}</span></div>
  </div><div class="wrap" style="padding:18px 0 6px;text-align:center"><a href="#/status" style="color:#E9C565;font-weight:700;font-size:14px">حالة إعلانك</a></div>
</footer>`;
}
function trustHTML(){
  return `<div class="wrap"><div class="trust">
    <div class="titem"><span class="ticon">${IC.shield}</span><div><b>${t("حسب إعلان المالك","As stated by the owner")}</b><span>${t("الأسعار والشروط زي ما المالك معلنها.","Prices and terms are as the owner has listed them.")}</span></div></div>
    <div class="titem"><span class="ticon">${IC.check}</span><div><b>${t("حاسبة أقساط لكل عقار","A calculator for every property")}</b><span>${t("احسب المقدم والقسط الشهري قبل ما تكلمنا.","Work out the down payment and monthly installment before you message us.")}</span></div></div>
    <div class="titem"><span class="ticon">${IC.chat}</span><div><b>${t("الدعم","Support")}</b><span>${t("للأسئلة والمشاكل، ابعت لنا رسالة من الموقع.","For questions and problems, send us a message from the site.")}</span></div></div>
  </div></div>`;
}
/* ============ Home ============ */
function homeHTML(){
  const f=F, shown=applyFilters(f);
  const active = JSON.stringify(f)!==JSON.stringify(F02);
  const any=(a,e)=>({value:"all",label:t(a,e)});
  const govOptions=[any("كل المحافظات","All governorates"),...allGovs.map(g=>({value:g[0],label:t(g[0],g[1])}))];
  const typeOptions=[any("كل الأنواع","All types"),...types.map(x=>({value:x.v,label:t(x.v,x.en)}))];
  const cityOptions=[any("كل المدن","All cities"),...cityList(f.gov).map(c=>({value:c,label:cityLabel(c)}))];
  const dealOptions=[any("الكل","All"),{value:"sale",label:t("بيع","Sale")},{value:"rent",label:t("إيجار","Rent")}];
  const roomOptions=[any("أي عدد","Any"),...["1","2","3","4"].map(n=>({value:n,label:n})),{value:"5",label:"5+"}];
  const bathOptions=[any("أي عدد","Any"),{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3+"}];
  const finishOptions=[any("أي تشطيب","Any finishing"),...finishes.map(x=>({value:x[0],label:t(x[1],x[2])}))];
  const payOptions=[any("الكل","All"),{value:"inst",label:t("بالتقسيط","Installments")},{value:"cash",label:t("كاش","Cash")}];
  const sortOptions=[{value:"new",label:t("الأحدث","Newest")},{value:"pa",label:t("السعر: الأقل","Price: low to high")},{value:"pd",label:t("السعر: الأعلى","Price: high to low")},{value:"sd",label:t("المساحة: الأكبر","Size: largest")}];
  const aChip=(areaChips.find(c=>String(c[1])===(f.aMin||"0")&&(c[2]===null?f.aMax==="":String(c[2])===f.aMax)&&f.aTarget==="")||["all"])[0];
  const aOptions=[any("أي مساحة","Any size"),...areaChips.map(c=>({value:c[0],label:c[2]===null?t(`${c[1]}+ متر`,`${c[1]}+ m2`):t(`${c[1]}-${c[2]} متر`,`${c[1]}-${c[2]} m2`)}))];
  const fChip=(floorChips.find(c=>String(c[1])===f.fMin&&String(c[2])===f.fMax)||["all"])[0];
  const fOptions=[any("أي دور","Any floor"),...floorChips.map(c=>({value:c[0],label:c[0]==="g"?t("أرضي","Ground"):t(`${c[1]}-${c[2]}`,`${c[1]}-${c[2]}`)}))];
  const target=num(f.aTarget);
  const faqs=[
    {q:t("كيف أضيف عقاري؟","How do I add my property?"),a:t('اضغط على "أضف عقارك" واملأ فورم البيانات على الموقع وارفع الصور، وسنضيف العقار كارت في الصفحة.','Tap "Add your property", fill in the form on the site and upload the photos, and we add the property card to the page.')},
    {q:t("الأسعار نهائية؟","Are the prices final?"),a:t("الأسعار والشروط حسب إعلان المالك، والاتفاق النهائي بيتم مع المالك. حاسبة الأقساط تقريبية.","Prices and terms are as stated in the owner's listing, and the final agreement is made with the owner. The installment calculator is an estimate.")},
    {q:t("أرغب في معاينة عقار أو الاستفسار عنه","I want to view or ask about a property"),a:t("ابعت لنا رسالة من صفحة التواصل واكتب اسم العقار، وسنرد عليك.","Send us a message from the contact page with the property name and we will reply.")},
    {q:t("لدي مشكلة أو شكوى","I have a problem or complaint"),a:t("ابعت لنا رسالة وقول ما الذي حصل، وهنبص عليها.","Send us a message and tell us what happened, and we will look into it.")}
  ];
  return `
  <section class="hero heroimg"><picture><source media="(max-width:700px)" srcset="hero-m.jpg"><img class="hero-bg" src="hero.jpg" alt="" width="1600" height="667" fetchpriority="high"></picture><div class="wrap hero-inner">
    ${freePill()}<h1><span class="h1a">${t("عقارات للبيع","Properties for sale")}</span><span class="h1b">${t("بالتقسيط","in installments.")}</span></h1>
    <p>${t("ابحث بالمدينة والمساحة والدور والغرف والسعر والقسط، ومع كل عقار حاسبة أقساط.","Search by city, size, floor, rooms, price and installment. Every property has an installment calculator.")}</p>
    <form class="qs" id="qsForm" autocomplete="off">
      <label><span>${t("المحافظة","Governorate")}</span><select id="qsGov"><option value="all">${t("كل المحافظات","All governorates")}</option>${allGovs.map(g=>`<option value="${esc(g[0])}"${f.gov===g[0]?" selected":""}>${esc(t(g[0],g[1]))}</option>`).join("")}</select></label>
      <label><span>${t("نوع الإعلان","Deal")}</span><select id="qsDeal"><option value="all">${t("الكل","All")}</option><option value="sale"${f.deal==="sale"?" selected":""}>${t("بيع","Sale")}</option><option value="rent"${f.deal==="rent"?" selected":""}>${t("إيجار","Rent")}</option></select></label>
      <label><span>${t("النوع","Type")}</span><select id="qsType"><option value="all">${t("كل الأنواع","All types")}</option>${types.map(x=>`<option value="${esc(x.v)}"${f.type===x.v?" selected":""}>${esc(t(x.v,x.en))}</option>`).join("")}</select></label>
      <label><span>${t("أقصى ميزانية (جنيه)","Max budget (EGP)")}</span><input id="qsMax" type="number" inputmode="numeric" min="0" placeholder="${t("مثال: 2,000,000","e.g. 2,000,000")}" value="${esc(f.pMax)}"></label>
      <button class="btn btn-primary qs-go" type="submit">${t("ابحث","Search")}</button>
    </form>
  </div></section>
  <div class="statband"><div class="wrap">
    <div class="hero-stat"><b>${window.LST_LOADED?shown.length:"–"}</b><span>${t("عقار متاح","Properties listed")}</span></div>
    <div class="hero-stat"><b>${governorates.length}</b><span>${t("محافظة","Governorates")}</span></div>
    <div class="hero-stat"><b>0%</b><span>${t("فوائد على التقسيط","Installment interest")}</span></div>
  </div></div>
  ${stripHTML()}
  <div class="wrap" id="results">
    <details class="search-panel" id="filterbox">
      <summary>${IC.menu.replace('width="20" height="20"','width="18" height="18"')} ${t("فلتر البحث","Search filters")} ${active?`<span class="count">${shown.length}</span>`:""} ${IC.chev}</summary>
      <div class="fgrid">
        ${fblock(t("نوع الإعلان","Deal"),chips("deal",dealOptions,f.deal))}
        ${fblock(t("النوع","Type"),chips("type",typeOptions,f.type))}
        ${fblock(t("المحافظة أو المنطقة","Governorate or region"),chips("gov",govOptions,f.gov))}
        ${f.gov!=="all"&&cityList(f.gov).length?fblock(t("المدينة","City"),chips("city",cityOptions,f.city)):""}
        ${fblock(t("نوع المنطقة","Area type"),kindChipsHTML("kind",f.kind,true,t("الكل","All")))}
        ${fblock(t("المساحة","Size"),chips("area",aOptions,aChip)+`<div class="numpair">${numfield("aMin",t("من (متر)","Min (m2)"),f.aMin)}${numfield("aMax",t("لحد (متر)","Max (m2)"),f.aMax)}${numfield("aTarget",t("مساحة محددة (±10%)","Exact size (±10%)"),f.aTarget,"120")}</div>`)}
        ${target?`<div class="fnote">${t(`بيعرض من ${Math.floor(target*0.9)} لحد ${Math.ceil(target*1.1)} متر.`,`Showing ${Math.floor(target*0.9)} to ${Math.ceil(target*1.1)} m2.`)}</div>`:""}
        ${fblock(t("حالة العقار","Status"),chips("status",[any("الكل","All"),...statuses.map(x=>({value:x[0],label:t(x[1],x[2])}))],f.status)+(f.status==="construction"?`<div class="numpair">${numfield("dYear",t("التسليم لحد سنة","Delivery by year"),f.dYear,"2028")}</div>`:""))}
        ${fblock(t("نوع الشقة","Apartment kind"),chips("sub",[any("أي نوع","Any kind"),...subsFor(f.deal).map(x=>({value:x[0],label:t(x[1],x[2])}))],f.sub)+((f.sub!=="all"&&subHelp(f.sub))?`<div class="fnote">${subHelp(f.sub)}</div>`:"")+(f.sub==="garden"?`<div class="numpair">${numfield("gMin",t("أقل مساحة جاردن (متر)","Min garden (m2)"),f.gMin)}</div>`:""))}
        ${fblock(t("الدور","Floor"),chips("floor",fOptions,fChip)+`<div class="numpair">${numfield("fMin",t("من دور (0 أرضي)","From floor (0 = ground)"),f.fMin)}${numfield("fMax",t(`لحد دور (${MAX_FLOOR})`,`To floor (${MAX_FLOOR})`),f.fMax)}</div>`)}
        ${fblock(t("الغرف","Rooms"),chips("rooms",roomOptions,f.rooms))}
        ${fblock(t("الحمامات","Bathrooms"),chips("baths",bathOptions,f.baths))}
        ${fblock(t("التشطيب","Finishing"),chips("finish",finishOptions,f.finish))}
        ${fblock(f.deal==="rent"?t("الإيجار الشهري","Monthly rent"):t("السعر","Price"),`<div class="numpair">${numfield("pMin",t("أقل سعر (جنيه)","Min price (EGP)"),f.pMin)}${numfield("pMax",t("أقصى سعر (جنيه)","Max price (EGP)"),f.pMax)}</div>`)}
        ${f.deal==="rent"?"":fblock(t("طريقة الدفع","Payment"),chips("pay",payOptions,f.pay)+`<div class="numpair">${numfield("dMax",t("أقصى مقدم (جنيه)","Max down payment (EGP)"),f.dMax)}${numfield("mMax",t("أقصى قسط شهري (جنيه)","Max monthly (EGP)"),f.mMax)}</div>`)}
        ${f.deal==="rent"?"":`<div class="fnote">${t("القسط الشهري محسوب مع أقل مقدم متاح في كل عقار.","The monthly installment is calculated with the smallest down payment each property offers.")}</div>`}
        ${active?`<div class="factions"><button class="btn btn-ghost btn-sm" id="clearFilters">${t("مسح الفلتر","Clear filters")}</button></div>`:""}
      </div>
    </details>
  </div>
  <section class="section"><div class="wrap">
    <div class="section-head"><span class="kicker">${t("العقارات","Properties")}</span><h2>${t(arProps(shown.length),`${shown.length} ${shown.length===1?"property":"properties"}`)}</h2><span class="spacer"></span></div>
    ${fblock(t("ترتيب","Sort"),chips("sort",sortOptions,f.sort))}
    <div style="height:14px"></div>
    ${shown.some(l=>l.featured)?`<div class="section-head"><span class="kicker">★ ${t("إعلانات مميزة","Featured listings")}</span></div><div class="cards" style="margin-bottom:26px">${shown.filter(l=>l.featured).map(cardHTML).join("")}</div>`:""}
    ${shown.length===0?`<div class="panel empty"><div class="big"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg></div><p>${t("لا يوجد عقارات بالفلتر ده دلوقتي. جرب تغيّره أو اطلب العقار اللي ترغب فيه.","No properties match these filters right now. Try changing them, or request the property you want.")}</p><div class="btnrow" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="#/request">${t("اطلب عقار","Request a property")}</a></div></div>`
      :(shown.filter(l=>!l.featured).length?`<div class="cards">${shown.filter(l=>!l.featured).map(cardHTML).join("")}</div>`:"")}
  </div></section>
  <section class="section"><div class="wrap">
    <div class="section-head"><span class="kicker">${t("قسطها","Qastha")}</span><h2>${t("عندك عقار أو تبحث عن عقار؟","Have a property, or looking for one?")}</h2></div>
    <div class="panel">
      <ol class="steps">
        <li>${t('اضغط على "أضف عقارك" واملأ بيانات العقار في الفورم على الموقع.','Tap "Add your property" and fill in the property details in the form on the site.')}</li>
        <li>${t("ارفع صور العقار في نفس الفورم.","Upload the property photos in the same form.")}</li>
        <li>${t("نضيف العقار كارت في الصفحة.","We add the property card to the page.")}</li>
      </ol>
      ${freeBanner()}<div class="btnrow">
        <a class="btn btn-primary" href="#/add">${t("أضف عقارك","Add your property")}</a>
        <a class="btn btn-ghost" href="#/request">${t("اطلب عقار","Request a property")}</a>
      </div>
    </div>
    <div class="panel faq">
      <h3>${t("المساعدة والدعم","Help and support")}</h3>
      ${faqs.map(x=>`<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join("")}
      <p style="font-size:14px;color:var(--muted);margin:10px 0 14px">${t("للدعم ابعت لنا رسالة من الموقع، أو أرسل بريدًا إلكترونيًا:","For support, send us a message from the site, or email:")} <a href="mailto:mohamedelmasry129129@gmail.com" dir="ltr">mohamedelmasry129129@gmail.com</a><br>${t("للشكاوى والتطوير:","Complaints &amp; suggestions:")} <a href="tel:01005891879" dir="ltr">01005891879</a></p>
      <a class="btn btn-primary" ${ctA(helpMsg())}>${t("ابعت لنا رسالة","Send us a message")}</a>
    </div>
  </div></section>`;
}
function bindHome(rerender){
  document.querySelectorAll(".chips").forEach(box=>{
    box.addEventListener("click",e=>{
      const b=e.target.closest(".chip"); if(!b) return;
      const name=box.dataset.name, v=b.dataset.value;
      if(name==="area"){ const c=areaChips.find(x=>x[0]===v); F={...F,aTarget:"",aMin:c?String(c[1]):"",aMax:c&&c[2]!==null?String(c[2]):""}; }
      else if(name==="floor"){ const c=floorChips.find(x=>x[0]===v); F={...F,fMin:c?String(c[1]):"",fMax:c?String(c[2]):""}; }
      else if(name==="status"){ F={...F,status:v,dYear:v==="construction"?F.dYear:""}; }
      else if(name==="sub"){ F={...F,sub:v,type:v==="all"?F.type:"شقة",gMin:v==="garden"?F.gMin:""}; }
      else if(name==="gov"){ F={...F,gov:v,city:"all"}; }
      else if(name==="deal"){ F={...F,deal:v,...(v==="rent"?{pay:"all",dMax:"",mMax:""}:{}),...(v!=="rent"&&RENT_SUBS.includes(F.sub)?{sub:"all"}:{})}; }
      else F={...F,[name]:v};
      rerender(true);
    });
  });
  document.querySelectorAll("[data-num]").forEach(inp=>{
    inp.addEventListener("change",()=>{ const k=inp.dataset.num; F={...F,[k]:inp.value,...(k==="aMin"||k==="aMax"?{aTarget:""}:{})}; rerender(true); });
  });
  const cf=document.getElementById("clearFilters");
  if(cf) cf.addEventListener("click",()=>{ F={...F02}; rerender(true); });
}

function stripHTML(){
  const fl=listings.filter(x=>x.featured&&x.photos&&x.photos[0]);
  if(!fl.length) return "";
  let reps=fl.slice(); while(reps.length<4) reps=reps.concat(fl);
  const slide=(l,hid)=>{
    const rooms=["شقة","فيلا","شاليه","فنادق","قصور"].includes(l.type)&&l.rooms>0?`<span>${IC.bed}${t(arUnit(l.rooms,"غرفة واحدة","غرفتين","غرف","غرفة"),`${l.rooms} rooms`)}</span>`:"";
    return `<a class="fs-card" href="#/${l.id}" ${hid?'tabindex="-1" aria-hidden="true"':""}>
      <div class="fs-img"><img src="${l.photos[0].src}" alt="" loading="lazy"><span class="badge feat" title="${t("إعلان مميز","Featured")}">★</span><span class="fs-tag">${t("فرصة مميزة","Featured pick")}</span></div>
      <div class="fs-body"><div class="fs-price">${priceHTML(l)}</div>
      <div class="fs-title">${esc(t(l.titleAr,l.titleEn))}</div>
      <div class="fs-specs"><span>${IC.area}${t(`${l.size} متر`,`${l.size} m2`)}</span>${rooms}<span>${IC.pin}${esc(cityName(l))}</span></div>
      <span class="fs-cta">${t("شوف التفاصيل","View details")}</span></div></a>`;
  };
  return `<section class="fstrip" aria-label="${t("إعلانات مميزة","Featured listings")}"><div class="wrap fs-head"><h2>${t("عقارات مميزة بتلفت النظر","Standout featured properties")}</h2><p>${t("اختيارات متحركة من أحدث العقارات المميزة على قسطها.","A moving selection of the latest featured properties on Qastha.")}</p></div>
  <div class="fs-view"><div class="fs-track" style="--n:${reps.length}">${reps.map(x=>slide(x,false)).join("")}${reps.map(x=>slide(x,true)).join("")}</div></div></section>`;
}

(function(){
  const _bh=bindHome;
  bindHome=function(rerender){
    _bh(rerender);
    const fm=document.getElementById("qsForm"); if(!fm) return;
    fm.addEventListener("submit",e=>{
      e.preventDefault();
      const gov=document.getElementById("qsGov").value, deal=document.getElementById("qsDeal").value, type=document.getElementById("qsType").value;
      const mx=document.getElementById("qsMax").value.trim();
      F={...F,gov,city:"all",deal,type,pMax:mx&&Number(mx)>0?String(Number(mx)):"",...(deal==="rent"?{pay:"all",dMax:"",mMax:""}:{})};
      if(deal!=="rent"&&RENT_SUBS.includes(F.sub)) F.sub="all";
      rerender();
      const r=document.getElementById("results"); if(r) r.scrollIntoView({behavior:"smooth",block:"start"});
    });
  };
})();
/* ============ Request a property ============ */
let RQ = {deal:"all",type:"all",city:"all",gov:"all",budget:"",minSize:"",minFloor:"",rooms:"all",finish:"all",sub:"all",status:"all"};
function requestHTML(){
  const r=RQ;
  const B6=num(r.budget),S=num(r.minSize),FL2=num(r.minFloor),R3=r.rooms==="all"?null:Number(r.rooms);
  const miss=(l)=>{
    const d=[]; let score=0;
    if(r.deal!=="all"&&l.deal!==(r.deal==="buy"?"sale":"rent")){score+=3;d.push(t(`الإعلان ${dealName(l.deal)}`,`Deal: ${dealName(l.deal)}`))}
    if(r.type!=="all"&&l.type!==r.type){score+=3;d.push(t(`النوع ${l.type}`,`Type: ${typeEn(l.type)}`))}
    if(r.gov!=="all"&&l.gov!==r.gov){score+=3;d.push(t(`المحافظة ${l.gov}`,`Governorate: ${govName(l.gov)}`))}
    if(r.city!=="all"&&l.city!==r.city){score+=2;d.push(t(`المدينة ${l.city}`,`City: ${cityName(l)}`))}
    if(B6!==null&&ep(l)>B6){score+=2+Math.min(2,(ep(l)-B6)/B6);d.push(t(`السعر أعلى بـ ${fmt(ep(l)-B6)} جنيه`,`Price is EGP ${fmt(ep(l)-B6)} over budget`))}
    if(S!==null&&l.size<S){score+=1+(S-l.size)/S;d.push(t(`المساحة أقل بـ ${S-l.size} متر`,`${S-l.size} m2 smaller`))}
    if(FL2!==null&&l.floor<FL2){score+=0.5;d.push(t(`الدور ${l.floor} بدل ${FL2}`,`Floor ${l.floor} instead of ${FL2}`))}
    if(R3!==null&&l.rooms<R3){score+=1;d.push(t(`${l.rooms} غرف بدل ${R3}`,`${l.rooms} rooms instead of ${R3}`))}
    if(r.status!=="all"&&l.status!==r.status){score+=2;d.push(t(`الحالة ${statusName(l.status)}`,`Status: ${statusName(l.status)}`))}
    if(r.sub!=="all"&&l.sub!==r.sub){score+=2;d.push(t(`نوع الشقة ${subName(l.sub)}`,`Kind: ${subName(l.sub)}`))}
    if(r.finish!=="all"&&l.finish!==r.finish){score+=0.5;d.push(t(`التشطيب ${finishName(l.finish)}`,`Finishing: ${finishName(l.finish)}`))}
    return {l,score,d};
  };
  const ranked=listings.map(miss);
  const matches=ranked.filter(x=>x.d.length===0).map(x=>x.l);
  const closest=matches.length>0?[]:ranked.sort((a,b)=>a.score-b.score).slice(0,3);
  const any=(a,e)=>({value:"all",label:t(a,e)});
  const typeOptions=[any("أي نوع","Any type"),...types.map(x=>({value:x.v,label:t(x.v,x.en)}))];
  const cityOptions=[any("أي مدينة","Any city"),...cityList(r.gov).map(c=>({value:c,label:cityLabel(c)}))];
  const dealOpts=[any("الكل","Any"),{value:"buy",label:t("شراء","Buy")},{value:"rent",label:t("إيجار","Rent")}];
  const dealLbl=r.deal==="all"?t("شراء أو إيجار","Buy or rent"):r.deal==="buy"?t("شراء","Buy"):t("إيجار","Rent");
  const govOptions=[any("أي محافظة","Any governorate"),...allGovs.map(g=>({value:g[0],label:t(g[0],g[1])}))];
  const roomOptions=[any("أي عدد","Any"),...["1","2","3","4"].map(n=>({value:n,label:`${n}+`}))];
  const finishOptions=[any("أي تشطيب","Any finishing"),...finishes.map(x=>({value:x[0],label:t(x[1],x[2])}))];
  const govLbl=r.gov==="all"?t("أي محافظة","Any governorate"):govName(r.gov);
  const cityLbl=r.city==="all"?t("أي مدينة","Any city"):cityLabel(r.city);
  const typeLbl=r.type==="all"?t("أي نوع","Any type"):t(r.type,typeEn(r.type));
  const finishLbl=r.finish==="all"?t("أي تشطيب","Any finishing"):finishName(r.finish);
  const lines=t(
    ["السلام عليكم، بدور على عقار بالمواصفات دي:",`الغرض: ${dealLbl}`,`النوع: ${typeLbl}`,`المحافظة: ${govLbl}`,`المدينة: ${cityLbl}`,`أقصى ميزانية: ${B6?`${fmt(B6)} جنيه`:"مفتوحة"}`,`أقل مساحة: ${S?`${S} متر`:"أي مساحة"}`,`الدور من: ${FL2?FL2:"أي دور"}`,`الغرف: ${R3?`${R3}+`:"أي عدد"}`,`التشطيب: ${finishLbl}`,`الحالة: ${r.status==="all"?"الكل":statusName(r.status)}`,`نوع الشقة: ${r.sub==="all"?"أي نوع":subName(r.sub)}`,"","رقم للتواصل:"].join("\n"),
    ["Hello, I am looking for a property with these requirements:",`Purpose: ${dealLbl}`,`Type: ${typeLbl}`,`Governorate: ${govLbl}`,`City: ${cityLbl}`,`Maximum budget: ${B6?`EGP ${fmt(B6)}`:"open"}`,`Minimum size: ${S?`${S} m2`:"any size"}`,`Floor from: ${FL2?FL2:"any floor"}`,`Rooms: ${R3?`${R3}+`:"any"}`,`Finishing: ${finishLbl}`,`Status: ${r.status==="all"?"all":statusName(r.status)}`,`Apartment kind: ${r.sub==="all"?"any":subName(r.sub)}`,"","Contact number:"].join("\n"));
  return `
  <div class="wrap pagehead"><h1>${t("اطلب عقار","Request a property")}</h1><p>${t("اختار المواصفات اللي تبحث عليها وهتظهرلك العقارات المطابقة الموجودة دلوقتي في الموقع.","Choose what you are looking for and the matching properties currently on the site will appear.")}</p></div>
  <section class="section"><div class="wrap">
    <div class="panel">
      <h3>${t("المواصفات","Requirements")}</h3>
      <div class="fgrid">
        ${fblock(t("الغرض","Purpose"),chips("rq-deal",dealOpts,r.deal))}
        ${fblock(t("النوع","Type"),chips("rq-type",typeOptions,r.type))}
        ${fblock(t("المحافظة أو المنطقة","Governorate or region"),chips("rq-gov",govOptions,r.gov))}
        ${r.gov!=="all"&&cityList(r.gov).length?fblock(t("المدينة","City"),chips("rq-city",cityOptions,r.city)):""}
        ${fblock(t("الميزانية والمساحة","Budget and size"),`<div class="numpair">${numfield("rq-budget",r.deal==="rent"?t("أقصى إيجار شهري (جنيه)","Max monthly rent (EGP)"):t("أقصى ميزانية (جنيه)","Max budget (EGP)"),r.budget)}${numfield("rq-minSize",t("أقل مساحة (متر)","Min size (m2)"),r.minSize,"120")}${numfield("rq-minFloor",t(`أقل دور (لحد ${MAX_FLOOR})`,`Min floor (up to ${MAX_FLOOR})`),r.minFloor)}</div>`)}
        ${fblock(t("الغرف (اختياري)","Rooms (optional)"),chips("rq-rooms",roomOptions,r.rooms))}
        ${fblock(t("التشطيب (اختياري)","Finishing (optional)"),chips("rq-finish",finishOptions,r.finish))}
        ${fblock(t("حالة العقار (اختياري)","Status (optional)"),chips("rq-status",[any("الكل","All"),...statuses.map(x=>({value:x[0],label:t(x[1],x[2])}))],r.status))}
        ${fblock(t("نوع الشقة (اختياري)","Apartment kind (optional)"),chips("rq-sub",[any("أي نوع","Any kind"),...subs.map(x=>({value:x[0],label:t(x[1],x[2])}))],r.sub))}
      </div>
    </div>
    <div class="section-head" style="margin-top:26px"><span class="kicker">${t("النتيجة","Results")}</span><h2>${t(arPropsMatch(matches.length),`${matches.length} matching ${matches.length===1?"property":"properties"}`)}</h2></div>
    ${matches.length>0?`<div class="cards">${matches.map(cardHTML).join("")}</div>`:`
      <div class="callout note"><b>${t("لا يوجد عقار مطابق لحد دلوقتي","No match yet")}</b>${t("لا يوجد عقار في الموقع بالمواصفات دي دلوقتي. أرسل طلبك وسنراجعه ونرد عليك.","There is no property on the site with these requirements right now. Send your request and we will review it and reply.")}</div>
      <div class="section-head"><span class="kicker">${t("اقرب مواصفات","Closest options")}</span><h2>${t("أقرب عقارات للي طلبته","Closest to what you asked for")}</h2></div>
      <div class="cards">${closest.map(({l,d})=>`<div>${cardHTML(l)}<p class="diff">${t("الفرق عن طلبك: ","Differs from your request: ")}${esc(d.join(t("، ",", ")))}</p></div>`).join("")}</div>`}
    <div class="btnrow" style="margin:18px 0 26px"><button class="btn btn-primary" type="button" data-req="" data-reqtitle="" data-reqmsg="${esc(lines)}">${t("أرسل طلبك","Send your request")}</button></div>
  </div></section>`;
}
function bindRequest(rerender){
  document.querySelectorAll(".chips").forEach(box=>{
    box.addEventListener("click",e=>{
      const b=e.target.closest(".chip"); if(!b) return;
      const k=box.dataset.name.slice(3); RQ={...RQ,[k]:b.dataset.value,...(k==="gov"?{city:"all"}:{})}; rerender(true);
    });
  });
  document.querySelectorAll("[data-num]").forEach(inp=>{
    inp.addEventListener("change",()=>{ RQ={...RQ,[inp.dataset.num.slice(3)]:inp.value}; rerender(true); });
  });
}
/* ============ static pages ============ */
const pagehead=(title,intro)=>`<div class="wrap pagehead"><h1>${title}</h1><p>${intro}</p></div>`;
function tipsHTML(){
  const buyer=[t("شوف العقار بنفسك قبل أي دفع.","See the property yourself before paying anything."),t("اطلب أوراق الملكية وراجعها مع محامي قبل ما تدفع أو تمضي.","Ask for the ownership papers and review them with a lawyer before you pay or sign."),t("اسأل المالك عن أي مخالفات أو تصالح، واطلب الأوراق اللي بتثبت كلامه.","Ask the owner about any violations or reconciliation, and ask for the papers that support what they say."),t("اسأل ما الذي داخل في السعر وما الذي مش داخل: اتحاد الشاغلين، العداد، الصيانة.","Ask what is included in the price and what is not: owners' association, meter, maintenance."),t("اكتب شروط المقدم والأقساط على ورق، وخد نسخة منها.","Put the down payment and installment terms in writing, and keep a copy."),t("قارن السعر بعقارات شبهه في نفس المنطقة قبل ما تقرر.","Compare the price with similar properties in the same area before you decide.")];
  const seller=[t("جهز الأوراق قبل ما تنشر الإعلان.","Prepare your papers before you post the listing."),t("حدد سعرك بعد ما تشوف عقارات شبه عقارك في منطقتك.","Set your price after looking at similar properties in your area."),t("صور واضحة بإضاءة كويسة بتفرق مع المشتري.","Clear photos with good light make a difference to buyers."),t("اكتب في الإعلان المساحة والدور والتشطيب وشروط الدفع بوضوح.","State the size, floor, finishing and payment terms clearly in the listing."),t("قابل المشتري بنفسك، ومتبعتش أصل الأوراق لحد قبل ما تتفقوا.","Meet the buyer in person, and do not send original papers to anyone before you agree."),t("اتفق على شروط الدفع كتابة قبل التسليم.","Agree on the payment terms in writing before handover.")];
  return pagehead(t("نصائح عقارية","Real estate tips"),t("نصائح عامة وبسيطة للمشتري والبائع. دي مش استشارة قانونية أو مالية، واسأل محامي أو مختص قبل أي اتفاق.","Simple, general tips for buyers and sellers. This is not legal or financial advice. Ask a lawyer or a specialist before any agreement."))+`
  <section class="section"><div class="wrap">
    <div class="panel"><h3>${t("للمشتري","For buyers")}</h3><ol class="steps">${buyer.map(x=>`<li>${x}</li>`).join("")}</ol></div>
    <div class="panel"><h3>${t("للبائع","For sellers")}</h3><ol class="steps">${seller.map(x=>`<li>${x}</li>`).join("")}</ol>
      <a class="btn btn-primary" ${ctA(t("السلام عليكم، عندي سؤال عن شراء أو بيع عقار:","Hello, I have a question about buying or selling a property:"))}>${t("اسألنا","Ask us")}</a></div>
  </div></section>`;
}
function valuationHTML(){
  const msg=t(
    ["السلام عليكم، عايز أطلب تقييم لعقار.","","النوع (شقة / فيلا / أرض / مبنى):","المحافظة والمنطقة والشارع:","المساحة:","الدور / التشطيب:","الأوراق المتاحة:","السعر اللي في بالك (لو فيه):","",""].join("\n"),
    ["Hello, I would like to request a valuation for a property.","","Type (apartment / villa / land / building):","Governorate, area and street:","Size:","Floor / finishing:","Available papers:","Price you have in mind (if any):","",""].join("\n"));
  return pagehead(t("تقييم عقارك","Valuation for your property"),t("أرسل بيانات عقارك وسنراجعها ونرد عليك.","Send us your property details and we will review them and reply."))+`
  <section class="section"><div class="wrap"><div class="panel">
    <h3>${t("كيف بيتم الطلب","How the request works")}</h3>
    <ol class="steps">
      <li>${t('اضغط على "اطلب تقييم" وكمل بيانات العقار في نموذج التواصل.','Tap "Request a valuation" and fill in the property details in the contact form.')}</li>
      <li>${t("اكتب في الرسالة الأوراق المتاحة، وسنطلب منك الصور لو احتجناها.","List the available papers in the message, and we will ask for photos if needed.")}</li>
      <li>${t("نراجع الطلب ونرد عليك على رقم تليفونك.","We review the request and reply to you on your phone number.")}</li>
    </ol>
    <div class="btnrow" style="margin-bottom:16px"><a class="btn btn-primary" ${ctA(msg)}>${t("اطلب تقييم","Request a valuation")}</a></div>
    <div class="callout note"><b>${t("مهم","Important")}</b>${t("ده طلب بيتراجع يدويا، مش تقييم آلي. ومش تقييم من جهة تقييم عقاري مرخصة.","This is a request that is reviewed by hand, not an automatic estimate. It is not a valuation from a licensed real estate valuer.")}</div>
  </div></div></section>`;
}
function researchHTML(){
  const g=(label,items,link,linkTxt)=>`<div class="panel"><h3>${label}</h3><div class="facts">${items.map(i=>`<div class="fact"><div class="k">${i[0]}</div><div class="v">${i[1]}</div></div>`).join("")}</div><p><a target="_blank" rel="noopener" href="${link}">${linkTxt}</a></p></div>`;
  return pagehead(t("أبحاث ودراسات","Research and studies"),t("ملخصات قصيرة من تقارير منشورة عن سوق العقارات في مصر. كل ملخص معاه اسم المصدر وتاريخه ورابطه.","Short summaries from published reports on the Egyptian real estate market. Each summary has its source name, date and link."))+`
  <section class="section"><div class="wrap">
    ${g("Knight Frank",[[t("التقرير","Report"),"Egypt construction landscape overview"],[t("التاريخ","Date"),t("30 يوليو 2025","30 July 2025")],[t("اللي قاله","What it says"),t("أسعار العقارات السكنية زادت بأكتر من 16.5% مقارنة بنفس الفترة من السنة اللي قبلها (حسب التقرير).","Residential prices rose by more than 16.5% year on year (according to the report).")]],KF,t("اقرا التقرير","Read the report"))}
    ${g("JLL MENA",[[t("التقرير","Report"),t("Cairo Living Market Dynamics، الربع الثالث 2025","Cairo Living Market Dynamics, Q3 2025")],[t("التاريخ","Date"),t("الربع الثالث 2025، منقول عن Global Property Guide، صفحة محدثة يناير 2026","Q3 2025, as quoted by Global Property Guide on a page updated January 2026")],[t("اللي قاله","What it says"),t("إيجارات الشقق زادت 17.6% في 6 أكتوبر و16.9% في القاهرة الجديدة مقارنة بنفس الربع من السنة اللي قبله.","Apartment rents rose 17.6% in 6th of October and 16.9% in New Cairo compared with the same quarter a year earlier.")]],GPG,t("اقرا صفحة المصدر","Read the source page"))}
    ${g("Global Property Guide",[[t("الصفحة","Page"),"Egypt Residential Property Market Analysis 2026"],[t("التاريخ","Date"),t("آخر تحديث يناير 2026","Last updated January 2026")],[t("اللي قاله","What it says"),t("التضخم العام في مصر كان 12.3% في ديسمبر 2025 حسب الجهاز المركزي للتعبئة العامة والإحصاء، وسعر الفايدة على الإيداع لليلة واحدة اتخفض لـ 20% في ديسمبر 2025.","Headline inflation in Egypt was 12.3% in December 2025 according to CAPMAS, and the overnight deposit rate was cut to 20% in December 2025.")]],GPG,t("اقرا صفحة المصدر","Read the source page"))}
    <div class="callout warn"><b>${t("ملاحظة","Note")}</b>${t("الأرقام دي من تقارير ناس تانية، وقسطها مش مسؤولة عن دقتها. لا يوجد دراسات خاصة بالمحلة الكبرى هنا.","These figures come from other parties' reports, and Qastha is not responsible for their accuracy. There are no studies specific to El-Mahalla El-Kubra here.")}</div>
  </div></section>`;
}
function pricesHTML(){
  return pagehead(t("الزيادات السنوية في الأسعار","Yearly price increases"),t("تغير أسعار العقارات في مصر كلها على مدى السنين، من مؤشر Aqarmap للأسعار زي ما نشره موقع Global Property Guide.","How real estate prices in Egypt as a whole have changed over the years, from the Aqarmap price index as published by Global Property Guide."))+`
  <section class="section"><div class="wrap">
    <div class="panel"><h3>${t("التغير السنوي في أسعار العقارات في مصر","Yearly change in Egypt real estate prices")}</h3>
      <div class="rows">${yearly.map(y=>`<div class="rowline"><span class="rn">${t(y.ar,y.en)}<span class="rd">${t(`بعد حساب التضخم: ${y.realAr}`,`After inflation: ${y.realEn}`)}</span></span><span class="rv">${y.nominal}</span></div>`).join("")}</div>
      <p class="tinynote">${t("الرقم الكبير هو التغير في السعر الاسمي، والرقم تحته بعد حساب التضخم. الأرقام على مستوى مصر كلها، مش المحلة أو الغربية بالتحديد.","The main figure is the change in nominal price, and the line under it is after inflation. These figures cover Egypt as a whole, not Mahalla or Gharbia specifically.")}</p>
    </div>
    <div class="panel"><h3>${t("المصدر","Source")}</h3>
      <p style="font-size:14px;margin-bottom:8px">${t('Global Property Guide، "Egypt Residential Property Market Analysis 2026"، آخر تحديث يناير 2026، بيانات مؤشر Aqarmap للعقارات.','Global Property Guide, "Egypt Residential Property Market Analysis 2026", last updated January 2026, using the Aqarmap Real Estate Index.')}</p>
      <p><a target="_blank" rel="noopener" href="${GPG}">${t("افتح صفحة المصدر","Open the source page")}</a></p>
    </div>
    <div class="callout warn"><b>${t("ملاحظة","Note")}</b>${t("لا يوجد أرقام منشورة هنا خاصة بالمحلة الكبرى أو محافظة الغربية، فمحطيناش أي أرقام ليها. ودي أرقام تاريخية مش توقع للمستقبل.","No figures specific to El-Mahalla El-Kubra or Gharbia are published here, so we did not include any. These are historical figures, not a forecast.")}</div>
  </div></section>`;
}
const MAJOR={"الساحل الشمالي":["العلمين الجديدة","الضبعة","سيدي عبد الرحمن","رأس الحكمة","مارينا","سيدي كرير"],"القاهرة":["القاهرة الجديدة","التجمع الخامس","الرحاب","مدينتي","الشروق","بدر","مدينة نصر","مصر الجديدة","المعادي","المقطم","حلوان","15 مايو","العاصمة الإدارية","وسط البلد","الزمالك","شبرا","الزيتون","المطرية","عين شمس","المرج","حدائق القبة","البساتين","دار السلام"],"الجيزة":["الجيزة","6 أكتوبر","الشيخ زايد","الهرم","فيصل","إمبابة","العياط"],"الإسكندرية":["الإسكندرية","برج العرب","العجمي","المنتزه","سموحة"],"القليوبية":["بنها","شبرا الخيمة","قليوب","الخانكة","العبور","شبين القناطر"],"الشرقية":["الزقازيق","العاشر من رمضان","بلبيس","منيا القمح","فاقوس","أبو حماد"],"الدقهلية":["المنصورة","طلخا","ميت غمر","السنبلاوين","أجا","دكرنس"],"المنوفية":["شبين الكوم","مدينة السادات","منوف","أشمون","قويسنا"],"كفر الشيخ":["كفر الشيخ","دسوق","بيلا","فوه","سيدي سالم"],"البحيرة":["دمنهور","كفر الدوار","رشيد","إدكو","أبو حمص","إيتاي البارود"],"دمياط":["دمياط","دمياط الجديدة","رأس البر","فارسكور","كفر سعد"],"بورسعيد":["بورسعيد","بورفؤاد"],"الإسماعيلية":["الإسماعيلية","القنطرة","فايد","التل الكبير"],"السويس":["السويس","العين السخنة"],"شمال سيناء":["العريش","الشيخ زويد","رفح","بئر العبد"],"جنوب سيناء":["شرم الشيخ","دهب","طور سيناء","نويبع","سانت كاترين"],"الفيوم":["الفيوم","سنورس","إطسا","طامية"],"بني سويف":["بني سويف","الواسطى","ناصر","ببا"],"المنيا":["المنيا","ملوي","مغاغة","سمالوط","أبو قرقاص"],"أسيوط":["أسيوط","ديروط","القوصية","منفلوط","أبنوب"],"سوهاج":["سوهاج","أخميم","جرجا","طهطا","المراغة"],"قنا":["قنا","نجع حمادي","قوص","دشنا"],"الأقصر":["الأقصر","إسنا","أرمنت"],"أسوان":["أسوان","كوم أمبو","إدفو","نصر النوبة"],"البحر الأحمر":["الغردقة","سفاجا","القصير","مرسى علم"],"الوادي الجديد":["الخارجة","الداخلة","الفرافرة","باريس"],"مطروح":["مرسى مطروح","العلمين","الحمام","سيوة","الضبعة"]};
/* ============ Add your property (on-site form) ============ */
let ADD = {type:"شقة",sub:"std",gov:"الغربية",city:"all",place:"",size:"",floor:"",garden:"",rooms:"",baths:"",finish:"all",year:"",price:"",deal:"sale",areaKind:"",pay:"inst",featured:"0",discount:"0",down:"",months:"",status:"ready",expected:"",settle:"",contact:"",notes:"",photos:[]};
/* ---- draft: المالك مش بيخسر اللي كتبه لو قفل الصفحة أو عمل ريفريش ---- */
const DRAFT_KEY="qastha-add-draft";
let ADD_DRAFT=false;
function addDraftSave(){ try{ const o={}; Object.keys(ADD).forEach(k=>{ if(k!=="photos"&&k!=="sent"&&k!=="ref"&&k!=="rcDone") o[k]=ADD[k]; }); localStorage.setItem(DRAFT_KEY,JSON.stringify(o)); }catch(e){} }
function addDraftClear(){ try{ localStorage.removeItem(DRAFT_KEY); }catch(e){} ADD_DRAFT=false; }
function addDraftLoad(){ try{ const raw=localStorage.getItem(DRAFT_KEY); if(!raw) return false; const o=JSON.parse(raw); if(!o||typeof o!=="object"||o.sent) return false; Object.keys(o).forEach(k=>{ if(k in ADD) ADD[k]=o[k]; }); return true; }catch(e){ return false; } }
const ADD_BLANK=JSON.parse(JSON.stringify(ADD));
ADD_DRAFT=addDraftLoad();
/* ---- backend wiring (filled once the database is ready) ---- */
const SB={url:"https://nnkzzgzqzdsjhnlinrrm.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ua3p6Z3pxemRzamhubGlucnJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MjE3NjcsImV4cCI6MjExMTM5Nzc2N30.WNFiAGllU3_7warsqsLuSIN-a8YXywexh7tJ1A7aGd8",table:"listings",bucket:"listing-photos"};


/* every visitor message goes through one server function: it checks the honeypot,
   validates the phone and the length, and allows 3 messages per phone per hour */
async function qasthaSendMessage(b){
  return fetch(SB.url+"/rest/v1/rpc/submit_message",{method:"POST",headers:{apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"},body:JSON.stringify({p_topic:(b&&b.topic)||"general",p_name:(b&&b.name)||null,p_phone:(b&&b.phone)||null,p_message:(b&&b.message)||"",p_hp:(b&&b.hp)||""})});
}
try{ window.qasthaSendMessage=qasthaSendMessage; }catch(e){}const sbOn=()=>!!(SB.url&&SB.key&&SB.table);
async function sbSubmit(a,ref){
  const H={apikey:SB.key,Authorization:"Bearer "+SB.key};
  const urls=[];
  for(let i=0;i<a.photos.length;i++){
    const blob=await (await fetch(a.photos[i])).blob();
    const path=ref+"/"+i+".jpg";
    let r;
    /* a dropped connection rejects the fetch instead of answering, and that used to
       surface as a vague "something went wrong" instead of the photo message */
    try{ r=await fetch(SB.url+"/storage/v1/object/"+SB.bucket+"/"+path,{method:"POST",headers:{...H,"Content-Type":blob.type||"image/jpeg"},body:blob}); }
    catch(_e){ throw new Error("photo"); }
    if(!r.ok) throw new Error("photo");
    urls.push(SB.url+"/storage/v1/object/public/"+SB.bucket+"/"+path);
  }
  const {photos,sent,ref:_r,...rest}=a;
  const nn=v=>{const x=num(v);return x===null?null:x};
  const tx=v=>{v=(v||"").toString().trim();return v||null};
  const rent=a.deal==="rent";
  const city=a.city!=="all"?a.city:tx(a.cityText);
  const pad=Math.round(num(a.price)*(1-(rent?0:(Number(a.discount)||0))/100));
  const row={ref,status:"pending",data:rest,photos:urls,featured:false,featured_requested:a.featured==="1",discount:rent?0:(Number(a.discount)||0),
    type:a.type,price:num(a.price),price_after_discount:pad,fee_due:PUBLISH_FREE?0:feeAmt(a),contact:a.contact,phone:a.contact,tour_url:(a.tour||"").trim()||null,
    sub:a.type==="شقة"?a.sub:null,readiness:a.status,delivery_date:tx(a.expected),gov:a.gov,city,place:tx(a.place),size:nn(a.size),floor:nn(a.floor),garden:nn(a.garden),
    rooms:nn(a.rooms),baths:nn(a.baths),year:nn(a.year),finish:a.finish,payment_type:(rent||a.pay==="cash")?"cash":"installment",
    min_down_payment:(rent||a.pay==="cash")?null:nn(a.down),months:(rent||a.pay==="cash")?null:nn(a.months),papers:tx(a.settle),details:tx(a.notes),
    old_price_per_m2:!rent&&a.discount&&Number(a.discount)>0&&num(a.size)>0?Math.round(num(a.price)/num(a.size)):null,
    new_price_per_m2:!rent&&num(a.size)>0?Math.round(pad/num(a.size)):null};
  const r=await fetch(SB.url+"/rest/v1/rpc/submit_listing",{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({p:row,p_hp:(document.getElementById("addHp")||{}).value||""})});
  if(!r.ok){ let e2=null; try{ e2=await r.json(); }catch(_){}
    const m=String((e2&&(e2.message||e2.error_description||e2.hint))||"");
    throw new Error(/duplicate/i.test(m)?"duplicate":(/too_many|rate.?limit/i.test(m)?"too_many":"row")); }
  const j=await r.json().catch(()=>null);
  if(j&&j.ok===false) throw new Error(j.error||"row");
  /* the server makes the reference now, so the page must show that one */
  return (j&&j.ref)||ref;
}
const cl=v=>(v==null?"":String(v)).replace(/[<>&"`]/g,"").trim();
function rowToListing(r){
  const d=r.data||{}, typ=cl(r.type||d.type), size=Number(r.size||d.size)||0, price=Number(r.price)||0, disc=Number(r.discount)||0;
  const rent=d.deal==="rent"; const pay=rent?"cash":(d.pay||(r.payment_type==="cash"?"cash":"inst"));
  const gov=cl(r.gov||d.gov), cityV=cl(r.city||(d.city&&d.city!=="all"?d.city:d.cityText));
  const place=cl(r.place||d.place);
  const tn=(types.find(x=>x.v===typ)||{}).en||typ;
  const cityE=cityEn(cityV,gov);
  const titleAr=`${typ} ${size} متر${cityV?` في ${cityV}`:""}`, titleEn=`${size} m2 ${tn}${cityV?` in ${cityE}`:""}`;
  const net=price*(1-disc/100);
  let inst=null;
  if(pay!=="cash"){
    const md=Number(r.min_down_payment||d.down)||0, months=Number(r.months||d.months)||12;
    const maxD=Math.max(md,Math.floor(net*0.9/1e4)*1e4);
    const pr=[md,Math.round(md*1.5/1e4)*1e4,md*2].filter((x,i,A)=>x<=maxD&&A.indexOf(x)===i);
    inst={minDown:md,maxDown:maxD,months,presets:pr.length?pr:[md]};
  }
  const papers=cl(r.papers||d.settle);
  const det=cl(r.details||d.notes);
  const urls=(r.photos||[]).filter(u=>typeof u==="string"&&u.indexOf(SB.url+"/storage/")===0);
  return {id:cl(r.ref).toLowerCase().replace(/[^a-z0-9-]/g,""),type:typ,sub:cl(r.sub||d.sub)||"std",status:cl(r.readiness||d.status)||"ready",expected:cl(r.delivery_date||d.expected),
    gov,city:cityV,placeAr:place,placeEn:(place&&/[\u0600-\u06FF]/.test(place)?cityE:place),titleAr,titleEn,size,garden:Number(r.garden||d.garden)||0,floor:r.floor==null?null:Number(r.floor),
    rooms:Number(r.rooms||d.rooms)||0,baths:Number(r.baths||d.baths)||0,year:Number(r.year||d.year)||0,finish:cl(r.finish)||"shell",
    price,deal:rent?"rent":"sale",areaKind:cl(d.areaKind),cashOk:pay==="both",inst,deliveryAr:"حسب اتفاق المالك",deliveryEn:"As agreed with the owner",
    introAr:det||titleAr,introEn:det||titleEn,
    extra:papers?[{ar:"التصالح والأوراق",en:"Reconciliation and papers",vAr:papers,vEn:papers}]:[],
    photos:urls.map(u=>({src:u,ar:titleAr,en:titleEn})),tour:(u=>/^https:\/\/[^\s"<>]+$/.test(u)?u:"")(cl(r.tour_url||d.tour)),featured:r.featured_active===true,verified:r.verified===true,discount:rent?0:disc,added:cl(r.created_at).slice(0,10)};
}
/* the owner panel calls this after publishing or deleting so the same tab
   picks up the change without a full reload */
window.refreshListings=async function(){ try{ listings.length=0; }catch(e){} await loadApproved(); try{ window.render(true); }catch(e){} };
async function loadApproved(){
  if(!sbOn()){ window.LST_LOADED=true; return; }
  try{
    const r=await fetch(SB.url+"/rest/v1/listings_public?select=*&order=created_at.desc&limit=200",{headers:{apikey:SB.key,Authorization:"Bearer "+SB.key}});
    if(!r.ok){ window.LST_LOADED=true; render(true); return; }
    const rows=await r.json();
    window.LST_LOADED=true;
    rows.map(rowToListing).filter(l=>l.id&&l.size>0&&l.price>0).forEach(l=>{ if(!listings.some(x=>x.id===l.id)) listings.push(l); });
    if(currentRoute()!=="add") render(true);
  }catch(e){ window.LST_LOADED=true; if(currentRoute()!=="add") render(true); }
}
/* ============================================================
   PUBLISHING SWITCH — the one place to turn the listing fee back on.
   PUBLISH_FREE = true  -> no fee screen, no transfer, no receipt; the
                           listing goes to the owner queue as it is.
   PUBLISH_FREE = false -> the old paid flow (fee + InstaPay/Vodafone + receipt).
   Nothing else in the add-listing path needs to change.
   ============================================================ */
const PUBLISH_FREE=true;
const feeAmt=a=>a.featured==="1"?1000:(a.deal==="rent"?Math.round(num(a.price)*0.05):Math.round(num(a.price)*(1-(Number(a.discount)||0)/100)*0.0003));
const feeStr=a=>feeAmt(a).toLocaleString("en-US",{maximumFractionDigits:2});
function freeBanner(nogo){
  return `<a class="freebn" href="#/add"><span class="fb-ico"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 16.8 6.1 20l1.3-6.6L2.5 8.9l6.6-.8z"/></svg></span><span class="fb-tx"><b>${t("النشر مجاني لفترة محدودة","Posting is free for a limited period")}</b><small>${t("أضف عقارك دلوقتي واستفد من العرض قبل ما يخلص","Add your property now and use the offer before it ends")}</small></span>${nogo?"":`<span class="fb-go">${t("أضف عقارك","Add yours")}</span>`}</a>`;
}
function freePill(){
  return `<a class="freepill" href="#/add"><span class="fp-dot"></span>${t("النشر مجاني لفترة محدودة","Posting is free for a limited period")}</a>`;
}
/* ---- معاينة القسط الشهري: بتتحسب وانت بتكتب، بنفس معادلة الإعلان ---- */
function payPrevHTML(){
  const a=ADD;
  if(a.deal==="rent"||a.pay==="cash") return "";
  const price=num(a.price), disc=Number(a.discount)||0;
  const net=Math.round(price*(1-disc/100));
  const down=num(a.down), months=num(a.months);
  if(!(price>0)) return `<div class="pp-empty">${t("اكتب السعر عشان تشوف القسط الشهري.","Enter the price to see the monthly installment.")}</div>`;
  if(!(down>0)||!(months>0)) return `<div class="pp-empty">${t(`السعر بعد الخصم ${fmt(net)} جنيه. كمّل المقدم وعدد الشهور عشان يظهر القسط.`,`Price after discount: EGP ${fmt(net)}. Add the down payment and the months to see the installment.`)}</div>`;
  const monthly=Math.round((net-down)/months);
  const warn=down>=net?t("المقدم أكبر من السعر — راجع الأرقام.","The down payment is not less than the price — check the numbers.")
    :(months<12?t("عدد الشهور لازم 12 على الأقل.","Months must be at least 12.")
    :(months>360?t("عدد الشهور أقصى حاجة 360 (30 سنة).","Months can be at most 360 (30 years)."):""));
  return `<div class="pp-grid">
      <div class="pp-cell"><span>${t("السعر بعد الخصم","After discount")}</span><b>${fmt(net)}<small> ${t("ج","EGP")}</small></b></div>
      <div class="pp-cell"><span>${t("المقدم","Down payment")}</span><b>${fmt(down)}<small> ${t("ج","EGP")}</small></b></div>
      <div class="pp-cell pp-main"><span>${t("القسط الشهري","Monthly installment")}</span><b>${monthly>0?fmt(monthly):"—"}<small> ${t("ج/شهر","EGP/mo")}</small></b></div>
    </div>
    ${warn?`<div class="pp-warn">${warn}</div>`:`<div class="pp-note">${t(`على ${months} شهر (${(months/12).toFixed(months%12?1:0)} سنة)، من غير فوائد.`,`Over ${months} months (${(months/12).toFixed(months%12?1:0)} years), with no interest.`)}</div>`}`;
}
function updatePayPrev(){ const el=document.getElementById("payPrev"); if(el) el.innerHTML=payPrevHTML(); }

function addHTML(){
  const a=ADD;
  if(a.sent) return `
  <div class="wrap pagehead"><h1>${t("أضف عقارك","Add your property")}</h1></div>
  <section class="section"><div class="wrap"><div class="paywrap">
    <div class="payhero">
      <div class="paycheck"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle class="pc-c" cx="12" cy="12" r="10"/><path class="pc-p" d="m8 12.5 2.8 2.8L16 9.5"/></svg></div>
      <h2>${t("وصلنا بيانات عقارك","We have your property details")}</h2>
      <div class="payref"><span>${t("الرقم المرجعي لعقارك","Your listing reference")}</span><b dir="ltr">${a.ref}</b></div>
    </div>
    <div class="freecard">
      <span class="fc-t">${t("النشر مجاني دلوقتي","Publishing is free right now")}</span>
      <span class="fc-s">${t("لفترة محدودة: مفيش رسوم ومفيش دفع. إعلانك بيروح للمراجعة وبينشر بعد الموافقة.","For a limited period: no fee and no payment. Your listing goes to review and is published once it is approved.")}</span>
    </div>
    <div class="fnote" style="margin:12px 0 0">${t("احتفظ بالرقم المرجعي: بيه تتابع حالة إعلانك من «حالة إعلانك» في الفوتر.","Keep the reference: you follow your listing with it from “Listing status” in the footer.")}</div>
    <div class="btnrow" style="justify-content:center;margin-top:18px"><button type="button" class="btn btn-ghost" id="copyRef">${t("انسخ الرقم المرجعي","Copy the reference")}</button></div>
    <div class="btnrow" style="justify-content:center;margin-top:10px"><a class="btn btn-primary" href="#/status" id="goStatus" data-ref="${a.ref}">${t("تابع حالة إعلانك","Track your listing")}</a><a class="btn btn-ghost" href="#/">${t("الرئيسية","Home")}</a></div>
  </div></div></section>`;
  const chipset=(name,opts,val)=>fblock(lbl(name),chips("add-"+name,val));
  const lbl=(n)=>({type:t("النوع","Type"),sub:t("نوع الشقة","Apartment kind"),city:t("المدينة (الغربية)","City (Gharbia)"),finish:t("التشطيب","Finishing"),pay:t("طريقة الدفع","Payment"),status:t("حالة العقار","Status")}[n]);
  const govOpts=allGovs.map(g=>`<option value="${g[0]}"${a.gov===g[0]?" selected":""}>${t(g[0],g[1])}</option>`).join("");
  const tin=(k,label,ph,type,req)=>`<label class="numfield" style="flex:1;min-width:140px"><span>${label}${req?' <b class="req">*</b>':""}</span><input class="inpt" type="${type||"text"}" ${type==="number"?'inputmode="numeric" min="0"':""} data-add="${k}" value="${esc(a[k])}" placeholder="${ph||""}"></label>`;
  return `
  <div class="wrap pagehead"><h1>${t("أضف عقارك","Add your property")}</h1><p>${t("املأ بيانات عقارك وارفع الصور، وسنضيفه على الموقع.","Fill in your property details and upload the photos, and we will add it to the site.")}</p></div>
  <section class="section"><div class="wrap">${freeBanner(true)}<form id="addForm" novalidate>
  <div aria-hidden="true" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0;margin:-1px"><label>Website<input type="text" id="addHp" name="website" tabindex="-1" autocomplete="off"></label></div>
    <div class="addsteps" id="addSteps" aria-live="polite"><span class="as-n"><bdi dir="ltr"><b id="addStepNow">1</b>/7</bdi></span><span class="as-nm" id="addStepName">${t("العقار","The property")}</span><i class="as-bar"><i id="addStepBar" style="width:14%"></i></i></div>
    ${ADD_DRAFT?`<div class="draftnote" id="draftNote"><span>${t("رجّعنا المسودة اللي كتبتها آخر مرة على الجهاز ده. الصور محتاجة تختارها تاني.","We brought back the draft you typed on this device. Photos need picking again.")}</span><button type="button" id="draftClear">${t("امسح المسودة","Clear draft")}</button></div>`:""}
    <div id="addErr"></div>
    <div class="panel"><h3>${t("العقار","The property")}</h3><div class="fgrid">
      ${fblock(t("نوع الإعلان","Deal")+' <b class="req">*</b>',chips("add-deal",[{value:"sale",label:t("بيع","Sale")},{value:"rent",label:t("إيجار","Rent")}],a.deal))}
      ${fblock(t("النوع","Type")+' <b class="req">*</b>',chips("add-type",[...types.map(x=>({value:x.v,label:t(x.v,x.en)}))],a.type))}
      ${a.type==="شقة"?fblock(t("نوع الشقة","Apartment kind"),chips("add-sub",subsFor(a.deal).map(x=>({value:x[0],label:t(x[1],x[2])})),a.sub)+(subHelp(a.sub)?`<div class="fnote">${subHelp(a.sub)}</div>`:"")):""}
      ${fblock(t("حالة العقار","Status")+' <b class="req">*</b>',chips("add-status",statuses.map(x=>({value:x[0],label:t(x[1],x[2])})),a.status))}
      ${a.status==="construction"?`<div class="fblock"><span class="flabel">${t("التسليم المتوقع","Expected delivery")} <b class="req">*</b></span><input class="inpt" type="month" data-add="expected" value="${esc(a.expected)}"></div>`:""}
    </div></div>
    <div class="panel"><h3>${t("الموقع","Location")}</h3><div class="fgrid">
      <div class="fblock"><span class="flabel">${t("المحافظة","Governorate")} <b class="req">*</b></span><select class="inpt" data-add="gov">${govOpts}</select></div>
      ${(cityList(a.gov).length?fblock(t("المدينة","City")+' <b class="req">*</b>',chips("add-city",[...cityList(a.gov).map(c=>({value:c,label:cityLabel(c)})),{value:"all",label:t("مدينة تانية","Other city")}],a.city)):"")}
      ${(a.city==="all"||!cityList(a.gov).length)?`<div class="fblock"><span class="flabel">${t("اسم المدينة أو المركز","City or district name")} <b class="req">*</b></span><input class="inpt" type="text" data-add="cityText" value="${esc(a.cityText||"")}" placeholder="${t("اكتب اسم المدينة","Enter the city name")}"></div>`:""}
      ${fblock(t("نوع المنطقة (اختياري)","Area type (optional)"),kindChipsHTML("add-areaKind",a.areaKind,true,t("غير محدد","Not specified")))}
      <div class="fblock"><span class="flabel">${t("المنطقة والشارع","Area and street")} <b class="req">*</b></span><input class="inpt" type="text" data-add="place" value="${esc(a.place)}" placeholder="${t("اكتب المنطقة والشارع","Enter the area and street")}"></div>
    </div></div>
    <div class="panel"><h3>${t("التفاصيل","Details")}</h3><div class="fgrid">
      <div class="fblock"><span class="flabel">${t("المساحة والدور","Size and floor")}</span><div class="numpair">
        ${tin("size",t("المساحة (متر)","Size (m2)"),"","number",1)}
        ${a.type==="شقة"||a.type==="مبنى"?tin("floor",t(`الدور (0 أرضي، لحد ${MAX_FLOOR})`,`Floor (0 ground, up to ${MAX_FLOOR})`),"","number",1):""}
        ${tin("garden",t("جاردن (متر، اختياري)","Garden (m2, optional)"),"","number")}
      </div></div>
      <div class="fblock"><span class="flabel">${t("الغرف والحمامات","Rooms and bathrooms")}</span><div class="numpair">
        ${a.type!=="أرض"&&a.type!=="محلات"?tin("rooms",t(a.type==="فنادق"?"عدد الغرف":"الغرف",a.type==="فنادق"?"Number of rooms":"Rooms"),"","number",1):""}
        ${a.type!=="أرض"&&a.type!=="فنادق"&&a.type!=="محلات"?tin("baths",t("الحمامات","Bathrooms"),"","number",1):""}
        ${tin("year",t("سنة البناء","Year built"),"","number")}
      </div></div>
      ${fblock(t("التشطيب","Finishing")+' <b class="req">*</b>',chips("add-finish",finishes.map(x=>({value:x[0],label:t(x[1],x[2])})),a.finish))}
    </div></div>
    <div class="panel"><h3>${t("السعر والدفع","Price and payment")}</h3><div class="fgrid">
      <div class="fblock"><div class="numpair">${tin("price",a.deal==="rent"?t("الإيجار الشهري (جنيه)","Monthly rent (EGP)"):t("السعر (جنيه)","Price (EGP)"),"","number",1)}</div></div>
      ${a.deal==="rent"?"":fblock(t("خصم لتسريع البيع (اختياري)","Discount to sell faster (optional)"),chips("add-discount",[{value:"0",label:t("بدون خصم","No discount")}].concat(Array.from({length:10},(_,i)=>({value:String(i+1),label:(i+1)+"%"}))),a.discount)+`<div class="fnote">${t("يظهر السعر بعد الخصم على الإعلان، والسعر الأصلي مشطوب جنبه مع شارة خصم. الخصم من 1% لحد 10%.","The discounted price is shown on the listing with the original price struck through and a discount badge.")}</div>`)}
      ${a.deal==="rent"?"":fblock(t("طريقة الدفع","Payment")+' <b class="req">*</b>',chips("add-pay",[{value:"inst",label:t("بالتقسيط","Installments")},{value:"cash",label:t("كاش","Cash")},{value:"both",label:t("تقسيط وكاش","Installments and cash")}],a.pay))}
      ${a.deal!=="rent"&&a.pay!=="cash"?`<div class="fblock"><span class="flabel">${t("التقسيط","Installments")}</span><div class="numpair">
        ${tin("down",t("أقل مقدم (جنيه)","Min down payment (EGP)"),"","number",1)}
        ${tin("months",t("عدد الشهور","Months"),"","number",1)}
      </div><div class="fnote">${t("الحد الأدنى سنة (12 شهر). القسط الشهري بيتحسب من السعر ناقص المقدم على عدد الشهور، بدون فوائد.","Minimum one year (12 months). The monthly installment is the price minus the down payment over the months, no interest.")}</div>
      <div class="payprev" id="payPrev" aria-live="polite">${payPrevHTML()}</div></div>`:""}
    </div></div>
    <div class="panel"><h3>${t("خيارات إضافية","Extra options")}</h3><div class="fgrid">
      ${fblock(t("إعلان مميز (اختياري)","Featured listing (optional)"),chips("add-featured",[{value:"0",label:t("إعلان عادي","Standard")},{value:"1",label:"★ "+t("إعلان مميز","Featured")}],a.featured)+`<div class="fnote">${t("الإعلان المميز يظهر في المقدمة وبشارة مميز وترويج أكبر.","A featured listing appears first with a featured badge and more exposure.")}</div>`)}
    </div></div>
    <div class="panel"><h3>${t("الأوراق والتواصل","Papers and contact")}</h3><div class="fgrid">
      <div class="fblock"><span class="flabel">${t("التصالح والأوراق","Settlement and papers")}</span><input class="inpt" type="text" data-add="settle" value="${esc(a.settle)}" placeholder="${t("اكتب حالة التصالح والأوراق","Enter the settlement and papers status")}"></div>
      <div class="fblock"><span class="flabel">${t("رقم للتواصل","Contact number")} <b class="req">*</b></span><input class="inpt" type="tel" inputmode="tel" data-add="contact" value="${esc(a.contact)}" placeholder="01xxxxxxxxx" dir="ltr" style="text-align:end"></div>
      <div class="fblock"><span class="flabel">${t("رابط جولة افتراضية (اختياري)","Virtual tour link (optional)")}</span><input class="inpt" type="url" inputmode="url" dir="ltr" data-add="tour" placeholder="https://" value="${esc(a.tour||"")}"></div>
      <div class="fblock"><span class="flabel">${t("تفاصيل إضافية (اختياري)","Extra details (optional)")}</span><textarea class="inpt" data-add="notes" placeholder="${t("أي حاجة تانية تحب تذكرها عن العقار","Anything else you want to mention")}">${esc(a.notes)}</textarea></div>
    </div></div>
    <div class="panel"><h3>${t("الصور","Photos")} <b class="req">*</b></h3>
      <label class="upzone" for="addPhotos">${IC.area.replace('width="15" height="15"','width="26" height="26"')}<span>${t("اضغط هنا لرفع صور العقار","Tap here to upload property photos")}</span><span style="font-size:12px;font-weight:600" id="upCount">${t(arPhotos(a.photos.length),`${a.photos.length} photos selected`)}</span></label>
      <p class="upguide">${t("من 3 لـ 10 صور. أول صورة هي اللي تظهر غلاف للوحدة، فاختار أوضح صورة. أقل مقاس 800×600 بكسل. الصور الأفقية أوضح من الرأسية.","3 to 10 photos. The first photo is the cover of the listing, so pick the clearest one. Minimum 800×600 pixels. Landscape photos look better than portrait.")}</p>
      <input type="file" id="addPhotos" name="photos" accept="image/*" multiple aria-label="صور العقار" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0">
      <div class="uppreviews" id="upPrev">${a.photos.map((p,i)=>`<div class="up"><img src="${p}"><button type="button" data-del="${i}" aria-label="${t("حذف","Remove")}">×</button></div>`).join("")}</div>
    </div>
    <div class="addsubmit"><button type="submit" class="btn btn-primary">${t("أضف العقار","Add the property")}</button></div>
  </form></div></section>`;
}
function bindAdd(rerender){
  if(ADD.sent){ bindReceipt(ADD,rerender); return; }
  const form=document.getElementById("addForm");
  if(!form) return;
  /* ---- «خطوة ٢ من ٧»: بيمشي مع السكرول ---- */
  function stepTick(){
    if(!document.body.contains(form)) return;
    const heads=[...form.querySelectorAll(".panel")];
    if(!heads.length) return;
    const y=window.innerHeight*0.35;
    let idx=0;
    heads.forEach((pn,i)=>{ if(pn.getBoundingClientRect().top<=y) idx=i; });
    const n=heads.length;
    const now=document.getElementById("addStepNow"), nm=document.getElementById("addStepName"), bar=document.getElementById("addStepBar");
    const h=heads[idx].querySelector("h3");
    const clean=h?h.textContent.replace(/\*/g,"").trim():"";
    if(now&&now.textContent!==String(idx+1)) now.textContent=String(idx+1);
    if(nm&&nm.textContent!==clean) nm.textContent=clean;
    if(bar) bar.style.width=Math.round((idx+1)/n*100)+"%";
  }
  window.__addStepTick=stepTick;
  if(!window.__addStepBound){
    window.__addStepBound=true;
    window.addEventListener("scroll",function(){ try{ (window.__addStepTick||function(){})(); }catch(e){} },{passive:true});
    window.addEventListener("resize",function(){ try{ (window.__addStepTick||function(){})(); }catch(e){} });
  }
  stepTick();
  const dc=document.getElementById("draftClear");
  if(dc) dc.addEventListener("click",()=>{ addDraftClear(); ADD=Object.assign({},ADD_BLANK,{photos:[]}); render(true); });
  form.querySelectorAll(".chips").forEach(box=>{
    box.addEventListener("click",e=>{
      const b=e.target.closest(".chip"); if(!b) return;
      const k=box.dataset.name.slice(4);
      ADD={...ADD,[k]:b.dataset.value};
      if(k==="type"&&b.dataset.value!=="شقة") ADD.sub="std";
      if(k==="deal"&&b.dataset.value==="rent") ADD={...ADD,discount:"0"};
      if(k==="deal"&&b.dataset.value!=="rent"&&RENT_SUBS.includes(ADD.sub)) ADD.sub="std";
      addDraftSave();
      rerender(true);
    });
  });
  form.querySelectorAll("[data-add]").forEach(inp=>{
    inp.addEventListener("change",()=>{ ADD={...ADD,[inp.dataset.add]:inp.value}; addDraftSave(); if(inp.dataset.add==="gov"){ ADD={...ADD,city:"all",cityText:""}; rerender(true); } });
    inp.addEventListener("input",()=>{ ADD={...ADD,[inp.dataset.add]:inp.value}; addDraftSave(); updatePayPrev(); });
  });
  const fileInp=document.getElementById("addPhotos");
  fileInp.addEventListener("change",async ()=>{
    const files=[...fileInp.files];
    for(const f of files){
      const uc0=document.getElementById("upCount");
      const say=(msg)=>{ if(uc0){ uc0.textContent=msg; uc0.style.color="#e2726b"; } if(window.qToast) window.qToast(msg,false); };
      const ty=String(f.type||"").toLowerCase(), nm=String(f.name||"").toLowerCase();
      const heic=/heic|heif/.test(ty)||/\.(heic|heif)$/.test(nm);
      const fine=/^image\/(jpeg|jpg|png|webp)$/.test(ty);
      /* checked the moment the file is picked, not after the whole form is filled */
      if(!fine&&!heic){ say(t("الملف ده مش صورة مسموحة — jpg أو png أو webp بس","That file is not an allowed photo — jpg, png or webp only")); continue; }
      if(f.size>25*1024*1024){ say(t("الصورة أكبر من ٢٥ ميجا — صغّرها وجرّب تاني","That photo is over 25 MB — make it smaller and try again")); continue; }
      let blob=f, shrunk=false;
      try{ blob=await shrink(f,1600); shrunk=true; }catch(e){ blob=f; }
      /* an iPhone HEIC only converts where the browser can read it; where it cannot, say so now */
      if(!shrunk&&heic){ say(t("صورة الآيفون (HEIC) مش بتتقرأ هنا — من الإعدادات اختار «متوافق أكثر»، أو حوّلها لـJPG","iPhone HEIC photos cannot be read here — set the camera to Most Compatible, or convert it to JPG")); continue; }
      if(blob.size>5*1024*1024){ say(t("الصورة كبيرة أوي — أقصى حجم ٥ ميجا، جرّب صورة تانية","The photo is too big — 5 MB is the limit, try another one")); continue; }
      await new Promise(done=>{
        const r=new FileReader();
        r.onload=()=>{ ADD.photos=ADD.photos.concat([r.result]);
          const pv=document.getElementById("upPrev");
          pv.insertAdjacentHTML("beforeend",`<div class="up"><img src="${r.result}"><button type="button" data-del="${ADD.photos.length-1}" aria-label="×">×</button></div>`);
          const uc=document.getElementById("upCount");
          if(uc){ uc.style.color=""; uc.textContent=t(arPhotos(ADD.photos.length),`${ADD.photos.length} photos selected`); }
          done();
        };
        r.onerror=done;
        r.readAsDataURL(blob);
      });
    }
    fileInp.value="";
  });
  document.getElementById("upPrev").addEventListener("click",e=>{
    const b=e.target.closest("[data-del]"); if(!b) return;
    ADD.photos.splice(Number(b.dataset.del),1); rerender(true);
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const a=ADD, errs=[];
    const need=(cond,msg,sel)=>{if(!cond)errs.push({msg:msg,sel:sel})};
    need(a.city!=="all"||(a.cityText||"").trim(),t("المدينة","City"),'[data-add="city"], [data-add="cityText"]');
    need(a.place.trim(),t("المنطقة والشارع","Area and street"),'[data-add="place"]');
    need(num(a.size)>0,t("المساحة","Size"),'[data-add="size"]');
    need(num(a.price)>0,a.deal==="rent"?t("الإيجار الشهري","Monthly rent"):t("السعر","Price"),'[data-add="price"]');
    need(a.finish!=="all",t("التشطيب","Finishing"),'[data-name="add-finish"]');
    need(/^01\d{9}$/.test(a.contact.replace(/\s/g,"")),t("رقم تواصل صحيح (11 رقم يبدأ بـ 01)","A valid contact number (11 digits starting with 01)"),'[data-add="contact"]');
    if((a.tour||"").trim()) need(/^https:\/\/[^\s"<>]+\.[^\s"<>]+$/i.test(a.tour.trim()),t("رابط الجولة الافتراضية (يبدأ بـ https://)","Virtual tour link (starting with https://)"));
    need(a.photos.length>0,t("صورة واحدة على الأقل","At least one photo"),'#addPhotos');
    if(a.deal!=="rent"&&a.pay!=="cash"){ need(num(a.down)>0,t("أقل مقدم","Min down payment"),'[data-add="down"]'); need(num(a.months)>=12&&num(a.months)<=360,t(`عدد الشهور لازم يكون من 12 لحد 360 (من سنة لحد 30 سنة)`,`Months must be between 12 and 360 (1 to 30 years)`),'[data-add="months"]'); }
    if(a.status==="construction") need(!!a.expected,t("التسليم المتوقع","Expected delivery"));
    if(a.type==="شقة"){ need(num(a.rooms)>0,t("الغرف","Rooms"),'[data-add="rooms"]'); need(num(a.baths)>0,t("الحمامات","Bathrooms"),'[data-add="baths"]'); need(num(a.floor)!==null&&num(a.floor)<=MAX_FLOOR,t(`الدور (0 لحد ${MAX_FLOOR})`,`Floor (0 to ${MAX_FLOOR})`),'[data-add="floor"]'); }
    { const d=Number(a.discount); need(Number.isInteger(d)&&d>=0&&d<=10,t("الخصم (رقم صحيح من 1 لحد 10)","Discount (whole number 1 to 10)"),'[data-name="add-discount"]'); }
    const box=document.getElementById("addErr");
    if(errs.length){
      document.querySelectorAll("#addForm .fblock.bad").forEach(f=>f.classList.remove("bad"));
      errs.forEach(e=>{ let el=null; try{ el=document.querySelector("#addForm "+(e.sel||"")) }catch(_){}
        const fb=el&&el.closest?el.closest(".fblock"):null; if(fb) fb.classList.add("bad"); });
      box.innerHTML=`<div class="errbox errlist"><b>${t("كمّل البيانات دي:","Please complete:")}</b><ul>${errs.map(e=>`<li>${e.msg}</li>`).join("")}</ul></div>`;
      const first=document.querySelector("#addForm .fblock.bad");
      const target=first||box;
      try{ target.scrollIntoView({behavior:"smooth",block:"center"}); }catch(_){ try{ target.scrollIntoView(); }catch(__){} }
      if(window.qToast) window.qToast(t("كمّل: ","Please complete: ")+errs[0].msg+(errs.length>1?t(` وكمان ${errs.length-1}`,` (+${errs.length-1})`):""),false);
      const f=first&&first.querySelector("input,select,textarea");
      if(f&&f.focus) setTimeout(()=>{try{f.focus({preventScroll:true})}catch(_){}},350);
      return;
    }
    const ref="QS-"+String(Math.floor(10000+Math.random()*90000));
    const done=(srvRef)=>{ const r2=srvRef||ref; ADD={...ADD,sent:true,ref:r2}; addDraftClear();
      try{ localStorage.setItem("qastha-ref",r2);
        var arr=[]; try{ arr=JSON.parse(localStorage.getItem("qastha-refs")||"[]")||[]; }catch(e){ arr=[]; }
        arr=[r2].concat(arr.filter(function(x){return x!==r2;})).slice(0,20);
        localStorage.setItem("qastha-refs",JSON.stringify(arr));
        if(ADD.contact){ var mp={}; try{ mp=JSON.parse(localStorage.getItem("qastha-refphone")||"{}")||{}; }catch(e){ mp={}; }
          mp[ref]=ADD.contact; localStorage.setItem("qastha-refphone",JSON.stringify(mp)); localStorage.setItem("qastha-phone",ADD.contact); }
      }catch(e){}
      rerender(false); };
    if(!sbOn()){ done(); return; }
    const btn=form.querySelector('button[type=submit]'); btn.disabled=true; btn.textContent=t("جاري الإرسال...","Sending...");
    sbSubmit(ADD,ref).then(function(srvRef){done(srvRef)}).catch((e)=>{ btn.disabled=false; btn.textContent=t("أضف العقار","Add the property");
      /* say what actually went wrong instead of one generic line */
      var why=String((e&&e.message)||"");
      if(!/^(too_many|price|size|phone|photos|photo|duplicate|row)$/.test(why)&&/failed to fetch|networkerror|load failed|network request failed|offline|err_internet/i.test(why)){
        why=(a.photos&&a.photos.length)?"photo":"net";
      }
      var MSG={
        net:t("النت قطع في نص الإرسال. اتأكد من الاتصال وحاول تاني.","The connection dropped while sending. Check it and try again."),
        too_many:t("وصلت لحد الإعلانات المسموح بيه من الرقم ده النهاردة. جرّب تاني بكرة، أو كلمنا على واتساب.","This number has reached the number of listings allowed today. Try again tomorrow, or message us on WhatsApp."),
        price:t("السعر مش مظبوط. راجع السعر وحاول تاني.","The price is not valid. Check it and try again."),
        size:t("المساحة مش مظبوطة. راجع المساحة وحاول تاني.","The size is not valid. Check it and try again."),
        phone:t("رقم التواصل مش مظبوط. اكتب رقم مصري صحيح يبدأ بـ 01.","The contact number is not valid. Enter a correct Egyptian number starting with 01."),
        photos:t("عدد الصور أكتر من المسموح. قلّل الصور وحاول تاني.","Too many photos. Remove some and try again."),
        photo:t("الصور مش اترفعت. اتأكد من النت وحاول تاني.","The photos did not upload. Check your connection and try again."),
        duplicate:t("الإعلان ده اتبعت قبل كده قريب. لو مش إنت اللي بعته، كلمنا على واتساب.","This listing was submitted recently already. If that was not you, message us on WhatsApp.")
      };
      var msg=MSG[why]||t("حصلت مشكلة في الإرسال. حاول تاني بعد شوية.","Something went wrong while sending. Please try again shortly.");
      box.innerHTML=`<div class="errbox">${msg}</div>`; });
  });
}

/* ---- receipt upload (stored in the database, readable only with the owner passphrase) ---- */
function shrink(file,max){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(),"image/jpeg",0.85)};im.onerror=rej;im.src=u})}
function bindReceipt(a,rerender){
  [["copyNum","01005891879"],["copyAmt",String(feeAmt(a))]].forEach(([id,v])=>{const cb=document.getElementById(id);
    if(cb) cb.addEventListener("click",()=>{const ok=()=>{cb.textContent=t("تم النسخ","Copied");setTimeout(()=>{cb.textContent=t("نسخ","Copy")},1800)};
      try{navigator.clipboard.writeText(v).then(ok,()=>{})}catch(e){}});});
  const f=document.getElementById("rcFile"); if(!f) return;
  const pick=document.getElementById("rcPick"),send=document.getElementById("rcSend"),prev=document.getElementById("rcPrev"),err=document.getElementById("rcErr");
  let blob=null;
  pick.addEventListener("click",()=>f.click());
  f.addEventListener("change",async()=>{
    const file=f.files&&f.files[0]; if(!file) return; err.innerHTML="";
    try{ blob=await shrink(file,1600); prev.innerHTML=`<img alt="" src="${URL.createObjectURL(blob)}" style="max-width:100%;max-height:260px;border-radius:12px;margin-bottom:10px">`; send.hidden=false; pick.textContent=t("تغيير الصورة","Change photo"); }
    catch(e){ err.innerHTML=`<div class="errbox">${t("الصورة دي مش مقروءة. جرب صورة تانية.","Could not read that image. Try another one.")}</div>`; }
  });
  send.addEventListener("click",async()=>{
    if(!blob) return; send.disabled=true; send.textContent=t("جاري الإرسال...","Sending...");
    try{
      const H={apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"};
      const b64=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const s=String(fr.result||"");res(s.slice(s.indexOf(",")+1))};fr.onerror=rej;fr.readAsDataURL(blob)});
      const r=await fetch(SB.url+"/rest/v1/rpc/submit_receipt",{method:"POST",headers:H,body:JSON.stringify({p_ref:a.ref,p_phone:a.contact,p_mime:"image/jpeg",p_b64:b64})});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||!j||j.ok!==true) throw new Error("rc");
      ADD={...ADD,rcDone:true}; rerender();
    }catch(e){ send.disabled=false; send.textContent=t("إرسال الإيصال","Send receipt"); err.innerHTML=`<div class="errbox">${t("حصلت مشكلة في رفع الإيصال. حاول تاني بعد شوية.","Something went wrong uploading the receipt. Please try again shortly.")}</div>`; }
  });
}
/* ---- contact form (saved to the database) ---- */
let CT={topic:"general",msg:"",name:"",phone:"",sent:false};
function contactHTML(){
  if(CT.sent) return pagehead(t("تواصل معنا","Contact us"),"")+`<section class="section"><div class="wrap"><div class="panel"><div class="okbox"><div class="big"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m8 12.5 2.8 2.8L16 9.5"/></svg></div><b>${t("وصلتنا رسالتك","We got your message")}</b><p>${t("هنرد عليك على رقم تليفونك في أقرب وقت.","We will reply on your phone number as soon as we can.")}</p><div class="btnrow" style="justify-content:center"><a class="btn btn-ghost" href="#/">${t("الرئيسية","Home")}</a></div></div></div></div></section>`;
  return pagehead(t("تواصل معنا","Contact us"),t("اكتب رسالتك وسنرد عليك على رقم تليفونك.","Write your message and we will reply on your phone number."))+`
  <section class="section"><div class="wrap"><form id="ctForm" novalidate><div class="panel"><div id="ctErr"></div><div class="fgrid">
    <div class="fblock"><span class="flabel">${t("الاسم (اختياري)","Name (optional)")}</span><input class="inpt" type="text" id="ctName" name="name" autocomplete="name" aria-label="${t("الاسم (اختياري)","Name (optional)")}" data-ct="name" value="${esc(CT.name)}"></div>
    <div class="fblock"><span class="flabel">${t("رقم التليفون","Phone number")} <b class="req">*</b></span><input class="inpt" type="tel" inputmode="tel" dir="ltr" id="ctPhone" name="phone" autocomplete="tel" aria-label="${t("رقم التليفون","Phone number")}" aria-required="true" data-ct="phone" value="${esc(CT.phone)}" placeholder="01xxxxxxxxx"></div>
    <div class="fblock"><span class="flabel">${t("الرسالة","Message")} <b class="req">*</b></span><textarea class="inpt" rows="7" id="ctMsg" name="message" aria-label="${t("الرسالة","Message")}" aria-required="true" data-ct="msg">${esc(CT.msg)}</textarea></div>
  </div><div class="btnrow" style="margin-top:16px"><button type="submit" class="btn btn-primary">${t("إرسال","Send")}</button></div>
  <div aria-hidden="true" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0;margin:-1px"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off" data-ct="hp" value=""></label></div>
  <p class="tinynote" style="margin-top:14px">${t("أو أرسل بريدًا إلكترونيًا:","Or send an email:")} <a href="mailto:mohamedelmasry129129@gmail.com" dir="ltr">mohamedelmasry129129@gmail.com</a><br>${t("للشكاوى والتطوير:","Complaints &amp; suggestions:")} <a href="tel:01005891879" dir="ltr">01005891879</a></p></div></form></div></section>`;
}
function bindContact(rerender){
  const form=document.getElementById("ctForm"); if(!form) return;
  form.querySelectorAll("[data-ct]").forEach(i=>i.addEventListener("input",()=>{CT[i.getAttribute("data-ct")]=i.value;}));
  form.addEventListener("submit",async e=>{
    e.preventDefault(); const box=document.getElementById("ctErr");
    const ph=(CT.phone||"").replace(/[\s-]/g,"");
    if(!/^(?:01\d{9}|\+?\d{11,15})$/.test(ph)||!(CT.msg||"").trim()||CT.msg.length>1500||(CT.name||"").length>100){ box.innerHTML=`<div class="errbox">${t("اكتب رقم تليفون صحيح (11 رقم يبدأ بـ 01) والرسالة.","Enter a valid phone number (11 digits starting with 01) and your message.")}</div>`; return; }
    const lm=subAllowed("contact"); if(lm){ box.innerHTML=`<div class="errbox">${lm}</div>`; try{box.scrollIntoView({block:"center"});}catch(e){} return; }
    const btn=form.querySelector("button[type=submit]"); btn.disabled=true; btn.textContent=t("جاري الإرسال...","Sending...");
    try{
      const r=await qasthaSendMessage({topic:CT.topic||"general",name:(CT.name||"").trim().slice(0,100)||null,phone:ph,message:CT.msg.trim().slice(0,1500),hp:CT.hp||""});
      if(!r.ok) throw new Error("m");
      subDone("contact");
      CT={topic:"general",msg:"",name:"",phone:"",sent:true}; rerender(); try{window.scrollTo(0,0);}catch(e){}
    }catch(err){ btn.disabled=false; btn.textContent=t("إرسال","Send"); box.innerHTML=`<div class="errbox">${t("حصلت مشكلة في الإرسال. حاول تاني بعد شوية.","Something went wrong while sending. Please try again shortly.")}</div>`; }
  });
}

/* ---- abuse limits (per device, per day) ---- */
const LIM={chat:30,subs:3,cool:60};
function limState(){
  const day=new Date().toISOString().slice(0,10); let o={};
  try{o=JSON.parse(localStorage.getItem("qastha-lim")||"{}");}catch(e){}
  if(o.day!==day) o={day,chat:0,subs:0,last:0};
  return o;
}
function limSave(o){try{localStorage.setItem("qastha-lim",JSON.stringify(o));}catch(e){}}
function chatAllowed(){
  const o=limState(); if(o.chat>=LIM.chat) return t("وصلت للحد الأقصى من الرسائل النهارده. جرب تاني بكرة، أو ابعت لنا على الإيميل.","You reached the daily message limit. Please try again tomorrow, or email us.");
  const w=Math.ceil(((o.pause||0)-Date.now())/1000);
  if(w>0) return t("خد استراحة صغيرة، تقدر تكمل كلامنا بعد "+w+" ثانية.","Short break, you can continue in "+w+" seconds.");
  o.chat++; o.burst=(o.burst||0)+1;
  if(o.burst>=10){o.burst=0;o.pause=Date.now()+60000;}
  limSave(o); return "";
}
function subAllowed(kind){
  const o=limState(), k="last_"+String(kind||"contact");
  if(o.subs>=LIM.subs) return t("وصلت للحد الأقصى من الرسائل النهارده. جرب تاني بكرة، أو ابعت لنا على الإيميل.","You reached today's message limit. Please try again tomorrow, or email us.");
  const w=Math.ceil(((o[k]||0)+LIM.cool*1000-Date.now())/1000);
  if(w>0) return t("استنى "+w+" ثانية قبل ما تبعت رسالة تانية.","Please wait "+w+" seconds before sending another message.");
  return "";
}
function subDone(kind){const o=limState(); o.subs++; o["last_"+String(kind||"contact")]=Date.now(); limSave(o);}
/* ============ QR encoder (byte mode, ECC M, versions 1-6) ============ */
const QR=(function(){
  const EXP=new Array(512),LOG=new Array(256);
  (function(){let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11D;}for(let i=255;i<512;i++)EXP[i]=EXP[i-255];})();
  const mul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
  function gen(n){let p=[1];for(let i=0;i<n;i++){const q=new Array(p.length+1).fill(0);for(let j=0;j<p.length;j++){q[j]^=p[j];q[j+1]^=mul(p[j],EXP[i]);}p=q;}return p;}
  function rs(data,n){const g=gen(n),r=new Array(n).fill(0);for(const d of data){const f=d^r.shift();r.push(0);if(f)for(let i=0;i<n;i++)r[i]^=mul(g[i+1],f);}return r;}
  const SPEC={1:[26,10,1],2:[44,16,1],3:[70,26,1],4:[100,18,2],5:[134,24,2],6:[172,16,4]};
  const ALIGN={1:[],2:[6,18],3:[6,22],4:[6,26],5:[6,30],6:[6,34]};
  function build(text,forceMask){
    const bytes=Array.from(new TextEncoder().encode(text));
    let v=0;for(let k=1;k<=6;k++){const s=SPEC[k];if(bytes.length<=(s[0]-s[1]*s[2])-2){v=k;break;}}
    if(!v) throw new Error("qr too long");
    const [total,ec,nb]=SPEC[v],dataCw=total-ec*nb;
    const bits=[];const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>i)&1);};
    put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));
    const cap=dataCw*8;put(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);
    const cw=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=b<<1|bits[i+j];cw.push(b);}
    for(let p=0;cw.length<dataCw;p++)cw.push(p%2?0x11:0xEC);
    const per=dataCw/nb,blocks=[],ecs=[];
    for(let i=0;i<nb;i++){const b=cw.slice(i*per,(i+1)*per);blocks.push(b);ecs.push(rs(b,ec));}
    const fin=[];for(let i=0;i<per;i++)blocks.forEach(b=>fin.push(b[i]));for(let i=0;i<ec;i++)ecs.forEach(b=>fin.push(b[i]));
    const N=17+4*v,M=[],R=[];for(let i=0;i<N;i++){M.push(new Array(N).fill(0));R.push(new Array(N).fill(false));}
    const setf=(r,c,val)=>{if(r>=0&&c>=0&&r<N&&c<N){M[r][c]=val?1:0;R[r][c]=true;}};
    const finder=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){const on=i>=0&&i<=6&&j>=0&&j<=6&&(i==0||i==6||j==0||j==6||(i>=2&&i<=4&&j>=2&&j<=4));setf(r+i,c+j,on);}};
    finder(0,0);finder(0,N-7);finder(N-7,0);
    for(let i=8;i<N-8;i++){setf(6,i,i%2==0);setf(i,6,i%2==0);}
    const al=ALIGN[v];for(const r of al)for(const c of al){if((r==6&&c==6)||(r==6&&c==al[al.length-1])||(c==6&&r==al[al.length-1]))continue;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)setf(r+i,c+j,Math.max(Math.abs(i),Math.abs(j))!=1);}
    setf(N-8,8,1);
    for(let i=0;i<9;i++){if(!R[8][i])setf(8,i,0);if(!R[i][8])setf(i,8,0);}
    for(let i=0;i<8;i++){if(!R[8][N-1-i])setf(8,N-1-i,0);if(!R[N-1-i][8])setf(N-1-i,8,0);}
    const fmtRes=R.map(r=>r.slice());
    // data placement
    const dbits=[];fin.forEach(b=>{for(let i=7;i>=0;i--)dbits.push((b>>i)&1);});
    const place=[];let up=true,k=0;
    for(let c=N-1;c>0;c-=2){if(c==6)c--;for(let n=0;n<N;n++){const r=up?N-1-n:n;for(let d=0;d<2;d++){const cc=c-d;if(!R[r][cc])place.push([r,cc]);}}up=!up;}
    const masks=[(r,c)=>(r+c)%2==0,(r,c)=>r%2==0,(r,c)=>c%3==0,(r,c)=>(r+c)%3==0,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2==0,(r,c)=>(r*c)%2+(r*c)%3==0,(r,c)=>((r*c)%2+(r*c)%3)%2==0,(r,c)=>((r+c)%2+(r*c)%3)%2==0];
    function withMask(m){
      const X=M.map(r=>r.slice());
      place.forEach(([r,c],i)=>{const b=i<dbits.length?dbits[i]:0;X[r][c]=b^(masks[m](r,c)?1:0);});
      let f=(0<<3|m)<<10,g=0x537;for(let i=14;i>=10;i--)if((f>>i)&1)f^=g<<(i-10);
      const fb=(((0<<3|m)<<10)|f)^0x5412,bit=i=>(fb>>i)&1;
      for(let i=0;i<=5;i++)X[i][8]=bit(i);X[7][8]=bit(6);X[8][8]=bit(7);X[8][7]=bit(8);for(let i=9;i<15;i++)X[8][14-i]=bit(i);
      for(let i=0;i<8;i++)X[8][N-1-i]=bit(i);for(let i=8;i<15;i++)X[N-15+i][8]=bit(i);
      X[N-8][8]=1;
      return X;
    }
    function pen(X){
      let s=0;
      for(let t=0;t<2;t++){for(let a=0;a<N;a++){let run=1;for(let b=1;b<N;b++){const p=t?X[b-1][a]:X[a][b-1],q=t?X[b][a]:X[a][b];if(p==q){run++;if(run==5)s+=3;else if(run>5)s++;}else run=1;}}}
      for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){const v0=X[r][c];if(v0==X[r][c+1]&&v0==X[r+1][c]&&v0==X[r+1][c+1])s+=3;}
      const pat=[1,0,1,1,1,0,1,0,0,0,0],pat2=pat.slice().reverse();
      for(let a=0;a<N;a++)for(let b=0;b<=N-11;b++){for(const P of [pat,pat2]){let h=true,w=true;for(let i=0;i<11;i++){if(X[a][b+i]!=P[i])h=false;if(X[b+i][a]!=P[i])w=false;}if(h)s+=40;if(w)s+=40;}}
      let dk=0;for(const r of X)for(const x of r)dk+=x;s+=Math.floor(Math.abs(dk*20-N*N*10)/(N*N))*10;
      return s;
    }
    let best=null,bm=0,bs=1e9;
    if(forceMask!=null){best=withMask(forceMask);bm=forceMask;}
    else for(let m=0;m<8;m++){const X=withMask(m),s=pen(X);if(s<bs){bs=s;best=X;bm=m;}}
    return {n:N,m:best,v,mask:bm};
  }
  return {build};
})();
/* ============ owner tools (client-side) ============ */
const OWN=(function(){
  const SITE="https://qastha.github.io/";
  const H=()=>({apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"});
  const files={};
  async function loadL(ref){
    const r=await fetch(SB.url+"/rest/v1/listings_public?select=*&ref=eq."+encodeURIComponent(ref)+"&limit=1",{headers:H()});
    if(!r.ok) throw new Error("l");
    const rows=await r.json(); if(!rows.length) return null;
    const l=rowToListing(rows[0]); l.verified=rows[0].verified===true; l.ref=ref; return l;
  }
  const url=l=>SITE+"#/"+l.id;
  const priceLine=l=>l.deal==="rent"?`${fmt(l.price)} جنيه / شهر`:`${fmt(ep(l))} جنيه`;
  const instLine=l=>l.inst?`مقدم ${fmt(l.inst.minDown)} جنيه وقسط ${fmt(Math.round(monthlyAt(l,l.inst.minDown)))} جنيه لمدة ${l.inst.months} شهر`:"";
  const facts=l=>{const o=[];if(l.size)o.push(`المساحة ${l.size} متر`);if(l.rooms)o.push(`${l.rooms} غرف`);if(l.baths)o.push(`${l.baths} حمام`);const f=finishes.find(x=>x[0]===l.finish);if(f&&l.type!=="أرض")o.push(f[1]);return o;};
  const place=l=>[l.city,l.gov].filter(Boolean).join("، ");
  function fbText(l){
    const sale=l.deal!=="rent";
    const L=[`🏠 ${l.titleAr} ${sale?"للبيع":"للإيجار"}${l.inst?" بالتقسيط":""}`,""];
    if(place(l)) L.push(`📍 ${place(l)}`);
    L.push(`💰 ${sale?"السعر":"الإيجار"}: ${priceLine(l)}`);
    if(l.inst) L.push(`✅ ${instLine(l)}`);
    const f=facts(l); if(f.length) L.push(`📐 ${f.join(" | ")}`);
    if(l.extra&&l.extra[0]&&l.extra[0].vAr) L.push(`📄 ${l.extra[0].ar}: ${l.extra[0].vAr}`);
    L.push("","شاهد الصور والتفاصيل كاملة على قسطها:",url(l),"","#عقارات #عقارات_للبيع_بالتقسيط #قسطها");
    return L.join("\n");
  }
  function qrCanvas(text,px,quiet){
    const q=QR.build(text),n=q.n,s=Math.floor(px/(n+quiet*2));
    const c=document.createElement("canvas");c.width=c.height=s*(n+quiet*2);const x=c.getContext("2d");
    x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.fillStyle="#12261d";
    for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.m[r][k])x.fillRect((k+quiet)*s,(r+quiet)*s,s,s);
    return c;
  }
  function loadImg(src){return new Promise(res=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src;});}
  function cover(x,img,X,Y,W,Hh){const k=Math.max(W/img.width,Hh/img.height),w=img.width*k,h=img.height*k;x.save();x.beginPath();x.rect(X,Y,W,Hh);x.clip();x.drawImage(img,X+(W-w)/2,Y+(Hh-h)/2,w,h);x.restore();}
  function rr(x,X,Y,W,Hh,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+Hh,r);x.arcTo(X+W,Y+Hh,X,Y+Hh,r);x.arcTo(X,Y+Hh,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath();}
  function wrap(x,txt,maxW){const w=txt.split(" "),out=[];let cur="";for(const a of w){const t2=cur?cur+" "+a:a;if(x.measureText(t2).width>maxW&&cur){out.push(cur);cur=a;}else cur=t2;}if(cur)out.push(cur);return out;}
  const FONT="'Cairo','Noto Sans Arabic',system-ui,Tahoma,sans-serif";
  async function fonts(){try{await document.fonts.load("800 40px Cairo");await document.fonts.load("500 28px Cairo");}catch(e){}}
  const toBlob=c=>new Promise(r=>c.toBlob(r,"image/png"));
  async function poster(l){
    await fonts();
    const W=1080,Hh=1350,c=document.createElement("canvas");c.width=W;c.height=Hh;const x=c.getContext("2d");
    x.direction="rtl";x.textAlign="right";
    x.fillStyle="#f4ede0";x.fillRect(0,0,W,Hh);
    const img=l.photos[0]?await loadImg(l.photos[0].src):null;
    if(img) cover(x,img,0,0,W,720); else {x.fillStyle="#1d4a38";x.fillRect(0,0,W,720);}
    const g=x.createLinearGradient(0,380,0,720);g.addColorStop(0,"rgba(10,30,22,0)");g.addColorStop(1,"rgba(10,30,22,.85)");x.fillStyle=g;x.fillRect(0,380,W,340);
    x.fillStyle="#fff";x.font=`800 58px ${FONT}`;
    const tl=wrap(x,l.titleAr,W-120).slice(0,2);tl.forEach((s,i)=>x.fillText(s,W-60,640-(tl.length-1-i)*0+ -((tl.length-1-i)*70)+0));
    // badge
    x.fillStyle="#b8975a";rr(x,W-330,40,270,64,32);x.fill();x.fillStyle="#2a2008";x.font=`800 30px ${FONT}`;x.textAlign="center";
    x.fillText(l.deal==="rent"?"للإيجار":(l.inst?"فرصة بالتقسيط":"للبيع"),W-195,84);x.textAlign="right";
    // price card
    x.fillStyle="#1d4a38";rr(x,40,690,W-80,250,28);x.fill();
    x.fillStyle="#d9bf84";x.font=`600 30px ${FONT}`;x.fillText(l.deal==="rent"?"الإيجار":"السعر",W-80,745);
    x.fillStyle="#fff";x.font=`800 66px ${FONT}`;x.fillText(priceLine(l),W-80,825);
    if(l.inst){x.fillStyle="#f4ede0";x.font=`600 36px ${FONT}`;x.fillText(`مقدم ${fmt(l.inst.minDown)} جنيه  |  ${l.inst.months} شهر`,W-80,895);}
    else if(place(l)){x.fillStyle="#f4ede0";x.font=`600 36px ${FONT}`;x.fillText(place(l),W-80,895);}
    // facts
    x.fillStyle="#1d4a38";x.font=`700 34px ${FONT}`;
    const f=facts(l);let line=f.join("   •   ");if(l.inst&&place(l))line=place(l)+(line?"   •   "+line:"");
    wrap(x,line,W-120).slice(0,2).forEach((s,i)=>x.fillText(s,W-60,1010+i*50));
    // footer + QR
    const qc=qrCanvas(url(l),230,2);x.fillStyle="#fff";rr(x,50,1060,260,260,24);x.fill();x.drawImage(qc,65,1075,230,230);
    x.fillStyle="#1d4a38";x.font=`800 54px ${FONT}`;x.fillText("قسطها",W-60,1150);
    x.fillStyle="#6b5a36";x.font=`600 30px ${FONT}`;x.fillText("عقارات للبيع بالتقسيط",W-60,1200);
    x.fillText("امسح الكود لمشاهدة الإعلان",W-60,1250);
    x.direction="ltr";x.textAlign="right";x.font=`600 28px ${FONT}`;x.fillStyle="#1d4a38";x.fillText("qastha.github.io  |  "+l.ref,W-60,1310);
    return c;
  }
  async function flyer(l){
    await fonts();
    const W=1240,Hh=1754,c=document.createElement("canvas");c.width=W;c.height=Hh;const x=c.getContext("2d");
    x.fillStyle="#fff";x.fillRect(0,0,W,Hh);
    x.fillStyle="#1d4a38";x.fillRect(0,0,W,300);x.direction="rtl";x.textAlign="center";
    x.fillStyle="#d9bf84";x.font=`800 78px ${FONT}`;x.fillText(l.deal==="rent"?"للإيجار":(l.inst?"للبيع بالتقسيط":"للبيع"),W/2,130);
    x.fillStyle="#fff";x.font=`600 40px ${FONT}`;x.fillText("قسطها | عقارات للبيع بالتقسيط",W/2,220);
    x.fillStyle="#1d4a38";x.font=`800 68px ${FONT}`;
    wrap(x,l.titleAr,W-160).slice(0,2).forEach((s,i)=>x.fillText(s,W/2,430+i*86));
    x.fillStyle="#b8975a";x.font=`800 84px ${FONT}`;x.fillText(priceLine(l),W/2,660);
    x.fillStyle="#3a3a3a";x.font=`600 46px ${FONT}`;
    let y=745;if(l.inst){x.fillText(`مقدم ${fmt(l.inst.minDown)} جنيه | ${l.inst.months} شهر`,W/2,y);y+=76;}
    const f=facts(l);if(f.length){x.fillText(f.join("  •  "),W/2,y);}
    const qc=qrCanvas(url(l),640,2);x.drawImage(qc,(W-640)/2,930);
    x.strokeStyle="#1d4a38";x.lineWidth=8;rr(x,(W-660)/2,920,660,660,20);x.stroke();
    x.fillStyle="#1d4a38";x.font=`800 58px ${FONT}`;x.fillText("امسح الكود لمشاهدة الصور والتفاصيل",W/2,1665);
    x.direction="ltr";x.fillStyle="#6b5a36";x.font=`600 34px ${FONT}`;x.fillText("qastha.github.io  |  "+l.ref,W/2,1722);
    return c;
  }
  async function views(ref){
    const r=await fetch(SB.url+"/rest/v1/rpc/listing_views",{method:"POST",headers:H(),body:JSON.stringify({p_ref:ref})});
    if(!r.ok) throw new Error("v"); let j=await r.json(); if(Array.isArray(j)) j=j[0]; return j||{};
  }
  function track(id){
    try{
      const k="qv_"+id; if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,"1");
      fetch(SB.url+"/rest/v1/rpc/track_view",{method:"POST",headers:H(),body:JSON.stringify({p_ref:id.toUpperCase()}),keepalive:true}).catch(()=>{});
    }catch(e){}
  }
  async function make(kind,ref){
    const l=await loadL(ref);
    if(!l) return {na:true};
    if(kind==="text"){const k="t"+Date.now();files[k]=fbText(l);return {text:files[k],key:k};}
    if(kind==="views"){const v=await views(ref);return {views:Number(v.total!=null?v.total:v.views)||0,week:Number(v.last7!=null?v.last7:v.week)||0};}
    if(kind==="verify") return {verified:l.verified};
    const c=kind==="poster"?await poster(l):await flyer(l);
    const b=await toBlob(c);if(!b) throw new Error("b");
    const name=(kind==="poster"?"qastha-poster-":"qastha-flyer-")+ref+".png",k="f"+Date.now();
    files[k]=new File([b],name,{type:"image/png"});
    return {img:URL.createObjectURL(b),name,key:k};
  }
  return {make,files,track,loadL};
})();
/* ============ Qastha helper (rule-based guided chat, no external service) ============ */
(function(){
  const norm=s=>String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/\s+/g," ").trim().toLowerCase();
  const digits=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,،\s]/g,"");
  const H={open:false,msgs:[],flow:null,step:null,ans:{},started:false};
  const root=document.createElement("div"); root.id="hlp"; document.body.appendChild(root);
  const say=(who,html)=>{H.msgs.push({who,html});};
  const bot=h=>say("b",h), me=h=>say("u",esc(h));
    const blocked=()=>{ const m=chatAllowed(); if(!m) return false; bot(m); draw(); return true; };
  const QUICK=()=>[
    {k:"add",l:t("عايز أضيف عقار","I want to add a property")},
    {k:"how",l:t("إزاي الموقع شغال؟","How does the site work?")},
    {k:"fees",l:t("الرسوم والدفع","Fees and payment")},
    {k:"safe",l:t("الأمان والخصوصية","Safety and privacy")},
    {k:"offer",l:t("عندي إعلان وعايز أعرف جديد","I have a listing, what's new?")},
    {k:"help",l:t("عندي مشكلة أو سؤال تاني","I have a problem or another question")}];
  const FLOW=["deal","type","gov","city","size","price","finish","status","done"];
  function nextStep(){
    const a=H.ans; let i=FLOW.indexOf(H.step)+1;
    while(i<FLOW.length){
      const s=FLOW[i];
      if(s==="city" && (!cityList(a.gov).length)) { i++; continue; }
      if(s==="finish" && a.type==="أرض") { i++; continue; }
      break;
    }
    H.step=FLOW[i]; ask();
  }
  function opts(){
    const a=H.ans;
    switch(H.step){
      case "deal": return [["sale",t("بيع","Sale")],["rent",t("إيجار","Rent")]];
      case "type": return types.map(x=>[x.v,t(x.v,x.en)]);
      case "gov": return ["القاهرة","الجيزة","الإسكندرية","الغربية","الساحل الشمالي","القليوبية","الدقهلية"].map(g=>[g,govName(g)]);
      case "city": return [...cityList(a.gov).map(c=>[c,cityLabel(c)]),["other",t("مدينة تانية","Another city")]];
      case "finish": return finishes.map(x=>[x[0],t(x[1],x[2])]);
      case "status": return statuses.map(x=>[x[0],t(x[1],x[2])]);
    }
    return [];
  }
  function ask(){
    const a=H.ans;
    const q={
      deal:t("حلو، نبدأ. العقار للبيع ولا للإيجار؟","Great, let's start. Is the property for sale or for rent?"),
      type:t("نوع العقار إيه؟","What type of property is it?"),
      gov:t("في أنهي محافظة؟ اختار من الأزرار أو اكتب الاسم.","Which governorate? Pick one or type the name."),
      city:t("وفي أنهي مدينة؟","Which city?"),
      size:t("المساحة كام متر؟ اكتب الرقم بس.","What is the area in square meters? Type the number only."),
      price:a.deal==="rent"?t("الإيجار الشهري كام بالجنيه؟","What is the monthly rent in EGP?"):t("السعر كام بالجنيه؟","What is the price in EGP?"),
      finish:t("التشطيب إيه؟","What is the finishing?"),
      status:t("العقار جاهز ولا تحت الإنشاء؟","Is it ready or under construction?"),
      cityText:t("اكتب اسم المدينة أو المركز.","Type the city or district name.")
    };
    if(H.step==="done"){ finish(); return; }
    bot(q[H.step]); draw();
  }
  function finish(){
    const a=H.ans;
    ADD={...ADD,deal:a.deal,type:a.type,gov:a.gov,city:a.city||"all",cityText:a.cityText||"",size:String(a.size),price:String(a.price),finish:a.finish||"all",status:a.status||"ready",sent:false};
    if(a.type!=="شقة") ADD.sub="std";
    bot(t("تمام، جهزت لك الفورم بالبيانات دي. فاضل تكمّل باقي البيانات (التصالح والأوراق، رقم التواصل) وترفع الصور، وبعدين تبعت.","Done, I filled in the form with these details. You just need to complete the rest (papers, contact number), add photos and send."));
    H.flow=null; H.step=null; draw();
    const wasAdd=currentRoute()==="add";
    location.hash="#/add"; if(wasAdd) render(true);
    setTimeout(()=>{H.open=false;draw();},900);
  }
  function findGov(txt){
    const n=norm(txt); if(!n) return null;
    const list=allGovs.map(g=>g[0]);
    return list.find(g=>norm(g)===n)||list.find(g=>norm(g).replace(/^ال/,"")===n.replace(/^ال/,""))||list.find(g=>norm(g).includes(n)||n.includes(norm(g)))||allGovs.find(g=>norm(g[1])===n)?.[0]||null;
  }
  function pick(v,label){
    if(blocked()) return;
    me(label);
    const a=H.ans;
    if(H.step==="deal"){a.deal=v;}
    else if(H.step==="type"){a.type=v; if(v==="محلات"&&a.deal==="rent"){} }
    else if(H.step==="gov"){a.gov=v;}
    else if(H.step==="city"){ if(v==="other"){H.step="cityText";a.city="all";ask();return;} a.city=v; }
    else if(H.step==="finish"){a.finish=v;}
    else if(H.step==="status"){a.status=v;}
    nextStep();
  }
  function typed(txt){
    txt=txt.trim(); if(!txt) return; if(blocked()) return; me(txt);
    if(H.flow==="help"){
      if(H.step==="hphone"){
        const ph=digits(txt);
        if(!/^\+?\d{10,15}$/.test(ph)){ bot(t("اكتب رقم تليفون صحيح عشان نقدر نرد عليك.","Type a valid phone number so we can reply.")); draw(); return; }
        H.hp=ph;
        if((H.pending||"").length>=10){ sendHelp(H.pending); return; }
        H.step="hmsg"; bot(t("اكتب لنا وصف مختصر للمشكلة أو السؤال.","Write a short description of the problem or question.")); draw(); return;
      }
      if(H.step==="hmsg"){ sendHelp(txt); return; }
    }
    if(H.flow==="offer"){ lookupOffer(txt); return; }
    if(H.flow==="fbk"){ if(H.step==="fb"){ H.fb.note=txt; fbSend(); } else { bot(t("اختار من الأزرار اللي تحت.","Please pick one of the buttons below.")); draw(); } return; }
    if(H.flow==="add"){
      const s=H.step;
      if(s==="gov"){ const g=findGov(txt); if(!g){ bot(t("مش لاقي المحافظة دي. جرب تكتبها تاني أو اختار من الأزرار.","I could not find that governorate. Try again or pick from the buttons.")); draw(); return; } H.ans.gov=g; nextStep(); return; }
      if(s==="cityText"){ H.ans.cityText=txt.slice(0,60); H.step="city"; nextStep(); return; }
      if(s==="size"||s==="price"){
        const n=Number(digits(txt));
        const min=s==="size"?30:1;
        if(!n||n<min){ bot(s==="size"?t("اكتب المساحة بالأرقام، من 30 متر فأكتر.","Type the area in numbers, 30 m² or more."):t("اكتب السعر بالأرقام.","Type the price in numbers.")); draw(); return; }
        H.ans[s]=Math.round(n); nextStep(); return;
      }
      const o=opts().find(x=>norm(x[1])===norm(txt)||norm(x[1]).includes(norm(txt)));
      if(o){ H.msgs.pop(); pick(o[0],o[1]); return; }
      bot(t("اختار من الأزرار اللي تحت عشان نكمل.","Please pick one of the buttons below to continue.")); draw(); return;
    }
    answer(txt);
  }
  const KB=[
    {w:["امان","امن","خصوصي","نصب","ثقه","موثوق","اطمن","safe","secure","privacy","trust","scam"],a:()=>t("بياناتك في أمان مع قسطها: رقم تليفونك مش بيظهر في الإعلان، والتواصل بيتم من خلال الموقع بس. قاعدة البيانات مقفولة، فالزائر يشوف الإعلانات المنشورة فقط ومحدش يقدر يقرا الرسائل أو بيانات الملّاك. الإعلان مش بيظهر غير بعد المراجعة والتفعيل. إيصالات الدفع بتتخزن في مكان خاص، ومفيش أدوات تتبع أو إعلانات في الموقع.","Your data is safe with Qastha: your phone number is not shown in the listing, and contact goes through the site only. The database is locked, so visitors see published listings only and nobody can read messages or owner details. A listing appears only after review and activation. Payment receipts are stored privately, and the site has no tracking tools or ads.")},
    {w:["رسوم","فلوس","تكلف","كام","سعر الاعلان","مصاريف","عموله","fee","cost","price"],a:()=>t("النشر مجاني دلوقتي لفترة محدودة: مفيش رسوم ومفيش دفع، وإعلانك بيروح للمراجعة وبينشر بعد الموافقة. لو رجعت الرسوم، هتظهر لك واضحة قبل النشر.","Publishing is free right now for a limited period: no fees and no payment. Your listing goes to review and is published after approval. If fees return, they will be shown clearly before publishing.")},
    {w:["دفع","تحويل","ايصال","انستاباي","فودافون","pay","receipt","transfer"],a:()=>t("النشر مجاني دلوقتي، فمفيش شاشة دفع ولا إيصال: بعد ما تبعت بيانات العقار بتظهر لك شاشة فيها الرقم المرجعي، وإعلانك بيروح للمراجعة وبينشر بعد الموافقة. لما نرجع للدفع هتظهر شاشة فيها المبلغ ورقم التحويل (إنستاباي أو فودافون كاش) وترفع الإيصال في نفس الشاشة.","Publishing is free right now, so there is no payment screen and no receipt: after you send the property details you get a reference number, and the listing goes to review and is published once approved. When paid publishing comes back, a screen shows the amount and the transfer number (InstaPay or Vodafone Cash) with the receipt uploaded there.")},
    {w:["اضيف","اعلن","نزل","ابيع","how add","add"],a:()=>t("اضغط على \"أضف عقارك\" واملأ البيانات وارفع الصور. أو اضغط \"عايز أضيف عقار\" هنا وأنا أسألك خطوة خطوة وأجهز لك الفورم.","Tap \"Add your property\", fill in the details and upload photos. Or tap \"I want to add a property\" here and I will ask you step by step and prepare the form.")},
    {w:["ازاي","شغال","الموقع","ايه ده","قسطها","how","work"],a:()=>t("قسطها موقع لعرض العقارات للبيع بالتقسيط، وكمان للإيجار. تقدر تدور بالفلاتر وتحسب القسط لأي عقار، أو تضيف عقارك بنفسك.","Qastha lists properties for sale in installments, and for rent too. You can search with filters, work out the installment for any property, or add your own.")},
    {w:["ايجار","اجار","rent"],a:()=>t("اختار \"إيجار\" في نوع الإعلان وهتكتب الإيجار الشهري. الإيجار مفيهوش أقساط أو حاسبة.","Choose \"Rent\" as the deal type and enter the monthly rent. Rentals have no installments or calculator.")},
    {w:["مميز","featured"],a:()=>t("الإعلان المميز بيظهر في المقدمة وعليه شارة مميز. بتختاره من \"خيارات إضافية\" في فورم الإضافة.","A featured listing appears first with a featured badge. You choose it under \"Extra options\" in the add form.")},
    {w:["خصم","discount"],a:()=>t("في فورم الإضافة تقدر تحط خصم من 1% لحد 10% على السعر، وبيظهر على الكارت.","In the add form you can add a discount from 1% up to 10%, shown on the card.")},
    {w:["صور","صوره","photo"],a:()=>t("بترفع صور العقار من فورم الإضافة. كل ما الصور أوضح كان أحسن.","You upload property photos in the add form. The clearer the photos, the better.")},
    {w:["تواصل","ايميل","رقم","مشكل","شكوي","contact","email","problem"],a:()=>t("ابعت لنا رسالة من صفحة التواصل وهنرد عليك على رقم تليفونك.","Send us a message from the contact page and we will reply on your phone number.")+` <a href="#/contact" data-ct="general" data-ctmsg="">${t("افتح صفحة التواصل","Open the contact page")}</a>`},
    {w:["تصالح","اوراق","مستندات"],a:()=>t("في الفورم خانة \"التصالح والأوراق\" تكتب فيها حالة التصالح والأوراق المتاحة.","The form has a \"Settlement and papers\" field for the settlement status and available papers.")}
  ];
  function answer(txt){
    const n=norm(txt);
    if(/^(عايز|عاوز|اريد|ابغي|i want)?.*(اضيف|اضافه|أضيف|ابيع|ابدا|ابدأ|start)/.test(n)&&n.length<40){ startAdd(true); return; }
    const hit=KB.find(k=>k.w.some(w=>n.includes(norm(w))));
    if(hit){ bot(hit.a()); draw(); return; }
    bot(t("معلش، السؤال ده بره اللي أقدر أساعد فيه هنا. أقدر أساعدك في: إضافة عقارك، حالة إعلانك، الأسعار والدفع، أو البحث عن عقار.","Sorry, that is outside what I can help with here. I can help you with: adding your property, your listing status, prices and payment, or searching for a property.")); draw(); return;
  }
  function startHelp(first){
    H.flow="help"; H.step="hphone"; H.pending=first||"";
    bot(t("ولا يهمك، هنوصّل كلامك لفريقنا. اكتب رقم تليفونك عشان نرد عليك.","No problem, we will pass this on to our team. Type your phone number so we can reply.")); draw();
  }
  async function sendHelp(msg){
    msg=String(msg).trim().slice(0,1500);
    const lm=subAllowed(); if(lm){ bot(lm); H.flow=null;H.step=null; draw(); return; }
    try{
      const r=await qasthaSendMessage({topic:"help",phone:H.hp,message:msg});
      if(!r.ok) throw new Error("h");
      subDone();
      bot(t("وصلتنا رسالتك، وهنرجع لك في أقرب وقت على رقم تليفونك.","We got your message and will get back to you soon on your phone number."));
      H.flow=null;H.step=null;H.pending="";
    }catch(e){ bot(t("حصلت مشكلة في الإرسال. جرب تاني بعد شوية، أو استخدم صفحة التواصل.","Something went wrong sending it. Try again shortly, or use the contact page.")); H.flow=null;H.step=null; }
    draw();
  }
  async function getVideo(ref){
    try{
      const r=await fetch(SB.url+"/functions/v1/promo-video",{method:"POST",headers:{apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"},body:JSON.stringify({p_ref:ref})});
      if(!r.ok) throw new Error("v");
      let j=await r.json(); if(Array.isArray(j)) j=j[0];
      const st=j&&j.status;
      if(st==="ready"&&j.url){
        bot(t("الفيديو جاهز 🎉","Your video is ready 🎉")+`<br><a class="hsub" href="${esc(j.url)}" download="qastha-${esc(ref)}.mp4" target="_blank" rel="noopener">${t("حمّل الفيديو","Download video")}</a> <a class="hsub" data-vshare="${esc(j.url)}" data-vref="${esc(ref)}">${t("شارك","Share")}</a>`);
      } else if(st==="preparing") bot(t("بنجهز الفيديو بتاعك ومحتاج شوية وقت. ارجع اكتب رقم إعلانك بعد شوية 🙂","We are preparing your video and it needs a little time. Come back shortly and enter your reference 🙂"));
      else bot(t("مش لاقيين إعلان متفعّل بالرقم ده. الفيديو بيظهر هنا بعد تفعيل إعلانك 🙂","We could not find an active listing with that reference. The video appears here once your listing is active 🙂"));
    }catch(e){ bot(t("مقدرتش أجيب الفيديو دلوقتي. جرب تاني بعد شوية.","I could not fetch the video right now. Try again shortly.")); }
    draw();
  }
  document.addEventListener("click",async function(e){
    const v=e.target.closest&&e.target.closest("[data-vid]"); if(v){ e.preventDefault(); getVideo(v.getAttribute("data-vid")); return; }
    const s=e.target.closest&&e.target.closest("[data-vshare]"); if(!s) return; e.preventDefault();
    const u=s.getAttribute("data-vshare"), ref=s.getAttribute("data-vref");
    try{
      const b=await (await fetch(u)).blob(); const f=new File([b],"qastha-"+ref+".mp4",{type:"video/mp4"});
      if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:"قسطها",text:"قسطها - عقارات للبيع بالتقسيط"});
      else window.open(u,"_blank","noopener");
    }catch(x){ try{window.open(u,"_blank","noopener");}catch(y){} }
  });
  async function ownTool(kind,ref){
    try{
      const o=await OWN.make(kind,ref);
      if(o.na){ bot(t("الأدوات دي بتتفتح بعد تفعيل إعلانك. أول ما يتفعل هتلاقيها هنا 🙂","These tools open once your listing is active. You will find them here as soon as it is 🙂")); }
      else if(o.img) bot(`<img src="${o.img}" alt="" style="width:100%;border-radius:12px;display:block;margin-bottom:6px"><a class="hsub" href="${o.img}" download="${esc(o.name)}">${t("حمّل الصورة","Download image")}</a> <a class="hsub" data-ofshare="${o.key}">${t("شارك","Share")}</a>`);
      else if(o.text!=null) bot(`<div style="white-space:pre-wrap;background:rgba(0,0,0,.05);border-radius:10px;padding:10px;margin-bottom:6px">${esc(o.text)}</div><a class="hsub" data-ocopy="${o.key}">${t("انسخ النص","Copy text")}</a>`);
      else if(o.views!=null) bot(t(`إعلانك اتفتح ${o.views} مرة، منهم ${o.week} في آخر 7 أيام 👀`,`Your listing was opened ${o.views} times, ${o.week} in the last 7 days 👀`));
      else if(o.verified!=null){ if(o.verified) bot(t("إعلانك موثّق ✅ والشارة ظاهرة للمشترين.","Your listing is verified ✅ and the badge shows to buyers.")); else bot(t("شارة موثّق بتتحط بعد ما نتأكد من بياناتك. اضغط وابعت الطلب.","The verified badge is added after we confirm your details. Tap to send the request.")+`<br><a class="hsub" ${ctA("طلب توثيق للإعلان رقم "+ref,"offer")}>${t("اطلب التوثيق","Request verification")}</a>`); }
    }catch(e){ bot(t("مقدرتش أجهز ده دلوقتي. جرب تاني بعد شوية.","I could not prepare that right now. Try again shortly.")); }
    draw();
  }
  document.addEventListener("click",async function(e){
    const o=e.target.closest&&e.target.closest("[data-ot]"); if(o){ e.preventDefault(); ownTool(o.getAttribute("data-ot"),o.getAttribute("data-ref")); return; }
    const c=e.target.closest&&e.target.closest("[data-ocopy]"); if(c){ e.preventDefault(); const tx=OWN.files[c.getAttribute("data-ocopy")]||""; try{ await navigator.clipboard.writeText(tx); c.textContent=t("اتنسخ ✓","Copied ✓"); }catch(x){ const ta=document.createElement("textarea"); ta.value=tx; document.body.appendChild(ta); ta.select(); try{document.execCommand("copy");c.textContent=t("اتنسخ ✓","Copied ✓");}catch(y){} ta.remove(); } return; }
    const s=e.target.closest&&e.target.closest("[data-ofshare]"); if(s){ e.preventDefault(); const f=OWN.files[s.getAttribute("data-ofshare")]; try{ if(f&&navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:"قسطها"}); else if(f){ const u=URL.createObjectURL(f); const a=document.createElement("a"); a.href=u; a.download=f.name; a.click(); } }catch(x){} }
  });
  const OFFER_RPC="owner_offer";
  async function lookupOffer(txt){
    const ref=txt.toUpperCase().replace(/\s/g,"");
    if(!/^QS-[A-Z0-9-]{3,30}$/.test(ref)){ bot(t("الرقم المرجعي بيبدأ بـ QS- وبعده أرقام. اكتبه تاني من فضلك.","The reference starts with QS- followed by digits. Please type it again.")); draw(); return; }
    let stage="none",feat=false,days=0;
    try{
      const r=await fetch(SB.url+"/rest/v1/rpc/"+OFFER_RPC,{method:"POST",headers:{apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"},body:JSON.stringify({p_ref:ref})});
      if(!r.ok) throw new Error("o");
      let j=await r.json(); if(Array.isArray(j)) j=j[0];
      stage=typeof j==="string"?j:(j&&(j.stage||j.offer||j.status))||"none"; feat=!!(j&&typeof j==="object"&&j.featured); days=Number(j&&typeof j==="object"?j.days_since_approval:0)||0;
    }catch(e){ bot(t("مقدرتش أراجع الرقم ده دلوقتي. جرب تاني بعد شوية، أو ابعت لنا رسالة.","I could not check that reference right now. Try again shortly, or send us a message.")); H.flow=null;H.step=null; draw(); return; }
    const sub=(label,msg)=>`<br><a class="hsub" ${ctA(msg,"offer")}>${label}</a>`;
    if(stage==="free_promo"&&feat) bot(t("استفد بعرض ترويجي: تفعيل أسبوع الترويج المجاني لإعلانك المميز 🏅","Take the promo offer: activate the free promotional week for your featured listing 🏅")+sub(t("اشتراك","Subscribe"),"اشتراك في العرض الترويجي (تفعيل أسبوع الترويج المجاني) للإعلان رقم "+ref));
    else if(stage==="free_promo") bot(t("استفد بعرض ترويجي: 3 أيام تسويق مجاني إضافي على الشريط 🏅","Take the promo offer: 3 extra days of free marketing on the strip 🏅")+sub(t("اشتراك","Subscribe"),"اشتراك في العرض الترويجي (3 أيام تسويق مجاني إضافي) للإعلان رقم "+ref));
    else if(stage==="price_cut") bot(t("فكرة تساعد في سرعة البيع: ممكن تفكر في تخفيض السعر، وده اختياري 💡","An idea that may help you sell faster: you could consider lowering the price. It is completely optional 💡")+sub(t("عايز أتكلم في الفكرة","I'd like to talk about it"),"عايز أتكلم في فكرة تخفيض السعر للإعلان رقم "+ref)+"<br><br>"+t("وفي كمان أفكار اختيارية تانية:<br>• فيديو عرض قصير للشقة بحركة ناعمة بين الصور (نقدر نعمله لك لو حبيت)<br>• صور وقت الغروب أو الضوء الطبيعي<br>• قسم \"ليه تختار المنطقة\": قرب المدارس والمساجد والمواصلات<br>• يوم معاينة مفتوح بميعاد واحد<br>• خطة قسط مرنة بمقدمين مختلفين مكتوبة بوضوح<br>• صور أوضح، ورابط جولة افتراضية، ووصف محدّث","A few more optional ideas:<br>• A short walkthrough video with smooth motion between photos (we can make it for you)<br>• Photos at sunset or in natural light<br>• A \"why choose this area\" note: schools, mosques, transport<br>• One open-viewing day at a fixed time<br>• A flexible installment plan with two clear down payments<br>• Clearer photos, a virtual tour link and a refreshed description")+sub(t("عايز أحدّث إعلاني","I'd like to update my listing"),"عايز أحدّث إعلاني (صور، رابط جولة، أو وصف) للإعلان رقم "+ref));
    else if(stage==="feedback") bot(t("عدّى أسبوع على الفكرة 🙂 يهمنا نعرف رأيك.","It has been a week since the idea 🙂 We would like to hear from you."));
    else bot(t("إعلانك شغال تمام ومفيش جديد دلوقتي 🙂 هنبلغك لما يبقى في عرض مناسب.","Your listing is running fine and there is nothing new right now 🙂 We will let you know when there is a suitable offer."));
    let appr=false; try{ appr=!!(await OWN.loadL(ref)); }catch(e){}
    if(!appr) bot(t("أدوات الإعلان (البوستر والـQR ونص الفيسبوك والمشاهدات والتوثيق والفيديو) بتتفتح بعد تأكيد الدفع ونشر إعلانك. أول ما يتنشر ارجع اكتب رقمه هنا 🙂","The listing tools (poster, QR, Facebook text, views, verified badge and video) open once your payment is confirmed and your listing is published. Come back and enter its reference here as soon as it is 🙂"));
    else { const T=(k,a,e)=>`<a class="hsub" data-ot="${k}" data-ref="${ref}">${t(a,e)}</a> `;
      bot(t("أدوات إعلانك المجانية (بتشتغل بعد تفعيل الإعلان) 🎁","Your free listing tools (available once the listing is active) 🎁")+"<br>"+T("poster","بوستر جاهز","Ready poster")+T("flyer","QR وورقة للطباعة","QR and flyer")+T("text","نص إعلان للفيسبوك","Facebook ad text")+T("views","عدّاد المشاهدات","View counter")+T("verify","التوثيق","Verified badge")+`<a class="hsub" data-vid="${ref}">${t("فيديو إعلانك","Your video")}</a>`); }
    if(days>=7||stage==="feedback"){ H.fb={ref,stage,contacted:"",rating:"",note:""}; H.flow="fbk"; H.step="contact"; bot(t("حد اتواصل معاك بخصوص العقار؟","Has anyone contacted you about the property?")); draw(); return; }
    H.flow=null;H.step=null; draw();
  }
  const FBO=()=>H.step==="contact"?[["yes",t("نعم","Yes")],["no",t("لا","No")]]:H.step==="rate"?[["1","1"],["2","2"],["3","3"],["4","4"],["5","5"]]:H.step==="fb"?[["skip",t("تخطي","Skip")]]:[];
  function fbPick(v,l){
    if(blocked()) return; me(l);
    const f=H.fb;
    if(H.step==="contact"){ f.contacted=v==="yes"?"yes":"no";
      if(f.stage==="feedback"){ H.step="rate"; bot(t("ممكن تقيّم الموقع في مساعدتك من 1 لـ 5؟","Could you rate how well the site helped you, from 1 to 5?")); draw(); }
      else fbSend(); return; }
    if(H.step==="rate"){ f.rating=v; H.step="fb"; bot(t("لو حابب تكتب لنا رأيك في الموقع باختصار، اكتبه هنا (اختياري).","If you like, write a short note on how the site is doing (optional).")); draw(); return; }
    if(H.step==="fb"){ fbSend(); return; }
  }
  async function fbSend(){
    const f=H.fb; const lm=subAllowed(); if(lm){ bot(lm); H.flow=null;H.step=null; draw(); return; }
    const msg=("contacted:"+(f.contacted||"-")+" | rating:"+(f.rating||"-")+(f.note?" | note:"+f.note.slice(0,500):"")).slice(0,1500);
    try{
      const r=await qasthaSendMessage({topic:"feedback",phone:null,message:msg});
      if(!r.ok){ let tx=""; try{tx=await r.text();}catch(e){} if(r.status===400&&tx.indexOf("feedback_already_submitted")>-1){ bot(t("وصلنا ردك قبل كده 🙏 شكرًا ليك، ممكن تبعت لنا ردك الجديد بعد يوم.","We already received your answer 🙏 Thank you, you can send a new one after a day.")); H.flow=null;H.step=null; draw(); return; } throw new Error("f"); }
      subDone(); bot(t("شكرًا ليك، ردك وصلنا 🙏","Thank you, we received your answer 🙏"));
    }catch(e){ bot(t("حصلت مشكلة في الإرسال. جرب تاني بعد شوية.","Something went wrong sending it. Try again shortly.")); }
    H.flow=null;H.step=null; draw();
  }
  function startAdd(quiet){
    H.flow="add"; H.ans={}; H.step="deal"; if(!quiet) {} ask();
  }
  function quick(k){
    if(blocked()) return;
    const q=QUICK().find(x=>x.k===k); me(q.l);
    if(k==="add"){ startAdd(); return; }
    if(k==="help"){ startHelp(""); return; }
    if(k==="offer"){ H.flow="offer"; H.step="oref"; bot(t("اكتب الرقم المرجعي لإعلانك (مثال: QS-12345)، وهقولك لو في جديد.","Type your listing reference (like QS-12345) and I will tell you what's new.")); draw(); return; }
    const probe={how:"ازاي الموقع شغال",fees:"رسوم",safe:"امان"}[k];
    answer2(probe);
  }
  function answer2(p){ const hit=KB.find(k=>k.w.some(w=>norm(p).includes(norm(w)))); bot(hit.a()); if(p==="رسوم"){ bot(KB.find(k=>k.w.includes("رسوم")).a()); } draw(); }
  const X='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const CHAT='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12Z"/><path d="M9 11h6M9 14h4"/></svg>';
  function draw(){
    if(!H.open){ root.innerHTML=`<button type="button" class="hbtn" id="hOpen" aria-label="${t("المساعد","Helper")}">${CHAT}<span>${t("مساعدة","Help")}</span></button>`; document.getElementById("hOpen").onclick=()=>{H.open=true; if(!H.started){H.started=true; bot(t("أهلاً بيك في قسطها. أنا مساعد الموقع. أقدر أساعدك تضيف عقارك خطوة خطوة، أو أجاوب على أسئلتك.","Welcome to Qastha. I am the site helper. I can walk you through adding your property, or answer your questions."));} draw();}; return; }
    const chips=H.flow==="add"?opts():H.flow==="fbk"?FBO():(H.flow==="help"||H.flow==="offer")?[]:QUICK().map(x=>[x.k,x.l]);
    const needText=(H.flow==="add"&&["gov","size","price","cityText"].includes(H.step))||H.flow==="help"||H.flow==="offer"||(H.flow==="fbk"&&H.step==="fb");
    root.innerHTML=`<div class="hpanel" role="dialog" aria-label="${t("مساعد قسطها","Qastha helper")}">
      <div class="hhead"><div><b>${t("مساعد قسطها","Qastha helper")}</b><span>${t("بيرد عليك في ثواني","Replies in seconds")}</span></div><button type="button" class="hx" id="hClose" aria-label="${t("إغلاق","Close")}">${X}</button></div>
      <div class="hmsgs" id="hMsgs">${H.msgs.map(m=>`<div class="hm ${m.who}">${m.html}</div>`).join("")}</div>
      <div class="hchips">${chips.map(c=>`<button type="button" class="hchip" data-v="${esc(c[0])}" data-l="${esc(c[1])}">${esc(c[1])}</button>`).join("")}${H.flow?`<button type="button" class="hchip hq" id="hCancel">${t("إلغاء","Cancel")}</button>`:""}</div>
      <form class="hform" id="hForm"><input class="inpt" id="hIn" autocomplete="off" ${["size","price"].includes(H.step)&&H.flow==="add"?'inputmode="numeric"':(H.step==="hphone"?'inputmode="tel"':"")} placeholder="${needText?t("اكتب هنا","Type here"):t("اكتب سؤالك","Type your question")}"><button type="submit" class="hsend" aria-label="${t("إرسال","Send")}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg></button></form></div>`;
    const m=document.getElementById("hMsgs"); m.scrollTop=m.scrollHeight;
    document.getElementById("hClose").onclick=()=>{H.open=false;draw();};
    root.querySelectorAll(".hchip[data-v]").forEach(b=>b.onclick=()=>{ const v=b.getAttribute("data-v"),l=b.getAttribute("data-l"); if(H.flow==="add") pick(v,l); else if(H.flow==="fbk") fbPick(v,l); else quick(v); });
    const c=document.getElementById("hCancel"); if(c) c.onclick=()=>{H.flow=null;H.step=null;bot(t("تمام، لو احتجت حاجة أنا هنا.","Okay, I am here if you need anything."));draw();};
    document.getElementById("hForm").onsubmit=e=>{e.preventDefault();const i=document.getElementById("hIn");const v=i.value;i.value="";typed(v);};
    root.querySelectorAll("a[data-ct]").forEach(a=>a.addEventListener("click",()=>{H.open=false;setTimeout(draw,0);}));
  }
  window.helperRedraw=draw;
  draw();
})();
/* ============ Detail page ============ */
function detailHTML(l){
  const facts=[
    [t("نوع الإعلان","Deal"),dealName(l.deal)],
    [t("النوع","Type"),t(l.type,typeEn(l.type))],
    ...(l.areaKind?[[t("نوع المنطقة","Area type"),kindName(l.areaKind)]]:[]),
    [t("المساحة","Area"),t(`${l.size} متر`,`${l.size} m2`)],
    ...(l.type==="شقة"?[[t("نوع الشقة","Apartment kind"),subName(l.sub)]]:[]),
    ...(l.garden>0?[[t("الجاردن","Garden"),t(`${l.garden} متر`,`${l.garden} m2`)]]:[]),
    ...(["شقة","مبنى"].includes(l.type)&&l.floor!=null?[[t("الدور","Floor"),l.floor===0?t("الأرضي","Ground floor"):t(`الدور ${l.floor}${l.elevator?"، فيه أسانسير":"، بدون أسانسير"}`,`Floor ${l.floor}${l.elevator?", with an elevator":", no elevator"}`)]]:[]),
    ...(l.rooms>0?[[t("الغرف","Rooms"),String(l.rooms)]]:[]),
    ...(l.baths>0?[[t("الحمامات","Bathrooms"),String(l.baths)]]:[]),
    [t("التشطيب","Finishing"),finishName(l.finish)],
    ...(l.year>0?[[t("سنة البناء","Year built"),String(l.year)]]:[]),
    [t("المدينة","City"),`${cityName(l)}، ${govName(l.gov)}`],
    [t("الموقع","Location"),t(l.placeAr,l.placeEn)],
    [t("حالة العقار","Status"),statusName(l.status)],
    ...(l.status==="construction"&&l.expected?[[t("التسليم المتوقع","Expected delivery"),monthYear(l.expected)]]:[]),
    [t("موعد الاستلام","Delivery"),t(l.deliveryAr,l.deliveryEn)],
    ...l.extra.map(x=>[t(x.ar,x.en),t(x.vAr,x.vEn)])
  ];
  return `
  <div class="wrap" style="padding-top:22px">
    <a class="crumb" href="#/">${IC.arrow}${t("كل العقارات","All properties")}</a>
    <div class="dhead">
      <div><h1>${esc(t(l.titleAr,l.titleEn))}</h1><p class="intro">${esc(t(l.introAr,l.introEn))}</p></div>
      <div class="dprice">${l.verified?`<span class="badge ver" style="display:inline-block;margin-bottom:4px">✓ ${t("موثّق","Verified")}</span> `:""}${l.discount?`<span class="badge disc" style="display:inline-block;margin-bottom:4px">${t(`خصم <bdi dir="ltr">${l.discount}%</bdi>`,`${l.discount}% off`)}</span>`:""}${l.featured?`<span class="badge feat" title="${t("إعلان مميز","Featured")}" style="margin-bottom:4px;margin-inline-start:4px">★<span class="sr">${t("إعلان مميز","Featured")}</span></span>`:""}<b>${priceHTML(l)}</b>${l.deal==="rent"?"":`<span>${t(`${ppmHTML(l)} جنيه للمتر`,`EGP ${ppmHTML(l)} per m2`)}</span>`}</div>
    </div>
    <div class="gallery">
      <button type="button" class="gmain" data-photo="0" aria-label="${esc(t(photo0(l).ar,photo0(l).en))}"><img src="${photo0(l).src}" alt="${esc(t(photo0(l).ar,photo0(l).en))}">${l.photos.length>1?`<span class="gcount">${t(arUnit(l.photos.length,"صورة واحدة","صورتين","صور","صورة"),`${l.photos.length} photos`)}</span>`:""}</button>
      ${l.photos.length>1?`<div class="gthumbs">${l.photos.slice(1).map((p,i)=>`<button type="button" data-photo="${i+1}" aria-label="${esc(t(p.ar,p.en))}"><img src="${p.src}" alt="${esc(t(p.ar,p.en))}" loading="lazy"></button>`).join("")}</div>`:""}
    </div>
    ${l.tour?`<a class="tourbtn" href="${esc(l.tour)}" target="_blank" rel="noopener noreferrer"><span class="tour-ic">360°</span>${t("شوف جولة افتراضية للعقار","Take a virtual tour")}</a>`:""}
    <div class="panel"><h3>${t("تفاصيل العقار","Property details")}</h3>
      <div class="facts">${facts.map(([k,v])=>`<div class="fact"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join("")}</div>
      <p class="tinynote">${t("كل التفاصيل حسب إعلان المالك.","All details are as stated by the owner.")}</p>
    </div>
    <div class="panel"><h3>${t("السعر","Price")}</h3>
      <div class="rows">
        ${l.deal==="rent"?"":`<div class="rowline"><span class="rn">${t("سعر المتر","Price per m2")}</span><span class="rv">${l.discount?`<s class="old">${egp(l.price/l.size)}</s> `:""}${egp(pricePerM2(l))}</span></div>`}
        <div class="rowline"><span class="rn">${l.deal==="rent"?t("الإيجار الشهري","Monthly rent"):t("الإجمالي","Total")}<span class="rd">${t(`${l.size} متر`,`${l.size} m2`)}</span></span><span class="rv">${priceHTML(l)}</span></div>
      </div>
    </div>
    ${l.inst?calcHTML(l):`<div class="panel"><h3>${t("الدفع","Payment")}</h3><p style="margin-bottom:14px">${l.deal==="rent"?t("للإيجار. الإيجار شهري، والاتفاق النهائي بيتم مع المالك.","For rent. The rent is monthly, and the final agreement is made with the owner."):t("كاش.","Cash.")}</p><a class="btn btn-primary" ${ctA(t(`السلام عليكم، عايز أعرف أكتر عن ${l.titleAr}.`,`Hello, I would like to know more about "${l.titleEn}".`))}>${t("تواصل معنا","Contact us")}</a></div>`}
  </div>`;
}
let CALC = {};
function calcHTML(l){
  const inst=l.inst;
  if(CALC.id!==l.id) CALC={id:l.id,down:inst.minDown};
  const down=CALC.down, rest=ep(l)-down, monthly=rest/inst.months;
  const presets=inst.presets.map(p=>({value:String(p),label:p>=1e6?t(`${p/1e6} مليون`,`${p/1e6}M`):t(`${p/1e3} ألف`,`${p/1e3}K`)}));
  const msg=t(
    `السلام عليكم، شفت ${l.titleAr} وعايز أعرف أكتر. المقدم اللي بفكر فيه ${fmt(down)} جنيه والقسط ${fmt(monthly)} جنيه في الشهر.\nكود الإعلان: ${l.id.toUpperCase()}`,
    `Hello, I saw "${l.titleEn}" and would like to know more. The down payment I am considering is EGP ${fmt(down)}, with a monthly installment of EGP ${fmt(monthly)}.`);
  const cashMsg=t(`السلام عليكم، شفت ${l.titleAr} وعايز أشتريه كاش.\nكود الإعلان: ${l.id.toUpperCase()}`,`Hello, I saw "${l.titleEn}" and would like to buy it in cash.`);
  const toggle=l.cashOk?`<div class="chips" id="payMode" style="margin-bottom:12px"><button type="button" class="chip on" data-mode="inst">${t("تقسيط","Installments")}</button><button type="button" class="chip" data-mode="cash">${t("كاش","Cash")}</button></div>`:"";
  const cashPane=l.cashOk?`<div id="cashPane" hidden><div class="calc-out"><div class="rows"><div class="rowline"><span class="rn">${t("السعر كاش","Cash price")}<span class="rd">${t("دفع كامل بدون أقساط","Full payment, no installments")}</span></span><span class="rv">${egp(ep(l))}</span></div></div><div class="big">${egp(ep(l))}</div></div><p class="tinynote">${t("الحساب على السعر المعلن، والاتفاق النهائي بيتم مع المالك.","Based on the listed price. The final agreement is made with the owner.")}</p><a class="btn btn-primary" ${ctA(cashMsg)}>${t("تواصل معنا","Contact us")}</a></div>`:"";
  return `<div class="panel calc" id="calc"><h3>${l.cashOk?t("حاسبة الدفع","Payment calculator"):t("حاسبة الأقساط","Installment calculator")}</h3>${toggle}${cashPane}<div id="instPane">
    <span class="flabel" style="font-size:13px;font-weight:800;color:var(--muted);display:block;margin-bottom:7px">${t("اختار المقدم","Choose a down payment")}</span>
    ${chips("down",presets,String(down))}
    <span class="flabel" style="font-size:13px;font-weight:800;color:var(--muted);display:block;margin:10px 0 2px">${t("أو حدد مقدم تاني","Or set another down payment")}: <b id="downVal">${egp(down)}</b></span>
    <input type="range" id="downRange" min="${inst.minDown}" max="${inst.maxDown}" step="10000" value="${down}">
    <div class="range-vals"><span>${egp(inst.minDown)}</span><span>${egp(inst.maxDown)}</span></div>
    <div class="calc-out">
      <div class="rows">
        <div class="rowline"><span class="rn">${t("المقدم","Down payment")}</span><span class="rv" id="cDown">${egp(down)}</span></div>
        <div class="rowline"><span class="rn">${t("المتبقي","Remaining")}<span class="rd">${t(`يتقسط على ${inst.months} شهر بدون فوائد`,`Paid over ${inst.months} months, no interest`)}</span></span><span class="rv" id="cRest">${egp(rest)}</span></div>
      </div>
      <div class="big" id="cMonthly">${monthlyHTML(monthly,inst.months)}</div>
      <div class="calc-note" id="calcNote"${down===inst.minDown?" hidden":""}>${t("حساب على المقدم اللي اخترته، مش عرض البائع.","Calculated on the down payment you chose, not the seller's offer.")}</div>
    </div>
    <p class="tinynote">${t("الحساب تقريبي على السعر المعلن، والاتفاق النهائي بيتم مع المالك.","This is an estimate based on the listed price. The final agreement is made with the owner.")}</p>
    ${l.demo?`<div style="display:grid;gap:8px"><button class="btn btn-primary" type="button" data-req="${esc(l.id)}" data-reqtitle="${esc(l.titleAr)}">${t("اطلب زي الإعلان ده","Request one like this")}</button><a class="btn btn-gold" href="#/add" style="width:100%">${t("عندك عقار زيه؟ انشره","Own a place like this? List it")}</a></div>`:`<a class="btn btn-primary" id="calcWa" href="https://wa.me/${waNumber(l)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${t("كلّم على واتساب","Message on WhatsApp")}</a>`}
  </div></div>`;
}
function bindDetail(l){
  document.querySelectorAll("[data-photo]").forEach(b=>b.addEventListener("click",()=>openViewer(l,Number(b.dataset.photo))));
  const pm=document.getElementById("payMode");
  if(pm) pm.addEventListener("click",e=>{const b=e.target.closest(".chip"); if(!b) return;
    pm.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c===b));
    document.getElementById("instPane").hidden=b.dataset.mode==="cash";
    document.getElementById("cashPane").hidden=b.dataset.mode!=="cash";});
  const range=document.getElementById("downRange");
  if(!range) return;
  const apply=()=>{
    const inst=l.inst;
    CALC.down=Math.min(inst.maxDown,Math.max(inst.minDown,Math.round(Number(range.value)/1e4)*1e4));
    const rest=ep(l)-CALC.down, monthly=rest/inst.months;
    document.getElementById("downVal").textContent=egp(CALC.down);
    document.getElementById("cDown").textContent=egp(CALC.down);
    document.getElementById("cRest").textContent=egp(rest);
    document.getElementById("cMonthly").innerHTML=monthlyHTML(monthly,inst.months); fitMonthly();
    const noteEl=document.getElementById("calcNote"); if(noteEl) noteEl.hidden=(CALC.down===inst.minDown);
    const msg=t(
      `السلام عليكم، شفت ${l.titleAr} وعايز أعرف أكتر. المقدم اللي بفكر فيه ${fmt(CALC.down)} جنيه والقسط ${fmt(monthly)} جنيه في الشهر.\nكود الإعلان: ${l.id.toUpperCase()}`,
      `Hello, I saw "${l.titleEn}" and would like to know more. The down payment I am considering is EGP ${fmt(CALC.down)}, with a monthly installment of EGP ${fmt(monthly)}. Listing code: ${l.id.toUpperCase()}`);
    const cw=document.getElementById("calcWa"); if(cw){ cw.setAttribute("data-ctmsg",msg); cw.href="https://wa.me/"+waNumber(l)+"?text="+encodeURIComponent(msg); }
    document.querySelectorAll('#instPane .chips .chip').forEach(c=>c.classList.toggle("on",c.dataset.value===String(CALC.down)));
  };
  apply();
  range.addEventListener("input",()=>{range.value=Math.round(Number(range.value)/1e4)*1e4;apply();});
  document.querySelector('#instPane .chips').addEventListener("click",e=>{
    const b=e.target.closest(".chip"); if(!b) return;
    range.value=b.dataset.value; apply();
  });
}
let viewerState=null;
function openViewer(l,start){
  const photos=l.photos; viewerState={photos,i:start,title:t(l.titleAr,l.titleEn)};
  const v=document.createElement("div"); v.className="viewer"; v.id="viewer";
  v.innerHTML=`<img id="vImg" src="" alt=""><div class="vbar"><button type="button" id="vPrev">${t("السابق","Prev")}</button><span class="vcount" id="vCount"></span><button type="button" id="vNext">${t("التالي","Next")}</button><button type="button" id="vClose">${t("إغلاق","Close")}</button></div>`;
  document.body.appendChild(v);
  const show=()=>{ zoom=false; document.getElementById("vImg").classList.remove("zoomed"); const p=photos[viewerState.i]; document.getElementById("vImg").src=p.src; document.getElementById("vImg").alt=t(p.ar,p.en); document.getElementById("vCount").textContent=`${viewerState.i+1} / ${photos.length}`; };
  document.getElementById("vPrev").onclick=()=>{viewerState.i=(viewerState.i-1+photos.length)%photos.length;show();};
  document.getElementById("vNext").onclick=()=>{viewerState.i=(viewerState.i+1)%photos.length;show();};
  document.getElementById("vClose").onclick=closeViewer;
  const im=document.getElementById("vImg"); let sx=0,sy=0,zoom=false,moved=false;
  im.addEventListener("click",e=>{e.stopPropagation(); if(moved){moved=false;return;} zoom=!zoom; im.classList.toggle("zoomed",zoom); if(zoom){const r=im.getBoundingClientRect(); im.style.transformOrigin=((e.clientX-r.left)/r.width*100)+"% "+((e.clientY-r.top)/r.height*100)+"%";}});
  v.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;moved=false;},{passive:true});
  v.addEventListener("touchend",e=>{ if(zoom) return; const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy; if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){moved=true; document.getElementById(dx<0?(lang==="ar"?"vPrev":"vNext"):(lang==="ar"?"vNext":"vPrev")).click();} else if(dy>90&&Math.abs(dy)>Math.abs(dx)*1.5){closeViewer();} });
  v.addEventListener("click",e=>{if(e.target===v)closeViewer();});
  show();
}
function closeViewer(){const v=document.getElementById("viewer");if(v)v.remove();viewerState=null;}
document.addEventListener("keydown",e=>{
  if(!viewerState) return;
  if(e.key==="Escape") closeViewer();
  if(e.key==="ArrowLeft") document.getElementById("vNext").click();
  if(e.key==="ArrowRight") document.getElementById("vPrev").click();
});
/* ============ brokers page ============ */
let BR={name:"",phone:"",office:"",gov:"all",count:"",note:"",sent:false};
const brokerMsg = ()=> t("السلام عليكم، أنا وسيط عقاري وعايز أشتغل مع قسطها.","Hello, I am a broker and I would like to work with Qastha.");
function brokersHTML(){
  if(BR.sent) return pagehead(t("للوسطاء","For brokers"),"")+`<section class="section"><div class="wrap"><div class="panel"><div class="okbox"><div class="big"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m8 12.5 2.8 2.8L16 9.5"/></svg></div><b>${t("وصلنا طلبك","We got your request")}</b><p>${t("هنكلمك على رقمك في أقرب وقت، ونفتحلك حساب وسيط.","We will call you soon and set up your broker account.")}</p><div class="btnrow" style="justify-content:center"><a class="btn btn-ghost" href="#/">${t("الرئيسية","Home")}</a></div></div></div></div></section>`;
  const govOpts=`<option value="all">${t("كل المحافظات","All governorates")}</option>`+allGovs.map(g=>`<option value="${esc(g[0])}" ${BR.gov===g[0]?"selected":""}>${esc(t(g[0],g[1]))}</option>`).join("");
  return pagehead(t("للوسطاء","For brokers"),t("اشتغل مع قسطها: عقاراتك توصل لمشترين بيدوروا على التقسيط، ولكل عقار صفحة كاملة وحاسبة أقساط.","Work with Qastha: your properties reach buyers looking for installments, and every property gets a full page with an installment calculator."))+`
  <section class="section"><div class="wrap">
    <div class="bgrid">
      <div class="bcard"><span class="bico">${IC.check}</span><b>${t("مشترين بيدوروا على تقسيط","Buyers looking for installments")}</b><span>${t("الزائر بيوصل لقسطها وهو بيدور على تقسيط، وبيحسب القسط الشهري قبل ما يتواصل.","Visitors come to Qastha already looking for installments, and work out the monthly payment before they get in touch.")}</span></div>
      <div class="bcard"><span class="bico">${IC.area}</span><b>${t("صفحة كاملة لكل عقار","A full page for every property")}</b><span>${t("صور، مساحة، دور، تشطيب، وخطة السداد — كل حاجة في صفحة واحدة سهلة تتبعت على واتساب.","Photos, area, floor, finishing and the payment plan, all on one page that is easy to send on WhatsApp.")}</span></div>
      <div class="bcard"><span class="bico">${IC.shield}</span><b>${t("النشر مجاني لفترة محدودة","Free posting for a limited period")}</b><span>${t("مفيش رسوم على الوسطاء دلوقتي، ومفيش أي مبلغ قبل نشر العقار.","No fees for brokers right now, and nothing to pay before a property is published.")}</span></div>
      <div class="bcard"><span class="bico">${IC.chat}</span><b>${t("رفع بالجملة","Bulk upload")}</b><span>${t("عندك شيت فيه عقارات كتير؟ ابعتهولنا ونجهزه على الموقع بدل ما ترفع واحد واحد.","Have a sheet with many properties? Send it to us and we will set it up on the site for you.")}</span></div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><span class="kicker">${t("طريقة الشغل","How it works")}</span><h2>${t("أربع خطوات","Four steps")}</h2></div>
    <div class="panel">
      <ol class="steps">
        <li>${t("ابعت بياناتك من الفورم تحت.","Send your details in the form below.")}</li>
        <li>${t("نكلمك، ونفتحلك حساب وسيط على الموقع.","We call you and set up your broker account on the site.")}</li>
        <li>${t("ارفع عقاراتك بنفسك، أو ابعت الشيت ونجهزهولك.","Upload the properties yourself, or send us the sheet and we will prepare it.")}</li>
        <li>${t("كل عقار بيظهر بصفحته وحاسبة أقساطه، والاستفسارات بتوصلنا ونوصلها ليك.","Each property goes live with its page and calculator, and enquiries reach us and we pass them to you.")}</li>
      </ol>
      <div class="bnote">${t("عندك مكتب أو أكتر من 10 عقارات؟","Run an office or have more than 10 properties?")} <a ${ctA(brokerMsg())}>${t("كلمنا على واتساب","Message us on WhatsApp")}</a> ${t("ونجهزلك رفع جماعي.","and we will set up bulk upload for you.")}</div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><span class="kicker">${t("تسجيل","Sign up")}</span><h2>${t("سجّل كوسيط","Register as a broker")}</h2></div>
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
      <div class="btnrow" style="margin-top:16px"><button type="submit" class="btn btn-primary">${t("ابعت الطلب","Send request")}</button><a class="btn btn-ghost" href="#/contact">${t("تواصل معنا","Contact us")}</a></div>
      <p class="tinynote" style="margin-top:14px">${t("رقم تليفونك مش بيظهر للزوار، وبنستخدمه للتواصل معاك بس.","Your phone number is never shown to visitors; we only use it to reach you.")}</p>
    </div></form>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><span class="kicker">${t("أسئلة","Questions")}</span><h2>${t("أسئلة الوسطاء","Broker questions")}</h2></div>
    <div class="panel faq">
      <details><summary>${t("النشر مجاني للوسطاء؟","Is posting free for brokers?")}</summary><p>${t("أيوه، النشر مجاني لفترة محدودة، ومفيش أي مبلغ قبل نشر العقار.","Yes, posting is free for a limited period, and nothing is charged before a property is published.")}</p></details>
      <details><summary>${t("رقمي هيظهر للزوار؟","Will my number be shown to visitors?")}</summary><p>${t("لا. أرقام التليفونات مش بتظهر على الموقع.","No. Phone numbers are not shown on the site.")}</p></details>
      <details><summary>${t("مين بيتكلم مع المشتري؟","Who talks to the buyer?")}</summary><p>${t("الاستفسارات بتوصلنا إحنا، وبنجهزلك بيانات المشتري اللي عايز العقار.","Enquiries come to us, and we pass you the details of the buyer who wants the property.")}</p></details>
      <details><summary>${t("بتقبلوا عقارات من كل المحافظات؟","Do you accept properties from every governorate?")}</summary><p>${t("أيوه، الموقع بيغطي محافظات مصر كلها.","Yes, the site covers every governorate in Egypt.")}</p></details>
      <details><summary>${t("كام صورة أقدر أرفع للعقار؟","How many photos can I upload per property?")}</summary><p>${t("لحد 30 صورة للعقار الواحد.","Up to 30 photos per property.")}</p></details>
    </div>
  </div></section>`;
}
function bindBrokers(rerender){
  const form=document.getElementById("brForm"); if(!form) return;
  form.querySelectorAll("input[data-br],textarea[data-br]").forEach(i=>i.addEventListener("input",()=>{BR[i.getAttribute("data-br")]=i.value;}));
  form.querySelectorAll("select[data-br]").forEach(s=>s.addEventListener("change",()=>{BR[s.getAttribute("data-br")]=s.value;}));
  form.addEventListener("submit",async e=>{
    e.preventDefault(); const box=document.getElementById("brErr");
    const ph=(BR.phone||"").replace(/[\s-]/g,"");
    if(!(BR.name||"").trim()||!/^(?:01\d{9}|\+?\d{11,15})$/.test(ph)){ box.innerHTML=`<div class="errbox">${t("اكتب اسمك ورقم تليفون صحيح (11 رقم يبدأ بـ 01).","Enter your name and a valid phone number (11 digits starting with 01).")}</div>`; return; }
    const lm=subAllowed("broker"); if(lm){ box.innerHTML=`<div class="errbox">${lm}</div>`; try{box.scrollIntoView({block:"center"});}catch(e){} return; }
    const btn=form.querySelector("button[type=submit]"); btn.disabled=true; btn.textContent=t("جاري الإرسال...","Sending...");
    const msg=[
      t("وسيط","Broker")+": "+(BR.name||"").trim(),
      (BR.office||"").trim()?t("المكتب","Office")+": "+BR.office.trim():"",
      BR.gov&&BR.gov!=="all"?t("المحافظة","Governorate")+": "+t(BR.gov,((allGovs.find(g=>g[0]===BR.gov)||[BR.gov,BR.gov])[1])):"",
      (BR.count||"").trim()?t("عدد العقارات","Properties")+": "+BR.count.trim():"",
      (BR.note||"").trim()?t("ملاحظات","Notes")+": "+BR.note.trim():""
    ].filter(Boolean).join(" | ");
    try{
      const r=await qasthaSendMessage({topic:"broker",name:(BR.name||"").trim().slice(0,100),phone:ph,message:msg.slice(0,1500)});
      if(!r.ok) throw new Error("m");
      subDone("broker");
      BR={name:"",phone:"",office:"",gov:"all",count:"",note:"",sent:true}; rerender(); try{window.scrollTo(0,0);}catch(e){}
    }catch(err){ btn.disabled=false; btn.textContent=t("ابعت الطلب","Send request"); box.innerHTML=`<div class="errbox">${t("حصلت مشكلة في الإرسال. حاول تاني بعد شوية.","Something went wrong while sending. Please try again shortly.")}</div>`; }
  });
}

/* ============ router / boot ============ */
const ROUTES={"":homeHTML,"add":addHTML,"request":requestHTML,"tips":tipsHTML,"valuation":valuationHTML,"research":researchHTML,"prices":pricesHTML,"contact":contactHTML,"brokers":brokersHTML};
function currentRoute(){
  const h=location.hash.replace(/^#\/?/,"").replace(/\/$/,"");
  return h;
}

function setMetaTag(attr, name, val){
  let el=document.querySelector('meta['+attr+'="'+name+'"]');
  if(!el){ el=document.createElement('meta'); el.setAttribute(attr,name); document.head.appendChild(el); }
  el.setAttribute('content',val);
}
function applyMeta(r, l){
  const site = t("قسطها","Qastha");
  const home = t("عقارات للبيع بالتقسيط في محافظات مصر كلها، مع حاسبة أقساط على كل عقار.","Property for sale in installments across Egypt, with an installment calculator on every listing.");
  const table = {
    "": [t("قسطها | عقارات للبيع بالتقسيط","Qastha | Property for sale in installments"), home],
    home: [t("قسطها | عقارات للبيع بالتقسيط","Qastha | Property for sale in installments"), home],
    listings: [t("عقارات معروضة | قسطها","Properties on the market | Qastha"), t("كل العقارات المعروضة على قسطها، مفلترة بالمحافظة والنوع والقسط الشهري.","Every property listed on Qastha, filtered by governorate, type and monthly installment.")],
    brokers: [t("للوسطاء | قسطها","For brokers | Qastha"), t("اعرض وحدات الوسطاء على قسطها، بكود إعلان وصفحة متابعة لكل وحدة.","List broker inventory on Qastha, with a code and a status page for every unit.")],
    request: [t("اطلب عقار | قسطها","Request a property | Qastha"), t("قول مواصفات العقار اللي بتدور عليه، ونبلغك أول ما ينزل.","Tell us what you are looking for and we will tell you when it lands.")],
    add: [t("أضف عقارك | قسطها","Add your property | Qastha"), t("انشر عقارك على قسطها بصوره وشروط التقسيط بتاعته.","List your property on Qastha with its photos and installment terms.")],
    tips: [t("نصائح عقارية | قسطها","Real estate tips | Qastha"), t("نصائح عملية للبيع والشراء والتقسيط في السوق المصري.","Practical tips for buying, selling and installments in the Egyptian market.")],
    prices: [t("الأسعار | قسطها","Price history | Qastha"), t("الزيادات السنوية في أسعار العقارات في مصر، بمصادرها.","Yearly property price growth in Egypt, with sources.")],
    research: [t("أبحاث ودراسات | قسطها","Research | Qastha"), t("أبحاث ودراسات عن سوق العقارات المصري.","Research and studies on the Egyptian property market.")],
    valuation: [t("تقييم عقارك | قسطها","Value my property | Qastha"), t("قدّر سعر عقارك وقسطه الشهري.","Estimate your property price and monthly installment.")],
    contact: [t("تواصل معنا | قسطها","Contact us | Qastha"), t("كلمنا في أي سؤال عن عقار أو عن قسطها.","Talk to us about any property or about Qastha.")],
    status: [t("حالة إعلانك | قسطها","Your listing status | Qastha"), t("تابع حالة إعلانك على قسطها بالرقم المرجعي.","Track your listing on Qastha by its reference number.")],
    calc: [t("احسب قسطك | قسطها","Work out your installment | Qastha"), t("احسب القسط الشهري لأي عقار بالسعر والمقدم والمدة اللي تناسبك.","Work out the monthly installment for any property from its price, down payment and term.")]
  };
  let title, desc, url = "https://qastha.github.io/";
  if(l){
    const place = t(l.placeAr, l.placeEn) || (typeof govName==="function" ? govName(l.gov) : "");
    const price = l.deal==="rent" ? fmt(l.price)+t(" جنيه / شهر"," EGP / month") : fmt(typeof ep==="function"?ep(l):l.price)+t(" جنيه"," EGP");
    title = t(l.titleAr, l.titleEn) + " · " + site;
    desc = [t(l.type, (typeof typeEn==="function"?typeEn(l.type):l.type)), l.size+t(" متر"," m2"), place, price,
      l.inst ? t("مقدم من "+fmt(l.inst.minDown)+" وقسط "+fmt(monthlyAt(l,l.inst.minDown))+" شهريا",
                 "down from "+fmt(l.inst.minDown)+", "+fmt(monthlyAt(l,l.inst.minDown))+" a month") : ""].filter(Boolean).join(" · ");
    url += "#/" + l.id;
  } else {
    const e = table[r] || [t("الصفحة مش موجودة | قسطها","Page not found | Qastha"), t("اللينك ده مش موجود على قسطها. يمكن الإعلان اتشال، أو اللينك قديم.","This link does not exist on Qastha. The listing may have been removed, or the link is old.")];
    title = e[0]; desc = e[1];
    if(r) url += "#/" + r;
  }
  document.title = title;
  setMetaTag("name","description",desc);
  setMetaTag("property","og:title",title);
  setMetaTag("property","og:description",desc);
  setMetaTag("property","og:url",url);
  setMetaTag("name","twitter:title",title);
  setMetaTag("name","twitter:description",desc);
}
const LATIN=/Global Property Guide|Aqarmap|Knight Frank|JLL MENA|Cairo Living Market Dynamics|Egypt Residential Property Market Analysis 2026/g;
function latFix(h){ try{ return String(h).replace(LATIN,'<bdi dir="ltr" style="white-space:nowrap">$&</bdi>'); }catch(e){ return h; } }
function notFoundHTML(){
  return `<div class="wrap pagehead"><h1>${t("الصفحة مش موجودة","Page not found")}</h1>
    <p>${t("اللينك ده مش موجود على قسطها. يمكن الإعلان اتشال، أو اللينك قديم.","This link does not exist on Qastha. The listing may have been removed, or the link is old.")}</p>
    <div class="btnrow"><a class="btn btn-primary" href="#/">${t("الرئيسية","Home")}</a><a class="btn btn-ghost" href="#/listings">${t("كل العقارات","All properties")}</a></div>
  </div>`;
}
function render(keepScroll){
  const r=currentRoute();
  const l=listings.find(x=>x.id===r);
  if(l&&typeof OWN!=="undefined") OWN.track(l.id);
  let mainHTML = l ? detailHTML(l) : (r==="" ? homeHTML() : (ROUTES[r] ? ROUTES[r]() : notFoundHTML()));
  if(r==="research"||r==="prices") mainHTML=latFix(mainHTML);
  document.getElementById("app").innerHTML =
    headerHTML(ROUTES[r]!==undefined?r:"") + `<main>${mainHTML}</main>` + trustHTML() + footerHTML();
  document.body.classList.toggle("payscreen",r==="add"&&!!ADD.sent);
  document.body.classList.toggle("route-add",r==="add"&&!ADD.sent);
  try{ applyMeta(r, l); }catch(e){}
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.documentElement.setAttribute("data-theme",theme);
  document.documentElement.style.colorScheme=theme;
  document.getElementById("themeBtn").addEventListener("click",()=>{
    theme=theme==="dark"?"light":"dark";
    try{localStorage.setItem(LS_THEME,theme);}catch(e){}
    render(true);
  });
  document.getElementById("langBtn").addEventListener("click",()=>{
    lang=lang==="ar"?"en":"ar";
    try{localStorage.setItem(LS_LANG,lang);}catch(e){}
    render(true);
    try{ if(window.helperRedraw) window.helperRedraw(); }catch(e){}
  });
  const burger=document.getElementById("burger"),mmenu=document.getElementById("mmenu");
  burger.addEventListener("click",()=>mmenu.classList.toggle("open"));
  mmenu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>mmenu.classList.remove("open")));
  if(l) bindDetail(l);
  else if(r==="add") bindAdd(()=>render(true));
  else if(r==="request") bindRequest(()=>render(true));
  else if(r==="contact") bindContact(()=>render(true));
  else if(r==="brokers") bindBrokers(()=>render(true));
  else if(r===""||r==="calc") bindHome(()=>render(true));
  if(!keepScroll) window.scrollTo(0,0);
}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[data-ct]");if(a){CT={...CT,topic:a.getAttribute("data-ct"),msg:a.getAttribute("data-ctmsg")||"",sent:false};}});
window.addEventListener("hashchange",()=>{var rs=document.getElementById("reqSheet");if(rs)rs.hidden=true;render(false);});
/* the first paint waits for DOMContentLoaded so the new-design layers have claimed
   their routes; rendering at parse time painted the old shell for a frame */
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",()=>{render(false);loadApproved();});}
else{render(false);loadApproved();}

/* ---- visitor request sheet: a real request, with a confirmation ---- */
function reqSheetEnsure(){
  if(document.getElementById("reqSheet")) return;
  const w=document.createElement("div");
  w.id="reqSheet"; w.className="reqSheet"; w.hidden=true;
  w.innerHTML=`<div class="reqCard" role="dialog" aria-modal="true" aria-labelledby="reqTitle">
    <button type="button" class="reqX" aria-label="${t("إغلاق","Close")}">×</button>
    <h3 id="reqTitle">${t("اطلب العقار ده","Request this property")}</h3>
    <div class="reqListing" id="reqListing" hidden></div>
    <p class="reqSub" id="reqSub">${t("اكتب رقمك وهنكلمك. الطلب بيوصلنا مع كود الإعلان.","Leave your number and we will call you. Your request reaches us with the listing code.")}</p>
    <div class="fblock"><span class="flabel">${t("الاسم (اختياري)","Name (optional)")}</span><input class="inpt" id="reqName" type="text" autocomplete="name" aria-label="${t("الاسم","Name")}"></div>
    <div class="fblock"><span class="flabel">${t("رقم التليفون","Phone number")} <b class="req">*</b></span><input class="inpt" id="reqPhone" type="tel" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" autocomplete="tel" aria-label="${t("رقم التليفون","Phone number")}" aria-required="true"></div>
    <div class="fblock"><span class="flabel">${t("الرسالة","Message")}</span><textarea class="inpt" id="reqMsg" rows="3" aria-label="${t("الرسالة","Message")}"></textarea></div>
    <div id="reqErr"></div>
    <button type="button" class="btn btn-primary" id="reqSend" style="width:100%">${t("ابعت الطلب","Send the request")}</button>
    <div id="reqDone" class="reqDone" hidden></div>
  </div>`;
  document.body.appendChild(w);
  w.addEventListener("click",e=>{ if(e.target===w||(e.target.closest&&e.target.closest(".reqX"))) w.hidden=true; });
  w.querySelector("#reqSend").addEventListener("click",async ()=>{
    const ph=w.querySelector("#reqPhone").value.replace(/[^0-9]/g,"");
    const nm=w.querySelector("#reqName").value.trim();
    const msg=w.querySelector("#reqMsg").value.trim();
    const err=w.querySelector("#reqErr"), done=w.querySelector("#reqDone"), btn=w.querySelector("#reqSend");
    if(!/^01\d{9}$/.test(ph)){ err.innerHTML=`<div class="errbox">${t("اكتب رقم تليفون صحيح (11 رقم يبدأ بـ 01).","Enter a valid phone number (11 digits starting with 01).")}</div>`; w.querySelector("#reqPhone").focus(); return; }
    err.innerHTML=""; btn.disabled=true; btn.textContent=t("بنبعت...","Sending...");
    try{
      const r=await fetch(SB.url+"/rest/v1/rpc/submit_request",{method:"POST",headers:{apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"},
        body:JSON.stringify({p_phone:ph,p_message:msg||t("طلب على الإعلان","Request on the listing"),p_name:nm||null,p_ref:w.dataset.ref||null})});
      const j=await r.json().catch(()=>null);
      const dup=!r.ok && /duplicate_message/.test(JSON.stringify(j||{}));
      if(!dup && (!j||j.ok!==true)) throw new Error((j&&j.error)||"x");
      w.querySelector("#reqTitle").textContent=t("وصلنا طلبك","We have your request");
      w.querySelector("#reqSub").textContent=t("هنكلمك على الرقم اللي كتبته في أقرب وقت.","We will call you on the number you left as soon as we can.");
      ["#reqName","#reqPhone","#reqMsg"].forEach(q=>{const el=w.querySelector(q); if(el&&el.parentElement) el.parentElement.hidden=true;});
      done.hidden=false;
      done.innerHTML=`<div class="okbox2">${t("طلبك اتسجل","Your request is saved")}${w.dataset.ref?` · ${t("كود الإعلان","Listing code")}: <b dir="ltr">${esc(w.dataset.ref.toUpperCase())}</b>`:""}</div><button type="button" class="btn btn-ghost" id="reqClose" style="width:100%;margin-top:10px">${t("تمام","Done")}</button>`;
      done.querySelector("#reqClose").onclick=()=>{w.hidden=true};
      btn.hidden=true;
    }catch(e){
      btn.disabled=false; btn.textContent=t("ابعت الطلب","Send the request");
      err.innerHTML=`<div class="errbox">${t("مش عارفين نبعت الطلب دلوقتي. جرّب تاني.","We could not send your request right now. Try again.")}</div>`;
    }
  });
}
window.openRequest=(ref,title,msg)=>{
  reqSheetEnsure();
  const w=document.getElementById("reqSheet");
  w.dataset.ref=ref||"";
  const rl=w.querySelector("#reqListing");
  if(rl){ if(title){ rl.textContent=title; rl.hidden=false; } else { rl.textContent=""; rl.hidden=true; } }
  var rt=w.querySelector("#reqTitle"); if(rt) rt.textContent=t("اطلب العقار ده","Request this property");
  w.querySelector("#reqSub").textContent=t("اكتب رقمك وهنكلمك. الطلب بيوصلنا مع كود الإعلان.","Leave your number and we will call you. Your request reaches us with the listing code.");
  w.querySelector("#reqMsg").value=msg||(title?t(`عايز أعرف أكتر عن ${title}`,"I would like to know more"):"");
  w.querySelector("#reqErr").innerHTML=""; w.querySelector("#reqDone").hidden=true; w.querySelector("#reqDone").innerHTML="";
  w.querySelector("#reqSend").hidden=false; w.querySelector("#reqSend").disabled=false;
  w.querySelector("#reqSend").textContent=t("ابعت الطلب","Send the request");
  ["#reqName","#reqPhone","#reqMsg"].forEach(q=>{const el=w.querySelector(q); if(el&&el.parentElement) el.parentElement.hidden=false;});
  w.hidden=false;
  setTimeout(()=>{try{w.querySelector("#reqPhone").focus()}catch(e){}},120);
};
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-req]");
  if(!b) return;
  e.preventDefault();
  window.openRequest(b.getAttribute("data-req")||"",b.getAttribute("data-reqtitle")||"",b.getAttribute("data-reqmsg")||"");
});

/* remember the reference and let the owner copy it */
document.addEventListener("click",function(e){
  var c=e.target.closest&&e.target.closest("#copyRef");
  if(c){
    var ref=document.querySelector("#goStatus"); ref=ref?ref.getAttribute("data-ref"):"";
    var done=function(){ c.textContent=t("اتنسخ ✓","Copied ✓"); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(ref).then(done).catch(function(){ window.prompt(t("الرقم المرجعي","Your reference"),ref); }); }
    else { window.prompt(t("الرقم المرجعي","Your reference"),ref); }
    return;
  }
  var g=e.target.closest&&e.target.closest("#goStatus");
  if(g){ try{ localStorage.setItem("qastha-ref",g.getAttribute("data-ref")||""); }catch(err){} }
});
