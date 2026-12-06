# إضافة فصل أو درس أو تجربة
## فصل جديد
1. في `data/stages.json` غيّر حالة الفصل إلى `"ready"` وأضف `"path":"data/m2/chem/ch2/"`.
2. أنشئ في المجلد الملفات الستة: `lessons.json` `bookq.json` `quiz.json` `glossary.json` `labs.json` `exams.json`
   (انسخها من `ch1` واستبدل المحتوى؛ البنية نفسها).
3. ضع ملفات PDF في `exams/<مجلد>/` وسمّها كما في `exams.json` (`dir` و`file` و`keyFile`).
4. `python3 tools/build.py` (يتحقق أيضاً من وجود الملفات ومن أن مجموع الدرجات = `total`).
ألوان الفصل تُختار بحقل `theme` (teal, violet, orange, blue, coral, green) من `config/platform.json`.

## درس (موضوع) جديد
أضف عنصراً إلى المصفوفة في `lessons.json`: `{id,title,page,blocks:[...]}`. أنواع الكتل المدعومة:
`p h list idea outcomes vocab def note enrich rule formula fig table qa why example tf fill`.
كتابة النصوص: `$H_2O$` `$SO_4^{2-}$` للصيغ، `==نص==` للتظليل، `**نص**` للخط الغليظ.

## تجربة/أداة مختبر جديدة
1. أضف وصفها في `labs.json` (`id, kind, scene, steps, results, conclusion, quiz` …).
2. اكتب مشهداً: `Chem.labScenes['اسم'] = function(stage, api, lab){ ... }` في ملف جديد داخل `scripts/labs/` وأضف وسم `<script>` له في `index.html`.
   استعمل `api.complete('s1')` لإنهاء خطوة و`api.warn(msg)` للتنبيه، وأدوات السحب `Chem.kit.drag`.
