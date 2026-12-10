/* main.js — الإقلاع والتوجيه (Hash Router متوافق مع GitHub Pages) */
(async function(){
'use strict';
const C=window.Chem, V=C.views;
try{
  C.cfg=await C.load('config/platform.json'); C.stages=await C.load('data/stages.json');
}catch(e){ document.getElementById('app').innerHTML='<div class="wrap"><div class="card center"><h2>تعذر تحميل بيانات المنصة</h2><p>'+C.esc(e.message)+'</p><p class="muted">إذا فتحتَ الملف مباشرة من المجلد فجرّب فتحه عبر GitHub Pages أو خادم محلي.</p></div></div>'; return; }
C.applySettings();
const nav=document.getElementById('nav');
const NAV=[['#/','home','الرئيسية'],['#/search/','search','بحث'],['#/favs','star','المفضلة'],['#/stats','chart','إحصائياتي'],['#/settings','gear','الإعدادات']];
function drawNav(h){ nav.innerHTML=NAV.map(([a,i,t])=>`<a href="${a==='#/search/'?'#/search':a}" class="${(a==='#/'&&(h==='#/'||h==='#'||h===''))||(a!=='#/'&&h.startsWith(a.replace(/\/$/,'')))?'on':''}">${C.icon(i,22)}<span>${t}</span></a>`).join(''); }
async function route(){
  const h=location.hash||'#/'; drawNav(h);
  const p=h.replace(/^#\/?/,'').split('/').filter(Boolean).map(decodeURIComponent);
  try{
    if(!p.length) return V.home();
    if(p[0]==='search') return V.search(p[1]);
    if(p[0]==='favs') return V.favs();
    if(p[0]==='stats') return V.stats();
    if(p[0]==='settings') return V.settings();
    if(p[0]==='about') return V.about();
    const [stage,subj,chap,sec,sub,sub2]=p;
    if(!subj){ const st=C.stages.stages.find(s=>s.id===stage); if(st&&st.subjects) return V.subject(stage,st.subjects[0].id); return V.notfound(); }
    if(!chap) return V.subject(stage,subj);
    if(!sec) return V.chapter(stage,subj,chap);
    const map={learn:()=>V.learn(stage,subj,chap,sub),qa:()=>V.qa(stage,subj,chap),quiz:()=>V.quiz(stage,subj,chap),review:()=>V.review(stage,subj,chap),gloss:()=>V.gloss(stage,subj,chap),exams:()=>V.exams(stage,subj,chap,sub,sub2),lab:()=>V.lab(stage,subj,chap,sub),min:()=>V.min(stage,subj,chap,sub,sub2)};
    return map[sec]?map[sec]():V.notfound();
  }catch(e){ console.error(e); document.getElementById('app').innerHTML='<div class="wrap"><div class="card center"><h2>حدث خطأ</h2><p>'+C.esc(e.message)+'</p><a class="btn" href="#/">الرئيسية</a></div></div>'; }
}
window.addEventListener('hashchange',()=>{ route(); C.stats&&C.stats.track(location.hash); });
if(C.pwa) C.pwa.start();
route(); if(C.stats){ C.stats.track(location.hash); C.stats.start(); }
})();
