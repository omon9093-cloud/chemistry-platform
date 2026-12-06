/* ionize.js — تأين الحوامض والقواعد في الماء (ص72–78) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.ionize=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 400'}); stage.appendChild(svg);
  const SP=[ // id, label, step, kind, pos ion, neg ion, nPos, nNeg
   ['hcl','HCl','s1','acid','H⁺','Cl⁻',1,1],['h2so4','H₂SO₄','s2','acid','H⁺','SO₄²⁻',2,1],['h3po4','H₃PO₄','s3','acid','H⁺','PO₄³⁻',3,1],
   ['naoh','NaOH','s4','base','Na⁺','OH⁻',1,1],['caoh','Ca(OH)₂','s5','base','Ca²⁺','OH⁻',1,2],['aloh','Al(OH)₃','s6','base','Al³⁺','OH⁻',1,3]];
  let h=`<rect width="640" height="400" fill="#f8fafc"/><rect x="70" y="150" width="320" height="200" rx="18" fill="#dbeafe" fill-opacity=".7" stroke="#60a5fa" stroke-width="3"/><text x="230" y="178" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#1e40af">ماء</text><g id="ions"></g><g id="mol"></g>`;
  SP.forEach((s,i)=>{ const y=30+i*52; h+=`<g class="sp" data-i="${i}" transform="translate(540 ${y})" style="cursor:pointer"><rect x="-80" y="-20" width="160" height="40" rx="12" fill="${s[3]==='acid'?'#fee2e2':'#dbeafe'}" stroke="${s[3]==='acid'?'#ef4444':'#3b82f6'}" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="17" font-weight="800" direction="ltr" ${FONT} fill="#0f172a">${s[1]}</text></g>`; });
  h+=`<text id="cnt" x="230" y="378" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#0f172a"></text>`;
  svg.innerHTML=h; const ions=$('#ions',svg), mol=$('#mol',svg);
  const used={};
  const show=(i)=>{ const s=SP[i]; ions.innerHTML=''; mol.innerHTML='';
    mol.innerHTML=`<g transform="translate(230 250)"><rect x="-46" y="-22" width="92" height="44" rx="12" fill="#fff" stroke="#475569" stroke-width="3"/><text y="8" text-anchor="middle" font-size="22" font-weight="800" direction="ltr" ${FONT} fill="#0f172a">${s[1]}</text></g>`;
    setTimeout(()=>{ mol.innerHTML=''; const total=s[6]+s[7]; const pos=[],neg=[];
      for(let k=0;k<s[6];k++) pos.push([150+k*60,230+(k%2)*10]);
      for(let k=0;k<s[7];k++) neg.push([150+k*70+(s[6]>1?60:30),300+(k%2)*10]);
      const mk=(x,y,t,c)=>`<g transform="translate(${x} ${y})"><circle r="24" fill="${c}" fill-opacity=".9"/><text y="6" text-anchor="middle" font-size="${t.length>3?12:15}" font-weight="800" direction="ltr" ${FONT} fill="#fff">${t}</text></g>`;
      ions.innerHTML=pos.map(p=>mk(p[0],p[1],s[4],s[3]==='acid'?'#ef4444':'#16a34a')).join('')+neg.map(p=>mk(p[0]+60,p[1],s[5],s[3]==='acid'?'#2563eb':'#ea580c')).join('');
      $('#cnt',svg).textContent=(s[3]==='acid'?'عدد أيونات '+s[4]+' المتحررة = ':'عدد أيونات '+s[5]+' المتحررة = ')+(s[3]==='acid'?s[6]:s[7]);
      api.good('✓ '+s[1]+' ← '+(s[3]==='acid'?s[6]+' من H⁺':s[7]+' من OH⁻')); used[i]=1; api.complete(s[2]); },900); };
  svg.querySelectorAll('.sp').forEach(g=>g.onclick=()=>{ const i=+g.dataset.i; if(api.cur()!==SP[i][2]){ api.wrongStep(); return; } show(i); });
  const t=kit.onStep(stage,api,{ s7:()=>kit.ask(api,'q7','ما الذي يظهر الصفة القاعدية للمحلول؟',['أيونات OH⁻','أيونات H⁺','أيونات Cl⁻','الماء'],0,'s7','ص77.'),
    s8:()=>kit.ask(api,'q8','حامض يولّد 3 أيونات H⁺ عند تأين الجزيء الواحد هو:',['ثلاثي البروتون','أحادي البروتون','ثنائي البروتون','قاعدي'],0,'s8','ص73.') });
  return {destroy(){ clearInterval(t); }};
};
})();
