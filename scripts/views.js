/* views.js — عروض الواجهة (الرئيسية، الفصول، الشرح، الأسئلة، الامتحانات، البحث، الإعدادات…).
   لا يحتوي محتوى علمياً: كل شيء يُقرأ من data/ */
(function(){
'use strict';
const C=window.Chem, V=C.views={}, $=C.$, $$=C.$$;
const app=()=>$('#app');
const FILES=['lessons','bookq','quiz','glossary','labs','exams'];
const href=(...p)=>'#/'+p.join('/');

/* ---------- سياق الفصل وتحميل بياناته ---------- */
C.ctx=function(stageId,subjId,chapId){
  const stage=C.stages.stages.find(s=>s.id===stageId); if(!stage||!stage.subjects) return null;
  const subj=stage.subjects.find(s=>s.id===subjId); if(!subj) return null;
  const chap=chapId?subj.chapters.find(c=>c.id===chapId):null;
  return {stage:stageId,stageObj:stage,subj:subjId,subjObj:subj,chap};
};
C.bundle=async function(ctx){
  const key=ctx.stage+ctx.subj+ctx.chap.id; C._b=C._b||{}; if(C._b[key]) return C._b[key];
  const arr=await Promise.all(FILES.map(f=>C.load(ctx.chap.path+f+'.json')));
  const b={}; FILES.forEach((f,i)=>b[f]=arr[i]);
  b.lessons=b.lessons.lessons; b.labs=b.labs.labs; b.exams=b.exams; b.quiz=b.quiz.questions; b.glossary=b.glossary.terms; b.bookq=b.bookq.groups;
  C.saveMeta(ctx,C.chapProgress(ctx,b)); return C._b[key]=b;
};
const pre=ctx=>C.k(ctx.stage,ctx.subj,ctx.chap.id)+':';
const chapHref=(ctx,...p)=>href(ctx.stage,ctx.subj,ctx.chap.id,...p);

/* ---------- هيكل الصفحة ---------- */
function page(o){
  const back=o.back?`<a class="iconbtn" href="${o.back}" aria-label="رجوع">${C.icon('back',22)}</a>`:'';
  app().innerHTML=`<div class="topbar">${back}<div class="title">${o.title||C.cfg.name}</div>${o.actions||''}</div><div class="wrap ${o.wide?'wide':''} fade-in">${o.crumbs?`<div class="crumbs">${o.crumbs}</div>`:''}${o.body}</div>${C.footer.html()}`;
  C.footer.bind(app());
  window.scrollTo(0,0);
}
const miniBar=p=>`<div class="bar"><i style="width:${p}%"></i></div>`;
const chapCrumbs=(ctx,extra)=>`<a href="#/">الرئيسية</a>›<a href="${href(ctx.stage,ctx.subj)}">${ctx.stageObj.short} — ${ctx.subjObj.name}</a>›<a href="${chapHref(ctx)}">الفصل ${C.ar(ctx.chap.num)}</a>${extra?'›'+extra:''}`;

/* ---------- الرئيسية ---------- */
const readyTxt=s=>{ const t=s.subjects[0].chapters, r=t.filter(c=>c.status==='ready').length; return r===t.length?C.ar(t.length)+' فصول':(r===1?'الفصل الأول جاهز':C.ar(r)+' فصول جاهزة')+' من '+C.ar(t.length); };
const multi=()=>C.stages.stages.filter(s=>s.subjects).length>1;
V.home=function(){
  const d=C.store.get(), last=d.last;
  const stats=gStats();
  C.setTheme(null);
  const orbit=`<svg class="orbit" viewBox="-60 -60 120 120" aria-hidden="true"><g fill="none" stroke="#14b8a6" stroke-width="1.6" opacity=".7"><ellipse rx="52" ry="19"/><ellipse rx="52" ry="19" transform="rotate(60)"/><ellipse rx="52" ry="19" transform="rotate(120)"/></g><circle r="7" fill="#fb923c"/><g><circle cx="52" r="5" fill="#3b82f6"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="7s" repeatCount="indefinite"/></circle><circle cx="52" r="4.5" fill="#ec4899" transform="rotate(60)"><animateTransform attributeName="transform" type="rotate" from="60" to="420" dur="9s" repeatCount="indefinite"/></circle></g></svg>`;
  const stages=C.stages.stages.map(s=>s.status==='active'
    ?`<a class="stage active" href="${href(s.id)}"><span style="color:var(--c-dark)">${C.icon('atom',28)}</span><b>${s.name}</b><span class="st">متاح الآن — ${readyTxt(s)}</span></a>`
    :`<div class="stage soon"><span class="muted">${C.icon('lock',26)}</span><b>${s.name}</b><span class="st">قريباً</span></div>`).join('');
  page({title:C.cfg.name,body:`
    <div class="hero">${orbit}<div style="padding-inline-start:0"><h1>${C.cfg.name}</h1><div class="tag">${C.cfg.tagline}</div>${C.cfg.badge?`<div class="free-badge">${C.icon('heart',16)} ${C.esc(C.cfg.badge)}</div>`:''}
      <form class="search" id="hs">${C.icon('search',22)}<input id="hq" placeholder="ابحث في الدروس والتعاريف والأسئلة…" aria-label="بحث"><button class="btn small" type="submit">بحث</button></form></div></div>
    ${C.pwa?C.pwa.installCard():''}
    ${last?`<a class="continue" href="${last.href}">${C.icon('play',30)}<div><small>تابع دراستك من حيث توقفت</small><b>${C.esc(last.title)}</b></div></a>`:''}
    <div class="sec-title">${C.icon('chart',22)} تقدمك</div>
    <div class="stats3"><div class="stat"><b>${C.ar(stats.topics)}</b><span>موضوعاً مكتملاً</span></div><div class="stat"><b>${C.ar(stats.quizzes)}</b><span>اختباراً منجزاً</span></div><div class="stat"><b>${C.ar(stats.labs)}</b><span>تجربة منجزة</span></div></div>
    ${C.footer.about()}
    <div class="sec-title">${C.icon('book',22)} اختر مرحلتك الدراسية</div><div class="stages">${stages}</div>
    <p class="muted center" style="margin-top:22px;font-size:.85em">النسخة ${C.ver} — المحتوى مأخوذ من الكتب المدرسية المعتمدة</p>`});
  if(C.pwa) C.pwa.bindHome();
  $('#hs').onsubmit=e=>{ e.preventDefault(); const q=$('#hq').value.trim(); if(q) location.hash='#/search/'+encodeURIComponent(q); };
};
function gStats(){ const d=C.store.get(); return {topics:Object.keys(d.done).filter(k=>d.done[k]).length,quizzes:Object.values(d.quiz).reduce((a,b)=>a+b.length,0),labs:Object.values(d.labs).filter(l=>l.done).length}; }

V.about=function(){ C.setTheme(null); page({title:(C.cfg.about&&C.cfg.about.title)||'عن المنصة',back:'#/',crumbs:'<a href="#/">الرئيسية</a>›'+C.esc((C.cfg.about&&C.cfg.about.title)||''),body:C.footer.about()}); };

/* ---------- فصول المادة ---------- */
const bookBtn=ctx=>{ const f=ctx.subjObj.bookFile; if(!f) return ''; const dl=C.cfg.books&&C.cfg.books.allowDownload;
  return `<div class="card ebook"><span class="grow"><b>${C.icon('book',20)} الكتاب المقرر (PDF)</b><small class="muted" style="display:block">اقرأ كتاب ${ctx.stageObj.name} من وزارة التربية داخل المنصة.</small></span><a class="btn small" href="${f}" target="_blank" rel="noopener">${C.icon('eye',16)} قراءة الكتاب</a>${dl?`<a class="btn small ghost" href="${f}" download>${C.icon('download',16)} تحميل</a>`:''}</div>`; };
V.subject=function(stageId,subjId){
  const ctx=C.ctx(stageId,subjId); if(!ctx) return V.notfound(); C.setTheme(null);
  const subs=ctx.stageObj.subjects.length>1?`<div class="tabs">${ctx.stageObj.subjects.map(s=>`<a class="tab ${s.id===subjId?'on':''}" href="${href(stageId,s.id)}">${s.name}</a>`).join('')}</div>`:'';
  const cards=ctx.subjObj.chapters.map(ch=>{
    const th=C.cfg.chapterThemes[ch.theme], cx={...ctx,chap:ch}, ready=ch.status==='ready', p=ready?C.quickPct(cx).pct:0;
    const st=`--c:${th.c};--c-dark:${th.dark};--c-soft:${th.soft};--c-grad:${th.grad}`;
    const tag=ready?'a href="'+href(stageId,subjId,ch.id)+'" aria-label="الفصل '+ch.num+': '+C.esc(ch.name)+'"':'div aria-disabled="true"';
    return `<${tag} class="book ${ready?'ready':'soon'}" style="${st}"><span class="cover"><span class="spine"></span><span class="bk-num">${C.ar(ch.num)}</span><span class="bk-ic">${C.icon(ch.icon,44)}</span><span class="bk-bot">${ready?`<span class="bk-ring" style="--p:${p}"><i>${C.ar(p)}٪</i></span>`:`<span class="bk-soon">قريباً</span>`}</span></span><span class="bk-name">${C.esc(ch.name)}</span></${ready?'a':'div'}>`;
  }).join('');
  page({title:ctx.subjObj.name+' — '+ctx.stageObj.short,back:'#/',crumbs:`<a href="#/">الرئيسية</a>›${ctx.stageObj.short}`,wide:true,
    body:`${subs}<p class="muted" style="margin-top:0">${C.esc(ctx.subjObj.book)}</p><div class="shelf${ctx.subjObj.chapters.length===4?' two':''}">${cards}</div>${bookBtn(ctx)}`});
};

/* ---------- مركز الفصل ---------- */
V.chapter=async function(stageId,subjId,chapId){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap);
  if(ctx.chap.status!=='ready'){ location.hash=href(stageId,subjId); return; }
  const b=await C.bundle(ctx), p=C.chapProgress(ctx,b), d=C.store.get();
  const nTop=b.lessons.flatMap(l=>l.topics).length;
  const T=(icon,t,sub,h)=>`<a class="tile" href="${chapHref(ctx,h)}"><div class="ti">${C.icon(icon,28)}</div><div><b>${t}</b><small>${sub}</small></div></a>`;
  page({title:ctx.chap.name,back:href(stageId,subjId),crumbs:chapCrumbs(ctx),
    body:`<div class="chhead"><div class="deco">${C.icon(ctx.chap.icon,150)}</div><div class="lbl">الفصل ${C.ar(ctx.chap.num)} — كتاب الكيمياء ص${C.ar(ctx.chap.pages[0])}–${C.ar(ctx.chap.pages[1])}</div><h1>${ctx.chap.name}</h1><div class="lbl" style="display:flex;justify-content:space-between"><span>نسبة إكمال الفصل</span><span>${C.ar(p.pct)}٪</span></div>${miniBar(p.pct)}</div>
    <div class="tiles">
      ${T('book','الشرح والتلخيص',`${C.ar(nTop)} مواضيع، حل أسئلة الكتاب، اختبار إلكتروني، مراجعة سريعة وقاموس`,'learn')}
      ${T('pdf','امتحانات الفصل PDF',`${C.ar(b.exams.models.length)} نماذج امتحانية مع الإجابات النموذجية`,'exams')}
      ${T('flask','المختبر التفاعلي',`${C.ar(b.labs.length)} أنشطة وأدوات تفاعلية تنفّذ خطواتها بنفسك`,'lab')}
    </div>
    <div class="sec-title">${C.icon('bolt',22)} وصول سريع</div>
    <div class="subgrid">
      <a class="subtile" href="${chapHref(ctx,'quiz')}">${C.icon('question',22)} الاختبار الإلكتروني</a>
      <a class="subtile" href="${chapHref(ctx,'qa')}">${C.icon('check',22)} حل أسئلة الكتاب</a>
      <a class="subtile" href="${chapHref(ctx,'review')}">${C.icon('bolt',22)} المراجعة السريعة</a>
      <a class="subtile" href="${chapHref(ctx,'gloss')}">${C.icon('dict',22)} قاموس المصطلحات</a></div>`});
};

/* ---------- تبويبات الشرح ---------- */
const learnTabs=(ctx,on)=>`<div class="tabs">${[['learn','المواضيع'],['qa','حل أسئلة الكتاب'],['quiz','الاختبار الإلكتروني'],['review','مراجعة سريعة'],['gloss','القاموس']].map(([h,t])=>`<a class="tab ${on===h?'on':''}" href="${chapHref(ctx,h)}">${t}</a>`).join('')}</div>`;

V.learn=async function(stageId,subjId,chapId,topicId){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap);
  const b=await C.bundle(ctx), d=C.store.get();
  if(topicId) return topicView(ctx,b,topicId);
  const all=b.lessons.flatMap(l=>l.topics), done=all.filter(t=>d.done[pre(ctx)+'t:'+t.id]).length;
  page({title:'الشرح والتلخيص',back:chapHref(ctx),crumbs:chapCrumbs(ctx,'الشرح'),body:`${learnTabs(ctx,'learn')}
    <div class="card row" style="margin-bottom:14px"><div class="grow"><b>أنجزتَ ${C.ar(done)} من ${C.ar(all.length)} مواضيع</b>${miniBar(Math.round(done/all.length*100))}</div></div>
    ${b.lessons.map(l=>`<div class="lesson"><h2><span class="n">${l.num||''}</span>${l.title} <span class="pagebadge">ص ${C.ar(l.pages)}</span></h2><div class="toplist">${l.topics.map(t=>{ const dn=d.done[pre(ctx)+'t:'+t.id];
      return `<a class="topic ${dn?'done':''}" href="${chapHref(ctx,'learn',t.id)}"><span class="ck">${dn?C.icon('check',18):''}</span><span class="grow"><b>${t.title}</b><small>${t.pages?'ص '+C.ar(t.pages):''}</small></span>${d.fav[pre(ctx)+'t:'+t.id]?`<span style="color:#f59e0b">${C.icon('starf',20)}</span>`:''}</a>`; }).join('')}</div></div>`).join('')}`});
};

/* ---------- عرض موضوع ---------- */
function topicView(ctx,b,tid){
  const all=b.lessons.flatMap(l=>l.topics), idx=all.findIndex(t=>t.id===tid); if(idx<0) return V.notfound();
  const t=all[idx], d=C.store.get(), key=pre(ctx)+'t:'+tid;
  d.last={href:chapHref(ctx,'learn',tid),title:(multi()?ctx.stageObj.short+' — ':'')+'الفصل '+C.ar(ctx.chap.num)+' — '+t.title}; C.store.save();
  const prev=all[idx-1], next=all[idx+1];
  page({title:t.title,back:chapHref(ctx,'learn'),crumbs:chapCrumbs(ctx,`<a href="${chapHref(ctx,'learn')}">الشرح</a>`),
    actions:`<button class="iconbtn ${d.fav[key]?'on':''}" id="fav" aria-label="مفضلة">${C.icon(d.fav[key]?'starf':'star',22)}</button><button class="iconbtn" id="prt" aria-label="طباعة">${C.icon('print',22)}</button>`,
    body:`<div class="tview"><div class="muted" style="font-weight:700">${t.pages?'كتاب الكيمياء ص '+C.ar(t.pages):''}</div><h1>${t.title}</h1>${t.blocks.map(blk).join('')}
    <div class="tactions"><button class="btn ${d.done[key]?'soft':''}" id="dn">${C.icon('check',20)} <span>${d.done[key]?'تم إكمال الموضوع ✓':'أنهيتُ دراسة هذا الموضوع'}</span></button></div>
    <div class="navtopic">${prev?`<a class="btn ghost small" href="${chapHref(ctx,'learn',prev.id)}">${C.icon('back',16)} السابق</a>`:'<span></span>'}${next?`<a class="btn ghost small" href="${chapHref(ctx,'learn',next.id)}">التالي ${C.icon('next',16)}</a>`:`<a class="btn small" href="${chapHref(ctx,'quiz')}">اختبر نفسك ${C.icon('next',16)}</a>`}</div></div>`});
  bindBlocks();
  $('#dn').onclick=()=>{ const dd=C.store.get(); dd.done[key]=!dd.done[key]; C.store.save(); C.saveMeta(ctx,C.chapProgress(ctx,b));
    $('#dn span').textContent=dd.done[key]?'تم إكمال الموضوع ✓':'أنهيتُ دراسة هذا الموضوع'; $('#dn').classList.toggle('soft',!!dd.done[key]); if(dd.done[key]){ C.toast(C.pick(C.cfg.encouragement.lesson),'ok'); C.sfx('ok'); } };
  $('#fav').onclick=function(){ const dd=C.store.get(); if(dd.fav[key]) delete dd.fav[key]; else dd.fav[key]={title:t.title,chap:(multi()?ctx.stageObj.short+' — ':'')+ctx.chap.name,href:chapHref(ctx,'learn',tid)}; C.store.save(); this.classList.toggle('on',!!dd.fav[key]); this.innerHTML=C.icon(dd.fav[key]?'starf':'star',22); C.toast(dd.fav[key]?'أُضيف إلى المفضلة':'أُزيل من المفضلة'); };
  $('#prt').onclick=()=>window.print();
}

/* ---------- عناصر المحتوى ---------- */
function tbl(b){
  const head=b.head?`<tr>${b.head.map(h=>`<th>${C.t(h)}</th>`).join('')}</tr>`:'';
  const rows=b.rows.map(r=>r.grp?`<tr class="grp"><td colspan="${b.head?b.head.length:r.span||4}">${C.t(r.grp)}</td></tr>`:`<tr>${r.map((c,i)=>`<td class="${b.left&&b.left.includes(i)?'l':''}">${C.t(c)}</td>`).join('')}</tr>`).join('');
  return `<div class="tbl-wrap"><table class="t">${head}${rows}</table></div>`;
}
function blk(b){
  switch(b.t){
    case 'p': return `<div class="blk"><p>${C.t(b.x)}</p></div>`;
    case 'h': return `<h3 class="blk" style="color:var(--c-dark)">${C.t(b.x)}</h3>`;
    case 'list': return `<div class="blk"><ul class="pts">${b.items.map(i=>`<li>${C.t(i)}</li>`).join('')}</ul></div>`;
    case 'idea': return `<div class="blk box"><span class="tag">الفكرة الرئيسة</span>${C.t(b.x)}</div>`;
    case 'outcomes': return `<div class="blk box rule"><span class="tag">${b.tag||'نتاجات التعلم'}</span><ol style="margin:4px 0;padding-inline-start:22px">${b.items.map(i=>`<li>${C.t(i)}</li>`).join('')}</ol></div>`;
    case 'vocab': return `<div class="blk"><b>المفردات</b><div class="vocab" style="margin-top:6px">${b.items.map(([a,e])=>`<span>${a}<i>${e}</i></span>`).join('')}</div></div>`;
    case 'def': return `<div class="blk box"><span class="tag">تعريف</span>${b.term?`<b style="color:var(--c-dark)">${C.t(b.term)}:</b> `:''}${C.t(b.x)}</div>`;
    case 'note': return `<div class="blk box note"><span class="tag">${b.tag||'ملاحظة مهمة'}</span>${C.t(b.x)}</div>`;
    case 'enrich': return `<div class="blk box enrich"><span class="tag">${b.tag||'إثرائي'}</span>${b.title?`<b>${C.t(b.title)}</b><br>`:''}${C.t(b.x)}${b.fig?`<div class="figure" style="margin-top:8px;background:transparent;border:0">${C.fig.make(b.fig)}</div>`:''}</div>`;
    case 'rule': return `<div class="blk box rule"><span class="tag">${b.tag||'قاعدة'}</span>${C.t(b.x)}${b.formula?`<div class="big-formula">${C.t(b.formula)}</div>`:''}</div>`;
    case 'formula': return `<div class="blk box rule"><div class="big-formula">${C.t(b.x)}</div>${b.note?`<div class="center muted">${C.t(b.note)}</div>`:''}</div>`;
    case 'fig': return `<div class="blk figure">${C.fig.make(b.fig)}${b.cap?`<div class="cap">${C.t(b.cap)}${b.p?` <span class="pagebadge">ص ${C.ar(b.p)}</span>`:''}</div>`:''}</div>`;
    case 'table': return `<div class="blk">${b.title?`<div style="font-weight:800;margin-bottom:6px">${C.t(b.title)} ${b.p?`<span class="pagebadge">ص ${C.ar(b.p)}</span>`:''}</div>`:''}${tbl(b)}</div>`;
    case 'qa': return `<div class="blk qa"><div class="q"><span class="lab">سؤال</span><span>${C.t(b.q)}</span></div><button class="btn soft small toggle" data-tg>${C.icon('eye',16)} أظهر الإجابة</button><div class="ans hidden">${C.t(b.a)}${b.fig?`<div class="figure" style="margin-top:8px;background:transparent">${C.fig.make(b.fig)}</div>`:''}</div></div>`;
    case 'why': return `<div class="blk why"><div class="q"><span class="lab">علّل</span><span>${C.t(b.q)}</span></div><button class="btn soft small toggle" data-tg>${C.icon('eye',16)} أظهر التعليل</button><div class="ans hidden">${C.t(b.a)}</div></div>`;
    case 'example': return `<div class="blk example"><span class="tag">${b.tag||'مثال محلول'}</span><div style="font-weight:700">${C.t(b.q)}</div>${b.fig?`<div class="figure" style="border:0">${C.fig.make(b.fig)}</div>`:''}
      <div class="steps">${b.steps.map((s,i)=>`<div class="step ${i?'lock':''}">${C.t(s)}</div>`).join('')}</div>
      <button class="btn soft small" data-step>${C.icon('next',16)} الخطوة التالية</button>${b.ans?`<div class="ans hidden">${C.t(b.ans)}</div>`:''}</div>`;
    case 'tf': return `<div class="blk tfq" data-ok="${b.ok?1:0}"><span class="tx">${C.t(b.x)}</span><span class="bt"><button data-v="1">صح</button><button data-v="0">خطأ</button></span><div class="fb hide">${C.t(b.why||'')}</div></div>`;
    case 'fill': return `<div class="blk qa"><div class="q"><span class="lab">أكمل</span><span>${C.t(b.x).replace(/\{\{([^}]+)\}\}/g,'<span class="blank" data-bl="$1">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>')}</span></div><div class="muted" style="font-size:.8em;margin-top:6px">اضغط على الفراغ لتظهر الكلمة.</div></div>`;
    default: return '';
  }
}
function bindBlocks(root){
  root=root||app();
  $$('[data-tg]',root).forEach(b=>b.onclick=()=>{ const a=b.nextElementSibling; a.classList.toggle('hidden'); b.innerHTML=a.classList.contains('hidden')?C.icon('eye',16)+' أظهر الإجابة':C.icon('eye',16)+' أخفِ الإجابة'; });
  $$('[data-step]',root).forEach(b=>b.onclick=()=>{ const ex=b.closest('.example'), nx=$('.step.lock',ex); if(nx){ nx.classList.remove('lock'); nx.classList.add('fade-in'); }
    if(!$('.step.lock',ex)){ b.classList.add('hide'); const a=$('.ans',ex); if(a) a.classList.remove('hidden'); } });
  $$('.tfq',root).forEach(q=>$$('button',q).forEach(bt=>bt.onclick=()=>{ if(q.classList.contains('right')||q.classList.contains('wrong')) return; const ok=(bt.dataset.v==='1')===(q.dataset.ok==='1');
    q.classList.add(ok?'right':'wrong'); $('.fb',q).classList.remove('hide'); $('.fb',q).innerHTML=(ok?'✓ إجابة صحيحة. ':'✗ ليست كذلك. ')+$('.fb',q).innerHTML; C.sfx(ok?'ok':'bad'); }));
  $$('.blank',root).forEach(bl=>bl.onclick=()=>{ bl.textContent=bl.dataset.bl; bl.classList.add('shown'); });
}

/* ---------- حل أسئلة الكتاب ---------- */
V.qa=async function(stageId,subjId,chapId){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap); const b=await C.bundle(ctx);
  const grp=g=>`<div class="bgroup" style="margin-bottom:22px"><h3><span>${g.title}</span><span class="pagebadge">ص ${C.ar(g.pages)}</span></h3>${g.note?`<p class="muted" style="font-size:.88em">${C.t(g.note)}</p>`:''}
    ${g.items.map(it=>`<div class="bq"><div><span class="qn">${C.t(it.n)}</span><span style="font-weight:800">${C.t(it.q)}</span></div>${it.fig?`<div class="figure" style="margin-top:8px">${C.fig.make(it.fig)}</div>`:''}
    ${(it.parts||[]).map(p=>`<div class="sub"><span class="qtxt">${C.t(p.n)} ${C.t(p.q)}</span>${p.fig?`<div class="figure" style="margin-top:6px">${C.fig.make(p.fig)}</div>`:''}<br><button class="btn soft small toggle" data-tg>${C.icon('eye',16)} أظهر الإجابة</button><div class="ans hidden">${C.t(p.a)}${p.fig2?`<div class="figure" style="margin-top:6px;background:transparent">${C.fig.make(p.fig2)}</div>`:''}${p.note?`<div class="box note"><span class="tag">توضيح المصدر</span>${C.t(p.note)}</div>`:''}${p.src?`<div class="muted" style="font-size:.8em;margin-top:4px">${C.t(p.src)}</div>`:''}</div></div>`).join('')}
    ${it.note&&!it.a?`<button class="btn soft small toggle" data-tg style="margin-top:8px">${C.icon('eye',16)} أظهر الإجابة</button><div class="ans hidden">${C.t(it.note)}</div>`:''}
    ${it.a?`<button class="btn soft small toggle" data-tg style="margin-top:8px">${C.icon('eye',16)} أظهر الإجابة</button><div class="ans hidden">${C.t(it.a)}${it.fig2?`<div class="figure" style="margin-top:6px;background:transparent">${C.fig.make(it.fig2)}</div>`:''}${it.note?`<div class="box note"><span class="tag">توضيح المصدر</span>${C.t(it.note)}</div>`:''}${it.src?`<div class="muted" style="font-size:.8em;margin-top:4px">${C.t(it.src)}</div>`:''}</div>`:''}</div>`).join('')}</div>`;
  page({title:'حل أسئلة الكتاب',back:chapHref(ctx),crumbs:chapCrumbs(ctx,'حل الأسئلة'),body:`${learnTabs(ctx,'qa')}
    <div class="card row" style="margin-bottom:14px;flex-wrap:wrap"><span class="grow muted">أسئلة الكتاب بترقيمها الأصلي وإجاباتها المستندة إلى الكتاب، مع تمييز الاستنتاجات والتنبيهات.</span><button class="btn small ghost" id="sh">إظهار كل الإجابات</button><button class="btn small gray" id="hd">إخفاء الكل</button></div>${b.bookq.map(grp).join('')}`});
  bindBlocks();
  $('#sh').onclick=()=>$$('.ans.hidden').forEach(a=>{ a.classList.remove('hidden'); });
  $('#hd').onclick=()=>$$('.bq .ans').forEach(a=>a.classList.add('hidden'));
};

/* ---------- الاختبار الإلكتروني ---------- */
V.quiz=async function(stageId,subjId,chapId){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap); const b=await C.bundle(ctx);
  page({title:'الاختبار الإلكتروني',back:chapHref(ctx),crumbs:chapCrumbs(ctx,'الاختبار'),body:`${learnTabs(ctx,'quiz')}<div id="qz"></div>`});
  C.quiz.run($('#qz'),b.quiz,{title:'الاختبار الشامل — الفصل '+C.ar(ctx.chap.num),saveKey:pre(ctx)+'quiz',onFinish:()=>C.saveMeta(ctx,C.chapProgress(ctx,b))});
};

/* ---------- المراجعة السريعة والقاموس ---------- */
V.review=async function(stageId,subjId,chapId){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap); const b=await C.bundle(ctx);
  const cards=b.lessons.flatMap(l=>l.topics).map(t=>({t,items:t.blocks.filter(x=>['def','rule','formula','note'].includes(x.t))})).filter(x=>x.items.length);
  page({title:'مراجعة سريعة',back:chapHref(ctx),crumbs:chapCrumbs(ctx,'المراجعة'),body:`${learnTabs(ctx,'review')}<p class="muted">أهم التعاريف والقواعد والملاحظات في صفحة واحدة.</p>${cards.map(c=>`<h3 style="color:var(--c-dark);margin-top:18px"><a href="${chapHref(ctx,'learn',c.t.id)}">${c.t.title}</a></h3>${c.items.map(blk).join('')}`).join('')}`});
};
V.gloss=async function(stageId,subjId,chapId){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap); const b=await C.bundle(ctx);
  page({title:'قاموس المصطلحات',back:chapHref(ctx),crumbs:chapCrumbs(ctx,'القاموس'),body:`${learnTabs(ctx,'gloss')}<div class="search" style="margin-bottom:12px">${C.icon('search',20)}<input id="gq" placeholder="ابحث في المصطلحات…"></div><div class="gl" id="gl"></div>`});
  const draw=q=>{ const n=C.norm(q||''); $('#gl').innerHTML=b.glossary.filter(g=>!n||C.norm(g.ar+g.en+g.def).includes(n)).map(g=>`<div class="it"><b>${C.t(g.ar)}</b>${g.en?`<span class="en">${g.en}</span>`:''} <span class="pagebadge">ص ${C.ar(g.p)}</span><div>${C.t(g.def)}</div></div>`).join('')||'<p class="muted center">لا نتائج</p>'; };
  draw(); $('#gq').oninput=e=>draw(e.target.value);
};

/* ---------- الامتحانات ---------- */
function paper(m,ctx,key){
  const part=(p,qi,pi)=>{
    let x=`<div class="pt"><span class="pn">${['أ','ب','جـ','د','هـ','و','ز'][pi]})</span><span class="px">${C.t(p.x)}</span><span class="pm">(${C.ar(p.m)})</span></div>`;
    if(p.opts) x+=`<div class="popts">${p.opts.map((o,i)=>`<span>${['أ','ب','جـ','د'][i]}- ${C.t(o)}</span>`).join('')}</div>`;
    if(key) x+=`<div class="pkey"><b>الإجابة:</b> ${C.t(p.ans||'')}${p.mk?` <i>(${C.t(p.mk)})</i>`:''}</div>`;
    else if(p.lines) x+=`<div class="plines">${'<i></i>'.repeat(p.lines)}</div>`; else if(p.box) x+=`<div class="pbox" style="height:${p.box}mm"></div>`;
    return x; };
  return `<div class="paper"><div class="ph"><div class="h1">${key?'الإجابات النموذجية وتوزيع الدرجات — ':''}امتحان مادة الكيمياء</div><div class="h2">${ctx.stageObj.name} — الفصل ${C.ar(ctx.chap.num)}: ${ctx.chap.name} — ${m.title}</div>
    <div class="h3"><span>الزمن: ${m.time}</span><span>الدرجة الكلية: ${C.ar(m.total)}</span></div></div>
    ${key?'':`<div class="pf"><span>اسم الطالب: ..........................................</span><span>الصف والشعبة: ................</span><span>التاريخ: ................</span><span class="sc">الدرجة: ........ / ${C.ar(m.total)}</span></div><div class="pnote">ملاحظة: أجب عن جميع الأسئلة الآتية.</div>`}
    ${m.questions.map((q,qi)=>`<div class="pq"><div class="pqh"><b>السؤال ${['الأول','الثاني','الثالث','الرابع','الخامس'][qi]}: ${C.t(q.title)}</b><span>(${C.ar(q.parts.reduce((a,p)=>a+p.m,0))} درجة)</span></div>${q.parts.map((p,pi)=>part(p,qi,pi)).join('')}</div>`).join('')}
    <div class="pend">انتهت الأسئلة — مع تمنياتنا لكم بالتوفيق</div><div class="pcred">${C.esc(C.cfg.author||'')} — ${C.esc(C.cfg.name)}</div></div>`;
}
V.exams=async function(stageId,subjId,chapId,mid,mode){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap); const b=await C.bundle(ctx); const E=b.exams;
  if(mid){
    const m=E.models.find(x=>x.id===mid); if(!m) return V.notfound(); const key=mode==='key';
    const file=E.dir+(key?m.keyFile:m.file);
    page({title:m.title,back:chapHref(ctx,'exams'),crumbs:chapCrumbs(ctx,`<a href="${chapHref(ctx,'exams')}">الامتحانات</a>`),
      body:`<div class="tabs"><a class="tab ${key?'':'on'}" href="${chapHref(ctx,'exams',mid)}">ورقة الامتحان</a><a class="tab ${key?'on':''}" href="${chapHref(ctx,'exams',mid,'key')}">الإجابات النموذجية</a></div>
      <div class="row" style="flex-wrap:wrap;margin-bottom:12px;gap:8px"><a class="btn" href="${file}" download>${C.icon('download',18)} تحميل PDF</a><button class="btn ghost" id="pp">${C.icon('print',18)} طباعة مباشرة</button><a class="btn gray" href="${file}" target="_blank" rel="noopener">${C.icon('eye',18)} فتح PDF</a></div>
      <div class="paper-wrap" id="pw">${paper(m,ctx,key)}</div>`});
    $('#pp').onclick=()=>{ document.body.classList.add('print-paper'); window.print(); setTimeout(()=>document.body.classList.remove('print-paper'),500); };
    return;
  }
  page({title:'امتحانات الفصل',back:chapHref(ctx),crumbs:chapCrumbs(ctx,'الامتحانات'),body:`<p class="muted">ثلاثة نماذج امتحانية، كل نموذج من خمسة أسئلة رئيسية (الدرجة ${C.ar(100)}) بحجم A4 وباللون الأسود لتسهيل الطباعة، مع ملف مستقل للإجابات النموذجية وتوزيع الدرجات.</p>
    ${C.pwa?C.pwa.pdfButton():''}
    <div class="examlist">${E.models.map(m=>`<div class="examcard"><div class="letter">${m.id}</div><div class="grow"><b>${m.title}</b><div class="muted" style="font-size:.85em">${C.ar(m.questions.length)} أسئلة — ${m.time} — ${C.ar(m.total)} درجة</div><div class="acts"><a class="btn small" href="${chapHref(ctx,'exams',m.id)}">${C.icon('eye',16)} معاينة</a><a class="btn small ghost" href="${E.dir+m.file}" download>${C.icon('download',16)} PDF</a><a class="btn small gray" href="${E.dir+m.keyFile}" download>${C.icon('check',16)} الإجابات</a></div></div></div>`).join('')}</div>`});
  if(C.pwa) C.pwa.bindCard();
};

/* ---------- المختبر ---------- */
V.lab=async function(stageId,subjId,chapId,labId){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap); const b=await C.bundle(ctx), d=C.store.get();
  if(labId){ const lab=b.labs.find(l=>l.id===labId); if(!lab) return V.notfound();
    page({title:lab.title,back:chapHref(ctx,'lab'),crumbs:chapCrumbs(ctx,`<a href="${chapHref(ctx,'lab')}">المختبر</a>`),wide:true,body:`<div id="labroot"></div>`});
    return C.lab.open($('#labroot'),lab,{ctx,key:pre(ctx)+lab.id,onDone:()=>C.saveMeta(ctx,C.chapProgress(ctx,b))}); }
  const card=l=>{ const st=d.labs[pre(ctx)+l.id]; return `<a class="tile" href="${chapHref(ctx,'lab',l.id)}"><div class="ti">${C.icon(l.icon||'flask',28)}</div><div class="grow"><b>${l.title}</b><small>${l.kind==='tool'?'أداة تعليمية تفاعلية':'تجربة مختبرية'} — ${l.pageLabel}</small></div>${st&&st.done?`<span class="chip" style="background:var(--ok-soft);color:var(--ok)">${C.icon('check',14)} أُنجزت</span>`:''}</a>`; };
  page({title:'المختبر التفاعلي',back:chapHref(ctx),crumbs:chapCrumbs(ctx,'المختبر'),body:`<div class="box note" style="margin:8px 0 18px"><span class="tag">تنبيه السلامة</span>${C.cfg.labDisclaimer}</div>
    <div class="sec-title" style="margin-top:6px">${C.icon('flask',22)} التجارب المختبرية (من الكتاب)</div><div class="tiles">${b.labs.filter(l=>l.kind!=='tool').map(card).join('')}</div>
    <div class="sec-title">${C.icon('atom',22)} أدوات تعليمية تفاعلية</div><div class="tiles">${b.labs.filter(l=>l.kind==='tool').map(card).join('')}</div>`});
};

/* ---------- البحث الشامل ---------- */
async function buildIndex(){
  if(C._idx) return C._idx; const idx=[];
  for(const st of C.stages.stages) for(const sj of st.subjects||[]) for(const ch of sj.chapters){ if(ch.status!=='ready') continue;
    const ctx={stage:st.id,subj:sj.id,chap:ch,stageObj:st,subjObj:sj}; const b=await C.bundle(ctx), ref=(multi()?st.short+' — ':'')+`الفصل ${C.ar(ch.num)}`;
    b.lessons.forEach(l=>l.topics.forEach(t=>idx.push({k:'موضوع',t:t.title,x:t.blocks.map(x=>[x.x,x.q,x.a,x.term,x.title].filter(Boolean).join(' ')).join(' '),h:chapHref(ctx,'learn',t.id),ref})));
    b.glossary.forEach(g=>idx.push({k:'مصطلح',t:g.ar+(g.en?' — '+g.en:''),x:g.def,h:chapHref(ctx,'gloss'),ref}));
    b.bookq.forEach(g=>g.items.forEach(it=>idx.push({k:'سؤال الكتاب',t:C.plain(it.n+' '+it.q),x:(it.parts||[]).map(p=>p.q+' '+p.a).join(' ')+(it.a||''),h:chapHref(ctx,'qa'),ref})));
    b.labs.forEach(l=>idx.push({k:'مختبر',t:l.title,x:l.goal,h:chapHref(ctx,'lab',l.id),ref}));
  }
  return C._idx=idx;
}
V.search=async function(q){
  C.setTheme(null); q=decodeURIComponent(q||''); const idx=await buildIndex(), n=C.norm(q);
  const hits=n?idx.map(i=>({i,s:(C.norm(i.t).includes(n)?3:0)+(C.norm(i.x||'').includes(n)?1:0)})).filter(h=>h.s).sort((a,b)=>b.s-a.s).slice(0,40):[];
  page({title:'البحث',back:'#/',body:`<form class="search" id="sf">${C.icon('search',22)}<input id="sq" value="${C.esc(q)}" placeholder="ابحث…" autofocus><button class="btn small" type="submit">بحث</button></form>
    <div style="margin-top:14px">${n?(hits.length?hits.map(h=>`<a class="res" href="${h.i.h}"><span class="kind">${h.i.k}</span><b>${C.t(h.i.t)}</b><br><small>${h.i.ref} — ${C.plain((h.i.x||'')).slice(0,110)}…</small></a>`).join(''):'<p class="muted center">لا توجد نتائج مطابقة.</p>'):'<p class="muted center">اكتب كلمة للبحث في الدروس والتعاريف والأسئلة والمختبر.</p>'}</div>`});
  $('#sf').onsubmit=e=>{ e.preventDefault(); location.hash='#/search/'+encodeURIComponent($('#sq').value.trim()); };
};

/* ---------- المفضلة والإحصائيات والإعدادات ---------- */
V.favs=function(){ C.setTheme(null); const f=Object.values(C.store.get().fav);
  page({title:'المفضلة',body:f.length?`<div class="toplist">${f.map(x=>`<a class="topic" href="${x.href}"><span style="color:#f59e0b">${C.icon('starf',22)}</span><span class="grow"><b>${x.title}</b><small>${x.chap}</small></span></a>`).join('')}</div>`:`<div class="card center muted">${C.icon('star',40)}<p>لم تضف مواضيع إلى المفضلة بعد.<br>اضغط النجمة في أعلى أي موضوع.</p></div>`}); };
V.stats=async function(){ C.setTheme(null); const d=C.store.get(), s=gStats(); const rows=[];
  for(const st of C.stages.stages) for(const sj of st.subjects||[]) for(const ch of sj.chapters){ if(ch.status!=='ready') continue; const ctx={stage:st.id,subj:sj.id,chap:ch}; const b=await C.bundle(ctx), p=C.chapProgress(ctx,b), h=d.quiz[pre(ctx)+'quiz']||[];
    rows.push(`<div class="card" style="margin-bottom:12px"><b>${multi()?st.short+' — ':''}الفصل ${C.ar(ch.num)}: ${ch.name}</b>${miniBar(p.pct)}<div class="muted" style="font-size:.85em">${C.ar(p.done)} من ${C.ar(p.total)} إنجازات — ${C.ar(p.pct)}٪</div>
      ${h.length?`<div class="hist"><b class="muted">نتائج الاختبارات</b>${h.slice(-6).reverse().map(r=>`<div><span>${new Date(r.t).toLocaleDateString('ar-IQ')}</span><span>${C.ar(r.score)}٪ (${C.ar(r.c)}/${C.ar(r.n)})</span></div>`).join('')}</div>`:'<div class="muted" style="font-size:.85em;margin-top:6px">لم تُجرِ اختباراً بعد.</div>'}</div>`); }
  const all=Object.values(d.quiz).flat(); const avg=all.length?Math.round(all.reduce((a,r)=>a+r.score,0)/all.length):0, best=all.length?Math.max(...all.map(r=>r.score)):0;
  page({title:'إحصائياتي',body:`<div class="stats3"><div class="stat"><b>${C.ar(s.topics)}</b><span>مواضيع مكتملة</span></div><div class="stat"><b>${C.ar(avg)}٪</b><span>متوسط الاختبارات</span></div><div class="stat"><b>${C.ar(best)}٪</b><span>أفضل نتيجة</span></div></div><div class="sec-title">${C.icon('chart',22)} الفصول</div>${rows.join('')}`}); };
V.settings=function(){ C.setTheme(null); const s=C.store.get().settings;
  page({title:'الإعدادات',body:`<div class="card" style="display:grid;gap:14px">
    <div class="row"><b class="grow">${C.icon(s.theme==='dark'?'moon':'sun',20)} الوضع الليلي</b><button class="btn small ${s.theme==='dark'?'':'gray'}" id="s-th">${s.theme==='dark'?'مفعّل':'غير مفعّل'}</button></div>
    <div class="row"><b class="grow">${C.icon('text',20)} حجم خط الشرح</b><button class="btn small gray" id="s-m">A−</button><span id="s-v" style="min-width:48px;text-align:center;font-weight:800">${C.ar(Math.round(s.fs*100))}٪</span><button class="btn small gray" id="s-p">A+</button></div>
    <div class="row"><b class="grow">${C.icon('edit',20)} تظليل الماركر الأصفر</b><button class="btn small ${s.marker?'':'gray'}" id="s-mk">${s.marker?'مفعّل':'غير مفعّل'}</button></div>
    <div class="row"><b class="grow">${C.icon('bolt',20)} المؤثرات الصوتية (اختيارية)</b><button class="btn small ${s.sound?'':'gray'}" id="s-sd">${s.sound?'مفعّلة':'غير مفعّلة'}</button></div></div>
    ${C.pwa?C.pwa.settingsCard():''}
    <div class="card" style="margin-top:14px"><b>إعادة ضبط التقدم والنتائج</b><p class="muted">يحذف تقدمك ونتائج الاختبارات والمفضلة من هذا الجهاز فقط.</p><button class="btn small" style="background:var(--bad)" id="s-rs">${C.icon('reset',16)} إعادة الضبط</button></div>
    <p class="muted center" style="margin-top:18px">${C.cfg.name} — النسخة ${C.ver}</p>`});
  if(C.pwa) C.pwa.bindCard();
  const st=()=>{ C.store.save(); C.applySettings(); V.settings(); };
  $('#s-th').onclick=()=>{ s.theme=s.theme==='dark'?'light':'dark'; st(); };
  $('#s-m').onclick=()=>{ s.fs=Math.max(.85,+(s.fs-.1).toFixed(2)); st(); }; $('#s-p').onclick=()=>{ s.fs=Math.min(1.5,+(s.fs+.1).toFixed(2)); st(); };
  $('#s-mk').onclick=()=>{ s.marker=!s.marker; st(); }; $('#s-sd').onclick=()=>{ s.sound=!s.sound; st(); };
  $('#s-rs').onclick=()=>{ if(confirm('هل تريد حذف كل تقدمك ونتائجك؟')){ C.store.reset(); C._b={}; C.toast('تمت إعادة الضبط','ok'); V.settings(); } };
};
V.notfound=function(){ C.setTheme(null); page({title:'غير موجود',back:'#/',body:`<div class="card center"><h2>الصفحة غير موجودة</h2><a class="btn" href="#/">العودة إلى الرئيسية</a></div>`}); };
})();
