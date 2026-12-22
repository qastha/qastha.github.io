/* Qastha — Dusk layer over the real app (home route + cards).
   Loaded after views.js. Touches presentation only. */
(function(){
  const W=560,H=640;
  const FLOORS=6, FLOOR_H=66, BASE=520, LEFT=90, RIGHT=470;
  const COLS=[160,268,376], WIN_W=64, WIN_H=44;
  const rnd=n=>((Math.sin(n*12.9898)*43758.5453)%1+1)%1;

  function stars(){
    let s="";
    for(let i=0;i<64;i++){
      const x=rnd(i*3.1)*600, y=rnd(i*7.7)*420, r=.5+rnd(i*5.3)*1.5, o=.15+rnd(i*2.2)*.7;
      s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#dfe9ff" opacity="${o.toFixed(2)}" class="st" style="animation-delay:${(rnd(i*9.1)*6).toFixed(1)}s"/>`;
    }
    return s;
  }

  function skyline(baseY,color,seed,minH,maxH,dots){
    let s="", x=0;
    while(x<600){
      const w=26+rnd(seed+x)*46, h=minH+rnd(seed+x*1.7)*(maxH-minH);
      s+=`<rect x="${x.toFixed(1)}" y="${(baseY-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${color}"/>`;
      if(dots){
        for(let i=0;i<Math.floor(h/26);i++){
          for(let j=0;j<Math.floor(w/20);j++){
            if(rnd(seed+x+i*3+j*7)>.55){
              s+=`<rect x="${(x+6+j*16).toFixed(1)}" y="${(baseY-h+10+i*24).toFixed(1)}" width="4" height="6" fill="#f3c860" opacity="${(0.18+rnd(seed+i+j)*.35).toFixed(2)}"/>`;
            }
          }
        }
      }
      x+=w+6+rnd(seed+x*2.3)*12;
    }
    return s;
  }

  function palm(x,y,s,flip){
    const f=flip?-1:1;
    return `<g transform="translate(${x},${y}) scale(${s*f},${s})" class="palm">
      <path d="M0,0 C-4,-40 -2,-80 3,-120 L11,-120 C7,-80 6,-40 10,0 Z" fill="#04100e"/>
      <g fill="#05140f">
        <path d="M7,-118 C-24,-140 -52,-142 -74,-128 C-48,-136 -22,-130 7,-108 Z"/>
        <path d="M7,-118 C-18,-152 -44,-166 -70,-166 C-42,-158 -20,-140 7,-104 Z"/>
        <path d="M7,-120 C2,-158 12,-186 34,-202 C22,-176 18,-148 15,-118 Z"/>
        <path d="M7,-118 C34,-146 62,-150 84,-138 C56,-142 32,-128 9,-106 Z"/>
        <path d="M7,-116 C40,-124 66,-116 82,-98 C56,-110 32,-108 10,-100 Z"/>
      </g>
    </g>`;
  }

  function winSVG(i,ci,cx,winY){
    const x=cx-WIN_W/2, h=WIN_H;
    return `<g class="win" data-f="${i}" data-i="${ci}">
      <rect x="${x-3}" y="${winY-3}" width="${WIN_W+6}" height="${h+6}" rx="4" fill="#000" opacity=".5"/>
      <rect x="${x}" y="${winY}" width="${WIN_W}" height="${h}" rx="1.5" fill="#0e1c23" stroke="#33494c" stroke-opacity=".7"/>
      <g class="cold"><rect x="${x}" y="${winY}" width="${WIN_W}" height="${h}" fill="#162b34"/>
        <path d="M${x},${winY+h} L${x+WIN_W*.4},${winY} L${x+WIN_W*.62},${winY} L${x+WIN_W*.22},${winY+h} Z" fill="#a9d6e0" opacity=".08"/></g>
      <rect class="litGlow" x="${x-20}" y="${winY-20}" width="${WIN_W+40}" height="${h+40}" rx="18" fill="url(#warmGlow)" filter="url(#soft)"/>
      <g class="lit">
        <rect x="${x}" y="${winY}" width="${WIN_W}" height="${h}" fill="url(#warm)"/>
        <rect x="${x}" y="${winY}" width="${WIN_W}" height="${h*.22}" fill="#b06f22" opacity=".35"/>
        <rect x="${x}" y="${winY+h*.74}" width="${WIN_W}" height="${h*.26}" fill="#c07f2a" opacity=".22"/>
        <circle cx="${x+WIN_W*.22}" cy="${winY+h*.3}" r="2.6" fill="#fff6da"/>
        <circle cx="${x+WIN_W*.22}" cy="${winY+h*.3}" r="9" fill="#fff2c9" opacity=".35" filter="url(#soft)"/>
        <path d="M${x+WIN_W*.62},${winY} v${h}" stroke="#a2651f" stroke-opacity=".35" stroke-width="1.2"/>
        <path d="M${x},${winY+h*.55} h${WIN_W}" stroke="#a2651f" stroke-opacity=".25" stroke-width="1"/>
      </g>
      <rect x="${x-2}" y="${winY+h+1}" width="${WIN_W+4}" height="3.5" rx="1" fill="#33484a" opacity=".8"/>
      <rect x="${x}" y="${winY}" width="${WIN_W}" height="${h}" fill="none" stroke="#060f12" stroke-width="2"/>
      <rect class="spill" x="${x-6}" y="${winY+h+4}" width="${WIN_W+12}" height="12" rx="6" fill="url(#warmGlow)"/>
      <path d="M${cx},${winY} v${h} M${x},${winY+h/2} h${WIN_W}" stroke="#22363a" stroke-width="1.4" opacity=".9"/>
    </g>`;
  }

  function floorSVG(i){
    const top=BASE-i*FLOOR_H, winY=top+14, by=top+52;
    let s=`<g class="fl" data-f="${i}">`;
    s+=`<rect x="${LEFT}" y="${top}" width="${RIGHT-LEFT}" height="${FLOOR_H}" fill="url(#facade)"/>`;
    s+=`<rect x="${LEFT}" y="${top}" width="${RIGHT-LEFT}" height="3" fill="#000" opacity=".35"/>`;
    s+=`<rect x="${LEFT}" y="${top+3}" width="${RIGHT-LEFT}" height="3" fill="#2c4241" opacity=".75"/>
        <rect x="${LEFT}" y="${top+6}" width="${RIGHT-LEFT}" height="2" fill="#000" opacity=".35"/>`;
    /* pilasters */
    s+=`<rect x="${LEFT+8}" y="${top}" width="4" height="${FLOOR_H}" fill="#0b171d" opacity=".8"/>
        <rect x="${RIGHT-10}" y="${top}" width="4" height="${FLOOR_H}" fill="#0b171d" opacity=".8"/>`;
    COLS.forEach((cx,ci)=>s+=winSVG(i,ci,cx,winY));
    /* balcony */
    s+=`<g class="balc" data-f="${i}">
      <rect x="${LEFT+6}" y="${by}" width="${RIGHT-LEFT-34}" height="6" rx="2" fill="#0b161a"/>
      <rect x="${LEFT+6}" y="${by+6}" width="${RIGHT-LEFT-34}" height="26" fill="#081114" opacity=".62"/>
      <rect x="${LEFT+6}" y="${by+31}" width="${RIGHT-LEFT-34}" height="5" fill="#000" opacity=".45"/>
      ${Array.from({length:20},(_,k)=>`<line x1="${LEFT+12+k*14.5}" y1="${by+7}" x2="${LEFT+12+k*14.5}" y2="${by+29}" stroke="#5d8a7d" stroke-width="1.6" opacity=".38"/>`).join("")}
      <line x1="${LEFT+6}" y1="${by+29}" x2="${RIGHT-28}" y2="${by+29}" stroke="#6f9d8e" stroke-width="2.6" opacity=".5"/>
      <rect x="${LEFT+6}" y="${by}" width="${RIGHT-LEFT-34}" height="2" fill="#7b9b91" opacity=".2"/>
    </g>`;
    if(i%2===1){
      s+=`<g class="plant" data-f="${i}" transform="translate(${LEFT+22},${by+1})">
        <path d="M0,0 q-11,15 -4,28 M0,0 q9,13 2,26 M0,0 q-2,17 7,30" stroke="#39e8b4" stroke-opacity=".6" stroke-width="2" fill="none"/>
        <circle cx="-5" cy="28" r="3.6" fill="#39e8b4" opacity=".55"/><circle cx="3" cy="26" r="3.2" fill="#39e8b4" opacity=".45"/><circle cx="7" cy="30" r="2.8" fill="#39e8b4" opacity=".4"/>
        <path d="M-7,0 h16 l-2,9 h-12 z" fill="#132a26" stroke="#39e8b4" stroke-opacity=".3"/>
      </g>`;
    }
    if(i===2||i===4){
      s+=`<g class="laundry" data-f="${i}">
        <line x1="${LEFT+140}" y1="${by-14}" x2="${LEFT+250}" y2="${by-14}" stroke="#3a4d49" stroke-width="1.3"/>
        <rect x="${LEFT+152}" y="${by-14}" width="17" height="23" rx="2" fill="#e8d6b0" opacity=".55"/>
        <rect x="${LEFT+184}" y="${by-14}" width="14" height="18" rx="2" fill="#9fd8c8" opacity=".45"/>
        <rect x="${LEFT+212}" y="${by-14}" width="19" height="21" rx="2" fill="#e0a9a0" opacity=".45"/>
      </g>`;
    }
    if(i%2===0){
      s+=`<g><rect x="${LEFT+86}" y="${winY+WIN_H+4}" width="32" height="16" rx="3" fill="#16221f" stroke="#31474a" stroke-opacity=".45"/>
      <line x1="${LEFT+90}" y1="${winY+WIN_H+12}" x2="${LEFT+112}" y2="${winY+WIN_H+12}" stroke="#31474a" stroke-width="1.3"/></g>`;
    }
    if(i===3){
      s+=`<g transform="translate(${LEFT+300},${top+18})"><circle cx="0" cy="0" r="9" fill="#0f2027" stroke="#31474a" stroke-opacity=".6"/>
        <line x1="0" y1="0" x2="12" y2="-9" stroke="#31474a" stroke-width="2"/><circle cx="12" cy="-9" r="2.4" fill="#31474a"/></g>`;
    }
    return s+`</g>`;
  }

  function scene(){
    const roofY=BASE-FLOORS*FLOOR_H;
    const GY=BASE, SW=GY+36, RD=SW+12;
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="مبنى سكني مصري وقت المغرب والنوافذ بتنوّر حسب القسط">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#04080f"/><stop offset=".4" stop-color="#0a1420"/>
      <stop offset=".68" stop-color="#141d29"/><stop offset=".85" stop-color="#2b2430"/><stop offset="1" stop-color="#3d2d26"/>
    </linearGradient>
    <linearGradient id="facade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0e1a20"/><stop offset=".45" stop-color="#152229"/><stop offset=".82" stop-color="#1b2b2c"/><stop offset="1" stop-color="#0d181e"/>
    </linearGradient>
    <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe9b4"/><stop offset=".55" stop-color="#f8c46a"/><stop offset="1" stop-color="#d9922f"/>
    </linearGradient>
    <linearGradient id="warmWash" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffcf7a" stop-opacity="0"/><stop offset="1" stop-color="#ffcf7a" stop-opacity=".10"/>
    </linearGradient>
    <radialGradient id="warmGlow"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd694" stop-opacity=".7"/><stop offset=".5" stop-color="#ffc46a" stop-opacity=".2"/><stop offset="1" stop-color="#ffc46a" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd18a" stop-opacity=".34"/><stop offset="1" stop-color="#ffd18a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0c161a"/><stop offset="1" stop-color="#050a0d"/>
    </linearGradient>
    <radialGradient id="vig" cx=".5" cy=".42" r=".78"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
    <filter id="soft" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="soft2" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${stars()}
  <circle cx="452" cy="58" r="46" fill="#ffeec2" opacity=".08" filter="url(#soft2)"/>
  <circle cx="452" cy="58" r="17" fill="#ffeec2" opacity=".9"/>
  <circle cx="460" cy="53" r="15.5" fill="#0a1420" opacity=".9"/>

  <g class="layer-far" opacity=".95">${skyline(420,"#0a141c",3,30,110,false)}</g>
  <g class="layer-mid">${skyline(452,"#081119",11,24,90,true)}</g>
  <rect y="400" width="${W}" height="70" fill="#060e14" opacity=".55"/>

  <g class="bld">
    <rect x="${LEFT-8}" y="${roofY-12}" width="${RIGHT-LEFT+16}" height="${BASE-roofY+20}" fill="#050e12" opacity=".92"/>
    <rect x="${LEFT}" y="${roofY}" width="${RIGHT-LEFT}" height="${BASE-roofY}" fill="url(#facade)"/>
    <rect x="${LEFT}" y="${roofY}" width="${RIGHT-LEFT}" height="${BASE-roofY}" fill="url(#warmWash)"/>
    <g opacity=".14" stroke="#7fa79b" stroke-width=".7">
      ${Array.from({length:16},(_,k)=>`<line x1="${LEFT}" y1="${roofY+k*24}" x2="${RIGHT}" y2="${roofY+k*24}"/>`).join("")}
    </g>
    <rect x="${RIGHT-3}" y="${roofY}" width="3" height="${BASE-roofY}" fill="#87b3a5" opacity=".18"/>
    <rect x="${LEFT-12}" y="${roofY-14}" width="${RIGHT-LEFT+24}" height="16" rx="2" fill="#0b171d"/>
    <rect x="${LEFT-12}" y="${roofY-14}" width="${RIGHT-LEFT+24}" height="2.5" fill="#6d8c83" opacity=".22"/>
    <g fill="#0c1a1f">
      <rect x="${LEFT+18}" y="${roofY-48}" width="34" height="34" rx="4"/>
      <rect x="${LEFT+18}" y="${roofY-48}" width="34" height="3" fill="#6d8c83" opacity=".18"/>
      <rect x="${LEFT+64}" y="${roofY-38}" width="26" height="24" rx="3"/>
      <rect x="${LEFT+170}" y="${roofY-32}" width="58" height="18" rx="3"/>
      <line x1="${LEFT+250}" y1="${roofY-14}" x2="${LEFT+250}" y2="${roofY-62}" stroke="#12252a" stroke-width="2.5"/>
      <line x1="${LEFT+238}" y1="${roofY-52}" x2="${LEFT+262}" y2="${roofY-52}" stroke="#12252a" stroke-width="2"/>
      <line x1="${LEFT+242}" y1="${roofY-42}" x2="${LEFT+258}" y2="${roofY-42}" stroke="#12252a" stroke-width="2"/>
    </g>
    ${Array.from({length:FLOORS},(_,k)=>floorSVG(FLOORS-k)).join("")}
    <rect x="424" y="${roofY}" width="32" height="${BASE-roofY}" fill="#081114"/>
    <rect x="427" y="${roofY}" width="26" height="${BASE-roofY}" fill="#0c1a1e" stroke="#20302f"/>
    <g id="lift"><rect x="428" y="0" width="24" height="40" rx="2" fill="#12262a" stroke="#f3c860" stroke-opacity=".5"/>
      <rect x="432" y="5" width="16" height="8" rx="1.5" fill="#ffd98a" opacity=".85"/></g>
    <!-- ground floor -->
    <rect x="${LEFT}" y="${GY}" width="${RIGHT-LEFT}" height="${SW-GY}" fill="#0b171b"/>
    <rect x="${LEFT}" y="${GY}" width="${RIGHT-LEFT}" height="3" fill="#000" opacity=".4"/>
    <rect x="${LEFT+10}" y="${GY+8}" width="118" height="26" rx="2" fill="url(#warm)" opacity=".9"/>
    <g opacity=".9"><rect x="${LEFT+10}" y="${GY+2}" width="118" height="8" fill="#e2a54e"/>
      ${Array.from({length:8},(_,k)=>`<rect x="${LEFT+10+k*14.8}" y="${GY+2}" width="7.4" height="8" fill="#1d1409" opacity=".55"/>`).join("")}</g>
    <rect x="${LEFT+146}" y="${GY+8}" width="48" height="28" rx="2" fill="#132326"/>
    <rect x="${LEFT+146}" y="${GY+8}" width="48" height="28" rx="2" fill="url(#warm)" opacity=".28"/>
    <circle cx="${LEFT+170}" cy="${GY+24}" r="2" fill="#f3c860"/>
    <rect x="${LEFT+214}" y="${GY+14}" width="44" height="22" rx="2" fill="#0e1c20" stroke="#2a3b3d" stroke-opacity=".5"/>
    <text x="${LEFT+236}" y="${GY+29}" text-anchor="middle" font-size="8.5" fill="#f3c860" opacity=".75" font-family="IBM Plex Sans Arabic,sans-serif">'+t("بقالة","shop")+'</text>
    <rect x="${LEFT+276}" y="${GY+10}" width="46" height="26" rx="2" fill="#0a1418" stroke="#2a3b3d" stroke-opacity=".6"/>
    <circle cx="${LEFT+299}" cy="${GY+23}" r="1.8" fill="#f3c860" opacity=".9"/>
    <ellipse cx="${LEFT+70}" cy="${SW+6}" rx="92" ry="24" fill="url(#lampGlow)" opacity=".5"/>
  </g>

  <!-- street -->
  <rect y="${SW}" width="${W}" height="${H-SW}" fill="url(#road)"/>
  <rect y="${SW}" width="${W}" height="9" fill="#122026"/>
  <rect y="${SW+9}" width="${W}" height="2" fill="#2b3f3b" opacity=".55"/>
  <g opacity=".45">${Array.from({length:4},(_,k)=>`<rect x="${30+k*140}" y="${RD+34}" width="56" height="4" rx="2" fill="#2a3a38"/>`).join("")}</g>

  <g class="lamp">
    <rect x="508" y="376" width="5" height="${SW-376}" fill="#0a1417"/>
    <path d="M510,376 q0,-16 -24,-16" stroke="#0a1417" stroke-width="5" fill="none"/>
    <ellipse cx="484" cy="361" rx="12" ry="5.5" fill="#ffe6b4"/>
    <ellipse cx="484" cy="361" rx="34" ry="18" fill="url(#lampGlow)" filter="url(#soft)"/>
    <path d="M478,367 L490,367 L540,${SW+8} L420,${SW+8} Z" fill="url(#beam)" opacity=".6"/>
    <ellipse cx="480" cy="${SW+8}" rx="76" ry="15" fill="url(#lampGlow)" opacity=".55"/>
  </g>

  ${palm(44,SW+26,1.05,false)}
  ${palm(540,SW+34,.82,true)}

  <g class="ppl">
    <g transform="translate(258,${SW+2})">
      <rect x="-2" y="-6" width="4" height="6" fill="#04100e"/><rect x="4" y="-6" width="4" height="6" fill="#04100e"/>
      <rect x="-6" y="-24" width="16" height="18" rx="5" fill="#04100e"/>
      <circle cx="2" cy="-29" r="5.2" fill="#04100e"/>
      <rect x="-9" y="-30" width="12" height="3" rx="1.5" fill="#04100e"/>
    </g>
    <g transform="translate(166,${SW+16})">
      <circle cx="0" cy="-29" r="4.4" fill="#050f0d"/>
      <path d="M0,-24 l0,13 M0,-19 l-6,6 M0,-19 l6,5 M0,-11 l-5,11 M0,-11 l5,11" stroke="#050f0d" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    </g>
    <g transform="translate(184,${SW+20}) scale(.86)">
      <circle cx="0" cy="-29" r="4.4" fill="#050f0d"/>
      <path d="M0,-24 l0,13 M0,-19 l-6,6 M0,-19 l6,5 M0,-11 l-5,11 M0,-11 l5,11" stroke="#050f0d" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    </g>
    <g transform="translate(292,${SW+8})">
      <path d="M0,0 q-6,-6 -3,-11 q3,-5 9,-3" stroke="#050f0d" stroke-width="3" fill="none"/>
      <circle cx="8" cy="-14" r="3.2" fill="#050f0d"/>
    </g>
    <g id="resident" class="resident">
      <circle cx="0" cy="-13" r="3.6" fill="#3a270f" opacity=".9"/>
      <path d="M-4.5,0 q4.5,-10 9,0 z" fill="#3a270f" opacity=".9"/>
    </g>
  </g>

  <g id="ftag">
    <rect x="6" y="0" width="76" height="34" rx="9" fill="#0b1a17" fill-opacity=".94" stroke="#f3c860" stroke-opacity=".4"/>
    <text id="ftagA" x="44" y="14" text-anchor="middle" font-family="Alexandria,sans-serif" font-weight="700" font-size="11" fill="#ffe1a1">الدور 2</text>
    <text id="ftagB" x="44" y="27" text-anchor="middle" font-family="IBM Plex Sans Arabic,sans-serif" font-size="9" fill="#a9bdb6">840,000 جنيه</text>
    <line x1="82" y1="17" x2="${LEFT-4}" y2="17" stroke="#f3c860" stroke-opacity=".3" stroke-dasharray="3 3"/>
  </g>
  <g opacity=".95">
    <path d="M0,${H} L0,${SW+34} q30,-16 62,-2 q34,-18 70,-2 q40,-16 76,0 q38,-14 74,0 q42,-16 78,2 q36,-14 70,0 q30,-12 60,4 L560,${H} Z" fill="#050d0b"/>
    <g fill="#071310">
      <ellipse cx="60" cy="${SW+30}" rx="46" ry="16"/><ellipse cx="180" cy="${SW+36}" rx="54" ry="18"/>
      <ellipse cx="330" cy="${SW+34}" rx="60" ry="17"/><ellipse cx="470" cy="${SW+38}" rx="56" ry="18"/>
    </g>
  </g>
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>`;
  }


  /* ================= Dusk home route ================= */
  const FLOORS6 = FLOORS;
  const nf = n => (typeof fmt === "function" ? fmt(n) : Number(n||0).toLocaleString("en-US"));
  const BD = () => (window.QV && QV.board) ? QV.board : {m:9000, down:300000, months:60};

  function ladderBars(months){
    const n = Math.max(1, Math.min(6, Math.round((months||0)/84*6)));
    let s=""; for(let i=0;i<6;i++) s += '<i class="'+(i<n?"on":"")+'"></i>';
    return s;
  }

  window.cardHTML = function(l){
    const ph = (typeof photo0==="function" ? photo0(l) : null) || {src:"",ar:"",en:""};
    const rent = l.deal==="rent";
    /* the price the buyer actually pays: after the discount, like the listing page */
    const priceNow = rent ? l.price : ep(l);
    const wasPrice = (!rent && l.discount && priceNow < l.price)
      ? '<s class="pc-old">'+nf(l.price)+'</s>' : "";
    const specs = ['<span>'+l.size+' '+t("م²","m²")+'</span>'];
    if(l.rooms>0) specs.push('<span>'+t(arUnit(l.rooms,"غرفة واحدة","غرفتين","غرف","غرفة"),l.rooms+' rooms')+'</span>');
    if(l.baths>0) specs.push('<span>'+t(arUnit(l.baths,"حمام واحد","حمامتين","حمامات","حمام"),l.baths+' baths')+'</span>');
    if(l.floor!=null) specs.push('<span>'+(l.floor===0?t("أرضي","Ground"):t("الدور "+l.floor,"Floor "+l.floor))+'</span>');
    let inst;
    if(l.inst && !rent){
      const m = monthlyAt(l, l.inst.minDown);
      inst = '<div class="pc-inst"><div class="pc-ladder" aria-hidden="true">'+ladderBars(l.inst.months)+'</div>'
           + '<div class="pc-nums"><b>'+nf(m)+' <small>'+t("جنيه / شهر","EGP / month")+'</small></b>'
           + '<span>'+t("المقدم","Down")+' '+nf(l.inst.minDown)+' · '+t(arUnit(l.inst.months,"شهر واحد","شهرين","أشهر","شهر"),l.inst.months+' mo')+'</span></div></div>';
    } else {
      inst = '<div class="pc-inst"><div class="pc-ladder" aria-hidden="true">'+ladderBars(0)+'</div>'
           + '<div class="pc-nums"><b>'+nf(priceNow)+' <small>'+(rent?t("جنيه / شهر","EGP / month"):t("جنيه","EGP"))+'</small></b>'
           + '<span>'+(rent?t("إيجار شهري","Monthly rent"):t("كاش","Cash"))+' · '+(l.size?nf(Math.round(priceNow/l.size))+" "+t("جنيه / متر","EGP / m²"):"")+'</span></div></div>';
    }
    const flag = l.verified ? '<span class="pc-flag">'+t("موثّق","Verified")+'</span>'
               : (l.featured ? '<span class="pc-flag gold">'+t("مميز","Featured")+'</span>' : "");
    return '<a class="pcard" href="#/'+l.id+'">'
      + '<div class="pc-media"><img src="'+ph.src+'" alt="'+esc(t(ph.ar,ph.en))+'" loading="lazy" decoding="async">'
      + '<div class="pc-shade"></div>'+flag
      + '<span class="pc-ph">'+t(arUnit((l.photos||[]).length,"صورة واحدة","صورتين","صور","صورة"),((l.photos||[]).length)+' photos')+'</span>'
      + '<div class="pc-price"><span class="pc-main"><b>'+nf(priceNow)+'</b><small>'+(rent?t("جنيه / شهر","EGP / month"):t("جنيه","EGP"))+'</small></span>'+wasPrice+'</div></div>'
      + '<div class="pc-body"><h3>'+esc(t(l.titleAr,l.titleEn))+'</h3>'
      + '<p class="pc-loc">'+esc(t(l.placeAr,l.placeEn))+'</p>'
      + '<div class="pc-specs">'+specs.join("")+'</div>'+inst
      + '<div class="pc-foot"><span class="pc-go">'+t("التفاصيل ←","Details ←")+'</span><span class="pc-code">'+esc(l.id)+'</span></div>'
      + '</div></a>';
  };


  function calcOwnHTML(){
    return '<section class="calc-own" id="calcOwn"><div class="wrap">'
      + '<div class="co-head"><span class="kicker"><i></i>'+t("احسبها بنفسك","Work it out")+'</span>'
      + '<h2>'+t("قدّر قسط عقارك في ثانية","Price your own property in a second")+'</h2>'
      + '<p>'+t("اكتب سعر العقار اللي في دماغك والمقدم اللي تقدر عليه، وشوف القسط الشهري على طول.","Enter the price you have in mind and the down payment you can manage, and see the monthly installment straight away.")+'</p></div>'
      + '<div class="co-body">'
      + '<label class="co-f"><span>'+t("سعر العقار (جنيه)","Property price (EGP)")+'</span><input id="coPrice" inputmode="numeric" value="1,200,000"></label>'
      + '<label class="co-f"><span>'+t("المقدم (جنيه)","Down payment (EGP)")+'</span><input id="coDown" inputmode="numeric" value="300,000"></label>'
      + '<label class="co-f"><span>'+t("المدة (شهور)","Term (months)")+'</span><input id="coMonths" inputmode="numeric" value="60"></label>'
      + '<div class="co-out"><span>'+t("القسط الشهري","Monthly installment")+'</span><b id="coOut">-</b></div></div>'
      + '<form class="co-lead" id="coLead">'
      + '<input id="coPhone" inputmode="tel" autocomplete="tel" placeholder="'+t("رقم موبايلك - نكلمك في عقار يناسب القسط ده","Your mobile - we call you about properties that fit this installment")+'">'
      + '<button class="btn btn-gold" type="submit">'+t("سيب رقمك ونكلمك","Leave your number")+'</button>'
      + '<a class="btn btn-ghost" href="#/valuation">'+t("قيّم عقارك","Value my property")+'</a></form>'
      + '<div class="co-msg" id="coMsg" aria-live="polite"></div>'
      + '</div></section>';
  }

  function wireCalcOwn(){
    const price=document.getElementById("coPrice"), down=document.getElementById("coDown"),
          months=document.getElementById("coMonths"), out=document.getElementById("coOut");
    if(!price||!out||price.dataset.wired) return;
    price.dataset.wired="1";
    const num=v=>Number(String(v).replace(/[^\d]/g,""))||0;
    const paint=()=>{ const p=num(price.value), d=num(down.value), m=num(months.value)||1;
      out.innerHTML = nf(Math.max(0,(p-d)/m))+' <small>'+t("جنيه / شهر","EGP / month")+'</small>'; };
    [price,down,months].forEach(el=>el.addEventListener("input",()=>{
      if(el!==months){ const v=num(el.value); el.value=v?nf(v):""; }
      paint();
    }));
    paint();
    const form=document.getElementById("coLead"), phone=document.getElementById("coPhone"), msg=document.getElementById("coMsg");
    if(!form) return;
    form.addEventListener("submit", async e=>{
      e.preventDefault();
      const ph=(phone.value||"").replace(/[\s-]/g,"");
      if(!/^\+?\d{10,15}$/.test(ph)){ msg.innerHTML='<div class="errbox">'+t("اكتب رقم موبايل صحيح.","Enter a valid mobile number.")+'</div>'; return; }
      const btn=form.querySelector('button[type="submit"]'), label=btn.textContent;
      btn.disabled=true; btn.textContent=t("بنرسل...","Sending...");
      const p=num(price.value), d=num(down.value), m=num(months.value)||0;
      const monthly=Math.round(Math.max(0,(p-d)/(m||1)));
      try{
        const H={apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json",Prefer:"return=minimal"};
        const r=await fetch(SB.url+"/rest/v1/messages",{method:"POST",headers:H,body:JSON.stringify({
          topic:"callback",name:null,phone:ph,
          message:"طلب مكالمة من حاسبة الصفحة الرئيسية: سعر "+nf(p)+"، مقدم "+nf(d)+"، "+m+" شهر، القسط "+nf(monthly)+" جنيه."})});
        if(!r.ok) throw new Error("m");
        msg.innerHTML='<div class="okbox">'+t("وصلنا رقمك. هنكلمك على أقرب وقت.","We have your number. We will call you shortly.")+'</div>';
        form.reset(); btn.disabled=false; btn.textContent=label;
      }catch(err){
        msg.innerHTML='<div class="errbox">'+t("حصلت مشكلة في الإرسال. حاول تاني.","Something went wrong. Please try again.")+'</div>';
        btn.disabled=false; btn.textContent=label;
      }
    });
  }

  window.homeHTML = function(){
    const all = applyFilters({...F02});
    const shown = all.slice(0,6);
    const grid = shown.length
      ? '<div class="grid">'+shown.map(cardHTML).join("")+'</div>'
      : '<p class="lead">'+t("مفيش عقارات منشورة دلوقتي. لو عندك عقار، انشره.","No properties yet. If you own one, list it.")+'</p>';
    return '<div class="dusk">'
      + '<section class="hero"><div class="wrap hero-grid">'
      +   '<div class="hero-copy">'
      +     '<span class="kicker"><i></i>'+t("عقارات بالتقسيط · مصر","Property in installments · Egypt")+'</span>'
      +     '<h1>'+t("شوف البيت","See the home")+'<br><span class="glow">'+t("وهو بينوّر","light up")+'</span></h1>'
      +     '<p class="lead">'+t("حرّك القسط الشهري، وشوف الدور اللي تقدر توصله في المبنى ده. كل نافذة بتنوّر = عقار تقدر عليه فعلاً.","Move the monthly installment and watch the floors light up. Every lit window is a property you can actually afford.")+'</p>'
      +     '<div class="ctrl"><div class="ctrl-top"><label for="m">'+t("القسط الشهري","Monthly installment")+'</label><output id="mOut"></output></div>'
      +       '<input id="m" type="range" min="2000" max="40000" step="500" value="'+BD().m+'" aria-label="'+t("القسط الشهري","Monthly installment")+'">'
      +       '<div class="ctrl-scale"><span>2,000</span><span>40,000</span></div></div>'
      +     '<div class="readout">'
      +       '<div class="ro"><span>'+t("المقدم","Down payment")+'</span><b id="downOut"></b></div>'
      +       '<div class="ro big"><span>'+t("تقدر على عقار لحد","You can afford up to")+'</span><b id="totalOut"></b></div>'
      +       '<div class="ro"><span>'+t("عقارات في النطاق ده","Properties in range")+'</span><b id="countOut">0</b></div>'
      +     '</div>'
      +     '<p class="ro-hint" id="roHint" hidden></p>'
      +     '<div class="cta-row"><a class="btn btn-gold" href="#/listings">'+t("شوف العقارات في النطاق ده","See properties in range")+'</a>'
      +       '<a class="btn btn-ghost" href="#/add">'+t("أضف عقارك","Add your property")+'</a></div>'
      +   '</div>'
      +   '<div class="hero-scene"><div class="scene-wrap" id="scene"></div></div>'
      + '</div></section>'
      + ((typeof listings!=="undefined" && listings.some(function(x){return x.demo;}))
          ? '<p class="ro-demo wrap">'+t("الأرقام دي محسوبة على الأمثلة اللي تحت، مش على عقارات حقيقية منشورة.","These numbers are worked out on the examples below, not on real published listings.")+'</p>' : '')
      + calcOwnHTML()
      + '<section class="list" id="list"><div class="wrap">'
      +   '<div class="lhead"><div><span class="kicker sm"><i></i>'+t("معروض دلوقتي","On the market")+'</span>'
      +   '<h2>'+t("عقارات بتنوّر في النطاق ده","Properties that light up")+'</h2></div>'
      +   '<a class="link" href="#/listings">'+t("كل العقارات ←","All properties ←")+'</a></div>'
      +   grid
      + '</div></section></div>';
  };

  try{ if(typeof ROUTES==="object"){ ROUTES[""]=window.homeHTML; ROUTES["home"]=window.homeHTML; } }catch(e){}

  window.bindHome = function(rerender){
    wireCalcOwn();
    const el = document.getElementById("scene");
    if(!el) return;
    el.innerHTML = scene();
    const svg = el.querySelector("svg");
    const wins = [...svg.querySelectorAll(".win")];
    const plants = [...svg.querySelectorAll(".plant")];
    const lift = svg.querySelector("#lift");
    const resident = svg.querySelector("#resident");
    const ftag = svg.querySelector("#ftag"), ftagA = svg.querySelector("#ftagA"), ftagB = svg.querySelector("#ftagB");
    const mIn = document.getElementById("m");
    const mOut = document.getElementById("mOut");
    const downOut = document.getElementById("downOut");
    const totalOut = document.getElementById("totalOut");
    const countOut = document.getElementById("countOut");
    const prices = (typeof listings!=='undefined'?listings:[]).filter(x=>x.deal!=="rent" && x.price>0).map(x=>x.price);
    const PMIN = prices.length?Math.min(...prices):400000;
    const PMAX = prices.length?Math.max(...prices):2400000;
    const floorFor = v => Math.max(1, Math.min(FLOORS, Math.ceil(((v-PMIN)/((PMAX-PMIN)||1))*FLOORS)));
    function paint(animate){
      const m = +mIn.value;
      const bd = BD(); bd.m = m;
      const bd2 = BD();
      const total = bd2.down + bd2.m*bd2.months;
      const f = floorFor(total);
      mOut.innerHTML = nf(m)+' <small>'+t("جنيه / شهر","EGP / month")+'</small>';
      downOut.textContent = nf(bd2.down);
      totalOut.innerHTML = nf(total)+' <small>'+t("جنيه","EGP")+'</small>';
      const pool = (typeof listings!=='undefined'?listings:[]).filter(function(x){ return x.deal!=="rent" && x.price>0; });
      const inRange = pool.filter(function(x){ return x.price<=total; });
      countOut.textContent = inRange.length;
      const hint = document.getElementById("roHint");
      if(hint){
        if(!pool.length){
          hint.hidden = false;
          hint.innerHTML = t("لسه مفيش عقارات منشورة على الموقع. أول إعلان ينزل بيظهر هنا على طول.","Nothing is listed on the site yet. The first listing shows up right here.");
        } else if(!inRange.length){
          const cheapest = Math.min.apply(null, pool.map(function(x){ return x.price; }));
          hint.hidden = false;
          hint.innerHTML = t("أقل عقار معروض بيبدأ من "+nf(cheapest)+" جنيه. حرّك القسط لفوق عشان توصله.","The cheapest listing starts at "+nf(cheapest)+" EGP. Move the slider up to reach it.");
        } else {
          hint.hidden = true; hint.innerHTML = "";
        }
      }
      mIn.style.setProperty("--fill", (((m-2000)/(40000-2000))*100).toFixed(1)+"%");
      wins.forEach(w=>{
        const wf = +w.dataset.f;
        w.style.transitionDelay = (animate ? ((wf-1)*70 + (+w.dataset.i||0)*90) : 0)+"ms";
        w.classList.toggle("on", wf<=f);
      });
      plants.forEach(p=>p.classList.toggle("on", +p.dataset.f<=f));
      const top = 520 - f*66;
      if(lift) lift.style.transform = "translateY("+(top+18).toFixed(1)+"px)";
      if(resident){ resident.setAttribute("transform","translate(268,"+(top+18+44-6)+")"); resident.classList.add("on"); }
      if(ftag){ ftag.setAttribute("transform","translate(0,"+(top+8).toFixed(1)+")"); ftagA.textContent = t("الدور "+f,"Floor "+f); ftagB.textContent = nf(total)+" "+t("جنيه","EGP"); }
    }
    mIn.addEventListener("input", ()=>paint(true));
    paint(false);
  };

  /* the Dusk tokens only apply while this class is on <html> */
  document.documentElement.classList.add("dusk");
  /* Dusk is a dark design: pin the theme and retire the light/dark switch so the
     two palettes never mix. (A light "Dawn" variant is a separate design job.) */
  try{ document.documentElement.setAttribute("data-theme","dark"); }catch(e){}
  (function(){
    const wrap = window.render;
    window.render = function(keepScroll){
      const out = wrap.apply(this, arguments);
      try{
        document.documentElement.setAttribute("data-theme","dark");
        const b=document.getElementById("themeBtn");
        if(b) b.style.display="none";
        const mm=document.querySelector('.mobilemenu .mm-row [data-act="theme"]');
        if(mm) mm.style.display="none";
      }catch(e){}
      return out;
    };
  })();
  /* wait for the DOM so the new-design layers claim their routes before the first paint */
  const _boot=()=>{ try{ if(typeof window.render==="function") window.render(true); }catch(e){} };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",_boot); else _boot();
})();
