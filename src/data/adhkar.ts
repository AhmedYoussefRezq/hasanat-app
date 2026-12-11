export type TimeKey = 'wake' | 'morning' | 'afterPrayer' | 'day' | 'evening' | 'sleep' | 'notice'

/** text = رقم صريح في الحديث، general = الحسنة بعشر أمثالها، none = لا يُحسب */
export type Basis = 'text' | 'general' | 'none'
export type Grade = 'صحيح' | 'حسن' | 'موضوع'

export type Dhikr = {
  id: string
  text: string
  time: TimeKey
  /** 0 يعني بلا عدد محدد */
  target: number
  points: number
  basis: Basis
  grade: Grade
  source: string
  sourceUrl: string
  reward: string
  note?: string
}

export type Section = {
  key: TimeKey
  title: string
  hint: string
}

export const sections: Section[] = [
  { key: 'wake', title: 'عند الاستيقاظ', hint: 'أول ما تفتح عينيك' },
  { key: 'morning', title: 'أذكار الصباح', hint: 'بعد صلاة الفجر ومع بداية النهار' },
  { key: 'afterPrayer', title: 'بعد الصلوات', hint: '٣٣ تسبيح، ٣٣ تحميد، ٣٤ تكبير' },
  { key: 'day', title: 'خلال اليوم', hint: 'أي وقت، وبلا عدد محدد' },
  { key: 'evening', title: 'أذكار المساء', hint: 'مع بداية الليل' },
  { key: 'sleep', title: 'قبل النوم', hint: 'آخر ما تقول قبل ما تنام' },
  { key: 'notice', title: 'تنبيه علمي', hint: 'مشكور في نشره، بس مش صحيح' },
]

export const adhkar: Dhikr[] = [
  {
    id: 'wake-1',
    text: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    time: 'wake',
    target: 1,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح البخاري ٦٣١٤، ٧٣٩٤',
    sourceUrl: 'https://sunnah.com/bukhari:6314',
    reward: 'حمد لله على البعث بعد النوم',
  },
  {
    id: 'wake-2',
    text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ',
    time: 'wake',
    target: 1,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'جامع الترمذي ٣٣٩٠، صحيح مسلم ٢٧٢٣أ',
    sourceUrl: 'https://sunnah.com/tirmidhi:3390',
    reward: 'ذكر الصباح المعلّم من النبي ﷺ',
  },
  {
    id: 'morning-tasbih',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    time: 'morning',
    target: 100,
    points: 10,
    basis: 'text',
    grade: 'حسن',
    source: 'جامع الترمذي ٣٤٧٠ (حسن)، صحيح البخاري ٦٤٠٥، صحيح مسلم ٢٦٩١',
    sourceUrl: 'https://sunnah.com/tirmidhi:3470',
    reward: 'المرة الواحدة ١٠ حسنات، والمئة ١٠٠٠، وتُحطّ الخطايا ولو كانت مثل زبد البحر',
  },
  {
    id: 'morning-tawhid',
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    time: 'morning',
    target: 100,
    points: 1,
    basis: 'text',
    grade: 'صحيح',
    source: 'صحيح مسلم ٢٦٩١، الترمذي ٣٤٦٨، رياض الصالحين ١٤١٠',
    sourceUrl: 'https://sunnah.com/muslim:2691',
    reward: '١٠٠ مرة: ١٠٠ حسنة + ١٠٠ سيئة ممحوة + عدل ١٠ رقاب + حرز من الشيطان حتى المساء',
    note: 'الرقم نصّي: الحديث يقول «مئة حسنة لمئة مرة»، فالمرة الواحدة حسنة واحدة مع الأجر الإضافي كله.',
  },
  {
    id: 'salawat',
    text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    time: 'morning',
    target: 10,
    points: 10,
    basis: 'text',
    grade: 'صحيح',
    source: 'صحيح مسلم ٤٠٨',
    sourceUrl: 'https://sunnah.com/muslim:408',
    reward: '«من صلّى عليّ واحدة صلّى الله عليه عشرًا»',
  },
  {
    id: 'la-hawla',
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    time: 'morning',
    target: 10,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح البخاري ٦٤٠٩، ٦٣٨٤؛ صحيح مسلم ٢٧٠٤أ',
    sourceUrl: 'https://sunnah.com/bukhari:6409',
    reward: 'كلمة من كنز الجنة — وما ورد لها عدد حسنات محدد',
  },
  {
    id: 'after-tasbih',
    text: 'سُبْحَانَ اللَّهِ',
    time: 'afterPrayer',
    target: 33,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح مسلم ٥٩٦أ',
    sourceUrl: 'https://sunnah.com/muslim:596a',
    reward: 'من المُعقّبات اللي «لا يخيب قائلهن» بعد كل صلاة مكتوبة',
  },
  {
    id: 'after-tahmid',
    text: 'الْحَمْدُ لِلَّهِ',
    time: 'afterPrayer',
    target: 33,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح مسلم ٥٩٦أ',
    sourceUrl: 'https://sunnah.com/muslim:596a',
    reward: 'من المُعقّبات اللي «لا يخيب قائلهن» بعد كل صلاة مكتوبة',
  },
  {
    id: 'after-takbir',
    text: 'اللَّهُ أَكْبَرُ',
    time: 'afterPrayer',
    target: 34,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح مسلم ٥٩٦أ',
    sourceUrl: 'https://sunnah.com/muslim:596a',
    reward: 'من المُعقّبات اللي «لا يخيب قائلهن» بعد كل صلاة مكتوبة',
  },
  {
    id: 'day-tasbih',
    text: 'سُبْحَانَ اللَّهِ',
    time: 'day',
    target: 0,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'القاعدة العامة + صحيح البخاري ٦٤٠٥',
    sourceUrl: 'https://sunnah.com/bukhari:6405',
    reward: 'الحسنة بعشر أمثالها',
    note: 'النص الصريح ورد لـ «سبحان الله وبحمده»؛ هنا عددناها بالقاعدة العامة.',
  },
  {
    id: 'day-istighfar',
    text: 'أَسْتَغْفِرُ اللَّهَ',
    time: 'day',
    target: 0,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'القاعدة العامة: الأنعام ٦:١٦٠',
    sourceUrl: 'https://sunnah.com/bukhari:6405',
    reward: 'الحسنة بعشر أمثالها',
  },
  {
    id: 'ikhlas',
    text: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    time: 'day',
    target: 3,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح مسلم ٨١١أ، البخاري ٦٦٤٣',
    sourceUrl: 'https://sunnah.com/muslim:811a',
    reward: '«تعدل ثلث القرآن»',
  },
  {
    id: 'evening-1',
    text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    time: 'evening',
    target: 1,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'جامع الترمذي ٣٣٩٠ (صحيح)',
    sourceUrl: 'https://sunnah.com/tirmidhi:3390',
    reward: 'ذكر المساء المعلّم من النبي ﷺ',
  },
  {
    id: 'evening-tasbih',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    time: 'evening',
    target: 100,
    points: 10,
    basis: 'text',
    grade: 'حسن',
    source: 'جامع الترمذي ٣٤٧٠ (حسن)، صحيح البخاري ٦٤٠٥',
    sourceUrl: 'https://sunnah.com/tirmidhi:3470',
    reward: 'المرة الواحدة ١٠ حسنات، والمئة ١٠٠٠، وتُحطّ الخطايا',
  },
  {
    id: 'sleep-1',
    text: 'اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا',
    time: 'sleep',
    target: 1,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح البخاري ٦٣١٤، ٧٣٩٤',
    sourceUrl: 'https://sunnah.com/bukhari:6314',
    reward: 'كان النبي ﷺ يقولها عند مضجعه',
  },
  {
    id: 'sleep-2',
    text: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ',
    time: 'sleep',
    target: 1,
    points: 10,
    basis: 'general',
    grade: 'صحيح',
    source: 'صحيح البخاري ٦٣١٣',
    sourceUrl: 'https://sunnah.com/bukhari:6313',
    reward: '«فإن متّ متّ على الفطرة»',
  },
  {
    id: 'notice-hasbiya',
    text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ — سبع مرات صباحًا ومساءً',
    time: 'notice',
    target: 7,
    points: 0,
    basis: 'none',
    grade: 'موضوع',
    source: 'سنن أبي داود ٥٠٨١ — حكم الألباني: موضوع (مكذوب)',
    sourceUrl: 'https://sunnah.com/abudawud:5081',
    reward: 'لا تُحسب نقاطًا. الذكر وارد في رواية ضعيفة جدًا، فلا يُنسب للنبي ﷺ.',
    note: 'اتركه واستبدله بالذكر الصحيح «أصبحنا وأصبح الملك لله...» المذكور فوق.',
  },
  {
    id: 'notice-duaif',
    text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ...',
    time: 'notice',
    target: 0,
    points: 0,
    basis: 'none',
    grade: 'موضوع',
    source: 'سنن أبي داود ٥٠٨٤ — حكم الألباني: ضعيف',
    sourceUrl: 'https://sunnah.com/abudawud:5084',
    reward: 'الصيغة المعتبرة هي اللي في قسم الصباح/Mساء (بدون «رب العالمين» في هذه الرواية).',
  },
]

export const dhikrById = new Map(adhkar.map((item) => [item.id, item]))
