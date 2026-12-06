#!/usr/bin/env python3
"""tools/build.py — يُنشئ ملفات .json.js (للفتح من file://) ويتحقق من سلامة المحتوى.
الاستعمال:  python3 tools/build.py   (من جذر المشروع)"""
import json,os,sys,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errs=[];n=0
def jload(p):
    try: return json.load(open(p,encoding='utf-8'))
    except Exception as e: errs.append('JSON غير صالح: %s (%s)'%(p,e)); return None
jsons=[]
for d,_,fs in os.walk(os.path.join(R,'data')):
    for f in fs:
        if f.endswith('.json'): jsons.append(os.path.join(d,f))
jsons.append(os.path.join(R,'config','platform.json'))
for p in jsons:
    o=jload(p)
    if o is None: continue
    rel=os.path.relpath(p,R).replace(os.sep,'/')
    open(p+'.js','w',encoding='utf-8').write('window.__D=window.__D||{};window.__D[%s]=%s;'%(json.dumps(rel),json.dumps(o,ensure_ascii=False))); n+=1
# تحقق من الفصول
st=jload(os.path.join(R,'data','stages.json'))
for s in (st or {}).get('stages',[]):
    for sub in s.get('subjects',[]) or []:
        for ch in sub.get('chapters',[]):
            if ch.get('status')=='ready':
                for f in ('lessons','bookq','quiz','glossary','labs','exams'):
                    if not os.path.exists(os.path.join(R,ch['path'],f+'.json')): errs.append('ملف مفقود: %s%s.json'%(ch['path'],f))
                ex=jload(os.path.join(R,ch['path'],'exams.json'))
                for m in (ex or {}).get('models',[]):
                    for k in ('file','keyFile'):
                        if not os.path.exists(os.path.join(R,ex['dir'],m[k])): errs.append('PDF مفقود: '+ex['dir']+m[k])
                    t=sum(p['m'] for q in m['questions'] for p in q['parts'])
                    if t!=m['total']: errs.append('مجموع الدرجات %s في نموذج %s'%(t,m['id']))
# ---- قائمة التخزين المسبق للتطبيق (PWA): تُولَّد تلقائياً لكل المراحل والفصول الحالية والمستقبلية ----
import hashlib
EXCL_DIRS={'docs','tools','supabase','.git'}
core=[];pdfs=[]
for d,dirs,fs in os.walk(R):
    dirs[:]=[x for x in dirs if x not in EXCL_DIRS and not x.startswith('.')]
    for f in fs:
        rel=os.path.relpath(os.path.join(d,f),R).replace(os.sep,'/')
        if f.startswith('.') or f.endswith(('.md','.py','.zip','.json.js')) or f in ('precache-list.js','sw.js'): continue
        (pdfs if f.endswith('.pdf') else core).append(rel)
core=sorted(core); pdfs=sorted(pdfs)
h=hashlib.sha256()
for rel in core+pdfs+['sw.js']:
    try: h.update(rel.encode()); h.update(open(os.path.join(R,rel),'rb').read())
    except FileNotFoundError: pass
ver=h.hexdigest()[:12]
open(os.path.join(R,'precache-list.js'),'w',encoding='utf-8').write('/* مولَّد تلقائياً بواسطة tools/build.py — لا تعدّله يدوياً */\nself.APP_VERSION=%s;\nself.PRECACHE=%s;\nself.PDF_FILES=%s;\n'%(json.dumps(ver),json.dumps(['./']+core,ensure_ascii=False),json.dumps(pdfs,ensure_ascii=False)))
print('تم إنشاء %d ملف .json.js — وقائمة PWA: %d ملف + %d PDF (الإصدار %s)'%(n,len(core),len(pdfs),ver))
if errs: print('\n'.join('✗ '+e for e in errs)); sys.exit(1)
print('✓ المحتوى سليم')
