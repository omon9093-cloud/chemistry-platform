/* bonds.js — أداتا الرابطة الأيونية والتساهمية */
(function(){
'use strict';
const C=window.Chem, F=C.fig, kit=C.kit, $=C.$;
const FONT='font-family="Cairo,Tahoma,sans-serif"';
const SYM={1:'H',3:'Li',6:'C',7:'N',8:'O',9:'F',11:'Na',17:'Cl',19:'K',20:'Ca'};
const SYMTXT=z=>SYM[z];
function ask(api,id,title,opts,ok,step,okMsg){
  const p=api.panel(`<div id="${id}"><h3>${C.icon('question',20)} ${title}</h3><div class="chips">${opts.map((o,i)=>`<button class="chipb" data-i="${i}">${o}</button>`).join('')}</div></div>`);
  p.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if(+b.dataset.i===ok){ b.classList.add('sel'); p.querySelectorAll('.chipb').forEach(x=>x.disabled=true); if(okMsg) api.good(okMsg); api.complete(step); } else { b.style.opacity=.4; api.warn('حاول مرة أخرى.'); } });
}
/* ================= الرابطة الأيونية ================= */
const IONIC={
 NaCl:{t:'$NaCl$',M:[{z:11,lose:1}],N:[{z:17,gain:1}]},
 LiF:{t:'$LiF$',M:[{z:3,lose:1}],N:[{z:9,gain:1}]},
 Na2O:{t:'$Na_2O$',M:[{z:11,lose:1},{z:11,lose:1}],N:[{z:8,gain:2}]},
 K2O:{t:'$K_2O$',M:[{z:19,lose:1},{z:19,lose:1}],N:[{z:8,gain:2}]},
 CaCl2:{t:'$CaCl_2$',M:[{z:20,lose:2}],N:[{z:17,gain:1},{z:17,gain:1}]}};
C.labScenes.ionic=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#f4fbf8"/><text id="ph" x="320" y="190" text-anchor="middle" font-size="22" font-weight="700" fill="#64808a" ${FONT}>اختر المركب من اللوحة أدناه ↓</text><g id="world"></g>`;
  const world=$('#world',svg); let atoms=[], tokens=[], cmp=null, moved=0, total=0;
  const pan=api.panel(`<h3>اختر المركب الأيوني</h3><div class="chips" id="cc">${Object.keys(IONIC).map(k=>`<button class="chipb" data-k="${k}">${C.t(IONIC[k].t)}</button>`).join('')}</div><div id="ionro"></div>`);
  function layout(spec){ const m=spec.M.length,n=spec.N.length; const arr=[]; 
    if(m===1&&n===1){ arr.push(['M',0,170],['N',0,470]); }
    else if(m>n){ arr.push(['M',0,110],['N',0,320],['M',1,530]); } else { arr.push(['N',0,110],['M',0,320],['N',1,530]); }
    return arr; }
  function build(key){
    cmp=IONIC[key]; world.innerHTML=''; $('#ph',svg)&&$('#ph',svg).remove(); atoms=[]; tokens=[]; moved=0; total=0;
    layout(cmp).forEach(([ty,i,x])=>{ const d=cmp[ty][i]; const a={ty,x,y:175,z:d.z,e:d.z,need:ty==='N'?d.gain:0,give:ty==='M'?d.lose:0,left:ty==='M'?d.lose:0,got:0,g:kit.el('g',{transform:`translate(${x} 175) scale(.85)`})}; world.appendChild(a.g); atoms.push(a); total+=ty==='M'?d.lose:0; });
    atoms.forEach(draw);
    atoms.filter(a=>a.ty==='M').forEach(a=>{ for(let k=0;k<a.give;k++){ const t=kit.el('g',{transform:`translate(${a.x-22+k*30} 330)`},`<circle r="13" fill="#ec4899" stroke="#fff" stroke-width="2"/><text y="5" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">−</text>`); svg.appendChild(t); tokens.push(t); a.tok=(a.tok||[]).concat(t); drag(t,a); }
      const l=kit.el('text',{x:a.x,y:366,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#a43d73',style:'font-family:Cairo,Tahoma,sans-serif'}); l.textContent='إلكترونات التكافؤ — اسحبها'; svg.appendChild(l); tokens.push(l); });
    api.complete('s1'); readout();
  }
  function draw(a){ const q=a.z-a.e, cs=q?(Math.abs(q)>1?Math.abs(q):'')+(q>0?'+':'-'):''; const o=F.atomG({z:a.z,e:a.e,charge:cs||undefined,hot:q<0?-q:0,ghost:q>0?q:0}); a.g.innerHTML=o.g+`<text y="${o.R+26}" text-anchor="middle" font-size="22" font-weight="800" fill="#14262b" font-family="serif">${SYM[a.z]}</text>`; }
  function drag(t,a){ kit.drag(svg,t,{enabled:()=>api.cur()==='s2',onBlocked:()=>api.wrongStep(),
    onDrop:p=>{ const tgt=atoms.find(n=>n.ty==='N'&&n.got<n.need&&kit.dist(p,{x:n.x,y:175})<115);
      if(tgt){ a.e--; tgt.e++; tgt.got++; t.remove(); moved++; draw(a); draw(tgt); C.sfx('ok'); readout(); if(moved===total) api.complete('s2'); else api.good('انتقل إلكترون! تبقّى '+(total-moved)+'.'); return true; }
      const full=atoms.find(n=>n.ty==='N'&&kit.dist(p,{x:n.x,y:175})<115); if(full) api.warn('غلاف هذه الذرة امتلأ بـ 8 إلكترونات؛ لا تحتاج المزيد.'); else api.warn('أفلت الإلكترون على ذرة اللافلز.'); return false; }}); }
  function readout(){ $('#ionro',pan).innerHTML=`<div class="readout">${atoms.map(a=>`<div>${SYM[a.z]}<b dir="ltr">${a.z-a.e>0?'+'+(a.z-a.e):a.z-a.e}</b></div>`).join('')}</div>`; }
  const $$=C.$$; $$('#cc .chipb',pan).forEach(b=>b.onclick=()=>{ if(api.cur()==='s1') build(b.dataset.k); else api.warn('أكمل هذه التجربة أو اضغط «إعادة التجربة» لاختيار مركب آخر.'); });
  const t=setInterval(()=>{ if(!document.body.contains(stage)){clearInterval(t);return;} const s=api.cur();
    if(s==='s3'&&!$('#q3',stage.parentNode)){ const ms=cmp.M[0], ns=cmp.N[0]; const mq=ms.lose, nq=ns.gain; const o=(c)=>['+1','+2','−1','−2'].map(x=>x);
      const p=api.panel(`<div id="q3"><h3>${C.icon('question',20)} حدّد شحنة كل أيون</h3><div id="q3a"></div></div>`); let okc=0;
      [['أيون الفلز ('+SYM[ms.z]+')',(mq===1?'+1':'+2')],['أيون اللافلز ('+SYM[ns.z]+')',(nq===1?'−1':'−2')]].forEach(([lab,ans],ix)=>{ const row=document.createElement('div'); row.style.margin='8px 0'; row.innerHTML=`<b>${lab}</b><div class="chips">${['+1','+2','−1','−2'].map(v=>`<button class="chipb" dir="ltr">${v}</button>`).join('')}</div>`; $('#q3a',p).appendChild(row); row.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if(b.textContent===ans){ row.querySelectorAll('.chipb').forEach(x=>x.disabled=true); b.classList.add('sel'); if(++okc===2) api.complete('s3'); } else { b.style.opacity=.4; api.warn('عدّ الإلكترونات المفقودة أو المكتسبة.'); } }); }); }
    if(s==='s4'&&!$('#q4',stage.parentNode)){ const p=api.panel(`<div id="q4"><button class="btn" id="near">قرّب الأيونين من بعضهما</button><div id="fin"></div></div>`); $('#near',p).onclick=()=>{ atoms.forEach(a=>{ const dx=(320-a.x)*.42; kit.anim(900,k=>a.g.setAttribute('transform',`translate(${a.x+dx*k} 175) scale(.85)`)); }); setTimeout(()=>{ const pos=atoms.reduce((s,a)=>s+Math.max(0,a.z-a.e),0), neg=atoms.reduce((s,a)=>s+Math.max(0,a.e-a.z),0); $('#fin',p).innerHTML=`<div class="box" style="margin-top:10px">مجموع الشحنات الموجبة = <b>${pos}</b> ، ومجموع الشحنات السالبة = <b>${neg}</b> ← المركب ${C.t(cmp.t)} <b>متعادل</b>. تجاذب الأيونين المختلفين في الشحنة يكوّن ==الرابطة الأيونية==.</div>`; api.complete('s4'); },1000); }; } },300);
  return {destroy(){ clearInterval(t); }};
};
/* ================= الرابطة التساهمية ================= */
const COV={
 F2:{t:'$F_2$',c:9,p:[9],need:1,sym:'F',ps:'F'},HF:{t:'$HF$',c:9,p:[1],need:1,sym:'F',ps:'H'},
 H2O:{t:'$H_2O$',c:8,p:[1,1],need:2,sym:'O',ps:'H'},NH3:{t:'$NH_3$',c:7,p:[1,1,1],need:3,sym:'N',ps:'H'},CH4:{t:'$CH_4$',c:6,p:[1,1,1,1],need:4,sym:'C',ps:'H'}};
const SPOTS={1:[[150,0]],2:[[-110,-100],[110,-100]],3:[[0,-130],[-125,85],[125,85]],4:[[-135,-85],[135,-85],[-135,85],[135,85]]};
C.labScenes.covalent=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#f6f4ff"/><text id="ph" x="320" y="190" text-anchor="middle" font-size="22" font-weight="700" fill="#64808a" ${FONT}>اختر الجزيء من اللوحة أدناه ↓</text><g id="world"></g>`;
  const world=$('#world',svg); let cmp=null, bonded=0, cx=320, cy=190;
  const pan=api.panel(`<h3>اختر الجزيء</h3><div class="chips" id="cc">${Object.keys(COV).map(k=>`<button class="chipb" data-k="${k}">${C.t(COV[k].t)}</button>`).join('')}</div><div id="covro"></div>`);
  function build(k){ cmp=COV[k]; bonded=0; world.innerHTML=''; $('#ph',svg)&&$('#ph',svg).remove(); svg.querySelectorAll('.pt').forEach(x=>x.remove());
    const o=F.atomG({z:cmp.c,e:cmp.c}); const g=kit.el('g',{transform:`translate(${cx} ${cy}) scale(.95)`}); g.innerHTML=o.g+`<text y="5" font-size="1" fill="none"></text>`; world.appendChild(g);
    const lab=kit.el('text',{x:cx,y:cy+95,'text-anchor':'middle','font-size':20,'font-weight':800,fill:'#14262b',style:'font-family:serif'}); lab.textContent=cmp.sym; world.appendChild(lab);
    const spots=SPOTS[cmp.p.length]; cmp.p.forEach((z,i)=>{ const hx=cx+spots[i][0], hy=cy+spots[i][1];
      const homeX=60+i*70, homeY=345; const t=kit.el('g',{class:'pt',transform:`translate(${homeX} ${homeY})`},`<circle r="${z===9?22:18}" fill="${z===9?'#bbf7d0':'#fde68a'}" stroke="#7c5b1a" stroke-width="2"/><text y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#3b2a07" font-family="serif">${cmp.ps}</text><circle cx="${z===9?-26:-22}" cy="-8" r="6" fill="#f59e0b"/>`); svg.appendChild(t);
      let used=false; kit.drag(svg,t,{enabled:()=>api.cur()==='s2',onBlocked:()=>api.wrongStep(),onDrop:p=>{ if(used) return true; if(kit.dist(p,{x:cx,y:cy})<150){ used=true; t.style.pointerEvents='none'; kit.glide(t,{x:hx,y:hy},null,420); const bx=cx+(hx-cx)*.62, by=cy+(hy-cy)*.62; setTimeout(()=>{ { const dx=hx-cx, dy=hy-cy, L=Math.hypot(dx,dy), ux=dx/L, uy=dy/L; world.appendChild(kit.el('line',{x1:cx+ux*48,y1:cy+uy*48,x2:hx-ux*24,y2:hy-uy*24,stroke:'#7c3aed','stroke-width':3,'stroke-linecap':'round'})); } world.appendChild(kit.el('circle',{cx:bx-5,cy:by,r:6,fill:'#ec4899',stroke:'#fff'})); world.appendChild(kit.el('circle',{cx:bx+5,cy:by,r:6,fill:'#f59e0b',stroke:'#fff'})); },430); bonded++; C.sfx('ok'); ro(); if(bonded===cmp.p.length) setTimeout(()=>api.complete('s2'),700); else api.good('تكوّنت رابطة! تبقّى '+(cmp.p.length-bonded)+'.'); return true; } api.warn('اسحب الذرة نحو الذرة المركزية.'); return false; }}); });
    api.complete('s1'); ro(); }
  function ro(){ $('#covro',pan).innerHTML=`<div class="readout"><div>الذرة المركزية<b>${cmp.sym}</b></div><div>الإلكترونات الناقصة<b>${Math.max(0,cmp.need-bonded)}</b></div><div>الروابط المتكوّنة<b>${bonded}</b></div></div>`; }
  C.$$('#cc .chipb',pan).forEach(b=>b.onclick=()=>{ if(api.cur()==='s1') build(b.dataset.k); else api.warn('أكمل هذه التجربة أو اضغط «إعادة التجربة» لاختيار جزيء آخر.'); });
  const t=setInterval(()=>{ if(!document.body.contains(stage)){clearInterval(t);return;} if(api.cur()==='s3'&&!$('#cq',stage.parentNode)){ const n=cmp.p.length; const opts=['1','2','3','4']; ask(api,'cq','كم رابطة تساهمية تكوّنت في الجزيء؟',opts,n-1,'s3','أحسنت! كل رابطة = زوج إلكتروني مشترك.'); const x=document.getElementById('cq'); if(x) x.id='cq'; } },300);
  return {destroy(){ clearInterval(t); }};
};
})();
