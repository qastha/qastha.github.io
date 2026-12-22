window.__qasBuild = (function(){try{var s=document.currentScript;var m=s&&/v=(\d{8,})/.exec(s.src);return m?m[1]:''}catch(e){return ''}})();
/* ---- subtle 3D tilt on desktop pointers only ---- */
(function(){
  if(!window.matchMedia||!matchMedia("(hover:hover) and (pointer:fine)").matches||matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  let raf=0;
  document.addEventListener("pointermove",e=>{
    const c=e.target.closest&&e.target.closest(".card,.fs-card,.pcard"); 
    document.querySelectorAll(".tilting").forEach(x=>{if(x!==c){x.classList.remove("tilting");x.style.transform="";}});
    if(!c) return; cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.classList.add("tilting"); c.style.transform=`perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-4px)`;});
  },{passive:true});
})();
/* ---- private visit counter: counts only, no IP/device/cookie/country ---- */
(function(){
  var U=SB.url,H={apikey:SB.key,Authorization:"Bearer "+SB.key,"Content-Type":"application/json"};
  function rpc(fn,b){return fetch(U+"/rest/v1/rpc/"+fn,{method:"POST",headers:H,body:JSON.stringify(b)}).then(function(r){return r.ok?r.json():Promise.reject("http "+r.status)})}
  var NOC=false,seen="";try{NOC=localStorage.getItem("qastha-noc")==="1";seen=localStorage.getItem("qastha-seen")||""}catch(e){}
  var today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
  var onStats=/^#\/stats/.test(location.hash);
  if(!NOC&&!onStats){
    var nw=seen!==today;try{localStorage.setItem("qastha-seen",today)}catch(e){}
    rpc("log_hit",{p_new:nw}).catch(function(){});
  }
  function L(a,e){return document.documentElement.lang==="en"||(typeof lang!=="undefined"&&lang==="en")?e:a}
  function close(){var o=document.getElementById("qstat");if(o)o.remove();if(/^#\/stats/.test(location.hash))history.replaceState(null,"",location.pathname+location.search+"#/")}
  function box(inner){close();var o=document.createElement("div");o.id="qstat";
    o.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit";
    var c=document.createElement("div");c.style.cssText="background:var(--card,#fff);color:var(--ink,#111);border-radius:16px;padding:20px;width:100%;max-width:380px;max-height:90vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4)";
    c.dir=L("rtl","ltr");c.innerHTML=inner;o.appendChild(c);document.body.appendChild(o);
    o.addEventListener("click",function(e){if(e.target===o)close()});return c}
  function el(t,s,x){var e=document.createElement(t);if(s)e.style.cssText=s;if(x!=null)e.textContent=x;return e}
  var IN="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #8886;font-size:16px;margin:10px 0;background:transparent;color:inherit";
  var BT="width:100%;padding:12px;border-radius:10px;border:0;background:#1f5a4a;color:#fff;font-size:16px;cursor:pointer";
  function form(setup){
    var c=box("");c.appendChild(el("div","font-size:18px;font-weight:700",setup?L("تعيين كلمة سر المالك","Set owner passphrase"):L("زوار قسطها","Qastha visitors")));
    var i=el("input",IN);i.type="password";i.autocomplete="off";i.placeholder=L("كلمة السر","Passphrase");
    var m=el("div","min-height:20px;font-size:14px;color:#c0392b");var b=el("button",BT,L("دخول","Enter"));var x=el("button","width:100%;margin-top:8px;padding:10px;border:0;background:transparent;color:inherit;opacity:.7;cursor:pointer;font-size:15px",L("إغلاق","Close"));
    x.onclick=close;c.appendChild(i);c.appendChild(m);c.appendChild(b);c.appendChild(x);
    b.onclick=function(){m.textContent="";
      if(setup){rpc("owner_set",{p_pass:i.value}).then(function(ok){if(ok){try{localStorage.setItem("qastha-noc","1")}catch(e){}m.style.color="#1f5a4a";m.textContent=L("تم الحفظ","Saved")}else m.textContent=L("غير مسموح","Not allowed")}).catch(function(){m.textContent=L("خطأ","Error")});return}
      /* the check runs on the server and counts the attempt there, so a run of
         wrong guesses locks the door for an hour before the real call is made */
      rpc("login_check",{p_pass:i.value}).then(function(j){
        if(!j||j.ok!==true){ m.textContent=L("كلمة السر غلط أو حاول بعد شوية","Wrong passphrase, or try again later"); return; }
        rpc("admin_hits",{p_pass:i.value,p_days:14}).then(function(rows){try{localStorage.setItem("qastha-noc","1")}catch(e){}show(rows)}).catch(function(){m.textContent=L("كلمة السر غلط أو حاول بعد شوية","Wrong passphrase, or try again later")});
      }).catch(function(){m.textContent=L("كلمة السر غلط أو حاول بعد شوية","Wrong passphrase, or try again later")})};
  }
  function show(rows){
    var c=box("");c.appendChild(el("div","font-size:18px;font-weight:700;margin-bottom:12px",L("زوار قسطها","Qastha visitors")));
    var map={};rows.forEach(function(r){map[r.day]=r});
    function dstr(k){return new Date(Date.now()-864e5*k).toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"})}
    var t=map[dstr(0)]||{views:0,visitors:0},y=map[dstr(1)]||{views:0,visitors:0},w=0,wv=0;
    for(var k=0;k<7;k++){var r=map[dstr(k)];if(r){w+=r.visitors;wv+=r.views}}
    var g=el("div","display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center");
    [[L("النهاردة","Today"),t.visitors],[L("إمبارح","Yesterday"),y.visitors],[L("آخر 7 أيام","Last 7 days"),w]].forEach(function(p){var d=el("div","background:#8881;border-radius:12px;padding:10px 4px");d.appendChild(el("div","font-size:26px;font-weight:700",String(p[1])));d.appendChild(el("div","font-size:12px;opacity:.8",p[0]));g.appendChild(d)});
    c.appendChild(g);c.appendChild(el("div","margin:10px 0 6px;font-size:13px;opacity:.8",L("المشاهدات النهاردة: ","Views today: ")+t.views+" · "+L("آخر 7 أيام: ","7 days: ")+wv));
    var mx=1,days=[];for(k=13;k>=0;k--){var q=map[dstr(k)];days.push(q?q.visitors:0)}days.forEach(function(v){if(v>mx)mx=v});
    var bars=el("div","display:flex;align-items:flex-end;gap:3px;height:70px;direction:ltr");
    days.forEach(function(v){bars.appendChild(el("div","flex:1;background:#1f5a4a;border-radius:3px 3px 0 0;height:"+Math.max(3,Math.round(v/mx*100))+"%"))});
    c.appendChild(bars);c.appendChild(el("div","font-size:11px;opacity:.6;margin-top:4px",L("آخر 14 يوم (زوار)","Last 14 days (visitors)")));
    var x=el("button",BT+";margin-top:14px",L("إغلاق","Close"));x.onclick=close;c.appendChild(x)}
  function chk(){if(location.hash==="#/stats")form(false);else if(location.hash==="#/stats-setup")form(true)}
  window.addEventListener("hashchange",chk);chk();
})();
/* Qastha — install to home screen */
(function(){
  var root = document.documentElement;
  var deferred = null;
  var KEY = 'qastha-install-hidden';

  function standalone(){
    try{
      return window.matchMedia('(display-mode: standalone)').matches ||
             window.matchMedia('(display-mode: fullscreen)').matches ||
             navigator.standalone === true;
    }catch(e){ return false; }
  }
  if (standalone()) root.classList.add('is-standalone');
  try{ if (localStorage.getItem(KEY) === '1') root.classList.add('hide-install'); }catch(e){}

  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault();
    deferred = e;
    root.classList.add('can-install');
  });
  window.addEventListener('appinstalled', function(){
    deferred = null;
    root.classList.add('is-installed');
    root.classList.remove('can-install');
  });

document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-act="install"]');
    if (b) {
      e.preventDefault();
      if (deferred && deferred.prompt) {
        deferred.prompt();
        deferred.userChoice.then(function(c){
          if (c && c.outcome === 'accepted') { root.classList.add('is-installed'); }
          deferred = null;
        }).catch(function(){ deferred = null; });
      }
      /* no native prompt: the button is hidden by CSS, and nothing is shown here */
      return;
    }
    var x = e.target.closest && e.target.closest('[data-act="install-hide"]');
    if (x) {
      e.preventDefault();
      root.classList.add('hide-install');
      try{ localStorage.setItem(KEY, '1'); }catch(err){}
    }
  });

  if ('serviceWorker' in navigator) {
    /* the preview host must never cache: no service worker there at all.
       if an older build left one installed, remove it and reload once. */
    var HOST = location.hostname || '';
    var PREVIEW = /(^|\.)deed\.page$/.test(HOST);
    function dropCaches(){
      if (!(window.caches && caches.keys)) return Promise.resolve();
      return caches.keys().then(function(ks){
        return Promise.all(ks.map(function(k){ return caches.delete(k); }));
      }).catch(function(){});
    }
    /* a newer build is fetched in the background and the page swaps once,
       while the app is in the background — never in front of the user */
    var BUILD = document.documentElement.getAttribute('data-build') || '';
    var pending = false;
    function adoptNow(){ if (pending && document.hidden) location.reload(); }
    function newer(b){ return !!(b && BUILD && b !== BUILD); }
    function checkBuild(){
      if (!BUILD || !('fetch' in window)) return;
      fetch('/index.html?nc=' + Date.now(), {cache: 'no-store'}).then(function(r){
        return r.ok ? r.text() : '';
      }).then(function(t){
        var m = /data-build="(\d+)"/.exec(t || '');
        if (newer(m ? m[1] : '')) { pending = true; adoptNow(); }
      }).catch(function(){});
    }
    document.addEventListener('visibilitychange', function(){
      if (document.hidden) adoptNow(); else checkBuild();
    });
    window.addEventListener('load', function(){
      if (!PREVIEW) {
        try {
          navigator.serviceWorker.addEventListener('message', function(e){
            var b = e.data && e.data.build;
            if (newer(b)) { pending = true; adoptNow(); }
          });
        } catch (e) {}
        setInterval(checkBuild, 600000);
        checkBuild();
      }
    });
    window.addEventListener('load', function(){
      if (!PREVIEW) { navigator.serviceWorker.register('/sw.js').catch(function(){}); return; }
      navigator.serviceWorker.getRegistrations().then(function(rs){
        if (!rs.length) { dropCaches(); return; }
        Promise.all(rs.map(function(r){ return r.unregister(); }))
          .then(dropCaches)
          .then(function(){
            var KEY = 'qastha-sw-purged';
            try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch (e) {}
            location.reload();
          });
      }).catch(function(){ dropCaches(); });
    });
  }
})();

document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-act]"); if(!b) return;
  var a=b.getAttribute("data-act");
  if(a==="theme"){var t=document.getElementById("themeBtn"); if(t) t.click();}
  if(a==="lang"){var l=document.getElementById("langBtn"); if(l) l.click();}
});
/* ---- Qastha ops: seller status + owner confirmation ---- */
(function(){
  var SB={url:"https://nnkzzgzqzdsjhnlinrrm.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ua3p6Z3pxemRzamhubGlucnJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MjE3NjcsImV4cCI6MjExMTM5Nzc2N30.WNFiAGllU3_7warsqsLuSIN-a8YXywexh7tJ1A7aGd8"};
  /* the session lives in sessionStorage: it follows this tab, survives a refresh,
     and dies when the tab closes. localStorage only keeps a salted SHA-256 with
     the same 30-minute expiry, never the passphrase. */
  var K='qastha-owner-hash', KT='qastha-owner-exp';
  var SK='qastha-session-pass', SKT='qastha-session-exp';
  var SALT='qastha-owner-v1:';
  var TTL=30*60*1000;    /* the session lasts 30 minutes at most */
  var IDLE=20*60*1000;   /* and the panel locks itself after 20 minutes without activity */
  var LAST=Date.now();
  /* older builds kept the passphrase in localStorage: wipe it everywhere */
  try{ localStorage.removeItem('qastha-owner-pass'); localStorage.removeItem('qastha-owner-exp'); }catch(e){}
  function sget(k){ try{ return sessionStorage.getItem(k)||''; }catch(e){ return ''; } }
  function sset(k,v){ try{ sessionStorage.setItem(k,v); }catch(e){} }
  function sdel(k){ try{ sessionStorage.removeItem(k); }catch(e){} }
  function sessionExpired(){
    var t=Number(sget(SKT)||0);
    return !!t && Date.now()>t;
  }
  var MEM=sget(SK)||'';
  if(MEM && sessionExpired()){ MEM=''; sdel(SK); sdel(SKT); }
  function sha256(v){
    try{
      var data=new TextEncoder().encode(SALT+String(v));
      return crypto.subtle.digest('SHA-256',data).then(function(b){
        return Array.prototype.map.call(new Uint8Array(b),function(x){ return ('00'+x.toString(16)).slice(-2); }).join('');
      });
    }catch(e){ return Promise.resolve(''); }
  }
  function getPass(){
    if(!MEM) return '';
    if(sessionExpired()){ logoutOwner(); return ''; }
    return MEM;
  }
  function setPass(v){
    MEM=v; LAST=Date.now();
    sset(SK,v); sset(SKT,String(Date.now()+TTL));
    sha256(v).then(function(h){ try{ if(h){ localStorage.setItem(K,h); localStorage.setItem(KT,String(Date.now()+TTL)); } }catch(e){} });
  }
  function logoutOwner(){
    MEM=''; sdel(SK); sdel(SKT);
    try{ localStorage.removeItem(K); localStorage.removeItem(KT); }catch(e){}
  }
  function touchOwner(){
    LAST=Date.now();
    try{ if(MEM){ sset(SKT,String(Date.now()+TTL)); } }catch(e){}
    try{ if(localStorage.getItem(K)) localStorage.setItem(KT,String(Date.now()+TTL)); }catch(e){}
  }
  /* a session picked up from this tab is checked against the stored hash once,
     so a tampered or foreign session does not open the panel */
  if(MEM){
    sha256(MEM).then(function(h){
      var stored=''; try{ stored=localStorage.getItem(K)||''; }catch(e){}
      if(stored && h && stored!==h){ logoutOwner(); }
    });
  }
  function idleLocked(){ return Date.now()-LAST>IDLE; }
  /* one place for a login attempt: the button always comes back, and a wrong
     password says so right away instead of leaving "بنشوف..." on screen */
  function loginAttempt(input,btn,msgEl,onOk){
    var v=(input&&input.value||'').trim();
    function fail(text){
      if(btn){ btn.disabled=false; btn.textContent='دخول'; }
      if(msgEl){ msgEl.className='opsMsg err'; msgEl.textContent=text; }
      try{ if(input){ input.style.borderColor='#e2726b'; input.focus(); input.select(); } }catch(e){}
    }
    if(!v){ fail('اكتب كلمة السر الأول.'); return; }
    var done=false;
    var guard=setTimeout(function(){ if(done) return; done=true; fail('مفيش رد من السيرفر. جرّب تاني.'); },9000);
    if(btn){ btn.disabled=true; btn.textContent='بنشوف...'; }
    try{ if(input) input.style.borderColor=''; }catch(e){}
    rpc('login_check',{p_pass:v}).then(function(j){
      if(done) return; done=true; clearTimeout(guard);
      if(!j||j.ok!==true){ fail('كلمة السر غلط. جرّب تاني.'); return; }
      setPass(v); onOk(v);
    }).catch(function(){
      if(done) return; done=true; clearTimeout(guard);
      fail('كلمة السر غلط أو مفيش اتصال بالسيرفر. جرّب تاني.');
    });
  }
  /* two-step confirm inside the card: the first click arms, the second runs */
  /* a short confirmation that stays on screen after the editor closes */
  function toast(msg,ok){
    var el=document.getElementById('opsToast');
    if(!el){ el=document.createElement('div'); el.id='opsToast';
      el.style.cssText='position:fixed;left:0;right:0;bottom:18px;margin:0 auto;width:max-content;max-width:88vw;z-index:99999;background:#14201A;color:#F3EFE3;border:1px solid rgba(233,197,101,.55);padding:10px 18px;border-radius:999px;font-weight:700;font-size:14px;box-shadow:0 10px 26px rgba(0,0,0,.4);opacity:0;transition:opacity .18s';
      document.body.appendChild(el); }
    el.textContent=msg; el.style.opacity='1';
    clearTimeout(el._t); el._t=setTimeout(function(){ el.style.opacity='0'; },2600);
  }
  window.qToast=function(msg,ok){ toast(msg,ok); };
  function armed(btn,label,fn){
    if(btn.getAttribute('data-armed')==='1'){ btn.removeAttribute('data-armed'); fn(); return; }
    var old=btn.getAttribute('data-old')||btn.textContent;
    btn.setAttribute('data-old',old); btn.setAttribute('data-armed','1'); btn.textContent=label;
    toast('اضغط تاني للتأكيد',false);
    setTimeout(function(){ if(btn.getAttribute('data-armed')==='1'){ btn.removeAttribute('data-armed'); btn.textContent=old; } },5000);
  }
  function leadsCSV(rows){
    var LEAD={new:'جديد',called:'اتكلمنا',visited:'زار',deal:'اتفقنا',closed:'اتقفل'};
    var head=['phone','name','topic','listing','status','note','message','date'];
    var csv=[head.join(',')].concat(rows.map(function(r){
      var cells=[r.phone,r.name,r.topic,r.ref,LEAD[r.status||'new']||r.status,r.note,r.message,r.created_at];
      return cells.map(function(c){ return '"'+String(c==null?'':c).replace(/"/g,'""')+'"'; }).join(',');
    })).join('\r\n');
    var blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download='qastha-leads-'+new Date().toISOString().slice(0,10)+'.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function rpc(fn,body){
    return fetch(SB.url+'/rest/v1/rpc/'+fn,{method:'POST',
      headers:{apikey:SB.key,Authorization:'Bearer '+SB.key,'Content-Type':'application/json'},
      body:JSON.stringify(body||{})}).then(function(r){ return r.ok? r.json(): Promise.reject(r.status); });
  }
  function esc(s){return String(s==null?'':s).replace(/[<>&"]/g,function(c){return({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'})[c]})}
  function L(ar,en){ return (typeof t==="function")?t(ar,en):ar; }
  function opsHeader(){
    var L=function(ar,en){ return (typeof t==="function")?t(ar,en):ar; };
    return '<header class="topbar opsTop"><div class="wrap topbar-inner">'+
      '<a class="brand" href="#/"><span>'+L("قسطها","Qastha")+'<small>'+L("عقارات بالتقسيط · كل مصر","Property in installments · all Egypt")+'</small></span></a>'+
      '<nav class="nav"><a href="#/">'+L("الرئيسية","Home")+'</a><a href="#/listings">'+L("عقارات","Properties")+'</a><a href="#/brokers">'+L("للوسطاء","Brokers")+'</a></nav>'+
      '<span class="spacer"></span><a class="btn btn-accent btn-sm addcta" href="#/add">'+L("أضف عقارك","Add property")+'</a>'+
      '</div></header>';
  }
  function opsFooter(){
    var L=function(ar,en){ return (typeof t==="function")?t(ar,en):ar; };
    return '<footer class="opsFoot"><div class="wrap"><div class="fbottom">'+
      '<span>'+L("قسطها · الأسعار والشروط حسب إعلان المالك.","Qastha · Prices and terms are as stated by the owner.")+'</span>'+
      '<span>© '+new Date().getFullYear()+' '+L("قسطها","Qastha")+'</span></div></div></footer>';
  }
  function mount(html){
    var old=document.getElementById('opsRoot'); if(old) old.remove();
    var app=document.getElementById('app'), main=app?app.querySelector('main'):null;
    if(!main && typeof render==='function'){ try{ render(true); }catch(e){} app=document.getElementById('app'); main=app?app.querySelector('main'):null; }
    var d=document.createElement('div'); d.id='opsRoot'; d.className='ops';
    d.innerHTML='<div class="opsInner">'+html+'</div>';
    try{ var hh=(d.querySelector('h1')||{}).textContent||''; if(hh) document.title=hh.trim()+' | '+L('قسطها','Qastha'); }catch(e){}
    try{ var lg=(typeof lang!=='undefined'?lang:'ar'); document.documentElement.lang=lg; document.documentElement.dir=(lg==='en'?'ltr':'rtl'); }catch(e){}
    if(main){ main.innerHTML=''; main.appendChild(d); } else { document.body.appendChild(d); }
    /* the shell only becomes visible once home.js marks the page ready, and that
       mark needs a listing card in <main>; an ops page has none, so on a cold load
       straight to #/status, #/admin or #/inbox the whole page stayed hidden */
    try{ document.documentElement.classList.add('qready'); }catch(e){}
    window.scrollTo(0,0); return d;
  }
  function unmount(){var o=document.getElementById('opsRoot'); if(o) o.remove();
    document.documentElement.style.overflow=''; document.body.style.overflow='';}

  var STEPS=[['submitted','تم الإرسال','Sent'],['review','قيد المراجعة','Under review'],['ready','المراجعة خلصت','Review done'],['live','منشور','Published']];
  function stepBar(state){
    var live=(state==='published'||state==='approved');
    var idx=live?3:(state==='paid'?2:(state==='pending'?1:0));
    if(state==='rejected') idx=1;
    return '<div class="opsSteps">'+STEPS.map(function(s,i){
      return '<div class="opsStep '+(i<idx?'done':(i===idx?'on':''))+'">'+L(s[1],s[2])+'</div>';}).join('')+'</div>';
  }

  function statusPage(){
    var d=mount('<h1>'+L("حالة إعلانك","Your listing status")+'</h1>'+
      '<p class="opsSub">'+L("اكتب الرقم المرجعي اللي وصلك بعد إرسال العقار (زي QS-12345) ورقم الموبايل اللي سجلت بيه — لازم الاتنين يطابقوا.","Type the reference number you got after sending the property (like QS-12345) and the mobile number you registered with. Both have to match.")+'</p>'+
      (function(){var arr=[];try{arr=JSON.parse(localStorage.getItem("qastha-refs")||"[]")||[]}catch(e){}
        if(!arr.length) return '';
        return '<div class="opsCard"><div style="font-size:14px;font-weight:700;margin-bottom:8px">'+L("إعلاناتك على الجهاز ده","Your listings on this device")+'</div>'+
          arr.map(function(r){return '<button type="button" class="opsLast" data-myref="'+esc(r)+'"><b dir="ltr">'+esc(r)+'</b> — '+L("اعرف حالته","check its status")+'</button>';}).join('')+
          '</div>';
      })()+
      '<div class="opsCard"><label>'+L("الرقم المرجعي","Reference number")+'</label>'+
      '<input id="opsQ" placeholder="QS-12345" autocomplete="off" inputmode="text" dir="ltr">'+
      '<label style="display:block;margin-top:12px">'+L("رقم الموبايل اللي سجلت بيه","The mobile number you registered with")+'</label>'+
      '<input id="opsPh" placeholder="01xxxxxxxxx" autocomplete="off" inputmode="tel" dir="ltr">'+
      (function(){var last="",arr=[];try{last=localStorage.getItem("qastha-ref")||"";arr=JSON.parse(localStorage.getItem("qastha-refs")||"[]")||[]}catch(e){}
        if(arr.length) return '';   /* القايمة فوق كفاية، مش محتاجين شريحة مكررة */
        return last?'<button type="button" class="opsLast" id="opsLast">'+L("آخر رقم مرجعي على الجهاز ده: ","Your last reference on this device: ")+'<b dir="ltr">'+esc(last)+'</b> — '+L("اضغط تحطه في الخانة","tap to use it")+'</button>':'';
      })()+
      '<button class="opsBtn" id="opsGo">'+L("اعرف الحالة","Check status")+'</button><div class="opsMsg" id="opsMsg"></div></div>'+
      '<div id="opsOut"></div>');
    if(window.QV&&QV.preview){
      var hint=document.createElement('p'); hint.className='opsSub opsHint';
      hint.innerHTML='للتجربة في المعاينة: اكتب <b dir="ltr">QS-12345</b>.';
      var outEl=d.querySelector('#opsOut');
      if(outEl&&outEl.parentNode){ outEl.parentNode.insertBefore(hint,outEl); } else { d.appendChild(hint); }
    }
    function knownPhones(){ var m={}; try{ m=JSON.parse(localStorage.getItem('qastha-refphone')||'{}')||{}; }catch(e){ m={}; } return m; }
    d.querySelectorAll('[data-myref]').forEach(function(b){
      b.onclick=function(){
        var q=d.querySelector('#opsQ'), ph=d.querySelector('#opsPh'), r=b.getAttribute('data-myref');
        q.value=r;
        var m=knownPhones(); if(ph&&m[r]) ph.value=m[r];
        var g=d.querySelector('#opsGo'); if(g) g.click();
      };
    });
    var lastBtn=d.querySelector('#opsLast');
    if(lastBtn) lastBtn.onclick=function(){ var q=d.querySelector('#opsQ'), ph=d.querySelector('#opsPh'), r=String(lastBtn.querySelector('b').textContent||'');
      q.value=r; var m=knownPhones(); if(ph&&m[r]) ph.value=m[r]; q.focus(); };
    /* warm the connection to the database while the visitor is still typing */
    try{ fetch(SB.url+'/rest/v1/',{headers:{apikey:SB.key,Authorization:'Bearer '+SB.key}}).catch(function(){}); }catch(e){}
    function arDigits(s){ return String(s==null?'':s).replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-1632);}).replace(/[\u06F0-\u06F9]/g,function(c){return String(c.charCodeAt(0)-1776);}); }
    function normPhone(s){ var x=arDigits(s).replace(/[^0-9+]/g,''); if(/^00/.test(x)) x='+'+x.slice(2); x=x.replace(/^\+?20/,'0'); if(/^1\d{9}$/.test(x)) x='0'+x; return x; }
    function normRef(s){ var x=arDigits(s).toUpperCase().replace(/[^A-Z0-9-]/g,''); if(/^\d{4,6}$/.test(x)) x='QS-'+x; return x; }
    d.querySelector('#opsGo').onclick=function(){
      var v=normRef(d.querySelector('#opsQ').value.trim()), phEl=d.querySelector('#opsPh'), pv=normPhone(phEl?String(phEl.value||'').trim():'');
      var m=d.querySelector('#opsMsg'), out=d.querySelector('#opsOut');
      m.className='opsMsg'; m.textContent=''; out.innerHTML='';
      if(!v||!pv){ m.className='opsMsg err'; m.textContent=L('اكتب الرقم المرجعي ورقم الموبايل الاتنين.','Type both the reference number and the mobile number.'); return; }
      try{ var mp=knownPhones(); mp[v]=pv; localStorage.setItem('qastha-refphone',JSON.stringify(mp)); localStorage.setItem('qastha-phone',pv); }catch(e){}
      if(window.QV&&QV.demoStatusLookup){ var dm=QV.demoStatusLookup(v); if(dm){ out.innerHTML=dm; return; } }
      var b=d.querySelector('#opsGo'); b.disabled=true; b.textContent=L('بنشوف...','Checking...');
      var slow=setTimeout(function(){ if(b.disabled) b.textContent=L('بنشوف... الشبكة بطيئة شوية','Checking... slow network'); },1500);
      var cands=[pv], a1='+20'+pv.replace(/^0/,''), a2=pv.replace(/^0/,'');
      if(cands.indexOf(a1)<0) cands.push(a1);
      if(cands.indexOf(a2)<0) cands.push(a2);
      /* ask for every form of the number at once: three calls one after another
         made a wrong number feel slow when the answer was simply "not found" */
      var tryN=function(){ return Promise.all(cands.map(function(c){
        return rpc('status_lookup',{p_ref:v,p_phone:c}).then(function(rows){ return Array.isArray(rows)?rows[0]:rows; }).catch(function(){ return null; });
      })).then(function(list){ for(var i=0;i<list.length;i++){ if(list[i]) return list[i]; } return null; }); };
      tryN().then(function(r){
        clearTimeout(slow);
        b.disabled=false; b.textContent=L('اعرف الحالة','Check status');
        if(!r){ m.className='opsMsg err'; m.textContent=L('مفيش إعلان بالرقم والموبايل دول. راجع الاتنين أو كلمنا.','No listing matches that reference and number. Check both or contact us.'); return; }
        var st=r.status||'pending';
        var live=(st==='published'||st==='approved');
        var pill=live?'<span class="opsPill live">'+L('منشور','Published')+'</span>':
                 (st==='rejected'?'<span class="opsPill no">'+L('مرفوض','Rejected')+'</span>':'<span class="opsPill wait">'+L('قيد المراجعة','Under review')+'</span>');
        out.innerHTML='<div class="opsCard" style="margin-top:18px">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">'+
          '<b style="font-size:18px">'+esc(r.ref||'')+'</b>'+pill+'</div>'+
          stepBar(st)+
          '<div style="margin-top:14px;font-size:14px;line-height:1.9">'+
          (r.title?'<div>'+L('العقار: ','Property: ')+esc(r.title)+'</div>':'')+
          (r.fee_due!=null?'<div>'+L('رسوم الإعلان: ','Listing fee: ')+esc(r.fee_due)+L(' جنيه',' EGP')+'</div>':'')+
          (st==='pending'?'<div style="opacity:.8">'+L('إعلانك مستني مراجعة البيانات. بنراجع الإعلان وبننشره، عادةً في نفس اليوم.','Your listing is waiting for a data review. We check it and publish it, usually the same day.')+'</div>':'')+
          (live?'<div style="opacity:.8">'+L('إعلانك ظاهر على الموقع دلوقتي.','Your listing is live on the site now.')+'</div>':'')+
          '</div></div>';
      }).catch(function(){ clearTimeout(slow); b.disabled=false; b.textContent=L('اعرف الحالة','Check status');
        m.className='opsMsg err'; m.textContent=L('مش قادرين نجيب الحالة دلوقتي. جرّب تاني.','We cannot fetch the status right now. Try again.'); });
    };
  }

  var gateErr='';
  function adminPage(){
    var pass=getPass();
    if(!pass){
      var d0=mount('<h1>لوحة المالك</h1><p class="opsSub">الإعلانات المستنية تأكيدك.</p>'+
        '<div class="opsCard"><label for="opsP">كلمة سر المالك</label><input id="opsP" type="password" autocomplete="off" inputmode="text">'+
        '<button class="opsBtn" id="opsLogin">دخول</button>'+
        '<div class="opsMsg'+(gateErr?' err':'')+'" id="opsMsg">'+esc(gateErr)+'</div>'+
        '</div>');
      gateErr='';
      var gIn=d0.querySelector('#opsP'), gBtn=d0.querySelector('#opsLogin'), gMsg=d0.querySelector('#opsMsg');
      var go=function(){ loginAttempt(gIn,gBtn,gMsg,function(){ adminPage(); }); };
      gBtn.onclick=go;
      gIn.addEventListener('keydown',function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); go(); } });
      setTimeout(function(){ try{ gIn.focus(); }catch(e){} },80);
      return;
    }
    /* the pass in memory was checked when it was typed in this page, so paint the panel */
    function paintAdmin(){
    var d=mount('<h1>لوحة المالك</h1><p class="opsSub">الإعلانات المستنية. مفيش حاجة بتتنشر غير لما تضغط «انشر». · <a href="#/inbox" style="color:#E9C565;font-weight:700">صندوق الرسائل</a></p>'+
      '<div class="opsCard" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px">'+
        '<button class="opsBtn" id="adminExport" style="width:auto;padding:8px 14px">تصدير الليدز CSV</button>'+
        '<a class="opsBtn" href="#/inbox" style="display:inline-block;width:auto;padding:8px 14px;text-decoration:none">صندوق الرسائل</a>'+
        '<span style="flex:1"></span>'+
        '<button class="opsBtn" id="adminLogout" style="width:auto;padding:8px 14px;color:#e2726b">خروج</button>'+
      '</div>'+
      '<div id="opsConfirm"></div>'+
      '<div id="opsLeads"><div class="opsCard">بنحمّل الليدز...</div></div>'+
      '<div id="opsList"><div class="opsCard">بنحمّل...</div></div>'+
      '<div id="opsOrphans" style="margin-top:14px"></div>'+
      '<h2 style="margin:26px 0 6px;font-size:20px">كل الإعلانات</h2><p class="opsSub" style="margin-bottom:10px">تعديل أو حذف أي إعلان، منشور أو مستني.</p>'+
      '<div id="opsAll"><div class="opsCard">بنحمّل...</div></div>');
    function loadReceipts(scope){
      var boxes=scope.querySelectorAll('[data-rc]');
      for(var i=0;i<boxes.length;i++)(function(box){
        var ref=box.getAttribute('data-rc');
        rpc('admin_receipt',{p_pass:pass,p_ref:ref}).then(function(j){
          if(!j||j.ok!==true||!j.b64){ box.innerHTML='<span style="color:#e2726b">الإيصال مش متاح للعرض</span>'; return; }
          var u='data:'+(j.mime||'image/jpeg')+';base64,'+j.b64;
          box.innerHTML='<a href="'+u+'" target="_blank" rel="noopener" style="color:#E9C565;font-weight:700">'+
            'صورة الإيصال</a> <img src="'+u+'" alt="" style="width:100%;max-width:190px;border-radius:10px;display:block;margin-top:8px">';
        }).catch(function(){ box.innerHTML='<span style="color:#e2726b">الإيصال مش متاح للعرض</span>'; });
      })(boxes[i]);
    }
    function load(){
      rpc('admin_pending',{p_pass:pass}).then(function(rows){
        var list=d.querySelector('#opsList');
        if(!Array.isArray(rows)||!rows.length){ list.innerHTML='<div class="opsCard">مفيش إعلانات مستنية نشر دلوقتي.</div>'; return; }
        list.innerHTML=rows.map(function(r,i){
          var img=(r.photos&&r.photos[0])||'';
          return '<div class="opsReq" data-ref="'+esc(r.ref)+'">'+
            (img?'<img src="'+esc(img)+'" alt="">':'<div style="width:96px;height:96px;border-radius:12px;background:#ffffff10"></div>')+
            '<div class="opsMeta"><b>'+esc(r.ref||'')+'</b>'+
            '<div>'+esc(r.title||'')+'</div>'+
            '<div>'+esc(r.contact||'')+' · رسوم '+esc(r.fee_due==null?'-':r.fee_due)+' جنيه</div>'+
            (r.has_receipt?'<div class="opsRcBox" data-rc="'+esc(r.ref)+'"><span style="opacity:.7">بنحمّل الإيصال...</span></div>':'<div style="opacity:.65">مفيش إيصال مرفوع (النشر مجاني دلوقتي)</div>')+
            '<div class="opsActs"><button class="opsOk" data-act="publish">انشر</button>'+
            '<button class="opsNo" data-act="reject">ارفض</button></div>'+
            '<div class="opsMsg" data-msg></div></div></div>';
        }).join('');
        loadReceipts(list);
      }).catch(function(){ try{localStorage.removeItem(K)}catch(e){}
        gateErr='كلمة السر غلط أو حصلت مشكلة.';
        adminPage(); });
    }
    var STL={pending:'مستني',approved:'منشور',rejected:'مرفوض'};
    var PH={}, PH0={};
    function storagePath(u){ var m=String(u||'').match(/listing-photos\/(.+)$/); return m?m[1]:null; }
    function tryDeletePhotos(paths){
      if(!paths||!paths.length) return Promise.resolve([]);
      /* the storage API answers with an empty list even when it does delete (the file
         disappears a few seconds later), so a 2xx means "the request was accepted":
         only a failed request leaves the paths for the cleanup list */
      return fetch(SB.url+'/storage/v1/object/listing-photos',{method:'DELETE',headers:{apikey:SB.key,Authorization:'Bearer '+SB.key,'Content-Type':'application/json'},body:JSON.stringify({prefixes:paths})})
        .then(function(r){ return r.ok?paths:[]; })
        .catch(function(){ return []; });
    }
    function logOrphans(paths){
      if(!paths||!paths.length) return Promise.resolve();
      return rpc('owner_orphans_add',{p_pass:pass,p_paths:paths}).catch(function(){});
    }
    function paintPhotos(ref){
      var host=d.querySelector('[data-editor="'+ref+'"]'); if(!host) return;
      var box=host.querySelector('[data-ph="'+ref+'"]'); if(!box) return;
      var arr=PH[ref]||[];
      if(!arr.length){ box.innerHTML='<div style="opacity:.6;font-size:13px">مفيش صور على الإعلان ده.</div>'; return; }
      box.innerHTML=arr.map(function(u,i){
        return '<div style="width:104px">'+
          '<img src="'+esc(u)+'" alt="" style="width:104px;height:78px;object-fit:cover;border-radius:8px;display:block;'+(i===0?'outline:2px solid #E9C565':'')+'">'+
          '<div style="font-size:11px;text-align:center;margin-top:2px;color:'+(i===0?'#E9C565':'transparent')+'">الغلاف</div>'+
          '<div style="display:flex;gap:3px;margin-top:2px;justify-content:center">'+
            '<button type="button" data-phmv="'+i+'" data-phref="'+esc(ref)+'" data-dir="-1" style="width:auto;padding:2px 6px;font-size:11px;border-radius:6px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit;cursor:pointer">قبل</button>'+
            '<button type="button" data-phmv="'+i+'" data-phref="'+esc(ref)+'" data-dir="1" style="width:auto;padding:2px 6px;font-size:11px;border-radius:6px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit;cursor:pointer">بعد</button>'+
            (i===0?'':'<button type="button" data-phcover="'+i+'" data-phref="'+esc(ref)+'" style="width:auto;padding:2px 6px;font-size:11px;border-radius:6px;border:1px solid rgba(233,197,101,.6);background:transparent;color:#E9C565;cursor:pointer">★</button>')+
            '<button type="button" data-phdel="'+i+'" data-phref="'+esc(ref)+'" style="width:auto;padding:2px 6px;font-size:11px;border-radius:6px;border:1px solid rgba(226,114,107,.6);background:transparent;color:#e2726b;cursor:pointer">✕</button>'+
          '</div></div>';
      }).join('');
    }
    function pill(st){ return '<span class="opsPill'+(st==='approved'?' ok':st==='rejected'?' no':' wait')+'">'+esc(STL[st]||st||'')+'</span>'; }
    function num2(v){ return v==null||v===''?null:Number(v); }
    function loadAll(){
      var box=d.querySelector('#opsAll');
      rpc('admin_listings',{p_pass:pass}).then(function(rows){
        if(!Array.isArray(rows)||!rows.length){ box.innerHTML='<div class="opsCard">مفيش إعلانات لسه.</div>'; return; }
        box.innerHTML=rows.map(function(r){
          return '<div class="opsCard" data-all="'+esc(r.ref)+'" style="margin-top:10px">'+
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'+
              '<b dir="ltr">'+esc(r.ref||'')+'</b>'+pill(r.status)+'</div>'+
            '<div style="opacity:.85;font-size:14px;margin-top:6px">'+esc((r.type||'')+' · '+(r.size==null?'':r.size+' م')+' · '+(r.city||r.gov||''))+
              (r.price!=null?' · '+Number(r.price).toLocaleString('en-US')+' جنيه':'')+
              (r.photos_count?' · '+arPhotoCount(r.photos_count):'')+'</div>'+
            '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">'+
              '<button class="opsBtn" data-edit="'+esc(r.ref)+'">تعديل</button>'+
              (r.status!=='approved'?'<button class="opsBtn" data-pub="'+esc(r.ref)+'">انشر</button>':'')+
              '<button class="opsBtn" data-del="'+esc(r.ref)+'" style="color:#e2726b">حذف</button>'+
            '</div>'+
            '<div data-editor="'+esc(r.ref)+'"></div>'+
            '<div class="opsMsg" data-allmsg></div></div>';
        }).join('');
      }).catch(function(){ box.innerHTML='<div class="opsCard" style="color:#e2726b">مش قادرين نجيب الإعلانات.</div>'; });
    }
    function openEditor(ref){
      var host=d.querySelector('[data-editor="'+ref+'"]'); if(!host) return;
      if(host.getAttribute('data-open')==='1'){ host.innerHTML=''; host.removeAttribute('data-open'); return; }
      host.setAttribute('data-open','1'); host.innerHTML='<div style="opacity:.7;margin-top:10px">بنحمّل بيانات الإعلان...</div>';
      rpc('admin_listing_get',{p_pass:pass,p_ref:ref}).then(function(j){
        if(!j||j.ok!==true||!j.listing){ host.innerHTML='<div style="color:#e2726b;margin-top:10px">مش لاقيين الإعلان.</div>'; return; }
        var L2=j.listing;
        function f(k,lab,type){ return '<label style="display:block;margin-top:8px;font-size:13px;opacity:.85">'+lab+
          '<input data-f="'+k+'" type="'+(type||'text')+'" value="'+esc(L2[k]==null?'':L2[k])+'" style="width:100%;margin-top:4px;padding:9px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:inherit"></label>'; }
        host.innerHTML='<div style="margin-top:10px;padding:12px;border-radius:12px;background:rgba(255,255,255,.04)">'+
          f('type','النوع')+f('size','المساحة','number')+f('price','السعر','number')+
          f('gov','المحافظة')+f('city','المدينة')+f('place','المنطقة والشارع')+
          f('rooms','الغرف','number')+f('baths','الحمامات','number')+f('floor','الدور','number')+
          f('finish','التشطيب')+f('payment_type','طريقة الدفع (cash/installment)')+
          f('min_down_payment','أقل مقدم','number')+f('months','عدد الشهور','number')+
          f('contact','رقم التواصل')+f('details','تفاصيل')+
          '<label style="display:block;margin-top:8px;font-size:13px;opacity:.85">الحالة<select data-f="status" style="width:100%;margin-top:4px;padding:9px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:inherit">'+
            ['pending','approved','rejected'].map(function(v){return '<option value="'+v+'"'+(L2.status===v?' selected':'')+'>'+(STL[v]||v)+'</option>';}).join('')+'</select></label>'+
          '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px"><input data-f="featured" type="checkbox"'+(L2.featured?' checked':'')+'> مميز</label>'+
          '<label style="display:flex;gap:8px;align-items:center;margin-top:6px;font-size:14px"><input data-f="verified" type="checkbox"'+(L2.verified?' checked':'')+'> موثّق</label>'+
          '<div style="font-size:12px;opacity:.6;margin:4px 0 0;line-height:1.7">علّم «موثّق» بعد ما تكلم الرقم وتتأكد إنه صاحب الوحدة. الشارة وسطر «اتأكدنا من رقم المعلن» بيظهروا للمشتري على الكارت وصفحة الوحدة.</div>'+
          '<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.12)">'+
            '<div style="font-size:13px;opacity:.85">الصور — الأولى هي الغلاف</div>'+
            '<div data-ph="'+esc(ref)+'" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px"></div>'+
            '<div style="display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap"><button class="opsBtn" data-phSave="'+esc(ref)+'" style="width:auto;padding:8px 14px">حفظ الصور</button>'+
            '<span data-phMsg="'+esc(ref)+'" class="opsMsg" style="margin:0"></span></div>'+
          '</div>'+
          '<div style="display:flex;gap:8px;margin-top:12px"><button class="opsBtn" data-save="'+esc(ref)+'">حفظ</button>'+
          '<button class="opsBtn" data-cancel="'+esc(ref)+'">إلغاء</button></div>'+
          '<div class="opsMsg" data-editmsg></div></div>';
        PH[ref]=(L2.photos||[]).slice(); PH0[ref]=(L2.photos||[]).slice();
        paintPhotos(ref);
      }).catch(function(){ host.innerHTML='<div style="color:#e2726b;margin-top:10px">مش قادرين نحمّل الإعلان.</div>'; });
    }
    /* a confirmation that lives outside the lists: the lists redraw on a timer, and a
       "click again" flag on the button was wiped by the redraw before the owner could
       press it a second time. this bar stays until it is answered. */
    var PEND=null;
    function paintConfirm(){
      var c=d.querySelector('#opsConfirm'); if(!c) return;
      if(!PEND){ c.innerHTML=''; return; }
      var what=PEND.action==='delete'?'تحذف':'ترفض';
      c.innerHTML='<div class="opsCard" style="border:1px solid #e2726b;background:rgba(226,114,107,.08)">'+
        '<b>متأكد إنك عايز '+what+' الإعلان <span dir="ltr">'+esc(PEND.ref)+'</span>؟</b>'+
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">'+
          '<button class="opsBtn" data-pendgo="1" style="width:auto;padding:8px 16px;background:#e2726b;color:#fff">'+what+'</button>'+
          '<button class="opsBtn" data-pendcancel="1" style="width:auto;padding:8px 16px">إلغاء</button>'+
        '</div></div>';
    }
    function doDelete(ref1){
      var card=d.querySelector('[data-all="'+ref1+'"]')||d.querySelector('[data-ref="'+ref1+'"]');
      var m1=card?card.querySelector('[data-allmsg], [data-msg]'):null;
      var say=function(txt,cls){ if(m1){ m1.className='opsMsg '+(cls||''); m1.style.color=cls==='err'?'':'#7ddcaa'; m1.textContent=txt; } };
      say('بنحذف...');
      Promise.resolve()
        .then(function(){ return rpc('admin_listing_get',{p_pass:pass,p_ref:ref1}).catch(function(){ return null; }); })
        .then(function(g){
          var jj=(g&&g.ok&&g.listing)?g.listing:null;
          var src=(jj&&Array.isArray(jj.photos)&&jj.photos.length)?jj.photos:(PH[ref1]||[]);
          return src.map(storagePath).filter(Boolean);
        })
        .then(function(paths){
          rpc('admin_listing_delete',{p_pass:pass,p_ref:ref1}).then(function(j){
            if(!j||j.ok!==true){ say('مش اتحذف. جرّب تاني.','err'); toast('مش اتحذف',false); return; }
            tryDeletePhotos(paths).then(function(done){
              var left=paths.filter(function(x){ return done.indexOf(x)===-1; });
              logOrphans(left);
              say('اتحذف'); toast('اتحذف');
              loadAll(); load(); loadOrphans(); if(window.refreshListings) window.refreshListings();
            });
          }).catch(function(){ say('مش اتحذف، جرّب تاني.','err'); toast('مش اتحذف',false); });
        });
    }
    function doReject(ref1){
      var card=d.querySelector('[data-ref="'+ref1+'"]')||d.querySelector('[data-all="'+ref1+'"]');
      var m1=card?card.querySelector('[data-msg], [data-allmsg]'):null;
      var say=function(txt,cls){ if(m1){ m1.className='opsMsg '+(cls||''); m1.style.color=cls==='err'?'':'#7ddcaa'; m1.textContent=txt; } };
      say('بنرفض...');
      rpc('admin_publish',{p_pass:pass,p_ref:ref1,p_action:'reject'}).then(function(j){
        if(j&&j.ok===false) throw new Error(j.error||'no');
        say('اترفض'); toast('اترفض');
        load(); loadAll(); if(window.refreshListings) window.refreshListings();
      }).catch(function(){ say('مش زابط، جرّب تاني.','err'); toast('مش اترفض',false); });
    }
    d.addEventListener('click',function(e){
      touchOwner();
      var pgo=e.target.closest('[data-pendgo]');
      if(pgo){ var pp=PEND; PEND=null; paintConfirm(); if(pp){ if(pp.action==='delete') doDelete(pp.ref); else doReject(pp.ref); } return; }
      var pca=e.target.closest('[data-pendcancel]');
      if(pca){ PEND=null; paintConfirm(); toast('اتلغى'); return; }
      if(e.target.id==='adminLogout'){ logoutOwner(); gateErr='تم تسجيل الخروج.'; adminPage(); return; }
      if(e.target.id==='adminExport'){
        var eb=e.target; eb.disabled=true; eb.textContent='بنجهّز...';
        rpc('owner_messages',{p_pass:pass}).then(function(rows){
          eb.disabled=false; eb.textContent='تصدير الليدز CSV';
          if(Array.isArray(rows)&&rows.length){ leadsCSV(rows); }
          else { toast('مفيش ليدز لسه — مفيش حاجة تتصدّر',false); eb.textContent='مفيش ليدز لسه'; setTimeout(function(){ try{eb.textContent='تصدير الليدز CSV';}catch(x){} },2500); }
        }).catch(function(){ eb.disabled=false; eb.textContent='تصدير الليدز CSV'; toast('مش قادرين نجيب الليدز دلوقتي',false); });
        return;
      }
      var ed=e.target.closest('[data-edit]');
      if(ed){ openEditor(ed.getAttribute('data-edit')); return; }
      var cn=e.target.closest('[data-cancel]');
      if(cn){ var h0=d.querySelector('[data-editor="'+cn.getAttribute('data-cancel')+'"]'); if(h0){h0.innerHTML='';h0.removeAttribute('data-open');} return; }
      var sv=e.target.closest('[data-save]');
      if(sv){
        var ref0=sv.getAttribute('data-save'), host0=d.querySelector('[data-editor="'+ref0+'"]'), m0=host0.querySelector('[data-editmsg]');
        var obj={}; host0.querySelectorAll('[data-f]').forEach(function(i){
          var k=i.getAttribute('data-f');
          if(i.type==='checkbox') obj[k]=i.checked;
          else if(i.type==='number') obj[k]=num2(i.value);
          else obj[k]=i.value;
        });
        sv.disabled=true; m0.className='opsMsg'; m0.textContent='بنحفظ...';
        rpc('admin_listing_update',{p_pass:pass,p_ref:ref0,p:obj}).then(function(j){
          if(!j||j.ok!==true){ sv.disabled=false; m0.className='opsMsg err'; m0.textContent='مش اتحفظ.'; return; }
          m0.style.color='#7ddcaa'; m0.textContent='اتحفظ';
          toast('اتحفظ');
          setTimeout(function(){ host0.innerHTML=''; host0.removeAttribute('data-open'); loadAll(); load(); },1400);
        }).catch(function(){ sv.disabled=false; m0.className='opsMsg err'; m0.textContent='مش اتحفظ، جرّب تاني.'; });
        return;
      }
      var dl=e.target.closest('[data-del]');
      if(dl){
        PEND={ref:dl.getAttribute('data-del'),action:'delete'};
        paintConfirm();
        toast('تحتاج تأكيد — اضغط «احذف» فوق',false);
        try{ d.querySelector('#opsConfirm').scrollIntoView({behavior:'smooth',block:'center'}); }catch(e2){}
        return;
      }
      var pm=e.target.closest('[data-phmv]');
      if(pm){ var rp=pm.getAttribute('data-phref'), ip=Number(pm.getAttribute('data-phmv')), dir=Number(pm.getAttribute('data-dir'));
        var ap=PH[rp]||[]; var jp=ip+dir; if(jp<0||jp>=ap.length) return;
        var tp=ap[ip]; ap[ip]=ap[jp]; ap[jp]=tp; paintPhotos(rp); return; }
      var pc=e.target.closest('[data-phcover]');
      if(pc){ var rc=pc.getAttribute('data-phref'), ic=Number(pc.getAttribute('data-phcover'));
        var bc=PH[rc]||[]; if(ic>0){ var xc=bc.splice(ic,1)[0]; bc.unshift(xc); paintPhotos(rc); } return; }
      var pd=e.target.closest('[data-phdel]');
      if(pd){ var rd=pd.getAttribute('data-phref'), idp=Number(pd.getAttribute('data-phdel'));
        if(!confirm('تشيل الصورة دي من الإعلان؟')) return;
        var cd=PH[rd]||[]; cd.splice(idp,1); paintPhotos(rd); return; }
      var psv=e.target.closest('[data-phSave]');
      if(psv){
        var rs=psv.getAttribute('data-phSave'), msgS=d.querySelector('[data-phMsg="'+rs+'"]');
        var now=PH[rs]||[], before=PH0[rs]||[];
        var removed=before.filter(function(u){ return now.indexOf(u)===-1; });
        psv.disabled=true; if(msgS){msgS.style.color='';msgS.textContent='بنحفظ...'}
        rpc('admin_listing_photos',{p_pass:pass,p_ref:rs,p_photos:now}).then(function(j){
          if(!j||j.ok!==true){ psv.disabled=false; if(msgS){msgS.style.color='#e2726b';msgS.textContent='مش اتحفظ.'} return; }
          PH0[rs]=now.slice();
          var paths=removed.map(storagePath).filter(Boolean);
          tryDeletePhotos(paths).then(function(done){
            var left=paths.filter(function(x){ return done.indexOf(x)===-1; });
            logOrphans(left);
            psv.disabled=false;
            if(msgS){ msgS.style.color='#7ddcaa'; msgS.textContent='اتحفظ'+(left.length?' · '+arPhotoCount(left.length)+' محتاجة تنضيف من لوحة سوبابيز':''); }
            toast('اتحفظ');
            loadOrphans();
          });
        }).catch(function(){ psv.disabled=false; if(msgS){msgS.style.color='#e2726b';msgS.textContent='مش اتحفظ، جرّب تاني.'} });
        return;
      }
      /* publishing is one click: the old two-step asked for a second click that looked
         like nothing had happened, so the owner could press it and never see a change */
      var pb=e.target.closest('[data-pub]');
      if(pb){
        if(pb.disabled) return;
        var ref2=pb.getAttribute('data-pub');
        var m2=pb.closest('.opsCard').querySelector('[data-allmsg]');
        var oldLab=pb.textContent;
        pb.disabled=true; pb.textContent='بننشر...';
        m2.className='opsMsg'; m2.style.color=''; m2.textContent='بننشر الإعلان...';
        rpc('admin_publish',{p_pass:pass,p_ref:ref2,p_action:'publish'}).then(function(j){
          if(j&&j.ok===false) throw new Error(j.error||'no');
          m2.style.color='#7ddcaa';
          m2.innerHTML='تم النشر — <a href="#/'+esc(String(ref2).toLowerCase())+'" style="color:#E9C565;font-weight:700">شوف الإعلان</a>';
          toast('اتنشر');
          /* the row turns "منشور" right away: waiting for the next fetch left it saying "مستني" */
          try{
            var card0=pb.closest('.opsCard'), pl0=card0&&card0.querySelector('.opsPill');
            if(pl0){ pl0.className='opsPill ok'; pl0.textContent='منشور'; }
            if(pb&&pb.parentNode) pb.parentNode.removeChild(pb);
          }catch(e0){}
          load(); if(window.refreshListings) window.refreshListings();
          setTimeout(loadAll,900);
        }).catch(function(){
          pb.disabled=false; pb.textContent=oldLab;
          m2.className='opsMsg err'; m2.style.color=''; m2.textContent='مش اتنشر. جرّب تاني، ولو المشكلة كملت كلمنا.';
          toast('مش اتنشر',false);
        });
        return;
      }
      var b=e.target.closest('[data-act]'); if(!b) return;
      var box=b.closest('.opsReq'), ref=box.getAttribute('data-ref'), msg=box.querySelector('[data-msg]');
      var action=b.getAttribute('data-act');
      var go=function(){
        b.disabled=true; msg.className='opsMsg'; msg.style.color=''; msg.textContent='بننفّذ...';
        rpc('admin_publish',{p_pass:pass,p_ref:ref,p_action:action}).then(function(j){
          if(j&&j.ok===false) throw new Error(j.error||'no');
          msg.style.color='#7ddcaa';
          msg.textContent = action==='publish'?'تم النشر — الإعلان بقى ظاهر على الموقع':'تم الرفض';
          toast(action==='publish'?'اتنشر':'اترفض');
          if(window.refreshListings) window.refreshListings();
          setTimeout(function(){ load(); loadAll(); },700);
        }).catch(function(){ b.disabled=false; msg.className='opsMsg err'; msg.style.color=''; msg.textContent='مش زابط، جرّب تاني.'; });
      };
      /* publish happens on the click; rejecting keeps a confirm because it takes the listing off */
      if(action==='publish'){ go(); }
      else { PEND={ref:ref,action:'reject'}; paintConfirm(); toast('تحتاج تأكيد — اضغط «ترفض» فوق',false); }
    });
    /* the leads card and #/inbox read the same owner_messages query, so the card has to keep
       itself current instead of freezing at the moment the page was opened */
    function loadLeads(quiet){
      var box=document.getElementById('opsLeads');
      if(!box||!box.isConnected) return;
      rpc('owner_messages',{p_pass:pass}).then(function(rows){
        if(!Array.isArray(rows)){
          if(!quiet) box.innerHTML='<div class="opsCard" style="color:#e2726b">مش قادرين نقرا الليدز دلوقتي.</div>';
          return;
        }
        var LEAD={new:'جديد',called:'اتكلمنا',visited:'زار',deal:'اتفقنا',closed:'اتقفل'};
        var fresh=rows.filter(function(r){ return (r.status||'new')==='new'; }).length;
        if(!rows.length){ box.innerHTML='<div class="opsCard">مفيش ليدز لحد دلوقتي.</div>'; return; }
        var top=rows.slice(0,3).map(function(r){
          return '<div style="display:flex;gap:10px;align-items:center;margin-top:8px;font-size:14px">'+
            '<b dir="ltr">'+esc(r.phone||'')+'</b>'+
            '<span class="opsPill '+(r.topic==='callback'?'live':'wait')+'">'+esc(LEAD[r.status||'new']||r.status)+'</span>'+
            (r.ref?'<a dir="ltr" style="color:#E9C565" href="#/'+esc(String(r.ref).toLowerCase())+'">'+esc(r.ref)+'</a>':'')+
            '<span style="flex:1"></span><span style="opacity:.6;font-size:12px">'+esc(String(r.created_at||'').slice(0,10))+'</span></div>';
        }).join('');
        box.innerHTML='<div class="opsCard">'+
          '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'+
            '<b style="font-size:16px">الليدز</b>'+
            '<span class="opsPill '+(fresh?'wait':'live')+'">'+rows.length+' إجمالي · '+fresh+' جديد</span>'+
            '<span style="flex:1"></span>'+
            '<a href="#/inbox" class="opsBtn" style="display:inline-block;width:auto;padding:8px 14px;text-decoration:none">افتح صندوق الرسائل</a>'+
          '</div>'+top+'</div>';
      }).catch(function(){
        if(!quiet) box.innerHTML='<div class="opsCard" style="color:#e2726b">مش قادرين نحدّث الليدز دلوقتي. جرّب تحديث الصفحة.</div>';
      });
    }
    window.__qLeadsRefresh=function(){ loadLeads(true); };
    if(!window.__qLeadsVis){
      window.__qLeadsVis=function(){
        if(document.visibilityState==='hidden') return;
        if(!/^#\/admin/.test(location.hash)) return;
        if(window.__qLeadsRefresh) window.__qLeadsRefresh();
      };
      document.addEventListener('visibilitychange',window.__qLeadsVis);
      window.addEventListener('focus',window.__qLeadsVis);
    }
    function loadOrphans(){
      var box=d.querySelector('#opsOrphans'); if(!box) return;
      rpc('owner_orphans_list',{p_pass:pass}).then(function(rows){
        if(!Array.isArray(rows)||!rows.length){ box.innerHTML=''; return; }
        var refs={}; rows.forEach(function(r){ var k=String(r.path||'').split('/')[0]; if(k) refs[k]=(refs[k]||0)+1; });
        var keys=Object.keys(refs);
        box.innerHTML='<div class="opsCard" style="border:1px solid rgba(226,114,107,.4)">'+
          '<div style="font-weight:800;color:#e2726b">صور محتاجة تنضيف: '+arPhotoCount(rows.length)+' في '+keys.length+' مجلد</div>'+
          '<div style="opacity:.8;font-size:13px;margin-top:6px">دي صور إعلانات اتحذفت، ومش ممكن نمسحها من المتصفح (سوبابيز بيمنع الحذف بمفتاح الموقع). امسح المجلدات دي من Storage في لوحة سوبابيز:</div>'+
          '<div dir="ltr" style="margin-top:8px;font-size:13px;font-family:monospace;opacity:.9">'+keys.map(esc).join('<br>')+'</div>'+
          '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">'+
            '<button class="opsBtn" id="opsOrphansCopy" style="width:auto;padding:8px 14px">انسخ الأسماء</button>'+
            '<button class="opsBtn" id="opsOrphansClear" style="width:auto;padding:8px 14px">تم التنظيف</button>'+
          '</div>'+
          '</div>';
        var cp=box.querySelector('#opsOrphansCopy');
        if(cp) cp.onclick=function(){ try{ navigator.clipboard.writeText(keys.join('\n')); cp.textContent='اتنسخ'; }catch(e){} };
        var clr=box.querySelector('#opsOrphansClear');
        if(clr) clr.onclick=function(){ armed(clr,'متأكد؟ الصور لازم تكون اتمسحت من Storage',function(){
          clr.disabled=true; clr.textContent='بننضّف...';
          rpc('owner_orphans_clear',{p_pass:pass,p_paths:null}).then(function(j){
            if(!j||j.ok!==true){ clr.disabled=false; clr.textContent='تم التنظيف'; return; }
            loadOrphans();
          }).catch(function(){ clr.disabled=false; clr.textContent='تم التنظيف'; });
        }); };
      }).catch(function(){ box.innerHTML=''; });
    }
    load();
    loadAll();
    loadLeads();
    loadOrphans();
    if(window.__qLeadsT){ clearInterval(window.__qLeadsT); }
    window.__qLeadsT=setInterval(function(){
      var b=document.getElementById('opsLeads');
      if(!/^#\/admin/.test(location.hash)||!b||!b.isConnected){ clearInterval(window.__qLeadsT); window.__qLeadsT=null; return; }
      loadLeads(true);
    },25000);
    if(window.__qAdminT){ clearInterval(window.__qAdminT); }
    window.__qAdminT=setInterval(function(){
      if(!/^#\/admin/.test(location.hash)){ clearInterval(window.__qAdminT); window.__qAdminT=null; return; }
      if(idleLocked()){ clearInterval(window.__qAdminT); window.__qAdminT=null; logoutOwner(); gateErr='قفلت الجلسة بعد ٢٠ دقيقة بدون استخدام.'; adminPage(); }
    }, 45000);
    /* never leave a card stuck on "بنحمّل...": after 12 seconds offer a refresh */
    setTimeout(function(){
      if(!d.isConnected) return;
      var cards=d.querySelectorAll('.opsCard');
      for(var ci=0;ci<cards.length;ci++){
        if(/بنحمّل/.test(cards[ci].textContent)){
          cards[ci].innerHTML='<div style="color:#e2726b">البيانات مش وصلت.</div><button class="opsBtn" data-opsretry="1" style="margin-top:8px;width:auto;padding:8px 14px">حدّث</button>';
        }
      }
    },12000);
    d.addEventListener('click',function(e){ var rb=e.target.closest&&e.target.closest('[data-opsretry]'); if(rb){ adminPage(); } });
    }
    paintAdmin();
  }


  /* ---------- inbox: every message and callback in one place ---------- */
  var SEEN = 'qastha-inbox-seen';
  var LEAD={new:'جديد',called:'اتكلمنا',visited:'زار',deal:'اتفقنا',closed:'اتقفل'};
  var LEAD_ORDER=['new','called','visited','deal','closed'];
  var INBOX_T=null, INBOX_FILTER='all', INBOX_ROWS=null, INBOX_LAST=0, LEADDEL=null;

  function inboxPage(){
    var pass=getPass();
    if(!pass){
      var d0=mount('<h1>صندوق الرسائل</h1><p class="opsSub">الرسائل وطلبات المكالمة.</p>'+
        '<div class="opsCard"><label for="opsP">كلمة سر المالك</label><input id="opsP" type="password" autocomplete="off" inputmode="text">'+
        '<button class="opsBtn" id="opsLogin">دخول</button><div class="opsMsg" id="opsMsg"></div></div>');
      var iIn=d0.querySelector('#opsP'), iBtn=d0.querySelector('#opsLogin'), iMsg=d0.querySelector('#opsMsg');
      var iGo=function(){ loginAttempt(iIn,iBtn,iMsg,function(){ inboxPage(); }); };
      iBtn.onclick=iGo;
      iIn.addEventListener('keydown',function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); iGo(); } });
      setTimeout(function(){ try{ iIn.focus(); }catch(e){} },80);
      return;
    }
    var d=mount('<h1>صندوق الرسائل</h1><p class="opsSub">كل الرسائل وطلبات المكالمة، الأحدث الأول. <span id="opsNew"></span></p>'+
      '<div class="opsCard" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px">'+
        '<span style="font-size:13px;opacity:.75">فلتر:</span>'+
        '<span id="leadFilter" style="display:flex;gap:6px;flex-wrap:wrap"></span>'+
        '<span style="flex:1"></span>'+
        '<button class="opsBtn" id="leadExport" style="width:auto;padding:8px 14px">تصدير CSV</button>'+
        '<button class="opsBtn" id="leadPurge" style="width:auto;padding:8px 14px">مسح أرقام الاختبار</button>'+
        '<button class="opsBtn" id="leadLogout" style="width:auto;padding:8px 14px;color:#e2726b">خروج</button>'+
      '</div>'+
      '<div id="opsList"><div class="opsCard">بنحمّل...</div></div>');
    var list=d.querySelector('#opsList');
    var filterBox=d.querySelector('#leadFilter');
    var newBadge=d.querySelector('#opsNew');

    function chip(v,label,count){
      var on=INBOX_FILTER===v;
      return '<button type="button" data-lf="'+v+'" style="padding:7px 12px;border-radius:999px;border:1px solid '+(on?'#E9C565':'rgba(255,255,255,.18)')+';background:'+(on?'#E9C565':'transparent')+';color:'+(on?'#141008':'inherit')+';font-size:13px;font-weight:700;cursor:pointer">'+
        label+(count!=null?' <span style="opacity:.7">'+count+'</span>':'')+'</button>';
    }
    function paintFilter(){
      var rows=INBOX_ROWS||[];
      var html=chip('all','الكل',rows.length);
      LEAD_ORDER.forEach(function(k){ html+=chip(k,LEAD[k],rows.filter(function(r){return (r.status||'new')===k}).length); });
      filterBox.innerHTML=html;
    }
    function rowsShown(){
      var rows=INBOX_ROWS||[];
      return INBOX_FILTER==='all'?rows:rows.filter(function(r){return (r.status||'new')===INBOX_FILTER});
    }
    function paintList(){
      var rows=rowsShown();
      if(!rows.length){ list.innerHTML='<div class="opsCard">'+(INBOX_ROWS&&INBOX_ROWS.length?'مفيش رسائل بالفلتر ده.':'مفيش رسائل لحد دلوقتي.')+'</div>'; return; }
      list.innerHTML=rows.map(function(r){
        var when=''; try{ when=new Date(r.created_at).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}); }catch(e){ when=r.created_at||''; }
        var KIND={callback:'طلب مكالمة',request:'طلب على إعلان',message:'رسالة'};
        var kind=KIND[r.topic]||r.topic||'رسالة';
        var st=r.status||'new';
        var stChips=LEAD_ORDER.map(function(k){
          var on=st===k;
          return '<button type="button" data-ls="'+esc(r.id)+'" data-to="'+k+'" style="padding:6px 11px;border-radius:999px;border:1px solid '+(on?'#E9C565':'rgba(255,255,255,.16)')+';background:'+(on?'#E9C565':'transparent')+';color:'+(on?'#141008':'inherit')+';font-size:12.5px;font-weight:700;cursor:pointer">'+LEAD[k]+'</button>';
        }).join('');
        return '<div class="opsCard" style="margin-bottom:12px" data-lead="'+esc(r.id)+'">'+
          '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">'+
          '<b style="font-size:16px" dir="ltr">'+esc(r.phone||'-')+'</b>'+
          '<span class="opsPill '+(r.topic==='callback'?'live':'wait')+'">'+esc(kind)+'</span></div>'+
          (r.ref?'<div style="margin-top:6px;font-size:13px">'+'<span style="opacity:.6">كود الإعلان</span> '+
            '<a dir="ltr" style="color:#E9C565;font-weight:700" href="#/'+esc(String(r.ref).toLowerCase())+'">'+esc(r.ref)+'</a></div>':'')+
          '<div style="opacity:.85;margin-top:8px;line-height:1.9;white-space:pre-wrap">'+esc(r.message||'')+'</div>'+
          '<div style="opacity:.55;font-size:12px;margin-top:8px">'+esc(when)+(r.name?' · '+esc(r.name):'')+'</div>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">'+stChips+'</div>'+
          '<div style="margin-top:10px"><textarea data-note="'+esc(r.id)+'" rows="2" placeholder="ملاحظات (اتصل إمتى، قال إيه، المتابعة الجاية)" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:inherit;font-family:inherit;font-size:14px">'+esc(r.note||'')+'</textarea>'+
          '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="opsBtn" data-noteSave="'+esc(r.id)+'" style="width:auto;padding:8px 14px">حفظ الملاحظة</button>'+
          (String(LEADDEL)===String(r.id)
            ? '<span style="display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap">'+
                '<b style="font-size:13px">متأكد إنك تحذف الرسالة دي؟</b>'+
                '<button class="opsBtn" data-leadGo="'+esc(r.id)+'" style="width:auto;padding:8px 14px;background:#e2726b;color:#fff">احذف</button>'+
                '<button class="opsBtn" data-leadNo="1" style="width:auto;padding:8px 14px">إلغاء</button>'+
              '</span>'
            : '<button class="opsBtn" data-leadDel="'+esc(r.id)+'" style="width:auto;padding:8px 14px;color:#e2726b">حذف الليد</button>')+
          '<a class="opsBtn" style="display:inline-block;width:auto;padding:8px 16px;text-decoration:none" href="tel:'+esc((r.phone||'').replace(/[^0-9+]/g,''))+'">اتصل</a>'+
          '<span data-leadMsg="'+esc(r.id)+'" class="opsMsg" style="margin:0;align-self:center"></span></div></div>'+
          '</div>';
      }).join('');
    }
    /* the inbox polls itself, so a repaint must not eat a note the owner is still typing */
    function typingInList(){
      var a=document.activeElement;
      return !!(a&&list.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
    }
    function grabDrafts(){
      var m={};
      var ts=list.querySelectorAll('[data-note]');
      for(var i=0;i<ts.length;i++){
        var k=ts[i].getAttribute('data-note');
        var r=(INBOX_ROWS||[]).filter(function(x){ return String(x.id)===String(k); })[0];
        if(r&&ts[i].value!==(r.note||'')) m[k]=ts[i].value;
      }
      return m;
    }
    function putDrafts(m){
      Object.keys(m).forEach(function(k){
        var t=list.querySelector('[data-note="'+k+'"]');
        if(t) t.value=m[k];
      });
    }
    function load(quiet){
      rpc('owner_messages',{p_pass:pass}).then(function(rows){
        if(!Array.isArray(rows)){
          if(!quiet) list.innerHTML='<div class="opsCard">الإعداد الأخير لسه محتاج يتفعل: دالة <b dir="ltr">owner_messages</b> في Supabase. الملف <b dir="ltr">sql/owner_messages.sql</b> في الريبو، بيتشغل مرة واحدة من SQL editor.</div>';
          return;
        }
        var fresh=rows.filter(function(r){ return new Date(r.created_at).getTime()>INBOX_LAST; }).length;
        if(newBadge && fresh===0) newBadge.innerHTML='';
        if(INBOX_LAST && fresh>0){
          if(newBadge) newBadge.innerHTML='<b style="color:#E9C565">'+fresh+' جديدة</b>';
          try{ if(window.Notification&&Notification.permission==='granted'){ new Notification('قسطها — طلب جديد',{body:fresh+' رسالة/طلب جديد على قسطها'}); } }catch(e){}
        } else if(newBadge && !INBOX_LAST){
          var seen=0; try{seen=Number(localStorage.getItem(SEEN)||0)}catch(e){}
          var n0=rows.filter(function(r){ return new Date(r.created_at).getTime()>seen; }).length;
          if(n0) newBadge.innerHTML='<b style="color:#E9C565">'+n0+' جديدة</b>';
        }
        var drafts=grabDrafts();
        INBOX_ROWS=rows;
        INBOX_LAST=Date.now();
        try{ localStorage.setItem(SEEN, String(INBOX_LAST)); }catch(e){}
        paintFilter(); paintList(); putDrafts(drafts);
      }).catch(function(err){
        if(quiet) return;
        var code=String(err&&err.message||err);
        var setup=/404|does not exist|not found|42883/i.test(code);
        list.innerHTML = setup
          ? '<div class="opsCard">الإعداد الأخير لسه محتاج يتفعل: دالة <b dir="ltr">owner_messages</b> في Supabase. الملف <b dir="ltr">sql/owner_messages.sql</b> في الريبو، بيتشغل مرة واحدة من SQL editor.</div>'
          : '<div class="opsCard">مش قادرين نجيب الرسائل دلوقتي. راجع كلمة السر أو جرّب تاني.</div>';
      });
    }

    d.addEventListener('click',function(e){
      touchOwner();
      if(e.target.id==='leadLogout'){ logoutOwner(); inboxPage(); return; }
      var lf=e.target.closest&&e.target.closest('[data-lf]');
      if(lf){ INBOX_FILTER=lf.getAttribute('data-lf'); paintFilter(); paintList(); return; }
      var ls=e.target.closest&&e.target.closest('[data-ls]');
      if(ls){
        var id=ls.getAttribute('data-ls'), to=ls.getAttribute('data-to');
        rpc('owner_message_update',{p_pass:pass,p_id:id,p_status:to}).then(function(j){
          if(!j||j.ok!==true) return;
          (INBOX_ROWS||[]).forEach(function(r){ if(String(r.id)===String(id)) r.status=to; });
          paintFilter(); paintList();
        }).catch(function(){});
        return;
      }
      var ns=e.target.closest&&e.target.closest('[data-noteSave]');
      if(ns){
        var nid=ns.getAttribute('data-noteSave');
        var ta=d.querySelector('[data-note="'+nid+'"]');
        var msg=d.querySelector('[data-leadMsg="'+nid+'"]');
        ns.disabled=true; if(msg){msg.style.color='';msg.textContent='بنحفظ...'}
        rpc('owner_message_update',{p_pass:pass,p_id:nid,p_note:ta?ta.value:''}).then(function(j){
          ns.disabled=false; if(msg){msg.style.color='#7ddcaa';msg.textContent='اتحفظ'}
          (INBOX_ROWS||[]).forEach(function(r){ if(String(r.id)===String(nid)) r.note=ta?ta.value:''; });
        }).catch(function(){ ns.disabled=false; if(msg){msg.style.color='#e2726b';msg.textContent='مش اتحفظ'} });
        return;
      }
      var ld=e.target.closest&&e.target.closest('[data-leadDel]');
      if(ld){
        /* same as the listings: a confirm that survives the inbox repaint */
        LEADDEL=ld.getAttribute('data-leadDel');
        paintList();
        toast('متأكد؟ اضغط «احذف» في السطر',false);
        return;
      }
      var lg=e.target.closest&&e.target.closest('[data-leadGo]');
      if(lg){
        var lid2=lg.getAttribute('data-leadGo');
        lg.disabled=true; lg.textContent='بنحذف...';
        rpc('owner_message_delete',{p_pass:pass,p_id:lid2}).then(function(j){
          LEADDEL=null;
          if(!j||j.ok!==true){ toast('مش اتحذفت، جرّب تاني',false); paintList(); return; }
          INBOX_ROWS=(INBOX_ROWS||[]).filter(function(r){ return String(r.id)!==String(lid2); });
          toast('اتحذفت');
          paintFilter(); paintList();
        }).catch(function(){ LEADDEL=null; toast('مش اتحذفت، جرّب تاني',false); paintList(); });
        return;
      }
      var ln=e.target.closest&&e.target.closest('[data-leadNo]');
      if(ln){ LEADDEL=null; paintList(); return; }
      if(e.target.id==='leadPurge'){
        var pg=e.target;
        armed(pg,'تأكيد المسح؟',function(){
          pg.disabled=true;
          rpc('owner_messages_purge_tests',{p_pass:pass}).then(function(j){
            pg.disabled=false; pg.textContent='مسح أرقام الاختبار';
            load(false);
          }).catch(function(){ pg.disabled=false; pg.textContent='مسح أرقام الاختبار'; });
        });
        return;
      }
      if(e.target.id==='leadExport'){
        var rows=rowsShown();
        if(rows.length){ leadsCSV(rows); }
        else { toast('مفيش ليدز لسه — مفيش حاجة تتصدّر',false); }
        return;
      }
    });

    if(INBOX_T){ clearInterval(INBOX_T); }
    INBOX_T=setInterval(function(){
      if(!/^#\/inbox/.test(location.hash)) return;
      if(idleLocked()){ logoutOwner(); inboxPage(); return; }
      if(!list.isConnected||typingInList()) return;
      load(true);
    }, 45000);
    window.__qInboxRefresh=function(){
      if(!/^#\/inbox/.test(location.hash)) return;
      if(!list.isConnected||typingInList()) return;
      load(true);
    };
    if(!window.__qInboxVis){
      window.__qInboxVis=function(){
        if(document.visibilityState==='hidden') return;
        if(window.__qInboxRefresh) window.__qInboxRefresh();
      };
      document.addEventListener('visibilitychange',window.__qInboxVis);
      window.addEventListener('focus',window.__qInboxVis);
    }
    try{ if(window.Notification&&Notification.permission==='default'){ Notification.requestPermission().catch(function(){}); } }catch(e){}
    load(false);
  }

  function route(){
    var h=location.hash||'';
    if(INBOX_T && !/^#\/inbox/.test(h)){ clearInterval(INBOX_T); INBOX_T=null; }
    if(/^#\/inbox/.test(h)) inboxPage();
    else if(/^#\/status/.test(h)) statusPage();
    else if(/^#\/admin/.test(h)) adminPage();
    else unmount();
  }
  window.opsRoute=route;
  window.addEventListener('hashchange',route);
  if(document.readyState!=='loading') route(); else document.addEventListener('DOMContentLoaded',route);
})();
/* floor-plan room tap + scroll reveals */
(function(){
  document.addEventListener("click",function(e){
    var r=e.target.closest && e.target.closest(".fplan .rm"); if(!r) return;
    var box=r.closest(".fplan");
    box.querySelectorAll(".rm.on").forEach(function(x){x.classList.remove("on")});
    r.classList.add("on");
    var cap=r.closest(".fplan-wrap").querySelector(".fplan-cap");
    if(cap){cap.textContent=r.dataset.n;cap.classList.add("on")}
  },true);
  function reveal(){
    var els=[].slice.call(document.querySelectorAll("section, .panel, .pcard, .fs-card, .govcard"));
    els.forEach(function(el){
      var t=el.getBoundingClientRect().top;
      if(el.classList.contains("rvi")){
        if(!el.classList.contains("rvi-in") && t < window.innerHeight*0.95) el.classList.add("rvi-in");
        return;
      }
      if(t < window.innerHeight*1.25){ return; }
      el.classList.add("rvi");
      io.observe(el);
    });
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("rvi-in"); io.unobserve(en.target);} });
  },{rootMargin:"0px 0px -8% 0px",threshold:.05});
  function foldFilters(){
    var p=document.querySelector(".filters"); if(!p) return;
    var mobile=window.matchMedia("(max-width:760px)").matches;
    p.classList.toggle("fold", mobile && !window.__fOpen);
  }
  document.addEventListener("click",function(e){
    var b=e.target.closest && e.target.closest("#fToggle"); if(!b) return;
    window.__fOpen=!window.__fOpen; foldFilters();
  },true);
  var t; function kick(){clearTimeout(t);t=setTimeout(function(){reveal();foldFilters();},120)}
  window.addEventListener("hashchange",kick);
  document.addEventListener("DOMContentLoaded",kick);
  setInterval(kick,1200);
})();
