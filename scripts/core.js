/* core.js — النواة: التخزين المحلي، تحميل البيانات، تنسيق الصيغ الكيميائية، الأيقونات، أدوات مساعدة.
   لا يحتوي أي محتوى علمي. */
(function(){
'use strict';
const C = window.Chem = {cfg:null, stages:null, cache:{}, labScenes:{}, ver:'3.0.0'};

/* ---------- تحميل البيانات: fetch على الخادم، وملف .js مرافق عند فتح الملفات مباشرة (file://) ---------- */
C.load = async function(path){
  if(C.cache[path]) return C.cache[path];
  if(location.protocol!=='file:'){
    try{ const r=await fetch(path+'?v='+C.ver); if(!r.ok) throw new Error(r.status); return C.cache[path]=await r.json(); }
    catch(e){ /* نحاول النسخة المرافقة */ }
  }
  return C.cache[path]=await new Promise((res,rej)=>{
    const s=document.createElement('script'); s.src=path+'.js';
    s.onload=()=>{ const d=(window.__D||{})[path]; d?res(d):rej(new Error('بيانات ناقصة: '+path)); };
    s.onerror=()=>rej(new Error('تعذر تحميل '+path)); document.head.appendChild(s);
  });
};

/* ---------- التخزين المحلي (LocalStorage) ---------- */
const KEY='chemplat.v1';
const blank=()=>({v:1,settings:{theme:'light',fs:1,marker:true,sound:false},done:{},fav:{},quiz:{},labs:{},last:null,bq:{},exam:{}});
C.store={
  d:null,
  get(){ if(this.d) return this.d; try{ this.d=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}')); this.d.settings=Object.assign(blank().settings,this.d.settings);}catch(e){ this.d=blank(); } return this.d; },
  save(){ try{ localStorage.setItem(KEY,JSON.stringify(this.d)); }catch(e){} },
  reset(){ const s=this.get().settings; this.d=blank(); this.d.settings=s; this.save(); }
};

/* ---------- تنسيق الصيغ الكيميائية داخل النصوص ----------
   $H_2O$  $SO_4^2-$  $Na^+$  $[23,11]Na$ (عدد كتلي، عدد ذري)  $A->B$
   ==نص==  تظليل بالماركر  **نص** خط عريض */
function fmt(f){
  f=f.replace(/\^\{([^}]*)\}/g,'^$1').replace(/_\{([^}]*)\}/g,'_$1');
  return f.replace(/\[(\d+),(\d+)\]/g,'<span class="nuc"><sup>$1</sup><sub>$2</sub></span>')
          .replace(/\^(\d*[+\-])/g,(m,x)=>'<sup>'+x.replace('-','−')+'</sup>')
          .replace(/\^(\d+)(?![+\-])/g,'<sup>$1</sup>')
          .replace(/_(\d+)/g,'<sub>$1</sub>')
          .replace(/->/g,'→').replace(/\*/g,'×');
}
C.t = s => String(s==null?'':s)
  .replace(/\$([^$]+)\$/g,(m,f)=>'<span class="chem">'+fmt(f)+'</span>')
  .replace(/==([^=]+)==/g,'<mark>$1</mark>')
  .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
  .replace(/\n/g,'<br>');
C.plain = s => String(s||'').replace(/<[^>]+>/g,'').replace(/\$([^$]+)\$/g,(m,f)=>f.replace(/\[(\d+),(\d+)\]/g,'$1 $2').replace(/[_^]/g,'')).replace(/==|\*\*/g,'');
C.esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
C.ar = n => String(n==null?'':n);
C.norm = s => C.plain(s).replace(/[ً-ْـ]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim().toLowerCase();

/* ---------- الأيقونات ---------- */
const I={
 users:'<circle cx="9" cy="8" r="3.4"/><path d="M2.800 20c.4-3.600 3-5.600 6.200-5.600s5.800 2 6.200 5.600"/><path d="M16 4.800a3.200 3.200 0 0 1 0 6.200M18 14.800c2 .6 3.200 2.200 3.500 5.200"/>',
 today:'<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.600" fill="currentColor"/>',
 heart:'<path d="M12 20.500s-7.500-4.600-9.200-9.200C1.800 8 4 5 7 5c2 0 3.400 1.100 5 3 1.600-1.900 3-3 5-3 3 0 5.200 3 4.200 6.300-1.700 4.600-9.200 9.200-9.200 9.200z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7.5l8.5 6 8.5-6"/>',
 chat:'<path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4A8 8 0 1 1 20 11.5z"/><path d="M9 9.5c.3 2.3 2.2 4.2 5 5l1.2-1.2-1.8-1-.8.8c-.9-.4-1.7-1.200-2.100-2.100l.8-.8-1-1.800z" fill="currentColor" stroke="none"/>',
 copy:'<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.500A2.500 2.500 0 0 1 7.500 4H15"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.700v.1"/>',
 atom:'<circle cx="12" cy="12" r="1.9" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.6" ry="3.7"/><ellipse cx="12" cy="12" rx="9.6" ry="3.7" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.6" ry="3.7" transform="rotate(120 12 12)"/>',
 molecule:'<circle cx="6.5" cy="8" r="3"/><circle cx="17.5" cy="8" r="3"/><circle cx="12" cy="17" r="3.4"/><path d="M9.3 9.2l1.5 4.3M14.7 9.2l-1.5 4.3M9.5 8h5"/>',
 flask:'<path d="M9 3h6M10 3v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M7.5 15h9"/>',
 beaker:'<path d="M6 3h12M7 3v16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V3"/><path d="M7 11h10"/><circle cx="10.5" cy="15.5" r=".8" fill="currentColor"/><circle cx="13.5" cy="14" r=".8" fill="currentColor"/>',
 ph:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
 crystal:'<path d="M12 3l6 4v6l-6 8-6-8V7z"/><path d="M6 7l6 4 6-4M12 11v10"/>',
 home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
 star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z"/>',
 starf:'<path fill="currentColor" d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 text:'<path d="M4 19l5-14 5 14M6 14h6M16 19l3-8 3 8M17 17h4"/>',
 print:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
 check:'<path d="M4 12.5l5 5L20 6.5"/>',
 book:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5A2.5 2.5 0 0 0 6.5 24H20"/>',
 edit:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
 file:'<path d="M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7"/>',
 download:'<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
 back:'<path d="M9 5l7 7-7 7"/>',
 next:'<path d="M15 5l-7 7 7 7"/>',
 reset:'<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>',
 hint:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
 shuffle:'<path d="M3 7h4c4 0 6 10 10 10h4M3 17h4c1.6 0 2.8-1.4 3.9-3M14 9c.8-1.2 1.7-2 3-2h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
 trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 question:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 dict:'<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM9 8h6M9 12h6"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 ptable:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M8 4v16M13 4v16M18 4v16"/>',
 reaction:'<path d="M3 9h11"/><path d="M11 5l4 4-4 4"/><path d="M21 15H10"/><path d="M13 11l-4 4 4 4"/>',
 pdf:'<path d="M6 2h8l5 5v15H6zM14 2v5h5"/><path d="M8.5 17v-4h1.5a1.2 1.2 0 0 1 0 2.4H8.5M13 17v-4h1a2 2 0 0 1 0 4zM18 13h-2v4"/>'
};
C.icon=(n,s=22)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]||''}</svg>`;

/* ---------- أدوات ---------- */
C.$=(s,r=document)=>r.querySelector(s);
C.$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
let tt; C.toast=(m,kind='')=>{ const t=C.$('#toast'); t.textContent=m; t.className='show '+kind; clearTimeout(tt); tt=setTimeout(()=>t.className='',2600); };
C.shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
C.pick=a=>a[Math.floor(Math.random()*a.length)];
C.applySettings=()=>{ const s=C.store.get().settings; const h=document.documentElement; h.dataset.theme=s.theme; h.style.setProperty('--fs',s.fs); h.dataset.marker=s.marker?'on':'off'; };
C.setTheme=chap=>{
  const r=document.documentElement.style;
  ['--c','--c-dark','--c-soft','--c-grad'].forEach(k=>r.removeProperty(k));
  if(!chap) return;
  const t=C.cfg.chapterThemes[chap.theme]; if(!t) return;
  r.setProperty('--c',t.c); r.setProperty('--c-dark',t.dark); r.setProperty('--c-soft',t.soft); r.setProperty('--c-grad',t.grad);
  document.querySelector('meta[name=theme-color]').setAttribute('content',t.soft);
};
C.sfx=kind=>{ if(!C.store.get().settings.sound) return; try{ const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value=kind==='bad'?190:kind==='ok'?680:460; g.gain.setValueAtTime(.07,a.currentTime); g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.25); o.start(); o.stop(a.currentTime+.26);}catch(e){} };

/* مفاتيح التقدم: stage:subject:chapter:...  — تضمن عدم تصادم المراحل */
C.k=(...p)=>p.join(':');
C.chapProgress=function(ctx,data){
  const d=C.store.get(), pre=C.k(ctx.stage,ctx.subj,ctx.chap.id)+':';
  const topics=data.lessons.flatMap(l=>l.topics);
  let done=0,total=topics.length+data.labs.length+1;
  topics.forEach(t=>{ if(d.done[pre+'t:'+t.id]) done++; });
  data.labs.forEach(l=>{ if(d.labs[pre+l.id]&&d.labs[pre+l.id].done) done++; });
  if((d.quiz[pre+'quiz']||[]).length) done++;
  return {done,total,pct:Math.round(done/total*100)};
};
C.quickPct=function(ctx){ /* نسبة سريعة دون تحميل بيانات الفصل: تعتمد على ما حُفظ */
  const d=C.store.get(), pre=C.k(ctx.stage,ctx.subj,ctx.chap.id)+':';
  const meta=d.meta&&d.meta[pre]; if(meta) return meta; return {done:0,total:0,pct:0};
};
C.saveMeta=function(ctx,p){ const d=C.store.get(); d.meta=d.meta||{}; d.meta[C.k(ctx.stage,ctx.subj,ctx.chap.id)+':']=p; C.store.save(); };
})();
