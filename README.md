# Console Boot Splash (Steam Millennium Plugin)

استبدل شاشة تحميل **Steam** عند التشغيل البارد بشاشات إقلاع الأجهزة الكلاسيكية والحديثة الأصلية (PlayStation و Nintendo و Xbox و Windows)، متبوعة بشاشة سوداء مع صوت التشغيل والمروحة الحقيقي لنفس الجهاز قبل ظهور واجهة ستيم.

Replace cold **Steam** startup loading with authentic console & classic Windows boot intros (PlayStation, Nintendo, Xbox, Windows), followed by a black-screen phase playing the real physical hardware & cooling fan startup sound of that same system before Steam opens.

---

## المميزات | Features

- **36 جهازًا ونظامًا أصليًا (HD/FHD + 60fps):**
  - **PlayStation:** PS1, PS2, PS3, PS4 (*Welcome Back to PlayStation*), PS5, PSP
  - **Nintendo:** Game Boy, Game Boy Advance, GameCube, Nintendo DS, Wii, 3DS, Wii U, Switch, Switch 2
  - **Xbox:** Xbox (Original), Xbox 360, Xbox One, Xbox Series X|S
  - **SEGA:** Mega Drive / Genesis, SEGA CD, SEGA Saturn, Dreamcast
  - **Atari:** Atari VCS, Atari 7800, Atari Jaguar
  - **Phones & Classic:** Nokia (*Connecting People*), Motorola (*Hello Moto*), Sony Ericsson, SNK Neo Geo
  - **Windows:** Windows 95, Windows 98, Windows 2000, Windows XP, Windows Vista, Windows 7
- **صوت الجهاز والمروحة الحقيقي بعد المقدمة:** بعد انتهاء مقطع المقدمة، تتحول الشاشة إلى الأسود (`#000000`) ويشتغل صوت التشغيل الفعلي لنفس الجهاز (صفارة التشغيل / قراءة القرص / دوران المروحة أو طقة المفصلة والكارتريدج للأجهزة المحمولة) قبل فتح ستيم.
- **خفيف جدًا على الجهاز:** يحمّل ملفات الجهاز المختار فقط في الجلسة ويفرّغ الذاكرة فور الانتهاء دون أي عمليات تعمل بالخلفية.
- **اختيار عشوائي أو يدوي + معاينة فورية:** اختر جهازًا ثابتًا أو عشوائيًا بدون تكرار، مع إمكانية التخطي في أي لحظة بـ `ESC` أو `Space` أو النقر، والتحكم بمستوى الصوت وطريقة العرض من إعدادات Millennium.

---

## التثبيت | Installation

1. تأكد من تثبيت **[Steam Millennium](https://steambrew.app/)** على جهازك.
2. حمّل ملف الإصدار `console-boot-splash-v2.5.0.zip` (أو حمّل مجلد المستودع).
3. فك الضغط وضع مجلد `console-boot-splash` داخل مجلد الإضافات في Steam:
   ```text
   C:\Program Files (x86)\Steam\millennium\plugins\console-boot-splash
   ```
   *(يجب أن يحتوي المجلد مباشرة على `plugin.json` و `backend/` و `.millennium/` و `assets/`).*
4. افتح **Steam ← Millennium ← Plugins**، فعّل **Console Boot Splash** ثم أعد تشغيل Steam.

---

## الإعدادات | Settings

من قائمة **Millennium ← Console Boot Splash** يمكنك:
- تفعيل/تعطيل الإضافة أو تشغيل الوضع العشوائي أو تثبيت جهاز معين.
- منع تكرار نفس الجهاز مرتين متتاليتين.
- تفعيل/تعطيل **صوت الجهاز والمروحة بعد المقدمة (Real Hardware & Fan)**.
- ضبط مستوى الصوت، حجم النافذة (`Fullscreen` / `Steam Window`)، وتفعيل أو تعطيل التخطي.
- تجربة أي جهاز مباشرة بضغطة زر.
