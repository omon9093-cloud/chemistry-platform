/* stats.js — عدّاد زوار حقيقي عبر Supabase (دوال RPC فقط). لا بيانات شخصية: معرّف عشوائي مجهول.
   الإعدادات في config/platform.json ← stats. إن لم تُضبط url/anonKey لا يُرسل أي طلب وتظهر شرطات بدل الأرقام. */
(function(){
'use strict';
const C=window.Chem;
const VID_KEY='chemplat.vid', SEEN_KEY='chemplat.vseen';   // مفاتيح مستقلة: «إعادة ضبط التقدّم» لا تُنشئ زائراً جديداً
const S=C.stats={ state:{total:null,today:null}, timer:null };
const cfg=()=>Object.assign({enabled:false,url:'',anonKey:'',refreshSeconds:60,recordLocal:false},(C.cfg&&C.cfg.stats)||{});
const ready=()=>{ const c=cfg(); return !!(c.enabled&&/^https:\/\/[a-z0-9.-]+$/i.test((c.url||'').replace(/\/+$/,''))&&c.anonKey); };
const isLocal=()=>location.protocol==='file:'||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
const isBot=()=>navigator.webdriver===true||/bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent||'');
const uuid=()=>{ try{ if(crypto.randomUUID) return crypto.randomUUID(); }catch(_){}
  const b=new Uint8Array(16); (crypto.getRandomValues?crypto.getRandomValues(b):b.forEach((_,i)=>b[i]=Math.random()*256)); b[6]=b[6]&15|64; b[8]=b[8]&63|128;
  const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join(''); return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`; };
function vid(){ try{ let v=localStorage.getItem(VID_KEY); if(!/^[0-9a-f-]{36}$/.test(v||'')){ v=uuid(); localStorage.setItem(VID_KEY,v); } return v; }catch(_){ return null; } }
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
function seen(){ try{ const o=JSON.parse(localStorage.getItem(SEEN_KEY)||'{}'); return o.d===today()?o:{d:today(),s:[]}; }catch(_){ return {d:today(),s:[]}; } }
async function rpc(fn,body){
  const c=cfg(), ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),8000);
  try{ const r=await fetch(c.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',signal:ctl.signal,keepalive:true,headers:Object.assign({'Content-Type':'application/json',apikey:c.anonKey},/^eyJ/.test(c.anonKey)?{Authorization:'Bearer '+c.anonKey}:{}),body:JSON.stringify(body||{})});
    if(!r.ok) throw new Error('HTTP '+r.status); return await r.json(); } finally{ clearTimeout(t); } }

/* تحويل مسار الصفحة إلى اسم قسم (مرحلة/مادة/فصل) — يعمل تلقائياً لأي مرحلة أو فصل مستقبلي */
S.section=function(hash){
  const p=(hash||'').replace(/^#\/?/,'').split('/').filter(Boolean).map(x=>x.toLowerCase());
  if(!p.length) return 'home';
  if(['search','favs','stats','settings','about'].includes(p[0])) return 'general';
  return p.slice(0,3).filter(x=>/^[a-z0-9_-]{1,24}$/.test(x)).join('/')||'general';
};
/* تسجيل الزيارة: مرة واحدة لكل قسم يومياً من هذا المتصفح، ولا يُسجَّل الزحّافات ولا الاختبار المحلي */
S.track=async function(hash){
  if(!ready()||isBot()||(isLocal()&&!cfg().recordLocal)) return;
  const sec=S.section(hash), id=vid(); if(!id) return;
  const sn=seen(); if(sn.s.includes(sec)) return;
  try{ const ok=await rpc('record_visit',{p_visitor:id,p_section:sec});
    if(ok!==false){ sn.s.push(sec); localStorage.setItem(SEEN_KEY,JSON.stringify(sn)); }
    S.refresh(); }catch(_){}
};
S.refresh=async function(){
  if(!ready()) return;
  try{ const r=await rpc('get_stats',{}); if(r&&typeof r.total==='number'){ S.state.total=r.total; S.state.today=r.today|0; S.paint(); } }catch(_){}
};
const fmt=n=>n==null?'—':Number(n).toLocaleString('en');
S.paint=function(){ document.querySelectorAll('[data-stat]').forEach(e=>{ const v=S.state[e.dataset.stat]; e.textContent=fmt(v); e.closest('.sf-stat')?.classList.toggle('live',v!=null); }); };
S.html=function(){
  const L=(cfg().label)||{}; 
  return `<div class="sf-stats" aria-label="إحصائيات الزوار">
    <div class="sf-stat" title="${C.esc(L.total||'إجمالي الزوار')}"><span class="sf-ic">${C.icon('users',18)}</span><span><small>${C.esc(L.total||'إجمالي الزوار')}</small><b data-stat="total">${fmt(S.state.total)}</b></span></div>
    <div class="sf-stat" title="${C.esc(L.today||'زوار اليوم')}"><span class="sf-ic">${C.icon('today',18)}</span><span><small>${C.esc(L.today||'زوار اليوم')}</small><b data-stat="today">${fmt(S.state.today)}</b></span><i class="dot" aria-hidden="true"></i></div></div>`;
};
/* تحديث تلقائي دوري أثناء ظهور الصفحة */
S.start=function(){
  if(S.timer||!ready()) return; S.refresh();
  const ms=Math.max(5,+cfg().refreshSeconds||60)*1000;
  S.timer=setInterval(()=>{ if(!document.hidden) S.refresh(); },ms);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) S.refresh(); });
};
})();
