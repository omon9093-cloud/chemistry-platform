/* figures.js — محرك الرسومات الكيميائية (SVG): نماذج بور، الأيونات، الرابطة الأيونية والتساهمية.
   كل الأشكال تُولَّد من بيانات بسيطة (العدد الذري والشحنة) فلا حاجة لصور جاهزة. */
(function(){
'use strict';
const C=window.Chem, F=C.fig={};
const COL={inner:'#3b82f6',outer:'#fb923c',hot:'#ec4899',shell:'#4fae94',txt:'#14262b'};

/* التوزيع الإلكتروني (حتى 18 إلكتروناً قاعدة الكتاب: 2 ثم 8 ثم 8 للغلاف الخارجي)، ويُمرَّر shells يدوياً لغير ذلك */
F.config=function(e){ const s=[]; let r=e; [2,8,8,8].forEach(cap=>{ if(r>0){ const t=Math.min(cap,r); s.push(t); r-=t; } }); return s; };
const SITES=[0,180,90,270];
function slotAngles(c){ const a=[]; const base=c<=4?c:4; for(let i=0;i<Math.min(c,4);i++) a.push({ang:SITES[i],pair:false});
  for(let i=4;i<c;i++){ const s=SITES[i-4]; a[i-4]={ang:s-9,pair:true}; a.push({ang:s+9,pair:true}); } return a; }
const RADII=[24,43,62,81];
const sym=(s)=>String(s).replace(/\^(\d*[+\-−])/g,'⁺');

/* ذرة/أيون بنموذج بور — يُرجع {g, R} حيث R نصف قطر الإطار الخارجي */
F.atomG=function(o){
  const z=o.z, e=o.e==null?z:o.e, shells=o.shells||F.config(e), hot=o.hot||0, ghost=o.ghost||0, id=Math.random().toString(36).slice(2,7);
  let g=''; const R=RADII[Math.max(0,shells.length-1)]+10;
  g+=`<defs><radialGradient id="n${id}" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe28a"/><stop offset="1" stop-color="#f08a2c"/></radialGradient></defs>`;
  shells.forEach((c,i)=>{ g+=`<circle r="${RADII[i]}" fill="none" stroke="${COL.shell}" stroke-width="1.4"/>`; });
  const showN=o.n!=null;
  g+=`<circle r="${showN?15:13}" fill="url(#n${id})" stroke="#c86a14" stroke-width="1"/>`;
  g+=`<text y="${showN?-1:4}" text-anchor="middle" font-size="${showN?8.5:9.5}" font-weight="700" fill="#4a2a00" font-family="serif">${z}P<tspan dy="-3" font-size="6">+</tspan></text>`;
  if(showN) g+=`<text y="9" text-anchor="middle" font-size="8" font-weight="700" fill="#4a2a00" font-family="serif">${o.n}n<tspan dy="-3" font-size="6">0</tspan></text>`;
  shells.forEach((c,i)=>{
    const last=i===shells.length-1; const sl=slotAngles(c);
    sl.forEach((s,j)=>{
      const rad=s.ang*Math.PI/180, x=RADII[i]*Math.cos(rad), y=-RADII[i]*Math.sin(rad);
      const isHot=last&&j>=c-hot; const color=isHot?COL.hot:(last?COL.outer:COL.inner);
      g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.3" fill="${color}" stroke="#fff" stroke-width="1.2"/>`;
    });
    if(last&&ghost){ /* إلكترونات مفقودة (دوائر متقطعة) في المواضع التالية */
      const all=slotAngles(c+ghost);
      for(let j=c;j<c+ghost;j++){ const s=all[j], rad=s.ang*Math.PI/180; g+=`<circle cx="${(RADII[i]*Math.cos(rad)).toFixed(1)}" cy="${(-RADII[i]*Math.sin(rad)).toFixed(1)}" r="4.3" fill="none" stroke="${COL.hot}" stroke-width="1.4" stroke-dasharray="2 2"/>`; }
    }
  });
  const q=o.charge;
  if(q){ const b=R+3; g+=`<path d="M${-b+8} ${-b}H${-b}V${b}H${-b+8}M${b-8} ${-b}H${b}V${b}H${b-8}" fill="none" stroke="#475569" stroke-width="2"/><text x="${b+3}" y="${-b+8}" font-size="15" font-weight="800" fill="#14262b" font-family="serif">${q.replace('-','−')}</text>`; }
  return {g,R:R+(q?16:0),shells};
};
function labelG(txt,y,size){ return txt?`<text y="${y}" text-anchor="middle" font-size="${size||13}" font-weight="700" fill="${COL.txt}" font-family="Cairo,Tahoma,sans-serif">${txt}</text>`:''; }
function symG(s,y){ /* رمز كيميائي مع شحنة: مثال Na+ أو O2- */
  const m=String(s).match(/^([A-Za-z]+)(\d*)(\^?)(.*)$/); if(!m) return '';
  const el=m[1], sub=m[2], ch=m[4];
  return `<text y="${y}" text-anchor="middle" font-size="17" font-weight="700" fill="${COL.txt}" font-family="serif">${el}${sub?`<tspan dy="4" font-size="11">${sub}</tspan>`:''}${ch?`<tspan dy="${sub?-12:-8}" font-size="11">${ch.replace('-','−')}</tspan>`:''}</text>`;
}
const arrowG=(x1,x2,y,label,vertical)=>{
  if(vertical) return `<path d="M${x1} ${x2}V${y-8}" stroke="#475569" stroke-width="2.2" fill="none"/><path d="M${x1-7} ${y-14}L${x1} ${y}L${x1+7} ${y-14}" fill="#475569"/>`+(label?`<text x="${x1+14}" y="${(x2+y)/2+4}" font-size="12" font-weight="700" fill="#475569" font-family="Cairo,Tahoma,sans-serif">${label}</text>`:'');
  return `<path d="M${x1} ${y}H${x2-8}" stroke="#475569" stroke-width="2.2" fill="none"/><path d="M${x2-14} ${y-7}L${x2} ${y}L${x2-14} ${y+7}" fill="#475569"/>`+(label?`<text x="${(x1+x2)/2}" y="${y-9}" text-anchor="middle" font-size="12" font-weight="700" fill="#475569" font-family="Cairo,Tahoma,sans-serif">${label}</text>`:'');
};
const opG=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="26" font-weight="700" fill="#475569" font-family="serif">${t}</text>`;

/* صف عناصر: items = [{atom:{...},label,sym}|{op:'+'}|{arrow:'نص'}] — يُرتَّب من اليسار لليمين */
F.row=function(items,opt){
  opt=opt||{}; let x=0; let out=''; const gap=14; let maxR=0, parts=[];
  items.forEach(it=>{
    if(it.atom){ const a=F.atomG(it.atom); parts.push({it,a,w:a.R*2+gap}); maxR=Math.max(maxR,a.R); }
    else if(it.op) parts.push({it,w:38}); else if(it.arrow!==undefined) parts.push({it,w:(it.w||84)});
  });
  const cy=maxR+6, H=cy+maxR+(opt.labels===false?8:58);
  parts.forEach(p=>{
    if(p.a){ const cx=x+p.w/2; out+=`<g transform="translate(${cx} ${cy})">${p.a.g}</g>`;
      if(p.it.label) out+=`<g transform="translate(${cx} ${cy+maxR+16})">${labelG(p.it.label,0,12)}</g>`;
      if(p.it.sym) out+=`<g transform="translate(${cx} ${cy+maxR+(p.it.label?38:22)})">${symG(p.it.sym,0)}</g>`; }
    else if(p.it.op) out+=opG(x+p.w/2,cy+8,p.it.op);
    else out+=arrowG(x+4,x+p.w-4,cy,p.it.arrow);
    x+=p.w;
  });
  return `<svg viewBox="0 0 ${x} ${H}" width="${Math.min(x,opt.max||x)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${C.esc(opt.alt||'رسم توضيحي')}">${out}</svg>`;
};

/* رابطة أيونية: metal:{z,lose,shells?,label,sym}, non:{z,gain,...}, nM, nN — عرض عمودي (قبل ثم بعد) */
F.ionic=function(s){
  const M=s.metal, N=s.non, nM=s.nM||1, nN=s.nN||1;
  const mkAtom=(d,hot)=>({atom:{z:d.z,e:d.e,shells:d.shells,hot,n:d.n},label:d.label,sym:d.symbol});
  const mkIon=(d,ch,hot,isAn)=>{ const e=d.e!==undefined?d.e:d.z; const ne=isAn?e+d.gain:e-d.lose; return {atom:{z:d.z,e:ne,shells:isAn?(d.ionShells||F.config(ne)):(d.ionShells||F.config(ne)),charge:ch,hot:isAn?d.gain:0,n:d.n},label:d.ionLabel,sym:d.ionSym}; };
  const before=[]; for(let i=0;i<nM;i++){ if(i)before.push({op:'+'}); before.push(mkAtom(M,M.lose)); } before.push({op:'+'});
  for(let i=0;i<nN;i++){ if(i)before.push({op:'+'}); before.push(mkAtom(N,0)); }
  const after=[]; for(let i=0;i<nM;i++) after.push(mkIon(M,(M.lose>1?M.lose:'')+'+',0,false));
  for(let i=0;i<nN;i++) after.push(mkIon(N,(N.gain>1?N.gain:'')+'-',0,true));
  const top=F.row(before,{max:900}), bot=F.row(after,{max:900});
  return `<div class="ionic-fig">${top}<div style="font-weight:800;color:#475569;margin:6px 0">⬇ ${s.arrow||'انتقال الإلكترونات'} ⬇</div>${bot}${s.formula?`<div class="big-formula">${C.t(s.formula)}</div>`:''}</div>`;
};

/* رموز الذرات في الرسوم التساهمية */
const EL={H:{c:'#94a3b8',v:1},C:{c:'#8b5cf6',v:4},N:{c:'#6366f1',v:5},O:{c:'#ef6a4c',v:6},F:{c:'#22c55e',v:7}};
const LAY={
 F2:{w:200,h:120,nodes:[{s:'F',x:60,y:60,lone:[90,180,270]},{s:'F',x:140,y:60,lone:[90,0,270]}],bonds:[[0,1]],line:'F-F'},
 H2:{w:200,h:110,nodes:[{s:'H',x:65,y:55,lone:[]},{s:'H',x:135,y:55,lone:[]}],bonds:[[0,1]],line:'H-H'},
 HF:{w:200,h:120,nodes:[{s:'H',x:60,y:60,lone:[]},{s:'F',x:140,y:60,lone:[90,0,270]}],bonds:[[0,1]],line:'H-F'},
 H2O:{w:220,h:170,nodes:[{s:'O',x:110,y:50,lone:[60,120]},{s:'H',x:55,y:120,lone:[]},{s:'H',x:165,y:120,lone:[]}],bonds:[[0,1],[0,2]],line:'H-O-H'},
 NH3:{w:240,h:190,nodes:[{s:'N',x:120,y:70,lone:[90]},{s:'H',x:55,y:130,lone:[]},{s:'H',x:185,y:130,lone:[]},{s:'H',x:120,y:165,lone:[]}],bonds:[[0,1],[0,2],[0,3]],line:'H-N-H, H'},
 CH4:{w:240,h:210,nodes:[{s:'C',x:120,y:105,lone:[]},{s:'H',x:120,y:30,lone:[]},{s:'H',x:195,y:105,lone:[]},{s:'H',x:120,y:180,lone:[]},{s:'H',x:45,y:105,lone:[]}],bonds:[[0,1],[0,2],[0,3],[0,4]],line:'CH4'}
};
F.covalent=function(name,opt){
  const L=LAY[name]; if(!L) return ''; let g='';
  const pos=L.nodes;
  L.bonds.forEach(([a,b],bi)=>{
    const A=pos[a],B=pos[b], dx=B.x-A.x, dy=B.y-A.y, d=Math.hypot(dx,dy), ux=dx/d, uy=dy/d, px=-uy, py=ux;
    g+=`<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="3 4"/>`;
    const mx=(A.x+B.x)/2, my=(A.y+B.y)/2;
    g+=`<ellipse cx="${mx}" cy="${my}" rx="${Math.min(22,d/2-10)}" ry="9" transform="rotate(${Math.atan2(dy,dx)*180/Math.PI} ${mx} ${my})" fill="rgba(251,146,60,.12)" stroke="#fb923c" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    g+=`<circle cx="${mx+px*4}" cy="${my+py*4}" r="3.8" fill="${COL.outer}" stroke="#fff"/><circle cx="${mx-px*4}" cy="${my-py*4}" r="3.8" fill="${COL.inner}" stroke="#fff"/>`;
  });
  pos.forEach((n,i)=>{
    const c=EL[n.s].c; g+=`<circle cx="${n.x}" cy="${n.y}" r="17" fill="${c}" stroke="#fff" stroke-width="2"/><text x="${n.x}" y="${n.y+6}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="serif">${n.s}</text>`;
    (n.lone||[]).forEach(a=>{ const r=a*Math.PI/180; const cx=n.x+30*Math.cos(r), cy=n.y-30*Math.sin(r), px=-Math.sin(r), py=-Math.cos(r);
      const col=(i===0&&pos.length>1&&n.s!=='F')||(name==='F2'&&i===0)?COL.outer:COL.inner;
      [-1,1].forEach(k=>{ g+=`<circle cx="${cx+k*4*Math.sin(r)}" cy="${cy+k*4*Math.cos(r)}" r="3.4" fill="${col}" stroke="#fff"/>`; }); });
  });
  return `<svg viewBox="0 0 ${L.w} ${L.h}" width="${L.w*(opt&&opt.scale||1.1)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${C.esc((opt&&opt.alt)||name)}">${g}</svg>`;
};
F.lineFormula=n=>LAY[n]?LAY[n].line:'';

/* ‏صيغة الرمز العام: العدد الكتلي والعدد الذري */
F.notation=function(){
  return `<svg viewBox="0 0 320 130" width="300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رمز العنصر مع العدد الكتلي والذري"><text x="160" y="85" text-anchor="middle" font-size="70" font-family="serif" fill="#14262b">X</text><text x="118" y="45" text-anchor="middle" font-size="30" font-family="serif" fill="#ec4899" font-weight="700">A</text><text x="118" y="112" text-anchor="middle" font-size="30" font-family="serif" fill="#3b82f6" font-weight="700">Z</text>
  <text x="300" y="42" text-anchor="end" font-size="15" font-weight="700" fill="#ec4899" font-family="Cairo,Tahoma,sans-serif">العدد الكتلي</text><text x="300" y="112" text-anchor="end" font-size="15" font-weight="700" fill="#3b82f6" font-family="Cairo,Tahoma,sans-serif">العدد الذري</text></svg>`;
};
/* مخطط الأغلفة K L M مع سعتها (ص8) */
F.shellsDiagram=function(){
  return `<svg viewBox="0 0 330 230" width="300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="الأغلفة الإلكترونية K و L و M"><g transform="translate(110 115)"><circle r="30" fill="none" stroke="#4fae94" stroke-width="2"/><circle r="62" fill="none" stroke="#4fae94" stroke-width="2"/><circle r="94" fill="none" stroke="#4fae94" stroke-width="2"/><circle r="15" fill="#f6a23c" stroke="#c86a14"/><text y="4" text-anchor="middle" font-size="10" font-weight="700" font-family="serif">P⁺ n⁰</text>
  <text x="0" y="-33" text-anchor="middle" font-size="15" font-weight="800" fill="#ec4899">K</text><text x="0" y="-65" text-anchor="middle" font-size="15" font-weight="800" fill="#3b82f6">L</text><text x="0" y="-97" text-anchor="middle" font-size="15" font-weight="800" fill="#fb923c">M</text></g>
  <g font-family="Cairo,Tahoma,sans-serif" font-size="13" font-weight="700" fill="#14262b"><text x="320" y="82" text-anchor="end">الغلاف الأول: 2</text><text x="320" y="115" text-anchor="end">الغلاف الثاني: 8</text><text x="320" y="148" text-anchor="end">الغلاف الثالث: 18</text><text x="320" y="190" text-anchor="end">النواة في المركز</text></g></svg>`;
};

/* ===== رسوم الفصل الثاني (المركبات الكيميائية) ===== */
const SV=(w,h,inner,alt)=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" style="max-width:100%;height:auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${C.esc(alt||'رسم توضيحي')}">${inner}</svg>`;
const TX=(x,y,t,o)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" ${o||'font-size="12" fill="#334155"'}>${t}</text>`;
const IONC=(x,y,pos,r)=>`<circle cx="${x}" cy="${y}" r="${r||15}" fill="${pos?'#fbbf24':'#5eead4'}" stroke="#fff" stroke-width="2"/>`+TX(x,y+5,pos?'+':'−','font-size="15" font-weight="800" fill="#0f172a"');
/* الشبكة البلورية (مقطع ثنائي الأبعاد) — شكل (1) ص24 */
F.lattice=function(o){
  o=o||{}; const R=4,Cn=5,d=40,ox=40,oy=34; let g='';
  for(let i=0;i<R;i++) for(let j=0;j<Cn;j++){ const pos=(i+j)%2===0; g+=IONC(ox+j*d,oy+i*d,pos,14); }
  g+=TX(ox+(Cn-1)*d/2,oy+R*d+6,'كل أيون محاط بأيونات مخالفة له في الشحنة','font-size="11" fill="#475569"');
  g+=`<g transform="translate(262 40)"><circle r="9" fill="#fbbf24"/>${TX(0,4,'+','font-size="12" font-weight="800"')}${TX(48,4,o.pos||'أيون موجب','font-size="11" fill="#334155"')}</g><g transform="translate(262 66)"><circle r="9" fill="#5eead4"/>${TX(0,4,'−','font-size="12" font-weight="800"')}${TX(48,4,o.neg||'أيون سالب','font-size="11" fill="#334155"')}</g>`;
  return SV(360,oy+R*d+14,g,'الشبكة البلورية: أيونات موجبة وسالبة متبادلة');
};
/* الطَّرق: انزلاق مستوى فتتقابل الأيونات المتشابهة فتتنافر — شكل (2) ص25 */
F.shatter=function(){
  let g=''; const d=38,ox=30;
  for(let i=0;i<4;i++) for(let j=0;j<5;j++){ const pos=(i+j)%2===0; const sh=i>=2?d:0; g+=IONC(ox+j*d+sh,34+i*d+(i>=2?10:0),pos,14); }
  g+=`<path d="M10 110 H300" stroke="#ef4444" stroke-width="2.4" stroke-dasharray="6 4"/>`+TX(150,106,'مستوى الانزلاق (الطرق)','font-size="11" font-weight="700" fill="#b91c1c"');
    g+=TX(160,196,'تتقابل أيونات متشابهة الشحنة فتتنافر وتتفكك البلورة','font-size="11" font-weight="700" fill="#b91c1c"');
  return SV(320,208,g,'انزلاق مستوى من الأيونات فتتنافر الأيونات المتشابهة وتتهشم البلورة');
};
/* دائرة التوصيل الكهربائي: kind = 'ionic' | 'covalent' */
F.conduct=function(kind,o){
  const on=kind==='ionic'; let g='';
  g+=`<rect x="60" y="110" width="170" height="86" rx="8" fill="#e0f2fe" stroke="#64748b" stroke-width="2.4"/><rect x="62" y="130" width="166" height="64" fill="#bae6fd" opacity=".7"/>`;
  g+=`<rect x="100" y="96" width="12" height="82" fill="#475569"/><rect x="178" y="96" width="12" height="82" fill="#475569"/>`+TX(106,92,'أنود','font-size="10" fill="#334155"')+TX(184,92,'كاثود','font-size="10" fill="#334155"');
  
  g+=`<circle cx="146" cy="44" r="${on?19:16}" fill="${on?'#fde047':'#e2e8f0'}" stroke="#64748b" stroke-width="2.4"/>`+(on?`<g stroke="#f59e0b" stroke-width="2.4"><path d="M146 12v8M118 22l6 6M174 22l-6 6M110 44h8M174 44h8"/></g>`:'')+`<path d="M140 52c3-8 3-8 6-8s3 0 6 8" stroke="#64748b" fill="none"/>`;
  g+=`<rect x="20" y="30" width="38" height="24" rx="3" fill="#f59e0b" stroke="#92400e"/><path d="M58 42 H127 M165 44 H184 V96 M106 96 V76 H10 V46 H20" stroke="#334155" stroke-width="2.4" fill="none"/>`;
  if(on){ [[84,150,1],[120,168,0],[205,152,0],[150,150,1],[214,176,1],[90,178,0]].forEach(([x,y,p])=>{ g+=IONC(x,y,p,9); }); g+=TX(146,215,'أيونات حرة الحركة ← يتوهج المصباح','font-size="11" font-weight="700" fill="#0f766e"'); }
  else { [[88,154],[132,170],[196,150],[160,182],[214,178],[110,150]].forEach(([x,y])=>{ g+=`<circle cx="${x}" cy="${y}" r="7" fill="#c4b5fd" stroke="#7c3aed"/><circle cx="${x+9}" cy="${y+3}" r="5" fill="#ddd6fe" stroke="#7c3aed"/>`; }); g+=TX(146,215,'جزيئات غير مشحونة ← لا يتوهج المصباح','font-size="11" font-weight="700" fill="#b91c1c"'); }
  g+=TX(146,236,o&&o.label||(on?'محلول كلوريد الصوديوم':'محلول السكروز'),'font-size="12" font-weight="800" fill="#0f172a"');
  return SV(292,246,g,(on?'محلول أيوني يوصل التيار فيتوهج المصباح':'محلول تساهمي لا يوصل التيار فلا يتوهج المصباح'));
};
/* جزيء الماء القطبي + الرابطة الهيدروجينية — شكل (1) ص30 */
const waterG=(x,y,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot||0})"><circle r="19" fill="#ef6a4c" stroke="#fff" stroke-width="2"/>${TX(0,5,'O','font-size="14" font-weight="800" fill="#fff"')}<circle cx="-24" cy="20" r="11" fill="#bfdbfe" stroke="#fff" stroke-width="2"/><circle cx="24" cy="20" r="11" fill="#bfdbfe" stroke="#fff" stroke-width="2"/>${TX(-24,24,'H','font-size="11" font-weight="800" fill="#1e3a8a"')}${TX(24,24,'H','font-size="11" font-weight="800" fill="#1e3a8a"')}</g>`;
F.hbond=function(){
  let g=''; const A=[110,70],B=[250,90],Cc=[170,190];
  g+=`<path d="M135 105 L160 168 M206 175 L248 120" stroke="#7c3aed" stroke-width="2.6" stroke-dasharray="5 5" fill="none"/>`;
  g+=waterG(A[0],A[1])+waterG(B[0],B[1])+waterG(Cc[0],Cc[1]);
  g+=TX(A[0],A[1]-26,'\u200Eδ−\u200E','font-size="14" font-weight="800" fill="#dc2626"')+TX(A[0]-30,A[1]+46,'\u200Eδ+\u200E','font-size="13" font-weight="800" fill="#2563eb"')+TX(A[0]+30,A[1]+46,'\u200Eδ+\u200E','font-size="13" font-weight="800" fill="#2563eb"');
  g+=TX(180,232,'الخط المنقط = رابطة هيدروجينية','font-size="12" font-weight="700" fill="#6d28d9"');
  return SV(360,246,g,'ثلاثة جزيئات ماء ترتبط بروابط هيدروجينية بين الهيدروجين الموجب جزئياً والأوكسجين السالب جزئياً');
};
/* الرابطة الهيدروجينية في HF — (رسم مشتق من قاعدة ص30: H مع F) */
F.hf=function(){
  const mol=(x)=>`<circle cx="${x}" cy="60" r="14" fill="#bfdbfe" stroke="#fff" stroke-width="2"/>${TX(x,65,'H','font-size="13" font-weight="800" fill="#1e3a8a"')}<circle cx="${x+44}" cy="60" r="20" fill="#22c55e" stroke="#fff" stroke-width="2"/>${TX(x+44,66,'F','font-size="15" font-weight="800" fill="#fff"')}<path d="M${x+14} 60 H${x+24}" stroke="#334155" stroke-width="3"/>${TX(x,36,'\u200Eδ+\u200E','font-size="13" font-weight="800" fill="#2563eb"')}${TX(x+44,30,'\u200Eδ−\u200E','font-size="13" font-weight="800" fill="#dc2626"')}`;
  let g=mol(30)+mol(190); g+=`<path d="M100 60 H176" stroke="#7c3aed" stroke-width="3" stroke-dasharray="6 5"/>`+TX(138,48,'رابطة هيدروجينية','font-size="11" font-weight="800" fill="#6d28d9"')+TX(138,108,'H–F ┄┄ H–F','font-size="13" font-weight="800" fill="#334155"');
  return SV(290,120,g,'رابطة هيدروجينية بين جزيئي فلوريد الهيدروجين HF');
};
/* قوى فاندرفالز: استقطاب آني — شكل ص29 */
F.vdw=function(){
  const pair=(x,y,flip)=>{ const e=(cx,s)=>`<ellipse cx="${cx}" cy="${y}" rx="30" ry="20" fill="#e0f2fe" stroke="#64748b" stroke-width="2"/>${TX(cx-14,y+4,s?'+':'−','font-size="13" font-weight="800" fill="#0f172a"')}${TX(cx+14,y+4,s?'−':'+','font-size="13" font-weight="800" fill="#0f172a"')}`; return e(x,flip)+e(x+74,flip); };
  let g=pair(20+30,40,false)+pair(190+30,40,true);
  g+=TX(88,92,'استقطاب لحظي في الجزيء الأول','font-size="10" fill="#475569"')+TX(258,92,'يحث استقطاباً في الجزيء المجاور','font-size="10" fill="#475569"');
  g+=TX(170,120,'تجاذب ضعيف آني بين الجزيئات (قوى فاندرفالز)','font-size="12" font-weight="800" fill="#0f766e"');
  return SV(340,132,g,'استقطاب لحظي في جزيء غير قطبي يولّد استقطاباً في الجزيء المجاور فيتجاذبان');
};
/* الماء السائل والجليد — شكل (2) ص31 */
F.ice=function(){
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="9" fill="#ef6a4c" stroke="#fff" stroke-width="1.6"/>`;
  let a=`<rect x="6" y="6" width="150" height="130" rx="14" fill="#eff6ff" stroke="#93c5fd"/>`, pts=[[35,30],[85,24],[125,45],[60,70],[110,88],[30,105],[80,115],[128,120],[45,55]];
  pts.forEach(p=>a+=dot(p[0],p[1])); a+=`<path d="M35 30 L45 55 M85 24 L60 70 M110 88 L125 45 M60 70 L80 115" stroke="#7c3aed" stroke-width="1.8" stroke-dasharray="4 4"/>`;
  let b=`<rect x="170" y="6" width="150" height="130" rx="14" fill="#ecfeff" stroke="#67e8f9"/>`; const cx=245,cy=71,R=44; const hex=[]; for(let i=0;i<6;i++){ const ang=Math.PI/3*i; hex.push([cx+R*Math.cos(ang),cy+R*Math.sin(ang)]); }
  b+=`<path d="M${hex.map(p=>p.join(' ')).join(' L')} Z" fill="none" stroke="#7c3aed" stroke-width="2" stroke-dasharray="4 4"/>`; hex.forEach(p=>b+=dot(p[0],p[1]));
  const lab=TX(81,160,'الماء السائل','font-size="12" font-weight="800" fill="#1e3a8a"')+TX(245,160,'الجليد: ترتيب منتظم وفراغات أكبر','font-size="12" font-weight="800" fill="#0e7490"');
  return SV(326,172,a+b+lab,'الماء السائل مقابل الجليد: في الجليد ترتبط الجزيئات بروابط هيدروجينية بترتيب منتظم تتخلله فراغات');
};

/* ===== رسوم الفصل الثالث (الصيغ والتفاعلات) ===== */
const SH=(x,y,k,c)=>{ // شكل هندسي: c دائرة، s مربع، t مثلث، d معين
  if(k==='c') return `<circle cx="${x}" cy="${y}" r="13" fill="${c}" stroke="#fff" stroke-width="2"/>`;
  if(k==='s') return `<rect x="${x-12}" y="${y-12}" width="24" height="24" rx="3" fill="${c}" stroke="#fff" stroke-width="2"/>`;
  if(k==='t') return `<path d="M${x} ${y-14} L${x+14} ${y+11} L${x-14} ${y+11} Z" fill="${c}" stroke="#fff" stroke-width="2"/>`;
  return `<path d="M${x} ${y-15} L${x+12} ${y} L${x} ${y+15} L${x-12} ${y} Z" fill="${c}" stroke="#fff" stroke-width="2"/>`; };
const RC={a:'#ef6a4c',b:'#3b82f6',c:'#10b981',d:'#a855f7'};
const PAIR=(x,y,k1,c1,k2,c2)=>SH(x-13,y,k1,c1)+SH(x+13,y,k2,c2);
/* أنواع التفاعلات بالأشكال (شكل مبسّط مبني على المخطط ص47 والرمز العام) */
F.rxn=function(kind){
  const arrow=(x,y)=>`<path d="M${x-22} ${y} H${x+18}" stroke="#0f172a" stroke-width="2.4"/><path d="M${x+18} ${y} l-7 -6 M${x+18} ${y} l-7 6" stroke="#0f172a" stroke-width="2.4"/>`;
  const plus=(x,y)=>TX(x,y+5,'+','font-size="18" font-weight="800" fill="#0f172a"');
  let g='',t='',w=330;
  if(kind==='combo'){ g=SH(40,55,'c',RC.a)+plus(78,55)+SH(116,55,'s',RC.b)+arrow(168,55)+PAIR(230,55,'c',RC.a,'s',RC.b); t='الاتحاد: A + B → AB'; }
  else if(kind==='decomp'){ g=PAIR(50,55,'c',RC.a,'s',RC.b)+arrow(110,55)+SH(160,55,'c',RC.a)+plus(196,55)+SH(232,55,'s',RC.b); t='التفكك: AB → A + B'; }
  else if(kind==='single'){ g=PAIR(46,55,'c',RC.a,'s',RC.b)+plus(92,55)+SH(124,55,'t',RC.c)+arrow(170,55)+PAIR(222,55,'t',RC.c,'s',RC.b)+plus(268,55)+SH(298,55,'c',RC.a); t='الاستبدال الأحادي: AB + C → CB + A'; w=330; }
  else if(kind==='double'){ g=PAIR(40,55,'c',RC.a,'s',RC.b)+plus(80,55)+PAIR(120,55,'t',RC.c,'d',RC.d)+arrow(168,55)+PAIR(214,55,'c',RC.a,'d',RC.d)+plus(254,55)+PAIR(292,55,'t',RC.c,'s',RC.b); t='الاستبدال الثنائي: AB + CD → AD + CB'; }
  return SV(w,100,`<rect x="3" y="3" width="${w-6}" height="94" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>`+g+TX(w/2,90,t,'font-size="12" font-weight="800" fill="#1e3a8a" direction="ltr"'),t);
};
/* مخطط الطاقة: باعث / ماص للحرارة (رسم توضيحي مشتق من شرح ص50) */
F.energy=function(kind){
  const exo=kind==='exo', y1=exo?40:100, y2=exo?100:40;
  let g=`<path d="M40 150 V20 M40 150 H300" stroke="#475569" stroke-width="2" fill="none"/>`+TX(18,90,'الطاقة','font-size="11" fill="#475569" transform="rotate(-90 18 90)"');
  g+=`<path d="M60 ${y1} H130" stroke="#2563eb" stroke-width="4"/><path d="M210 ${y2} H280" stroke="#16a34a" stroke-width="4"/>`;
  g+=`<path d="M130 ${y1} C165 ${y1} 175 ${y2} 210 ${y2}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`;
  g+=TX(95,y1-8,'المواد المتفاعلة','font-size="11" font-weight="700" fill="#2563eb"')+TX(245,y2-8,'المواد الناتجة','font-size="11" font-weight="700" fill="#16a34a"');
  const mid=(y1+y2)/2;
  g+=`<path d="M170 ${mid-14} V${mid+14}" stroke="${exo?'#ef4444':'#0ea5e9'}" stroke-width="3"/>`+`<path d="M170 ${exo?mid+14:mid-14} l-6 ${exo?-8:8} M170 ${exo?mid+14:mid-14} l6 ${exo?-8:8}" stroke="${exo?'#ef4444':'#0ea5e9'}" stroke-width="3"/>`;
  g+=TX(170,148,exo?'باعث للحرارة: تنطلق طاقة':'ماص للحرارة: تُمتصّ طاقة','font-size="12" font-weight="800" fill="#0f172a"');
  return SV(320,165,`<rect x="3" y="3" width="314" height="159" rx="14" fill="#fffbeb" stroke="#fcd34d"/>`+g,exo?'مخطط الطاقة لتفاعل باعث للحرارة':'مخطط الطاقة لتفاعل ماص للحرارة');
};
/* تشبيه الدراجة الهوائية (ص42): معادلة بالأجزاء */
F.bike=function(){
  const box=(x,t,c)=>`<rect x="${x-26}" y="30" width="52" height="40" rx="10" fill="${c}" stroke="#fff" stroke-width="2"/>`+TX(x,57,t,'font-size="17" font-weight="800" fill="#fff" direction="ltr"');
  const plus=x=>TX(x,57,'+','font-size="20" font-weight="800" fill="#0f172a"');
  let g=box(34,'F','#ef6a4c')+plus(72)+box(110,'2W','#3b82f6')+plus(148)+box(186,'H','#10b981')+plus(224)+box(262,'2P','#a855f7');
  g+=`<path d="M300 50 H328" stroke="#0f172a" stroke-width="2.4"/><path d="M328 50 l-7 -6 M328 50 l-7 6" stroke="#0f172a" stroke-width="2.4"/>`;
  g+=`<rect x="338" y="30" width="96" height="40" rx="10" fill="#f59e0b" stroke="#fff" stroke-width="2"/>`+TX(386,57,'FW₂HP₂','font-size="17" font-weight="800" fill="#fff" direction="ltr"');
  g+=TX(34,92,'هيكل','font-size="11" fill="#475569"')+TX(110,92,'عجلتان','font-size="11" fill="#475569"')+TX(186,92,'مقود','font-size="11" fill="#475569"')+TX(262,92,'دواستان','font-size="11" fill="#475569"')+TX(386,92,'دراجة','font-size="11" fill="#475569"');
  return SV(450,104,`<rect x="3" y="3" width="444" height="98" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>`+g,'تشبيه الدراجة الهوائية: F + 2W + H + 2P → FW2HP2');
};

/* ===== رسوم الفصل الرابع (المحاليل) ===== */
F.tyndall=function(){
  const bottle=(x,fillc,inner)=>`<rect x="${x-34}" y="24" width="68" height="96" rx="12" fill="${fillc}" fill-opacity=".45" stroke="#64748b" stroke-width="3"/><rect x="${x-14}" y="12" width="28" height="14" rx="4" fill="#94a3b8"/>`+inner;
  const dots=(x,n,c,r)=>{ let a=''; for(let i=0;i<n;i++){ const px=x-26+((i*37)%52), py=34+((i*53)%78); a+=`<circle cx="${px}" cy="${py}" r="${r}" fill="${c}"/>`; } return a; };
  let g=bottle(60,'#bae6fd',dots(60,14,'#78350f',3.4))+bottle(150,'#e0f2fe',dots(150,26,'#a16207',1.6)+`<rect x="118" y="62" width="64" height="16" fill="#fde047" opacity=".8"/>`)+bottle(240,'#e0f2fe','');
  g+=`<path d="M290 70 H330" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/><rect x="326" y="58" width="40" height="24" rx="6" fill="#dc2626"/>`;
  g+=TX(60,142,'معلق','font-size="12" font-weight="800" fill="#0f172a"')+TX(150,142,'غروي','font-size="12" font-weight="800" fill="#0f172a"')+TX(240,142,'محلول','font-size="12" font-weight="800" fill="#0f172a"')+TX(346,100,'مصدر ضوئي','font-size="11" fill="#475569"');
  return SV(380,156,`<rect x="3" y="3" width="374" height="150" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>`+g,'ثلاث قناني أمامها مصدر ضوئي: معلق وغروي ومحلول');
};
F.conc=function(){
  const cup=(x,c,lab)=>`<path d="M${x-30} 24 L${x-24} 108 H${x+24} L${x+30} 24 Z" fill="${c}" stroke="#64748b" stroke-width="3"/>`+TX(x,130,lab,'font-size="12" font-weight="800" fill="#0f172a"');
  return SV(360,146,`<rect x="3" y="3" width="354" height="140" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>`+cup(70,'#bae6fd','ماء (مذيب)')+cup(180,'#7dd3fc','محلول مخفف')+cup(290,'#2563eb','محلول مركز')+`<path d="M105 70 h38 M215 70 h38" stroke="#0f172a" stroke-width="2.4"/>`+TX(124,62,'+ مذاب','font-size="10" fill="#475569"')+TX(234,62,'+ مذاب','font-size="10" fill="#475569"'),'محلول مخفف ومحلول مركز');
};


/* ch6: مقياس pH (ص86) وميزان الحموضة (ص84) والتعادل */
F.phscale=function(){
  const col=['#dc2626','#ea580c','#f97316','#facc15','#eab308','#a3c928','#65b72f','#16a34a','#14b8a6','#3b82f6','#4f46e5','#7c3aed','#9333ea','#a855f7','#c084fc'];
  const items=[['بطارية',0],['حامض المعدة',1],['ليمون',2],['خل',3],['طماطة',4],['قهوة',5],['حليب',6],['ماء',7],['دم',8],['صودا الخبز',9],['مضاد حموضة',10],['محلول الأمونيا',11],['صابون',12],['مبيض الملابس',13],['منظف الصرف',14]];
  let h='<rect x="3" y="3" width="634" height="226" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>';
  for(let i=0;i<=14;i++){ const x=20+i*40; h+=`<rect x="${x}" y="110" width="38" height="44" fill="${col[i]}"/>`+TX(x+19,140,String(i),'font-size="17" font-weight="800" fill="#fff"');
    const it=items[i], up=i%2===0; h+=`<line x1="${x+19}" y1="${up?96:110}" x2="${x+19}" y2="${up?110:96}" stroke="#94a3b8" stroke-width="1.5"/>`+TX(x+19,up?88:170,it[0],'font-size="10.5" font-weight="700" fill="#0f172a"'); }
  h+=`<path d="M20 186 H600" stroke="#475569" stroke-width="2"/>`+TX(70,206,'أكثر حامضية','font-size="12" font-weight="800" fill="#dc2626"')+TX(320,206,'متعادل (pH = 7)','font-size="12" font-weight="800" fill="#16a34a"')+TX(570,206,'أكثر قاعدية','font-size="12" font-weight="800" fill="#7c3aed"');
  return SV(640,232,h,'مقياس الرقم الهيدروجيني من 0 إلى 14 مع أمثلة من حياتنا');
};
F.seesaw=function(){
  const one=(x,kind,lab,hl,ol)=>{ const tilt=kind==='a'?-10:kind==='b'?10:0; return `<g transform="translate(${x} 70)"><g transform="rotate(${tilt})"><rect x="-70" y="-4" width="140" height="8" rx="4" fill="#475569"/><rect x="-82" y="${-30+(kind==='a'?0:kind==='b'?-0:0)}" width="30" height="24" rx="5" fill="#db2777"/><text x="-67" y="${-13}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Cairo,Tahoma">H⁺</text><rect x="52" y="-30" width="30" height="24" rx="5" fill="#0ea5e9"/><text x="67" y="-13" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Cairo,Tahoma">OH⁻</text></g><path d="M-18 36 L0 4 L18 36 Z" fill="#16a34a"/>`+TX(0,58,lab,'font-size="13" font-weight="800" fill="#0f172a"')+TX(0,78,hl,'font-size="11" fill="#475569"')+'</g>'; };
  return SV(640,170,'<rect x="3" y="3" width="634" height="164" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>'+one(120,'a','محلول حامضي','H⁺ أكثر من OH⁻')+one(320,'b','محلول قاعدي','OH⁻ أكثر من H⁺')+one(520,'n','محلول متعادل','H⁺ = OH⁻'),'ميزان يوضح الحامضي والقاعدي والمتعادل');
};


/* ===== رسوم الصف الأول المتوسط — الفصل الأول: خواص المادة ===== */
const BG=(w,h)=>`<rect x="3" y="3" width="${w-6}" height="${h-6}" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>`;
const circ=(x,y,r,c,s)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${s||''}/>`;
const arrowD=(x1,y1,x2,y2,c,w)=>{ const a=Math.atan2(y2-y1,x2-x1), l=7; return `<path d="M${x1} ${y1}L${x2} ${y2}M${x2} ${y2}l${-l*Math.cos(a-.5)} ${-l*Math.sin(a-.5)}M${x2} ${y2}l${-l*Math.cos(a+.5)} ${-l*Math.sin(a+.5)}" stroke="${c||'#ef4444'}" stroke-width="${w||2.2}" fill="none" stroke-linecap="round"/>`; };
F.states=function(){
  const box=(x,lab,sub,inner)=>`<rect x="${x}" y="14" width="196" height="132" rx="12" fill="#fff" stroke="#94a3b8" stroke-width="2.5"/>${inner}`+TX(x+98,168,lab,'font-size="15" font-weight="800" fill="#0f172a"')+TX(x+98,186,sub,'font-size="11" fill="#475569"');
  let solid='',liquid='',gas='';
  for(let r=0;r<5;r++) for(let c=0;c<7;c++) solid+=circ(30+c*22+(r%2?1:-1)*1.5,34+r*22+(c%2?1:-1)*1.5,8,'#3b82f6');
  const L=[[26,58],[52,86],[82,66],[110,94],[140,70],[166,92],[40,112],[70,126],[100,118],[128,128],[158,118],[184,110],[24,86],[96,76]];
  L.forEach(p=>{ liquid+=circ(214+p[0]+0,14+p[1]-12,8,'#06b6d4'); });
  const G=[[36,40],[104,32],[170,56],[60,86],[130,98],[176,120],[28,122],[90,122]];
  G.forEach((p,i)=>{ gas+=circ(418+p[0],14+p[1]-10,7,'#f97316')+arrowD(418+p[0],14+p[1]-10,418+p[0]+(i%2?18:-16),14+p[1]-10+(i%3?-14:12),'#ef4444',1.6); });
  return SV(640,196,BG(640,196)+box(14,'الحالة الصلبة','اهتزاز حول مواضع ثابتة',solid)+box(222,'الحالة السائلة','اهتزاز + انتقال + دوران',liquid)+box(430,'الحالة الغازية','حركة عشوائية في كل الاتجاهات',gas),'جزيئات المادة في الحالات الثلاث: متراصة في الصلبة، أبعد قليلاً في السائلة، متباعدة جداً في الغازية');
};
F.motions=function(){
  const box=(x,lab,inner)=>`<rect x="${x}" y="12" width="148" height="108" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>${inner}`+TX(x+74,142,lab,'font-size="13" font-weight="800" fill="#0f172a"');
  const vib=circ(84,66,13,'#3b82f6')+`<path d="M58 66h-10M110 66h10M84 40v-10M84 92v10" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/>`+`<path d="M52 56l-6 -4M52 76l-6 4M116 56l6 -4M116 76l6 4" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>`;
  const tr=circ(204,66,13,'#06b6d4')+circ(240,66,13,'#06b6d4','fill-opacity=".35"')+arrowD(224,66,262,66,'#ef4444',2.6)+arrowD(224,92,240,102,'#ef4444',2);
  const ro=circ(352,66,15,'#a855f7')+circ(352,57,4,'#fff')+`<path d="M330 44a28 28 0 0 1 44 0" stroke="#ef4444" stroke-width="2.6" fill="none"/>`+arrowD(372,40,378,48,'#ef4444',2.4)+`<path d="M374 88a28 28 0 0 1 -44 0" stroke="#ef4444" stroke-width="2.6" fill="none"/>`+arrowD(332,90,326,82,'#ef4444',2.4);
  const ra=circ(500,66,11,'#f97316')+[0,50,110,160,215,270,320].map(a=>{const r=a*Math.PI/180; return arrowD(500+16*Math.cos(r),66+16*Math.sin(r),500+40*Math.cos(r),66+40*Math.sin(r),'#ef4444',1.8);}).join('');
  return SV(640,156,BG(640,156)+box(10,'اهتزازية',vib)+box(164,'انتقالية',tr)+box(318,'دورانية',ro)+box(472,'عشوائية',ra),'أنواع الحركة الجزيئية الأربعة: اهتزازية وانتقالية ودورانية وعشوائية');
};
F.filtration=function(){
  let g=`<path d="M120 40 H260 L205 120 V150 H175 V120 Z" fill="#e0f2fe" stroke="#475569" stroke-width="3"/><path d="M135 46 L190 118 L245 46" fill="#fef9c3" stroke="#a16207" stroke-width="2.5"/>`;
  [[170,100],[185,106],[200,100],[190,92],[178,112],[210,92],[162,90]].forEach(p=>{ g+=circ(p[0]+4,p[1],4,'#d6a65a'); });
  g+=`<path d="M190 150 v14" stroke="#38bdf8" stroke-width="3"/>`+circ(190,170,4,'#38bdf8')+`<path d="M150 180 H230 L224 232 H156 Z" fill="#e0f2fe" stroke="#475569" stroke-width="3"/><path d="M152 206 H228 L224 232 H156 Z" fill="#7dd3fc"/>`;
  g+=TX(362,70,'قمع زجاجي + ورقة ترشيح','font-size="13" font-weight="800" fill="#0f172a"')+`<path d="M290 66 L248 80" stroke="#475569" stroke-width="2"/>`+TX(362,108,'الرمل يبقى على الورقة','font-size="13" font-weight="800" fill="#92400e"')+`<path d="M290 106 L218 104" stroke="#92400e" stroke-width="2"/>`+TX(362,208,'الماء النقي ينفذ من الورقة','font-size="13" font-weight="800" fill="#0369a1"')+`<path d="M290 204 L228 210" stroke="#0369a1" stroke-width="2"/>`;
  return SV(460,246,BG(460,246)+g,'الترشيح: قمع فيه ورقة ترشيح يحتجز الرمل ويمرر الماء إلى الكأس');
};
F.sepfunnel=function(){
  let g=`<circle cx="190" cy="52" r="26" fill="#f1f5f9" stroke="#475569" stroke-width="3"/><path d="M170 70 L130 150 Q190 160 250 150 L210 70 Z" fill="#f1f5f9" stroke="#475569" stroke-width="3"/>`+
   `<path d="M146 122 Q190 132 234 122 L250 150 Q190 160 130 150 Z" fill="#7dd3fc"/><path d="M158 100 Q190 108 222 100 L234 122 Q190 132 146 122 Z" fill="#fde047"/>`+
   `<rect x="182" y="152" width="16" height="40" fill="#f1f5f9" stroke="#475569" stroke-width="2.5"/><rect x="168" y="168" width="44" height="10" rx="5" fill="#ef4444"/><path d="M190 192 v12" stroke="#38bdf8" stroke-width="3"/>`+
   `<path d="M150 214 H230 L224 262 H156 Z" fill="#e0f2fe" stroke="#475569" stroke-width="3"/><path d="M153 238 H227 L224 262 H156 Z" fill="#7dd3fc"/>`;
  g+=TX(350,100,'طبقة الزيت (كثافته أقل)','font-size="13" font-weight="800" fill="#a16207"')+`<path d="M290 98 L222 104" stroke="#a16207" stroke-width="2"/>`+TX(350,140,'طبقة الماء (كثافته أعلى)','font-size="13" font-weight="800" fill="#0369a1"')+`<path d="M290 138 L238 134" stroke="#0369a1" stroke-width="2"/>`+TX(350,176,'صمام التحكم','font-size="13" font-weight="800" fill="#dc2626"')+`<path d="M290 172 L214 173" stroke="#dc2626" stroke-width="2"/>`;
  return SV(460,276,BG(460,276)+g,'قمع الفصل: الزيت في الأعلى والماء في الأسفل ويُفتح الصمام لفصل الماء');
};
F.centrifuge=function(){
  let g=circ(130,120,86,'#e2e8f0','stroke="#475569" stroke-width="3"')+circ(130,120,14,'#64748b');
  [0,90,180,270].forEach(a=>{ g+=`<g transform="translate(130 120) rotate(${a})"><rect x="22" y="-9" width="56" height="18" rx="9" fill="#fff" stroke="#475569" stroke-width="2.5"/><rect x="40" y="-7" width="36" height="14" rx="7" fill="#dc2626"/><rect x="26" y="-7" width="16" height="14" rx="6" fill="#fde68a"/></g>`; });
  g+=`<path d="M60 40 a98 98 0 0 1 72 -16" stroke="#0d9488" stroke-width="3.5" fill="none"/>`+arrowD(118,26,134,24,'#0d9488',3.5)+TX(130,236,'جهاز الطرد المركزي (منظر علوي)','font-size="12" font-weight="800" fill="#0f172a"');
  g+=`<rect x="300" y="30" width="46" height="170" rx="23" fill="#fff" stroke="#475569" stroke-width="3"/><path d="M303 90 V178 a20 20 0 0 0 40 0 V90 Z" fill="#dc2626"/><path d="M303 54 a20 20 0 0 1 40 0 V90 H303 Z" fill="#fde68a"/>`+TX(425,70,'بلازما الدم (فوق)','font-size="13" font-weight="800" fill="#a16207"')+`<path d="M370 68 L346 66" stroke="#a16207" stroke-width="2"/>`+TX(425,150,'مكونات أثقل (تحت)','font-size="13" font-weight="800" fill="#b91c1c"')+`<path d="M370 148 L346 146" stroke="#b91c1c" stroke-width="2"/>`+TX(323,236,'أنبوبة الدم بعد الدوران','font-size="12" font-weight="800" fill="#0f172a"');
  return SV(500,252,BG(500,252)+g,'الطرد المركزي: دوران سريع يفصل بلازما الدم عن مكوناته الأثقل');
};
F.chroma=function(){
  let g=`<path d="M70 200 H230 L224 250 H76 Z" fill="#e0f2fe" stroke="#475569" stroke-width="3"/><path d="M74 224 H226 L224 250 H76 Z" fill="#bae6fd"/>`+
   `<rect x="136" y="30" width="30" height="214" fill="#fffef5" stroke="#94a3b8" stroke-width="2"/><rect x="136" y="170" width="30" height="74" fill="#fef3c7" opacity=".9"/>`+
   `<rect x="138" y="168" width="26" height="14" rx="7" fill="#7c3aed" opacity=".9"/><rect x="138" y="132" width="26" height="12" rx="6" fill="#16a34a" opacity=".9"/><rect x="138" y="96" width="26" height="12" rx="6" fill="#2563eb" opacity=".9"/>`+
   circ(151,214,5,'#111827');
  g+=`<path d="M151 244 V32" stroke="#0d9488" stroke-width="1.5" stroke-dasharray="4 4"/>`+arrowD(151,60,151,40,'#0d9488',2.5);
  g+=TX(372,60,'الطور الثابت: الورقة','font-size="13" font-weight="800" fill="#0f172a"')+`<path d="M300 58 L168 62" stroke="#475569" stroke-width="2"/>`+TX(372,102,'مكوّن ينتشر بسرعة أكبر (أعلى)','font-size="13" font-weight="800" fill="#1d4ed8"')+`<path d="M300 100 L168 102" stroke="#1d4ed8" stroke-width="2"/>`+TX(372,176,'مكوّن ينتشر ببطء (أدنى)','font-size="13" font-weight="800" fill="#6d28d9"')+`<path d="M300 174 L168 176" stroke="#6d28d9" stroke-width="2"/>`+TX(372,214,'نقطة العينة','font-size="13" font-weight="800" fill="#111827"')+`<path d="M300 212 L160 214" stroke="#111827" stroke-width="2"/>`+TX(372,246,'الطور المتحرك: المذيب في الوعاء','font-size="13" font-weight="800" fill="#0369a1"')+`<path d="M290 244 L228 238" stroke="#0369a1" stroke-width="2"/>`;
  return SV(480,262,BG(480,262)+g,'الكروماتوغرافيا الورقية: المذيب (الطور المتحرك) يصعد في الورقة (الطور الثابت) فتنفصل مكونات العينة');
};
F.electro=function(){
  let g=`<rect x="150" y="22" width="120" height="40" rx="8" fill="#fff" stroke="#475569" stroke-width="3"/>`+TX(180,48,'−','font-size="26" font-weight="800" fill="#2563eb"')+TX(240,48,'+','font-size="26" font-weight="800" fill="#dc2626"')+TX(210,16,'بطارية','font-size="12" font-weight="800" fill="#0f172a"')+
   `<path d="M165 62 V100 H105 V176 M255 62 V100 H315 V176" stroke="#475569" stroke-width="3" fill="none"/>`+
   `<path d="M60 150 H360 V260 Q360 274 346 274 H74 Q60 274 60 260 Z" fill="#e0f2fe" stroke="#475569" stroke-width="3"/><path d="M62 170 H358 V260 Q358 272 346 272 H74 Q62 272 62 260 Z" fill="#bae6fd"/>`+
   `<rect x="98" y="166" width="14" height="96" rx="3" fill="#374151"/><rect x="308" y="166" width="14" height="96" rx="3" fill="#374151"/>`+
   `<rect x="84" y="108" width="42" height="104" rx="6" fill="#f1f5f9" fill-opacity=".8" stroke="#64748b" stroke-width="2.5"/><rect x="85.5" y="150" width="39" height="60" fill="#fde68a" opacity=".8"/>`+
   `<rect x="294" y="108" width="42" height="104" rx="6" fill="#f1f5f9" fill-opacity=".8" stroke="#64748b" stroke-width="2.5"/><rect x="295.5" y="180" width="39" height="30" fill="#fecaca" opacity=".85"/>`;
  [[92,190],[104,176],[116,196],[98,160],[110,164]].forEach(p=>g+=circ(p[0],p[1]+10,2.6,'#f59e0b')); [[306,196],[320,198],[312,188]].forEach(p=>g+=circ(p[0],p[1],2.6,'#ef4444'));
  g+=TX(105,292,'كاثود (−): H₂ حجمان','font-size="12.5" font-weight="800" fill="#2563eb"')+TX(315,292,'أنود (+): O₂ حجم واحد','font-size="12.5" font-weight="800" fill="#dc2626"')+TX(210,314,'قطبا كرافيت في ماء فيه قليل من ملح الطعام','font-size="12" font-weight="800" fill="#0f172a"');
  return SV(420,330,BG(420,330)+g,'خلية التحليل الكهربائي للماء: يتجمع حجمان من الهيدروجين عند الكاثود وحجم من الأوكسجين عند الأنود');
};
F.water=function(){
  let g=`<path d="M200 120 L120 60 M200 120 L280 60" stroke="#94a3b8" stroke-width="5"/>`+circ(200,120,36,'#ef4444')+TX(200,127,'O','font-size="24" font-weight="800" fill="#fff"')+circ(120,60,20,'#3b82f6')+TX(120,67,'H','font-size="18" font-weight="800" fill="#fff"')+circ(280,60,20,'#3b82f6')+TX(280,67,'H','font-size="18" font-weight="800" fill="#fff"');
  g+=TX(200,176,'δ−  شحنة سالبة (ذرة الأوكسجين الكبيرة)','font-size="13" font-weight="800" fill="#b91c1c"')+TX(84,66,'δ+','font-size="15" font-weight="800" fill="#1d4ed8"')+TX(316,66,'δ+','font-size="15" font-weight="800" fill="#1d4ed8"')+TX(200,22,'شحنة موجبة (ذرتا الهيدروجين)','font-size="11" font-weight="800" fill="#1d4ed8"');
  return SV(400,196,BG(400,196)+g,'جزيء الماء على شكل حرف V: ذرتا هيدروجين موجبتان وذرة أوكسجين سالبة');
};

/* واجهة موحدة: spec.name */

/* ذرة بنموذج المدارات: args {z, n(نيوترونات), ch(شحنة), name, w} */
const DIST=z=>{ const a=[]; let r=z; for(const c of [2,8,8,8]){ if(r<=0) break; a.push(Math.min(c,r)); r-=Math.min(c,r); } return a; };
F.bohrAtom=function(o){
  const z=o.z, e=o.e!=null?o.e:z, d=DIST(e), R=[0,34,58,80,100][d.length]||34, W=2*(R+28), cx=W/2, cy=W/2; let g='';
  d.forEach((k,i)=>{ const r=24+i*22; g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#94a3b8" stroke-width="1.5"/>`;
    for(let j=0;j<k;j++){ const a=-Math.PI/2+2*Math.PI*j/k+(i*.5); g+=`<circle cx="${cx+r*Math.cos(a)}" cy="${cy+r*Math.sin(a)}" r="4.6" fill="#ef4444" stroke="#991b1b" stroke-width="1"/>`; } });
  g+=`<circle cx="${cx}" cy="${cy}" r="15" fill="#22c55e" stroke="#166534" stroke-width="2"/>`+TX(cx,cy+4,(o.nuc||z+'+'),'font-size="11" font-weight="800" fill="#fff"');
  const lab=(o.name||'')+(o.ch?' ('+o.ch+')':'');
  return `<g>${g}</g>`+(lab?TX(cx,W+16,lab,'font-size="13" font-weight="800" fill="#0f172a"'):'');
};
/* شكل: مجموعة ذرات/أيونات بجانب بعض: args {items:[{z,e,name,ch,nuc}]} */
F.atomsRow=function(o){
  const parts=o.items.map(it=>{ const d=DIST(it.e!=null?it.e:it.z), R=[0,34,58,80,100][d.length]||34; return {it,W:2*(R+28)}; });
  const gap=36, tw=parts.reduce((a,p)=>a+p.W,0)+gap*(parts.length-1), H=Math.max(...parts.map(p=>p.W))+34; let x=0, inner='';
  parts.forEach((p,i)=>{ inner+=`<g transform="translate(${x} ${(H-34-p.W)/2})">${F.bohrAtom(p.it)}</g>`; if(i<parts.length-1) inner+=TX(x+p.W+gap/2,H/2-6,o.arrow||'←','font-size="26" fill="#475569"'); x+=p.W+gap; });
  return SV(tw,H,inner,o.alt);
};
/* نواة النظائر: args {items:[{p,n,label}]} */
F.isotopes=function(o){
  const W=o.items.length*130+10; let g='';
  o.items.forEach((it,i)=>{ const cx=70+i*130, cy=70; g+=`<circle cx="${cx}" cy="${cy}" r="44" fill="#fff" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    let pp=it.p, nn=it.n; const types=[]; while(pp>0||nn>0){ if(pp>0){types.push(1);pp--;} if(nn>0){types.push(0);nn--;} }
    types.forEach((isP,k)=>{ const ang=k*2.399963, r=Math.min(32,8+Math.sqrt(k)*7.4); g+=`<circle cx="${cx+r*Math.cos(ang)}" cy="${cy+r*Math.sin(ang)}" r="6" fill="${isP?'#22c55e':'#94a3b8'}" stroke="#334155" stroke-width=".8"/>`; });
    g+=TX(cx,138,it.label,'font-size="13" font-weight="800" fill="#0f172a"')+TX(cx,156,'p='+it.p+' ، n='+it.n,'font-size="11" fill="#475569"'); });
  g+=TX(W/2,176,o.note||'','font-size="11" fill="#64748b"');
  return SV(W,182,g,o.alt);
};

/* ===== الجدول الدوري (بيانات مشتركة مع المختبر) ===== */
C.PT=(function(){
  const G='H . . . . . . . . . . . . . . . . He|Li Be . . . . . . . . . . B C N O F Ne|Na Mg . . . . . . . . . . Al Si P S Cl Ar|K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr|Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe|Cs Ba * Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn|Fr Ra * Rf Db Sg Bh Hs Mt Ds Rg Cn Uut Fl Uup Lv Uus Uuo';
  const LAN='La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu'.split(' '), ACT='Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr'.split(' ');
  const cells=[]; let z=0; const Z={};
  G.split('|').forEach((row,pi)=>{ row.split(' ').forEach((sy,gi)=>{ if(sy==='.') return; if(sy==='*'){ return; } cells.push({s:sy,p:pi+1,g:gi+1}); }); });
  /* الأعداد الذرية */
  const ORDER='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Uut Fl Uup Lv Uus Uuo'.split(' ');
  ORDER.forEach((s,i)=>Z[s]=i+1);
  const all=cells.map(c=>Object.assign(c,{z:Z[c.s]}));
  LAN.forEach((s,i)=>all.push({s,z:Z[s],p:8.4,g:3+i,f:'lan'})); ACT.forEach((s,i)=>all.push({s,z:Z[s],p:9.4,g:3+i,f:'act'}));
  const META=new Set(['B','Si','Ge','As','Sb','Te','Po']), NONM=new Set(['H','C','N','O','F','P','S','Cl','Se','Br','I','At','He','Ne','Ar','Kr','Xe','Rn','Uuo']);
  all.forEach(c=>{ c.cls=META.has(c.s)?'m':NONM.has(c.s)?'n':'f'; });
  const FAM={1:'الفلزات القلوية',2:'الفلزات القلوية الترابية',13:'عائلة البورون',14:'عائلة الكاربون',15:'عائلة النتروجين',16:'عائلة الأوكسجين',17:'الهالوجينات',18:'الغازات الخاملة (النبيلة)'};
  return {cells:all,Z,FAM,CLS:{f:'فلز',n:'لافلز',m:'شبه فلز'}};
})();
F.ptable=function(o){ o=o||{}; const s=30, W=18*s+40, H=9.8*s+10, col={f:'#bfdbfe',n:'#bbf7d0',m:'#fed7aa'}; let g=''; const hi=o.hi||[];
  C.PT.cells.forEach(c=>{ const x=36+(c.g-1)*s, y=6+(c.p-1)*s+(c.p>7?6:0); const on=hi.length&&(hi.indexOf(c.s)>=0||hi.indexOf('g'+c.g)>=0&&!c.f&&c.s!=='H'||hi.indexOf('p'+Math.floor(c.p))>=0&&!c.f);
    g+=`<g data-s="${c.s}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${s-2}" height="${s-2}" rx="4" fill="${col[c.cls]}" ${on?'stroke="#ef4444" stroke-width="3"':'stroke="#94a3b8" stroke-width="1"'} opacity="${hi.length&&!on?.45:1}"/>`+TX(x+(s-2)/2,y+13,c.s,'font-size="11" font-weight="800" fill="#0f172a"')+TX(x+(s-2)/2,y+24,c.z,'font-size="7.5" fill="#475569"')+'</g>'; });
  for(let p=1;p<=7;p++) g+=TX(18,6+(p-1)*s+s/2+3,p,'font-size="11" font-weight="800" fill="#0369a1"');
  for(let k of [1,2,13,14,15,16,17,18]) g+=TX(36+(k-1)*s+(s-2)/2,H-4,'ز'+k,'font-size="8" fill="#64748b"');
  return SV(W,H,g,o.alt||'الجدول الدوري');
};

/* ===== معادلة بالنماذج الجزيئية ===== */
F.eqn=function(o){ o=o||{}; const COL={H:['#93c5fd','#1d4ed8'],O:['#f87171','#991b1b'],N:['#a78bfa','#5b21b6'],Cl:['#4ade80','#166534'],F:['#86efac','#166534'],C:['#6b7280','#111827'],Br:['#fb923c','#9a3412'],I:['#c084fc','#6b21a8'],Na:['#fde047','#a16207'],Mg:['#d1d5db','#4b5563'],K:['#f9a8d4','#9d174d'],P:['#fdba74','#9a3412'],S:['#fde68a','#92400e'],Zn:['#cbd5e1','#334155'],Ca:['#e2e8f0','#475569']};
  const parse=m=>{ const r=[]; (m.match(/[A-Z][a-z]?\d*/g)||[]).forEach(t=>{ const e=t.match(/[A-Z][a-z]?/)[0], n=+(t.slice(e.length)||1); for(let i=0;i<n;i++) r.push(e); }); return r; };
  const side=(terms,x0)=>{ let g='',x=x0; terms.forEach((t,i)=>{ if(i){ g+=TX(x+8,56,'+','font-size="22" font-weight="800" fill="#334155"'); x+=26; }
      for(let k=0;k<(t.c||1);k++){ const at=parse(t.m); at.forEach((e,j)=>{ const c=COL[e]||['#e5e7eb','#374151']; g+=`<circle cx="${x+13+j*19}" cy="${52+(at.length>2&&j%2?9:0)}" r="${e==='H'?11:14}" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>`+TX(x+13+j*19,(56+(at.length>2&&j%2?9:0)),e,'font-size="10" font-weight="800" fill="#0f172a"'); }); x+=at.length*19+14; }
      g+=TX(x-8-((t.c||1)*0),96,(t.c&&t.c>1?t.c+' ':'')+t.m.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]),'font-size="13" font-weight="800" fill="#0f172a" direction="ltr"'); x+=10; });
    return {g,x}; };
  const L=side(o.left||[],12); const R=side(o.right||[],L.x+60);
  const W=Math.max(R.x+12,300);
  const arrow=`<line x1="${L.x+8}" y1="52" x2="${L.x+44}" y2="52" stroke="#ef4444" stroke-width="3"/><polygon points="${L.x+44},46 ${L.x+54},52 ${L.x+44},58" fill="#ef4444"/>`;
  return SV(W,112,L.g+arrow+R.g,o.alt||'معادلة كيميائية بالنماذج');
};
/* مخطط الأوربيتالات: rows=[["1s",2],["2s",2],["2p",4]] (اسم المستوى، عدد الإلكترونات) من الأقل طاقة إلى الأعلى؛ تُملأ فرادى أولاً (هوند) */
F.orbs=function(o){
  const NB={s:1,p:3,d:5,f:7}, rows=(o.rows||[]).slice(), rh=34, W=300, H=rows.length*rh+34+(o.arrow===false?0:6);
  let g=''; if(o.arrow!==false) g+=`<line x1="22" y1="${H-14}" x2="22" y2="14" stroke="#0f172a" stroke-width="2.4"/><polygon points="16,18 22,6 28,18" fill="#0f172a"/>`+TX(22,H-2,'الطاقة','font-size="10" fill="#475569"');
  rows.forEach((r,i)=>{ const y=H-18-(i+1)*rh+6, n=NB[r[0].slice(-1)]||1, e=r[1], sp=new Array(n).fill(0);
    for(let k=0;k<e;k++) sp[k%n]++;
    g+=TX(56,y+19,r[0],'font-size="13" font-weight="700" fill="#0f172a"');
    for(let j=0;j<n;j++){ const x=76+j*28; g+=`<rect x="${x}" y="${y}" width="26" height="26" fill="#fff8d6" stroke="#b45309" stroke-width="1.4"/>`;
      if(sp[j]===1) g+=TX(x+13,y+20,'↑','font-size="18" font-weight="700" fill="#dc2626"');
      if(sp[j]===2) g+=TX(x+13,y+20,'↑↓','font-size="16" font-weight="700" fill="#dc2626"'); } });
  return SV(W,H,g,o.alt||'مخطط توزيع الإلكترونات على الأوربيتالات');
};
/* رمز لويس: s=الرمز، e=عدد إلكترونات التكافؤ (الجهات: أعلى، يمين، أسفل، يسار؛ تُوزَّع فرادى أولاً ثم تُزدوج) */
F.lewis=function(o){
  const e=Math.max(0,Math.min(8,+o.e||0)), sym=o.s||'X', side=[0,0,0,0];
  for(let i=0;i<e;i++) side[i%4]++;
  const W=96,H=84,cx=W/2,cy=H/2+4; let g='';
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#e11d48"/>`;
  const put=(k,n)=>{ for(let j=0;j<n;j++){ const d=(j-(n-1)/2)*9; if(k===0) g+=dot(cx+d,cy-26); if(k===2) g+=dot(cx+d,cy+22); if(k===1) g+=dot(cx+28,cy-2+d); if(k===3) g+=dot(cx-28,cy-2+d); } };
  side.forEach((n,k)=>put(k,n));
  return SV(W,H,`<text x="${cx}" y="${cy+8}" text-anchor="middle" font-family="Cambria,Times New Roman,serif" font-size="26" font-weight="700" fill="#0f172a">${C.esc(sym)}</text>`+g,o.alt||('رمز لويس للعنصر '+sym+' — '+e+' إلكترونات تكافؤ'));
};
F.make=function(s){
  const P=s.args||{};
  switch(s.name){
    case 'atoms': return F.row(P.items,{alt:s.alt,labels:P.labels});
    case 'ionic': return F.ionic(P);
    case 'covalent': return F.covalent(P.mol,{alt:s.alt,scale:P.scale}) ;
    case 'notation': return F.notation();
    case 'lewis': return F.lewis(P);
    case 'orbs': return F.orbs(Object.assign({alt:s.alt},P));
    case 'eqn': return F.eqn(Object.assign({alt:s.alt},P));
    case 'ptable': return F.ptable(Object.assign({alt:s.alt},P));
    case 'bohr': return F.atomsRow({items:[P],alt:s.alt});
    case 'atomsRow': return F.atomsRow(Object.assign({alt:s.alt},P));
    case 'isotopes': return F.isotopes(Object.assign({alt:s.alt},P));
    case 'lattice': return F.lattice(P);
    case 'shatter': return F.shatter();
    case 'conduct': return F.conduct(P.kind,P);
    case 'hbond': return F.hbond();
    case 'hf': return F.hf();
    case 'vdw': return F.vdw();
    case 'ice': return F.ice();
    case 'rxn': return F.rxn(P.kind);
    case 'energy': return F.energy(P.kind);
    case 'bike': return F.bike();
    case 'tyndall': return F.tyndall();
    case 'conc': return F.conc();
    case 'phscale': return F.phscale();
    case 'seesaw': return F.seesaw();
    case 'shells': return F.shellsDiagram();
    case 'states': return F.states();
    case 'motions': return F.motions();
    case 'filtration': return F.filtration();
    case 'sepfunnel': return F.sepfunnel();
    case 'centrifuge': return F.centrifuge();
    case 'chroma': return F.chroma();
    case 'electro': return F.electro();
    case 'water': return F.water();
    case 'multi': return (P.parts||[]).map(p=>F.make(p)).join('<div style="height:8px"></div>');
    default: return '';
  }
};
})();
