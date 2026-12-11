# حسنات — عدّاد الأذكار اليومية

[![الإصدار](https://img.shields.io/github/v/release/AhmedYoussefRezq/hasanat-app?label=%D8%A7%D9%84%D8%A5%D8%B5%D8%AF%D8%A7%D8%B1&color=A4512F)](https://github.com/AhmedYoussefRezq/hasanat-app/releases/latest)

تطبيق عربي RTL يعمل **بدون إنترنت**، يعدّ الأذكار من أول ماصحى لحد ما تنام، ويحوّل كل مرة إلى نقاط حسنات موثّقة بالمصدر ودرجة الحديث.

## البنية (من الأسكلات الموجودة)
- `modern-starter/`: Vite 8 + TypeScript + Tailwind 4 → هيكل التطبيق السريع.
- `pro-starter/`: نفس نظام التصميم (Amiri + IBM Plex Sans Arabic، لون واحد `#A4512F`، ورق `#F7F4ED`، حدود ١px، صفر إيموجي).
- `astro-starter/`: فكرة فصل المحتوى عن العرض → `src/data/adhkar.ts` زي content collections.
- Capacitor 7 → تحويل الـ web build إلى تطبيق أندرويد APK.

## التشغيل
```powershell
cd C:\Users\Cp9-30\Downloads\hasanat-app
npm install
npm run dev        # http://localhost:5176
npm run build      # فحص TypeScript + dist/
npm run preview    # http://localhost:4176
```

## الأقسام
عند الاستيقاظ ← أذكار الصباح ← بعد الصلوات ← مع الصلاة (الأذان والإقامة) ← أذكار المواقف ← أدعية القرآن ← خلال اليوم ← أذكار المساء ← قبل النوم ← اسم الله اليوم ← تنبيه علمي.

فوق الأقسام بطاقة **ذكر اليوم**: ذكر واحد يختاره التطبيق كل يوم، ونفسه موجود في قسمه. وقسم **اسم الله اليوم** يعرض اسمًا واحدًا مع معناه المختصر (لماذا العدد ٩٩ محل خلاف).

كل بطاقة فيها: النص، عدد المرات المعتاد، نقاط الحسنة للمرة، مصدر الرقم («نص الحديث» أو «قاعدة عامة»)، درجة الحديث، والأجر. بعض البطاقات فيها سطر **معنى**: شرح كلمة غريبة. الصلاة على النبي ﷺ لها **هدف يومي ١٠٠**. البطاقات اللي ما ورد لها عدد صريح بتاخد ١٠ بالقاعدة العامة (الحسنة بعشر أمثالها). الذكر المكذوب (`حسبي الله...` سبع مرات) موجود في قسم التنبيه بصفر نقاط وبشارة تحذير.

عدد الأذكار الآن ٦١ ذكرًا في ١٠ أقسام، وقسم «اسم الله اليوم» فيه ٩٩ اسمًا بمعانيها.

## الحفظ
كل شيء في `localStorage` تحت المفتاح `hasanat.v1` على شكل `days[YYYY-MM-DD][dhikrId] = count`. اليوم بيتصفّر تلقائيًا بتغيير التاريخ، وسلسلة الأيام بتتحسب من الأيام اللي فيها عدّ فعلي. مفيش أي طلب شبكة — الخطوط والمنطق كلهم جوه الـ APK.

## APK جاهز
**صفحة الإصدار: https://github.com/AhmedYoussefRezq/hasanat-app/releases/tag/v2.1.0**
**رابط تنزيل مباشر: https://github.com/AhmedYoussefRezq/hasanat-app/releases/download/v2.1.0/hasanat-v2.1.0.apk**

الملف: `hasanat-v2.1.0.apk` (٥٬١٨٤٬٩٣٠ بايت = ٥٫٢ MB) — الاسم `حسنات`، الحزمة `com.hasanat.adhkar`، versionCode ٢، يعمل من أندرويد ٦ فأعلى (minSdk ٢٣)، ومعه مواقيت الصلاة وتنبيه الأذان والمحتوى الجديد (٦١ ذكرًا وأسماء الله). افتح الرابط على الموبايل ووافق على تثبيت من مصادر غير معروفة. النسخة دي `debug` وموقّعة بشهادة التطوير — عشان نشر رسمي على متجر لازم keystore خاص بيك بس.

عدد التحميلات يظهر جنب الملف في صفحة الإصدار تحت Assets.

## بناء APK
البيئة على الجهاز: Android SDK (`platforms\android-36.1`, `build-tools\36.1.0`) + Java جوه Android Studio.

```powershell
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
npm run build
npx cap add android      # مرة واحدة بس
npm run cap:sync
cd android
.\gradlew assembleDebug  # أو npx cap open android وابني من Android Studio
```

الناتج: `android\app\build\outputs\apk\debug\app-debug.apk`.

> لو `gradlew` مش موجود أو الـ cmdline-tools ناقص، الأوامر دي بتجهّز كل الملفات ومحتاج بس Gradle/Studio عشان الإخراج النهائي.

## المصادر
شوف `RESEARCH.md` — فيه جدول ١٧ ذكر، درجات، وروابط سunnah.com لكل رقم.
