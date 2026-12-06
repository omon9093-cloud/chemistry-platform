/* binsort.js — مصنِّف عام بالسحب إلى مجموعات (يُستعمل في الفصول 4–6) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
const SUBS='₀₁₂₃₄₅₆₇₈₉', SUP={'+':'⁺','-':'⁻'};
const sub=s=>s.replace(/([A-Za-z\)])(\d+)/g,(m,a,d)=>a+d.split('').map(x=>SUBS[+x]).join(''));
/* cfg: {items:[[text,key,src,ltr]], bins:[[key,label,fill,stroke]], hint, onDone:()=>..., fmt:true|false} */
C.binSort=function(stage,api,cfg){
  const n=cfg.bins.length, bw=Math.floor((612-(n-1)*8)/n), H=470;
  const svg=kit.el('svg',{viewBox:'0 0 640 '+H}); stage.appendChild(svg);
  let h=`<rect width="640" height="${H}" fill="#f8fafc"/>`;
  cfg.bins.forEach((b,i)=>{ const x=14+i*(bw+8); h+=`<g id="bin_${b[0]}"><rect x="${x}" y="322" width="${bw}" height="132" rx="16" fill="${b[2]}" stroke="${b[3]}" stroke-width="3" stroke-dasharray="8 5"/><text x="${x+bw/2}" y="346" text-anchor="middle" font-size="${bw<130?13:15}" font-weight="800" ${FONT} fill="#0f172a">${b[1]}</text><text id="cnt_${b[0]}" x="${x+bw/2}" y="410" text-anchor="middle" font-size="34" font-weight="800" ${FONT} fill="${b[3]}">0</text></g>`; });
  svg.innerHTML=h;
  const bins={}; cfg.bins.forEach((b,i)=>bins[b[0]]={x:14+i*(bw+8),y:322,w:bw,h:132,n:0});
  const inBin=(p,b)=>p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h;
  let placed=0, selected=null; const items=cfg.items; const order=items.map((_,i)=>i).sort(()=>Math.random()-.5);
  order.forEach((idx,pos)=>{ const it=items[idx], col=pos%2, row=Math.floor(pos/2), home={x:165+col*310,y:28+row*48};
    const txt=cfg.fmt?sub(it[0]):it[0];
    const g=kit.el('g',{transform:`translate(${home.x} ${home.y})`},`<rect x="-150" y="-19" width="300" height="38" rx="11" fill="#fff" stroke="#94a3b8" stroke-width="2.5"/><text y="6" text-anchor="middle" ${cfg.fmt?'direction="ltr"':''} font-size="${txt.length>30?13:15}" font-weight="700" ${FONT} fill="#0f172a">${txt}</text>`);
    svg.appendChild(g); let done=false;
    const drop=bk=>{ if(done) return; if(api.cur()!=='s1'){ api.wrongStep(); return; }
      if(bk===it[1]){ done=true; g.remove(); bins[bk].n++; $('#cnt_'+bk,svg).textContent=bins[bk].n; placed++; C.sfx('ok'); api.good('✓ صحيح'+(it[2]?' — '+it[2]:'')); if(selected===g) selected=null; if(placed===items.length) api.complete('s1'); }
      else { api.warn(cfg.hint||'ليست هذه المجموعة، فكّر مرة أخرى.'); kit.glide(g,home,null,250); } };
    g._drop=drop;
    kit.drag(svg,g,{ onTap:()=>{ if(done) return; if(selected&&selected!==g) selected.querySelector('rect').setAttribute('stroke','#94a3b8'); selected=g; g.querySelector('rect').setAttribute('stroke','#f97316'); api.hint('اختر الآن المجموعة المناسبة (اضغط عليها).'); },
      onDrop:p=>{ for(const b of cfg.bins){ if(inBin(p,bins[b[0]])){ drop(b[0]); return done; } } return false; } }); });
  cfg.bins.forEach(b=>{ const el=$('#bin_'+b[0],svg); el.style.cursor='pointer'; el.addEventListener('click',()=>{ if(selected&&selected._drop){ const f=selected; f.querySelector('rect').setAttribute('stroke','#94a3b8'); selected=null; f._drop(b[0]); } }); });
  const map={}; (cfg.asks||[]).forEach(a=>{ map[a.step]=()=>kit.ask(api,'q'+a.step.slice(1),a.title,a.opts,a.ok,a.step,a.wrong); });
  return kit.onStep(stage,api,map);
};
})();
