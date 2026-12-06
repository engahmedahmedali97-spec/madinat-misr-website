# ربط الطلبات بجوجل شيت + إيميل info@ — مرة واحدة

الموقع ثابت (static) ومش بيقدر يبعت إيميل بنفسه. الحل المجاني: سكربت صغير في حساب جوجل بتاعك بيستقبل الطلب، يضيفه في شيت، ويبعت إيميل لـ info@madinatmisr.com.

## الخطوات

1. اعمل شيت جديد في Google Sheets وسمّيه `Madinat Misr Leads`.
2. من القائمة: **Extensions > Apps Script**.
3. امسح الكود الموجود والصق الكود التالي:

```javascript
var SHEET_NAME = 'Leads';
var MAIL_TO = 'info@madinatmisr.com';

function doPost(e) {
  var data = {};
  try { data = JSON.parse(e.postData.contents); } catch (err) { data = { raw: e.postData.contents }; }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(['Date','Form','Service','Name','Phone','Email','Company','Budget','Timeline','Role','Experience','Specs','Notes','Language','Page']);
  }
  var specs = data.specs ? JSON.stringify(data.specs) : '';
  sh.appendRow([
    new Date(), data.form || 'quote', data.service || '', data.name || '',
    data.phone ? "'" + data.phone : '',
    data.email || '', data.company || '', data.budget || '', data.timeline || '',
    data.role || '', data.experience || '', specs, data.notes || data.message || '',
    data.lang || '', data.page || ''
  ]);
  if (MAIL_TO) {
    var lines = [];
    for (var k in data) { if (k !== 'specs') lines.push(k + ': ' + data[k]); }
    if (data.specs) lines.push('specs: ' + JSON.stringify(data.specs, null, 2));
    MailApp.sendEmail({
      to: MAIL_TO,
      subject: 'New website lead: ' + (data.service || data.form || '') + ' - ' + (data.name || ''),
      body: lines.join('\n')
    });
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
```

   علامة `'` قبل رقم الموبايل مقصودة: من غيرها شيت جوجل بيحوّل `01006993222` لرقم ويكلّي الصفر اللي في الأول، فالرقم يبقى `1006993222`. العلامة نفسها مش بتظهر في الخلية، بس بتخلي الشيت يخزّن الرقم كنص زي ما هو.

4. اضغط **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. وافق على الصلاحيات (Sheets + Gmail).
6. انسخ رابط الـ Web app (بينتهي بـ `/exec`) وحطه في `config.js`:

```js
sheetWebhook: "https://script.google.com/macros/s/XXXX/exec",
```

## النتيجة

كل طلب من الموقع بيحصل فيه تلات حاجات في نفس اللحظة:
1. يتسجل في Supabase (لو المفاتيح متحطة).
2. يتضاف صف في شيت جوجل ويتبعت إيميل لـ info@madinatmisr.com.
3. العميل يشوف صفحة الشكر، والزرار بياخده على واتساب برسالة جاهزة فيها كل اختياراته، وده اللي بيوصل على 01006993222 (رقم الشركة).

ولو السكربت مش متظبط أو حصل خطأ، الفورم مش بيدّعي إن الطلب اتبعت: بيقول للعميل إن الإرسال ما تمّش، وبياناته بتفضل مكتوبة، وبيظهر له زرارين: واحد يبعت نفس البيانات على واتساب (01006993222) وواحد يبعتها بالبريد على info@madinatmisr.com. فالطلب مش بيضيع، والعميل عارف بالظبط إيه اللي حصل.
