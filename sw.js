/* sw.js — Service Worker لمنصة «الكيمياء التفاعلية».
   - يخزّن التطبيق كله مسبقاً (الصفحات والبيانات والمختبر) للعمل دون إنترنت.
   - عند توفر الإنترنت: يجلب النسخة الأحدث أولاً (network-first) ويحدّث المخزن، فيتجدد المحتوى تلقائياً.
   - نطاقه ومخازنه خاصة بمسار المستودع فقط (لا يتداخل مع موقع آخر على حساب GitHub نفسه).
   - لا يتدخل في طلبات Supabase (العدّاد) ولا في أي موقع آخر عدا الخطوط.
   - تقدم الطالب في LocalStorage ولا يمسّه التحديث. المسارات نسبية فيعمل على GitHub Pages. */
importScripts('precache-list.js');
const APP=self.APP_VERSION||'dev';
const scope=self.registration.scope;
/* أسماء المخازن خاصة بمسار هذه المنصة (مثل /chemistry-platform/) فلا تتداخل مع أي موقع آخر على النطاق نفسه */
const NS='chemplat:'+new URL(scope).pathname.replace(/^\/|\/$/g,'').replace(/\//g,'_')+':';
const CORE_CACHE=NS+'core-'+APP, PDF_CACHE=NS+'pdf-v1', FONT_CACHE=NS+'fonts-v1';
const inScope=u=>u.startsWith(scope);
const abs=p=>new URL(p,scope).href;
const norm=u=>{ const x=new URL(u); x.search=''; x.hash=''; return x.href; };          // نتجاهل ?v=... عند المطابقة
const post=async m=>{ for(const c of await self.clients.matchAll({includeUncontrolled:true})) c.postMessage(m); };

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CORE_CACHE), list=self.PRECACHE||[]; let done=0;
    await Promise.all(list.map(async p=>{ try{ const r=await fetch(new Request(abs(p),{cache:'reload'})); if(r.ok) await c.put(norm(abs(p)),r); }catch(_){ } finally{ done++; post({type:'PRECACHE_PROGRESS',done,total:list.length}); } }));
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys()){                                                                // نحذف مخازن هذه المنصة القديمة فقط، ولا نلمس مخازن غيرها
      if((k.startsWith(NS+'core-')&&k!==CORE_CACHE)||k.startsWith('chem-core-')||k==='chem-pdf-v1'||k==='chem-fonts-v1') await caches.delete(k); }
    await self.clients.claim(); post({type:'SW_ACTIVE',version:APP});
  })());
});
async function networkFirst(req,cacheName,timeout){
  const c=await caches.open(cacheName), key=norm(req.url);
  try{
    const r=await Promise.race([fetch(req), new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),timeout))]);
    if(r&&r.ok&&r.status===200){ c.put(key,r.clone()); }
    return r;
  }catch(err){
    const m=await c.match(key,{ignoreSearch:true}); if(m) return m; throw err;
  }
}
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    if(!inScope(req.url)) return;                                                                  // خارج مسار المنصة: لا نتدخل
    if(url.pathname.endsWith('/sw.js')||url.pathname.endsWith('/precache-list.js')) return;      // دائماً من الشبكة
    if(url.pathname.endsWith('.pdf')){                                                           // PDF: من المخزن إن وُجد وإلا الشبكة ثم نحفظه
      e.respondWith((async()=>{ const c=await caches.open(PDF_CACHE), m=await c.match(norm(req.url)); if(m) return m;
        const r=await fetch(req); if(r.ok&&r.status===200) c.put(norm(req.url),r.clone()); return r; })()); return; }
    e.respondWith((async()=>{
      try{ return await networkFirst(req,CORE_CACHE,req.mode==='navigate'?3500:4500); }
      catch(_){
        if(req.mode==='navigate'){ const c=await caches.open(CORE_CACHE); return (await c.match(norm(abs('index.html'))))||(await c.match(norm(abs('./'))))||Response.error(); }
        return new Response('',{status:504,statusText:'offline'});
      }
    })());
    return;
  }
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){                                   // خطوط Cairo: مخزّنة بعد أول تحميل
    e.respondWith((async()=>{ const c=await caches.open(FONT_CACHE), m=await c.match(req);
      const net=fetch(req).then(r=>{ if(r&&(r.ok||r.type==='opaque')) c.put(req,r.clone()); return r; }).catch(()=>null);
      return m||(await net)||Response.error(); })());
  }
});
self.addEventListener('message',e=>{
  const d=e.data||{};
  if(d.type==='SKIP_WAITING') self.skipWaiting();
  if(d.type==='GET_VERSION'&&e.source) e.source.postMessage({type:'SW_VERSION',version:APP});
  if(d.type==='CACHE_PDFS') e.waitUntil((async()=>{ const c=await caches.open(PDF_CACHE), l=self.PDF_FILES||[]; let done=0,fail=0;
    for(const p of l){ try{ const r=await fetch(new Request(abs(p),{cache:'reload'})); if(r.ok) await c.put(norm(abs(p)),r); else fail++; }catch(_){ fail++; } done++; post({type:'PDF_PROGRESS',done,total:l.length,fail}); }
    post({type:'PDF_DONE',total:l.length,fail}); })());
  if(d.type==='CHECK_STATUS') e.waitUntil((async()=>{ const c=await caches.open(CORE_CACHE), keys=await c.keys(), p=await caches.open(PDF_CACHE), pk=await p.keys();
    post({type:'STATUS',version:APP,core:keys.length,coreTotal:(self.PRECACHE||[]).length,pdf:pk.length,pdfTotal:(self.PDF_FILES||[]).length}); })());
});
