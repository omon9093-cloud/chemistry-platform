/* salt.js — نشاط ص25: دراسة ملح الطعام (عدسة مكبرة ومطرقة) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.salt=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  const board={x:320,y:230};
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/><rect x="170" y="150" width="300" height="160" rx="10" fill="#334155" stroke="#0f172a" stroke-width="3"/><text x="320" y="338" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a" ${FONT}>ورق مقوى أدكن</text><g id="grains"></g><g id="zoom" opacity="0"></g>`;
  const grains=$('#grains',svg), zoom=$('#zoom',svg);
  const mk=(id,x,y,inner)=>{ const g=kit.el('g',{id,transform:`translate(${x} ${y})`},inner); svg.appendChild(g); return g; };
  const jar=mk('jar',90,90,`<path d="M-30 -30 h60 v70 q0 10 -10 10 h-40 q-10 0 -10 -10 z" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/><rect x="-32" y="-42" width="64" height="14" rx="4" fill="#94a3b8"/><text y="70" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>ملح الطعام</text>`);
  const lens=mk('lens',560,90,`<circle r="30" fill="#e0f2fe" fill-opacity=".6" stroke="#0369a1" stroke-width="5"/><path d="M22 22 L50 52" stroke="#78350f" stroke-width="8" stroke-linecap="round"/><text y="86" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>عدسة مكبرة</text>`);
  const hammer=mk('hammer',480,300,`<rect x="-6" y="-10" width="12" height="62" rx="4" fill="#b45309" stroke="#78350f" stroke-width="2"/><rect x="-26" y="-30" width="52" height="24" rx="5" fill="#64748b" stroke="#1e293b" stroke-width="2.5"/><text y="80" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>مطرقة صغيرة</text>`);
  let pieces=[], poured=false, looked=false, hit=false;
  const R=()=>Math.random();
  const grain=(x,y,s)=>{ const a=R()*360; const c=kit.el('polygon',{points:`0,${-s} ${s*.9},${-s*.2} ${s*.5},${s*.9} ${-s*.7},${s*.6} ${-s},${-s*.3}`,fill:'#fff',stroke:'#cbd5e1','stroke-width':.8,transform:`translate(${x} ${y}) rotate(${a})`}); grains.appendChild(c); return c; };
  kit.tool(svg,jar,{x:board.x,y:board.y,r:120},()=>{
    if(api.cur()!=='s1'){ api.wrongStep(); return; }
    kit.glide(jar,{x:board.x,y:board.y-100},null,350);
    setTimeout(()=>{ for(let i=0;i<9;i++){ const x=230+R()*180, y=185+R()*90; pieces.push({c:grain(x,y,9+R()*4),x,y,s:11}); } poured=true; kit.glide(jar,{x:90,y:90},null,350); api.complete('s1'); },380); });
  kit.tool(svg,lens,{x:board.x,y:board.y,r:120},()=>{
    if(api.cur()!=='s2'){ api.wrongStep(); return; }
    kit.glide(lens,{x:board.x+10,y:board.y-30},null,350);
    setTimeout(()=>{ zoom.setAttribute('opacity','1'); zoom.innerHTML=`<circle cx="${board.x+10}" cy="${board.y-30}" r="64" fill="#1e293b" stroke="#0369a1" stroke-width="5"/>`+pieces.slice(0,4).map((p,i)=>`<polygon points="0,-26 24,-6 14,24 -20,16 -28,-10" fill="#fff" stroke="#94a3b8" stroke-width="1.5" transform="translate(${board.x+10-30+i%2*50} ${board.y-30-18+Math.floor(i/2)*44}) scale(.62)"/>`).join('');
      looked=true; api.complete('s2'); api.panel(`<div id="obs1"><h3>${C.icon('edit',20)} سجّل ملاحظتك عن شكل البلورات بعد التكبير</h3><textarea class="inp" rows="2" style="width:100%" placeholder="اكتب ما تراه…"></textarea><button class="btn small" style="margin-top:8px">تسجيل الملاحظة</button></div>`);
      const p=$('#obs1',stage.parentNode); p.querySelector('button').onclick=()=>{ if(p.querySelector('textarea').value.trim().length<3){ api.warn('اكتب ملاحظتك أولاً.'); return; } p.querySelector('button').disabled=true; zoom.setAttribute('opacity','0'); kit.glide(lens,{x:560,y:90},null,350); api.complete('s3'); }; },380); });
  /* الخطوة s2 = المعاينة بالعدسة، s3 = تسجيل الملاحظة، s4 = الطرق، s5 = تسجيل الملاحظة بعد الطرق */
  kit.tool(svg,hammer,{x:board.x,y:board.y,r:120},()=>{
    if(api.cur()!=='s4'){ api.wrongStep(); return; }
    kit.glide(hammer,{x:board.x,y:board.y-40},null,200);
    setTimeout(()=>{ kit.glide(hammer,{x:board.x,y:board.y-8},null,160); setTimeout(()=>{ pieces.forEach(p=>{ p.c.remove(); for(let k=0;k<3;k++){ const x=p.x+(R()*2-1)*38, y=Math.min(300,Math.max(165,p.y+(R()*2-1)*28)); grain(x,y,3.5+R()*3); } }); hit=true; kit.glide(hammer,{x:480,y:300},null,350); api.complete('s4');
      api.panel(`<div id="obs2"><h3>${C.icon('edit',20)} سجّل ملاحظاتك عن التغيرات الحاصلة على الملح بعد الطرق</h3><textarea class="inp" rows="2" style="width:100%" placeholder="اكتب ما تراه…"></textarea><button class="btn small" style="margin-top:8px">تسجيل الملاحظة</button></div>`);
      const p2=$('#obs2',stage.parentNode); p2.querySelector('button').onclick=()=>{ if(p2.querySelector('textarea').value.trim().length<3){ api.warn('اكتب ملاحظتك أولاً.'); return; } p2.querySelector('button').disabled=true; api.complete('s5'); }; },170); },230); });
  return {};
};
})();
