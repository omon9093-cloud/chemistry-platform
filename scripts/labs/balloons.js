/* balloons.js — نشاط ص17: البالونان والصوف والحائط */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
const FONT='font-family="Cairo,Tahoma,sans-serif"';
C.labScenes.balloons=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#fff6f3"/><rect x="570" width="70" height="380" fill="#e8d9c6"/><text x="605" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#6b5b36" ${FONT}>الحائط</text>
   <g transform="translate(150 300)"><rect x="-70" y="-8" width="140" height="40" rx="10" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><path d="M-60 0 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0" stroke="#94a3b8" stroke-width="3" fill="none"/><text y="24" text-anchor="middle" font-size="14" font-weight="700" fill="#334155" ${FONT}>قطعة الصوف</text></g>`;
  const wool={x:150,y:300};
  const balloon=(id,x,y,col)=>{ const g=kit.el('g',{id,transform:`translate(${x} ${y})`},`<ellipse rx="34" ry="42" fill="${col}" stroke="#0003" stroke-width="2"/><path d="M-6 42 L0 52 L6 42 Z" fill="${col}"/><path d="M0 52 Q-6 70 2 86" stroke="#64748b" fill="none"/><ellipse cx="-12" cy="-14" rx="8" ry="12" fill="#fff" opacity=".35"/><g class="ch"></g><text y="-52" text-anchor="middle" font-size="13" font-weight="800" fill="#334155" ${FONT} class="lb"></text>`); svg.appendChild(g); return g; };
  const b1=balloon('b1',300,110,'#60a5fa'), b2=balloon('b2',420,110,'#f472b6');
  b1.querySelector('.lb').textContent='البالون 1'; b2.querySelector('.lb').textContent='البالون 2';
  const rub={b1:0,b2:0}, charged={b1:false,b2:false}; let near=false, wall=false;
  const addCharges=g=>{ g.querySelector('.ch').innerHTML=[[-14,-4],[12,-12],[10,14],[-16,20],[0,4]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="8" fill="#fff" stroke="#1d4ed8"/><text y="4" text-anchor="middle" font-size="13" font-weight="800" fill="#1d4ed8">−</text></g>`).join(''); };
  const nearZone=(g,t)=>{ const m=g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/); return {x:+m[1],y:+m[2]}; };
  const mkDrag=(g,id,home)=>{
    let lp=null;
    kit.drag(svg,g,{home:false,enabled:()=>true,
      onStart:()=>{ lp=null; },
      onMove:(p,np)=>{ const s=api.cur(); const k=id;
        if((s==='s1'&&id==='b1')||(s==='s2'&&id==='b2')){ if(kit.dist(np,wool)<75){ if(lp) rub[k]+=kit.dist(p,lp); lp=p; if(rub[k]>520&&!charged[k]){ charged[k]=true; addCharges(g); api.complete(s); C.sfx('ok'); } } }
        if(s==='s3'||s==='s4') lp=p; },
      onDrop:(p,np)=>{ const s=api.cur();
        if(s==='s1'||s==='s2'){ const want=s==='s1'?'b1':'b2'; if(id!==want){ api.warn('الآن مرّر '+(s==='s1'?'البالون 1':'البالون 2')+' على الصوف.'); } else if(!charged[id]) api.warn('افرك البالون بالصوف ذهاباً وإياباً عدة مرات (اسحبه فوق القماش).'); g.setAttribute('transform',`translate(${home.x} ${home.y})`); return true; }
        if(s==='s3'){ const o=id==='b1'?b2:b1; const a=nearZone(g), bb=nearZone(o);
          if(kit.dist(a,bb)<110){ const dir=a.x<bb.x?-1:1; kit.glide(g,{x:a.x+dir*60,y:a.y},null,500); near=true; api.good('تنافر! ابتعد البالونان عن بعضهما.'); setTimeout(()=>{ g.setAttribute('transform',`translate(${home.x} ${home.y})`); api.complete('s3'); },900); } else { api.warn('قرّب أحد البالونين من الآخر أكثر.'); g.setAttribute('transform',`translate(${home.x} ${home.y})`); } return true; }
        if(s==='s4'){ const a=nearZone(g); if(a.x>480){ kit.glide(g,{x:545,y:a.y},null,400); api.good('ينجذب البالون إلى الحائط ويلتصق به.'); wall=true; setTimeout(()=>api.complete('s4'),500); } else { api.warn('قرّب البالون من الحائط (الجهة اليمنى).'); g.setAttribute('transform',`translate(${home.x} ${home.y})`); } return true; }
        api.wrongStep(); g.setAttribute('transform',`translate(${home.x} ${home.y})`); return true; } });
  };
  mkDrag(b1,'b1',{x:300,y:110}); mkDrag(b2,'b2',{x:420,y:110});
  /* خطوات 5 و6: أسئلة اختيار */
  const t=setInterval(()=>{ if(!document.body.contains(stage)){clearInterval(t);return;}
    if(api.cur()==='s5'&&!$('#q5',stage.parentNode)) q5(); if(api.cur()==='s6'&&!$('#q6',stage.parentNode)) q6(); },300);
  function ask(id,title,opts,ok,step,wrongMsg){ const p=api.panel(`<div id="${id}"><h3>${C.icon('question',20)} ${title}</h3><div class="chips">${opts.map((o,i)=>`<button class="chipb" data-i="${i}">${o}</button>`).join('')}</div></div>`);
    p.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if(+b.dataset.i===ok){ b.classList.add('sel'); p.querySelectorAll('.chipb').forEach(x=>x.disabled=true); api.complete(step); } else { b.style.opacity=.4; api.warn(wrongMsg); } }); }
  const q5=()=>ask('q5','شحنتا البالونين متشابهتان أم مختلفتان؟ وشحنة البالون والحائط؟',['البالونان متشابهان في الشحنة، والبالون والحائط مختلفان','البالونان مختلفان، والبالون والحائط متشابهان','كلها متشابهة','كلها متعادلة'],0,'s5','تذكّر: المتشابهان تنافرا، والمختلفان تجاذبا.');
  const q6=()=>ask('q6','ما وجه الشبه بين تجاذب الأيونين في المركب وانجذاب البالون إلى الحائط؟',['كلاهما تجاذب بين شحنتين مختلفتين','كلاهما تنافر بين شحنتين متشابهتين','كلاهما بلا شحنات','لا شبه بينهما'],0,'s6','فكّر في سبب التصاق البالون بالحائط.');
  return {destroy(){ clearInterval(t); }};
};
})();
