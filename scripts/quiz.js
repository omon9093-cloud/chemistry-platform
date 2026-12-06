/* quiz.js — محرك الاختبارات المشترك (الاختبار الإلكتروني للفصل واختبارات المختبر القصيرة)
   أنواع الأسئلة: mcq اختيار | tf صح وخطأ | fill إكمال | match مطابقة | calc مسألة | define تعريف | reason تعليل */
(function(){
'use strict';
const C=window.Chem, Q=C.quiz={};
const TYPES={mcq:'اختيار من متعدد',tf:'صح أو خطأ',fill:'إكمال الفراغ',match:'مطابقة',calc:'مسألة',define:'تعريف',reason:'تعليل',eq:'معادلة / رمز'};
const SELF={define:1,reason:1};
const LET=['أ','ب','جـ','د','هـ'];

Q.run=function(el,all,opt){
  opt=opt||{}; let qs=all.slice(), i=0, res=[], locked=false;
  const key=opt.saveKey;
  function intro(){
    const total=all.length;
    el.innerHTML=`<div class="qcard center fade-in"><div style="color:var(--c)">${C.icon('question',46)}</div><h2>${C.esc(opt.title||'اختبر نفسك')}</h2>
      <p class="muted">${total} سؤالاً متنوعاً من الكتاب المدرسي. يصحَّح معظمها تلقائياً مع بيان سبب الإجابة الصحيحة.</p>
      <div class="row" style="justify-content:center;flex-wrap:wrap;margin:12px 0">
        <button class="btn" id="qgo">${C.icon('play',18)} ابدأ الاختبار الكامل</button>
        ${total>10?`<button class="btn ghost" id="qquick">${C.icon('bolt',18)} اختبار سريع (10)</button>`:''}</div>
      ${histHTML()}</div>`;
    C.$('#qgo',el).onclick=()=>start(all,false);
    const qq=C.$('#qquick',el); if(qq) qq.onclick=()=>start(C.shuffle(all).slice(0,10),true);
  }
  function histHTML(){
    const h=key?(C.store.get().quiz[key]||[]):[]; if(!h.length) return '';
    return `<div class="hist"><b class="muted">نتائجك السابقة</b>${h.slice(-5).reverse().map(r=>`<div><span>${new Date(r.t).toLocaleDateString('ar-IQ')}</span><span>${C.ar(r.score)}٪ — ${C.ar(r.c)} من ${C.ar(r.n)}</span></div>`).join('')}</div>`;
  }
  function start(list,quick,shuffle){
    qs=(shuffle===false?list:C.shuffle(list)).slice(); i=0; res=[]; show();
  }
  function show(){
    if(i>=qs.length) return finish();
    const q=qs[i]; locked=false;
    el.innerHTML=`<div class="qprog"><i style="width:${i/qs.length*100}%"></i></div>
      <div class="muted" style="font-weight:700;margin-bottom:6px">السؤال ${C.ar(i+1)} من ${C.ar(qs.length)}</div>
      <div class="qcard fade-in"><span class="qtype">${TYPES[q.type]||''}</span>${q.p?` <span class="pagebadge">ص ${C.ar(q.p)}</span>`:''}
      <div class="qt">${C.t(q.q)}</div><div id="qb"></div><div id="qfb"></div><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn hide" id="qnext">${i+1<qs.length?'التالي':'إنهاء الاختبار'} ${C.icon('next',18)}</button></div></div>`;
    const body=C.$('#qb',el);
    ({mcq:mcq,tf:tf,fill:fill,match:match,calc:calc,define:self,reason:self,eq:fill})[q.type](q,body);
    C.$('#qnext',el).onclick=()=>{ i++; show(); window.scrollTo({top:0,behavior:'smooth'}); };
  }
  function done(q,ok,extra){
    if(locked) return; locked=true; res.push({q,ok}); C.sfx(ok?'ok':'bad');
    const fb=C.$('#qfb',el);
    fb.innerHTML=`<div class="fbbox ${ok?'ok':'bad'}"><b>${ok?'إجابة صحيحة ✓':'إجابة غير صحيحة ✗'}</b>${extra?'<div>'+extra+'</div>':''}${q.why?`<div style="margin-top:6px">${C.t(q.why)}</div>`:''}${q.p?`<div class="muted" style="font-size:.85em;margin-top:4px">المصدر: كتاب الكيمياء ص${C.ar(q.p)}</div>`:''}</div>`;
    C.$('#qnext',el).classList.remove('hide');
  }
  function mcq(q,body){
    const order=C.shuffle(q.opts.map((o,k)=>({o,k})));
    body.innerHTML=`<div class="opts">${order.map((x,n)=>`<button class="opt" data-k="${x.k}"><span class="k">${LET[n]}</span><span>${C.t(x.o)}</span></button>`).join('')}</div>`;
    C.$$('.opt',body).forEach(b=>b.onclick=()=>{ if(locked) return; const k=+b.dataset.k, ok=k===q.a;
      C.$$('.opt',body).forEach(x=>{ x.disabled=true; if(+x.dataset.k===q.a) x.classList.add('ok'); }); if(!ok) b.classList.add('bad');
      done(q,ok,ok?'':'الصحيح: '+C.t(q.opts[q.a])); });
  }
  function tf(q,body){
    body.innerHTML=`<div class="opts"><button class="opt" data-v="1"><span class="k">✓</span>صح</button><button class="opt" data-v="0"><span class="k">✗</span>خطأ</button></div>`;
    C.$$('.opt',body).forEach(b=>b.onclick=()=>{ if(locked) return; const v=b.dataset.v==='1', ok=v===q.a;
      C.$$('.opt',body).forEach(x=>{ x.disabled=true; if((x.dataset.v==='1')===q.a) x.classList.add('ok'); }); if(!ok) b.classList.add('bad');
      done(q,ok,q.a?'':(q.fix?'التصحيح: '+C.t(q.fix):'')); });
  }
  function fill(q,body){
    body.innerHTML=`<input class="inp" id="fin" autocomplete="off" placeholder="اكتب إجابتك هنا" ${q.ltr?'dir="ltr"':''}><div class="row" style="margin-top:10px;gap:8px"><button class="btn" id="fgo">تحقق</button>${q.hint?`<button class="btn soft" id="fh">${C.icon('hint',18)} تلميح</button>`:''}</div><div id="fhint" class="muted" style="margin-top:6px"></div>`;
    const inp=C.$('#fin',body); const go=()=>{ if(locked) return; const v=C.norm(inp.value); if(!v){ C.toast('اكتب إجابتك أولاً'); return; }
      const ok=q.a.some(a=>C.norm(a)===v); inp.disabled=true; done(q,ok,ok?'':'الإجابة الصحيحة: <b>'+C.t(q.a[0])+'</b>'); };
    C.$('#fgo',body).onclick=go; inp.onkeydown=e=>{ if(e.key==='Enter') go(); };
    const h=C.$('#fh',body); if(h) h.onclick=()=>{ C.$('#fhint',body).innerHTML=C.t(q.hint); };
  }
  function calc(q,body){
    body.innerHTML=`<input class="inp" id="cin" inputmode="decimal" dir="ltr" placeholder="الناتج (رقم)" style="text-align:center"><div class="row" style="margin-top:10px"><button class="btn" id="cgo">تحقق</button></div>`;
    const go=()=>{ if(locked) return; const v=parseFloat(C.$('#cin',body).value.replace('−','-').replace('،','.')); if(isNaN(v)){ C.toast('أدخل رقماً'); return; }
      const ok=Math.abs(v-q.a)<=(q.tol||0); C.$('#cin',body).disabled=true; done(q,ok,ok?'':'الناتج الصحيح: <b dir="ltr" style="display:inline-block">'+q.a+'</b>'); };
    C.$('#cgo',body).onclick=go;
  }
  function match(q,body){
    const L=q.pairs.map((p,k)=>({t:p[0],k})), R=C.shuffle(q.pairs.map((p,k)=>({t:p[1],k})));
    body.innerHTML=`<div class="match"><div class="col">${L.map(x=>`<button class="mi" data-s="l" data-k="${x.k}">${C.t(x.t)}</button>`).join('')}</div><div class="col">${R.map(x=>`<button class="mi" data-s="r" data-k="${x.k}">${C.t(x.t)}</button>`).join('')}</div></div><div class="muted" style="margin-top:8px;font-size:.85em">اضغط عنصراً من العمود الأول ثم ما يناسبه من العمود الثاني.</div>`;
    let sel=null, errs=0, got=0;
    C.$$('.mi',body).forEach(b=>b.onclick=()=>{ if(locked||b.classList.contains('done')) return;
      if(b.dataset.s==='l'){ C.$$('.mi[data-s=l]',body).forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); sel=b; return; }
      if(!sel){ C.toast('اختر من العمود الأول أولاً'); return; }
      if(sel.dataset.k===b.dataset.k){ sel.classList.remove('sel'); sel.classList.add('done'); b.classList.add('done'); sel=null; got++; C.sfx('ok');
        if(got===L.length) done(q,errs===0,errs?'أخطأتَ في '+C.ar(errs)+' محاولة/محاولات أثناء المطابقة.':''); }
      else{ errs++; b.classList.add('bad'); setTimeout(()=>b.classList.remove('bad'),400); C.sfx('bad'); } });
  }
  function self(q,body){
    body.innerHTML=`<p class="muted">فكّر في إجابتك (اكتبها على ورقة)، ثم اكشف الإجابة النموذجية وقيّم نفسك.</p><button class="btn soft" id="rv">${C.icon('eye',18)} اكشف الإجابة النموذجية</button><div id="mod"></div>`;
    C.$('#rv',body).onclick=function(){ this.classList.add('hide'); C.$('#mod',body).innerHTML=`<div class="ans">${C.t(q.a)}</div><div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="btn" id="yes">✓ كانت إجابتي صحيحة</button><button class="btn gray" id="no">✗ لم أُصب</button></div>`;
      C.$('#yes',body).onclick=()=>done(q,true); C.$('#no',body).onclick=()=>done(q,false); };
  }
  function finish(){
    const n=res.length, c=res.filter(r=>r.ok).length, w=n-c, pct=Math.round(c/n*100);
    if(key){ const d=C.store.get(); d.quiz[key]=(d.quiz[key]||[]).concat([{t:Date.now(),score:pct,c,w,n}]).slice(-20); C.store.save(); }
    const E=C.cfg.encouragement, msg=C.pick(pct>=85?E.quizHigh:pct>=60?E.quizMid:E.quizLow);
    const wrong=res.filter(r=>!r.ok);
    el.innerHTML=`<div class="qcard score fade-in"><div class="ring" style="--p:${pct}"><div>${C.ar(pct)}٪</div></div><h2>${msg}</h2>
      <div class="stats3" style="margin:12px 0"><div class="stat"><b>${C.ar(n)}</b><span>الأسئلة</span></div><div class="stat"><b style="color:var(--ok)">${C.ar(c)}</b><span>صحيحة</span></div><div class="stat"><b style="color:var(--bad)">${C.ar(w)}</b><span>خاطئة</span></div></div>
      <div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px"><button class="btn" id="again">${C.icon('shuffle',18)} إعادة الاختبار (ترتيب جديد)</button>${w?`<button class="btn ghost" id="redo">إعادة الأسئلة الخاطئة فقط</button>`:''}</div></div>
      ${w?`<h3 style="margin-top:18px">مراجعة الأسئلة الخاطئة</h3>${wrong.map(r=>`<div class="review-item"><b>${C.t(r.q.q)}</b><div class="muted" style="margin-top:4px">${reviewAns(r.q)}</div></div>`).join('')}`:''}
      ${histHTML()}`;
    C.$('#again',el).onclick=()=>start(all,false);
    const rd=C.$('#redo',el); if(rd) rd.onclick=()=>start(wrong.map(r=>r.q),false);
    if(opt.onFinish) opt.onFinish({pct,c,w,n});
  }
  function reviewAns(q){
    if(q.type==='mcq') return 'الصحيح: '+C.t(q.opts[q.a]);
    if(q.type==='tf') return 'الصحيح: '+(q.a?'صح':'خطأ'+(q.fix?' — '+C.t(q.fix):''));
    if(q.type==='fill'||q.type==='eq') return 'الصحيح: '+C.t(q.a[0]);
    if(q.type==='calc') return 'الصحيح: '+q.a;
    if(q.type==='match') return q.pairs.map(p=>C.t(p[0])+' ← '+C.t(p[1])).join('<br>');
    return C.t(q.a);
  }
  if(opt.autostart) start(all,false,opt.noshuffle===false?true:false); else intro();
};
})();
