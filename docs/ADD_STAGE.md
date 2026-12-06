# إضافة مرحلة دراسية جديدة
1. افتح `data/stages.json` وابحث عن المرحلة (مثلاً `m3`) وغيّر `"status":"soon"` إلى `"active"`.
2. أضف لها مصفوفة `subjects` بالشكل نفسه المستعمل في `m2`:
```json
"subjects":[{"id":"chem","name":"الكيمياء","icon":"flask","units":[...],"chapters":[
  {"id":"ch1","num":1,"unit":1,"name":"...","pages":[5,20],"theme":"teal","icon":"atom","status":"planned"}]}]
```
3. أنشئ مجلد البيانات `data/m3/chem/ch1/` عند بدء كتابة الفصل (انظر `ADD_CHAPTER.md`).
4. شغّل `python3 tools/build.py`. لا حاجة لتعديل أي ملف برمجي.
