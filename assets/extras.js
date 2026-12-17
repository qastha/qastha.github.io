window.__qasBuild = '20261215095000';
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
      rpc("admin_hits",{p_pass:i.value,p_days:14}).then(function(rows){try{localStorage.setItem("qastha-noc","1")}catch(e){}show(rows)}).catch(function(){m.textContent=L("كلمة السر غلط أو حاول بعد شوية","Wrong passphrase, or try again later")})};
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
  var K='qastha-owner-pass';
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
    var d=document.createElement('div'); d.id='opsRoot'; d.className='ops';
    d.innerHTML=opsHeader()+'<div class="opsInner"><a class="opsBack" href="#/">'+L("→ رجوع للموقع","← Back to the site")+'</a>'+html+'</div>'+opsFooter();
    try{ var hh=(d.querySelector('h1')||{}).textContent||''; if(hh) document.title=hh.trim()+' | '+L('قسطها','Qastha'); }catch(e){}
    try{ var lg=(typeof lang!=='undefined'?lang:'ar'); document.documentElement.lang=lg; document.documentElement.dir=(lg==='en'?'ltr':'rtl'); }catch(e){}
    document.body.appendChild(d);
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
      '<p class="opsSub">'+L("اكتب الرقم المرجعي اللي وصلك بعد إرسال العقار (زي QS-12345) أو رقم الموبايل اللي سجلت بيه.","Type the reference number you got after sending the property (like QS-12345) or the mobile number you registered with.")+'</p>'+
      '<div class="opsCard"><label>'+L("الرقم المرجعي أو رقم الموبايل","Reference number or mobile number")+'</label>'+
      '<input id="opsQ" placeholder="QS-12345" autocomplete="off" value="'+esc((function(){try{return localStorage.getItem("qastha-ref")||""}catch(e){return ""}})())+'">'+
      '<button class="opsBtn" id="opsGo">'+L("اعرف الحالة","Check status")+'</button><div class="opsMsg" id="opsMsg"></div></div>'+
      '<div id="opsOut"></div>');
    if(window.QV&&QV.preview){
      var hint=document.createElement('p'); hint.className='opsSub opsHint';
      hint.innerHTML='للتجربة في المعاينة: اكتب <b dir="ltr">QS-12345</b> (قيد المراجعة) أو <b dir="ltr">QS-12300</b> (منشور).';
      var outEl=d.querySelector('#opsOut');
      if(outEl&&outEl.parentNode){ outEl.parentNode.insertBefore(hint,outEl); } else { d.appendChild(hint); }
    }
    d.querySelector('#opsGo').onclick=function(){
      var v=d.querySelector('#opsQ').value.trim(), m=d.querySelector('#opsMsg'), out=d.querySelector('#opsOut');
      m.className='opsMsg'; m.textContent=''; out.innerHTML='';
      if(!v){ m.className='opsMsg err'; m.textContent=L('اكتب الرقم المرجعي أو رقم الموبايل.','Type the reference number or mobile number.'); return; }
      if(window.QV&&QV.demoStatusLookup){ var dm=QV.demoStatusLookup(v); if(dm){ out.innerHTML=dm; return; } }
      var b=d.querySelector('#opsGo'); b.disabled=true; b.textContent=L('بنشوف...','Checking...');
      rpc('status_lookup',{p_query:v}).then(function(rows){
        b.disabled=false; b.textContent=L('اعرف الحالة','Check status');
        var r=Array.isArray(rows)?rows[0]:rows;
        if(!r){ m.className='opsMsg err'; m.textContent=L('مفيش إعلان بالرقم ده. راجع الرقم أو كلمنا.','No listing matches that number. Check it or contact us.'); return; }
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
      }).catch(function(){ b.disabled=false; b.textContent=L('اعرف الحالة','Check status');
        m.className='opsMsg err'; m.textContent=L('مش قادرين نجيب الحالة دلوقتي. جرّب تاني.','We cannot fetch the status right now. Try again.'); });
    };
  }

  var gateErr='';
  function adminPage(){
    var pass=''; try{pass=localStorage.getItem(K)||''}catch(e){}
    if(!pass){
      var d0=mount('<h1>لوحة المالك</h1><p class="opsSub">الإعلانات المستنية تأكيدك.</p>'+
        '<div class="opsCard"><label>كلمة سر المالك</label><input id="opsP" type="password" autocomplete="off">'+
        '<button class="opsBtn" id="opsLogin">دخول</button>'+
        (gateErr?'<div class="opsMsg err">'+esc(gateErr)+'</div>':'<div class="opsMsg" id="opsMsg"></div>')+
        '</div>');
      gateErr='';
      d0.querySelector('#opsLogin').onclick=function(){
        var v=d0.querySelector('#opsP').value; if(!v) return;
        try{localStorage.setItem(K,v)}catch(e){}
        adminPage();
      };
      return;
    }
    var d=mount('<h1>لوحة المالك</h1><p class="opsSub">الإعلانات المستنية. مفيش حاجة بتتنشر غير لما تضغط «انشر». · <a href="#/inbox" style="color:#E9C565;font-weight:700">صندوق الرسائل</a></p>'+
      '<div id="opsList"><div class="opsCard">بنحمّل...</div></div>'+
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
        if(!Array.isArray(rows)||!rows.length){ list.innerHTML='<div class="opsCard">مفيش طلبات مستنية دلوقتي.</div>'; return; }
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
              (r.photos_count?' · '+r.photos_count+' صورة':'')+'</div>'+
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
          '<div style="display:flex;gap:8px;margin-top:12px"><button class="opsBtn" data-save="'+esc(ref)+'">حفظ</button>'+
          '<button class="opsBtn" data-cancel="'+esc(ref)+'">إلغاء</button></div>'+
          '<div class="opsMsg" data-editmsg></div></div>';
      }).catch(function(){ host.innerHTML='<div style="color:#e2726b;margin-top:10px">مش قادرين نحمّل الإعلان.</div>'; });
    }
    d.addEventListener('click',function(e){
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
          setTimeout(function(){ host0.innerHTML=''; host0.removeAttribute('data-open'); loadAll(); load(); },600);
        }).catch(function(){ sv.disabled=false; m0.className='opsMsg err'; m0.textContent='مش اتحفظ، جرّب تاني.'; });
        return;
      }
      var dl=e.target.closest('[data-del]');
      if(dl){
        var ref1=dl.getAttribute('data-del');
        if(!confirm('تحذف الإعلان '+ref1+' نهائي؟ مش هينفع نرجّعه.')) return;
        var m1=dl.closest('.opsCard').querySelector('[data-allmsg]');
        dl.disabled=true; m1.className='opsMsg'; m1.textContent='بنحذف...';
        rpc('admin_listing_delete',{p_pass:pass,p_ref:ref1}).then(function(j){
          if(!j||j.ok!==true){ dl.disabled=false; m1.className='opsMsg err'; m1.textContent='مش اتحذف.'; return; }
          m1.style.color='#7ddcaa'; m1.textContent='اتحذف'; loadAll(); load();
        }).catch(function(){ dl.disabled=false; m1.className='opsMsg err'; m1.textContent='مش اتحذف، جرّب تاني.'; });
        return;
      }
      var pb=e.target.closest('[data-pub]');
      if(pb){
        var ref2=pb.getAttribute('data-pub');
        if(!confirm('تنشر '+ref2+' على الموقع دلوقتي؟')) return;
        var m2=pb.closest('.opsCard').querySelector('[data-allmsg]');
        pb.disabled=true; m2.className='opsMsg'; m2.textContent='بننشر...';
        rpc('admin_publish',{p_pass:pass,p_ref:ref2,p_action:'publish'}).then(function(){ m2.style.color='#7ddcaa'; m2.textContent='تم النشر'; loadAll(); load(); })
          .catch(function(){ pb.disabled=false; m2.className='opsMsg err'; m2.textContent='مش زابط، جرّب تاني.'; });
        return;
      }
      var b=e.target.closest('[data-act]'); if(!b) return;
      var box=b.closest('.opsReq'), ref=box.getAttribute('data-ref'), msg=box.querySelector('[data-msg]');
      var action=b.getAttribute('data-act');
      if(action==='publish' && !confirm('متأكد إن التحويل وصل لحسابك؟ الإعلان هيظهر على الموقع فورًا.')) return;
      if(action==='reject' && !confirm('ترفض الطلب '+ref+'؟')) return;
      b.disabled=true; msg.className='opsMsg'; msg.textContent='بننفّذ...';
      rpc('admin_publish',{p_pass:pass,p_ref:ref,p_action:action}).then(function(){
        msg.style.color='#7ddcaa'; msg.textContent = action==='publish'?'تم النشر':'تم الرفض';
        setTimeout(load,700);
      }).catch(function(){ b.disabled=false; msg.className='opsMsg err'; msg.textContent='مش زابط، جرّب تاني.'; });
    });
    load();
    loadAll();
  }


  /* ---------- inbox: every message and callback in one place ---------- */
  var SEEN = 'qastha-inbox-seen';
  function inboxPage(){
    var pass=''; try{pass=localStorage.getItem(K)||''}catch(e){}
    if(!pass){
      var d0=mount('<h1>صندوق الرسائل</h1><p class="opsSub">الرسائل وطلبات المكالمة.</p>'+
        '<div class="opsCard"><label>كلمة سر المالك</label><input id="opsP" type="password" autocomplete="off">'+
        '<button class="opsBtn" id="opsLogin">دخول</button><div class="opsMsg" id="opsMsg"></div></div>');
      d0.querySelector('#opsLogin').onclick=function(){
        var v=d0.querySelector('#opsP').value; if(!v) return;
        try{localStorage.setItem(K,v)}catch(e){}
        inboxPage();
      };
      return;
    }
    var d=mount('<h1>صندوق الرسائل</h1><p class="opsSub">كل الرسائل وطلبات المكالمة، الأحدث الأول. <span id="opsNew"></span></p>'+
      '<div id="opsList"><div class="opsCard">بنحمّل...</div></div>');
    var list=d.querySelector('#opsList');
    rpc('owner_messages',{p_pass:pass}).then(function(rows){
      if(!Array.isArray(rows)){
        list.innerHTML='<div class="opsCard">الإعداد الأخير لسه محتاج يتفعل: دالة owner_messages في Supabase (الملف sql/owner_messages.sql في الريبو).</div>';
        return;
      }
      if(!rows.length){ list.innerHTML='<div class="opsCard">مفيش رسائل لحد دلوقتي.</div>'; return; }
      var seen=0; try{seen=Number(localStorage.getItem(SEEN)||0)}catch(e){}
      var fresh=rows.filter(function(r){ return new Date(r.created_at).getTime()>seen; }).length;
      var nb=d.querySelector('#opsNew');
      if(nb) nb.innerHTML = fresh ? '<b style="color:#E9C565">'+fresh+' جديدة</b>' : '';
      list.innerHTML=rows.map(function(r){
        var when=''; try{ when=new Date(r.created_at).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}); }catch(e){ when=r.created_at||''; }
        var KIND={callback:'طلب مكالمة',request:'طلب على إعلان',message:'رسالة'};
        var kind=KIND[r.topic]||r.topic||'رسالة';
        return '<div class="opsCard" style="margin-bottom:12px">'+
          '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">'+
          '<b style="font-size:16px" dir="ltr">'+esc(r.phone||'-')+'</b>'+
          '<span class="opsPill '+(r.topic==='callback'?'live':'wait')+'">'+esc(kind)+'</span></div>'+
          (r.ref?'<div style="margin-top:6px;font-size:13px">'+'<span style="opacity:.6">كود الإعلان</span> '+'<a dir="ltr" style="color:#E9C565;font-weight:700" href="#/'+esc(String(r.ref).toLowerCase())+'">'+esc(r.ref)+'</a></div>':'')+
          '<div style="opacity:.85;margin-top:8px;line-height:1.9;white-space:pre-wrap">'+esc(r.message||'')+'</div>'+
          '<div style="opacity:.55;font-size:12px;margin-top:8px">'+esc(when)+(r.name?' · '+esc(r.name):'')+'</div>'+
          '<div style="margin-top:10px"><a class="opsBtn" style="display:inline-block;width:auto;padding:9px 16px;text-decoration:none" href="tel:'+esc((r.phone||'').replace(/[^0-9+]/g,''))+'">اتصل</a></div>'+
          '</div>';
      }).join('');
      try{ localStorage.setItem(SEEN, String(Date.now())); }catch(e){}
    }).catch(function(err){
      var code=String(err&&err.message||err);
      var setup=/404|does not exist|not found|42883/i.test(code);
      list.innerHTML = setup
        ? '<div class="opsCard">الإعداد الأخير لسه محتاج يتفعل: دالة <b dir="ltr">owner_messages</b> في Supabase. الملف <b dir="ltr">sql/owner_messages.sql</b> في الريبو، بيتشغل مرة واحدة من SQL editor.</div>'
        : '<div class="opsCard">مش قادرين نجيب الرسائل دلوقتي. راجع كلمة السر أو جرّب تاني.</div>';
    });
  }

  function route(){
    var h=location.hash||'';
    if(/^#\/inbox/.test(h)) inboxPage();
    else if(/^#\/status/.test(h)) statusPage();
    else if(/^#\/admin/.test(h)) adminPage();
    else unmount();
  }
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
      if(t < window.innerHeight*0.92){ return; }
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
