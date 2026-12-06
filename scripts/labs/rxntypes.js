/* rxntypes.js — أداة تصنيف أنواع التفاعلات الكيميائية (ص47–51) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
const SUBS='₀₁₂₃₄₅₆₇₈₉';
const sub=s=>s.replace(/([A-Za-z\)])(\d+)/g,(m,a,d)=>a+d.split('').map(x=>SUBS[+x]).join(''));
const ITEMS=[
 ['2K + Br2 → 2KBr','a','مثال الكتاب ص47'],['2CO + O2 → 2CO2','a','ص48'],['H2 + I2 → 2HI','a','نشاط ص51'],
 ['CaCO3 → CaO + CO2','d','ص48'],['2KClO3 → 2KCl + 3O2','d','ص48'],['2HBr → H2 + Br2','d','نشاط ص51'],
 ['Zn + CuSO4 → Cu + ZnSO4','s','ص48'],['Cu + 2AgNO3 → Cu(NO3)2 + 2Ag','s','ص49'],['Zn + 2HCl → ZnCl2 + H2','s','نشاط ص51'],
 ['Hg(NO3)2 + 2KI → HgI2 + 2KNO3','t','ص49'],['2KOH + H2SO4 → K2SO4 + 2H2O','t','نشاط ص51']];
const BINS=[['a','اتحاد','#fef3c7','#f59e0b'],['d','تفكك','#ede9fe','#8b5cf6'],['s','استبدال أحادي','#dcfce7','#22c55e'],['t','استبدال ثنائي','#fee2e2','#ef4444']];
C.labScenes.rxntypes=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 470'}); stage.appendChild(svg);
  let h=`<rect width="640" height="470" fill="#f8fafc"/>`;
  BINS.forEach((b,i)=>{ const x=14+i*156; h+=`<g id="bin_${b[0]}"><rect x="${x}" y="322" width="148" height="132" rx="16" fill="${b[2]}" stroke="${b[3]}" stroke-width="3" stroke-dasharray="8 5"/><text x="${x+74}" y="346" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#0f172a">${b[1]}</text><text id="cnt_${b[0]}" x="${x+74}" y="410" text-anchor="middle" font-size="34" font-weight="800" ${FONT} fill="${b[3]}">0</text></g>`; });
  svg.innerHTML=h;
  const bins={}; BINS.forEach((b,i)=>bins[b[0]]={x:14+i*156,y:322,w:148,h:132,n:0});
  const inBin=(p,b)=>p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h;
  let placed=0, selected=null; const order=ITEMS.map((_,i)=>i).sort(()=>Math.random()-.5);
  order.forEach((idx,pos)=>{ const it=ITEMS[idx], col=pos%2, row=Math.floor(pos/2), home={x:165+col*310,y:28+row*48};
    const g=kit.el('g',{transform:`translate(${home.x} ${home.y})`},`<rect x="-150" y="-19" width="300" height="38" rx="11" fill="#fff" stroke="#94a3b8" stroke-width="2.5"/><text y="6" text-anchor="middle" direction="ltr" font-size="${it[0].length>26?13:15}" font-weight="700" ${FONT} fill="#0f172a">${sub(it[0])}</text>`);
    svg.appendChild(g); let done=false;
    const drop=bk=>{ if(done) return; if(api.cur()!=='s1'){ api.wrongStep(); return; }
      if(bk===it[1]){ done=true; g.remove(); bins[bk].n++; $('#cnt_'+bk,svg).textContent=bins[bk].n; placed++; C.sfx('ok'); api.good('✓ صحيح — '+it[2]); if(selected===g) selected=null; if(placed===ITEMS.length) api.complete('s1'); }
      else { api.warn('ليس هذا النوع. تذكّر: اتحاد (مادتان ← مركب)، تفكك (مركب ← مادتان)، استبدال أحادي (عنصر + مركب)، استبدال ثنائي (تبادل أيونات بين مركبين).'); kit.glide(g,home,null,250); } };
    g._drop=drop;
    kit.drag(svg,g,{ onTap:()=>{ if(done) return; if(selected&&selected!==g) selected.querySelector('rect').setAttribute('stroke','#94a3b8'); selected=g; g.querySelector('rect').setAttribute('stroke','#f97316'); api.hint('اختر الآن المجموعة المناسبة (اضغط عليها).'); },
      onDrop:p=>{ for(const b of BINS){ if(inBin(p,bins[b[0]])){ drop(b[0]); return done; } } return false; } }); });
  BINS.forEach(b=>{ const el=$('#bin_'+b[0],svg); el.style.cursor='pointer'; el.addEventListener('click',()=>{ if(selected&&selected._drop){ const f=selected; f.querySelector('rect').setAttribute('stroke','#94a3b8'); selected=null; f._drop(b[0]); } }); });
  const t=kit.onStep(stage,api,{
    s2:()=>kit.ask(api,'q2','في التفاعل الباعث للحرارة تُكتب كلمة «طاقة» في جهة:',['المواد الناتجة','المواد المتفاعلة','فوق السهم فقط','لا تُكتب'],0,'s2','راجع ص50: الطاقة تنطلق فتظهر ناتجاً.'),
    s3:()=>kit.ask(api,'q3','شمعة مشتعلة: ما نوع التفاعل؟ وهل هو ماص أم باعث للحرارة؟',['احتراق — باعث للحرارة','احتراق — ماص للحرارة','تفكك — ماص للحرارة','اتحاد — ماص للحرارة'],0,'s3','تنتج الشمعة ضوءاً وحرارة عند احتراقها.') });
  return {destroy(){ clearInterval(t); }};
};
})();
