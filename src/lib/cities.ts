export type City = {
  id: string
  name: string
  gov: string
  lat: number
  lon: number
}

// عواصم المحافظات المصرية — الإحداثيات تقريبية لكفاية حساب المواقيت.
export const CITIES: City[] = [
  { id: 'cairo', name: 'القاهرة', gov: 'القاهرة', lat: 30.0444, lon: 31.2357 },
  { id: 'giza', name: 'الجيزة', gov: 'الجيزة', lat: 30.0131, lon: 31.2089 },
  { id: 'alexandria', name: 'الإسكندرية', gov: 'الإسكندرية', lat: 31.2001, lon: 29.9187 },
  { id: 'mansoura', name: 'المنصورة', gov: 'الدقهلية', lat: 31.0409, lon: 31.3785 },
  { id: 'hurghada', name: 'الغردقة', gov: 'البحر الأحمر', lat: 27.2579, lon: 33.8116 },
  { id: 'damanhur', name: 'دمنهور', gov: 'البحيرة', lat: 31.0341, lon: 30.4682 },
  { id: 'fayoum', name: 'الفيوم', gov: 'الفيوم', lat: 29.3084, lon: 30.8428 },
  { id: 'tanta', name: 'طنطا', gov: 'الغربية', lat: 30.7865, lon: 31.0004 },
  { id: 'ismailia', name: 'الإسماعيلية', gov: 'الإسماعيلية', lat: 30.5965, lon: 32.2715 },
  { id: 'shibin', name: 'شبين الكوم', gov: 'المنوفية', lat: 30.5549, lon: 31.009 },
  { id: 'minya', name: 'المنيا', gov: 'المنيا', lat: 28.1099, lon: 30.7503 },
  { id: 'banha', name: 'بنها', gov: 'القليوبية', lat: 30.4591, lon: 31.1786 },
  { id: 'kharga', name: 'الخارجة', gov: 'الوادي الجديد', lat: 25.4514, lon: 30.5464 },
  { id: 'suez', name: 'السويس', gov: 'السويس', lat: 29.9668, lon: 32.5498 },
  { id: 'aswan', name: 'أسوان', gov: 'أسوان', lat: 24.0889, lon: 32.8998 },
  { id: 'asyut', name: 'أسيوط', gov: 'أسيوط', lat: 27.1809, lon: 31.1837 },
  { id: 'benisuef', name: 'بني سويف', gov: 'بني سويف', lat: 29.0661, lon: 31.0994 },
  { id: 'portsaid', name: 'بورسعيد', gov: 'بورسعيد', lat: 31.2595, lon: 32.2841 },
  { id: 'damietta', name: 'دمياط', gov: 'دمياط', lat: 31.4165, lon: 31.8133 },
  { id: 'zagazig', name: 'الزقازيق', gov: 'الشرقية', lat: 30.5877, lon: 31.502 },
  { id: 'tor', name: 'الطور', gov: 'جنوب سيناء', lat: 28.241, lon: 33.6222 },
  { id: 'kafrelsheikh', name: 'كفر الشيخ', gov: 'كفر الشيخ', lat: 31.1107, lon: 30.9388 },
  { id: 'matrouh', name: 'مرسى مطروح', gov: 'مطروح', lat: 31.3543, lon: 27.2373 },
  { id: 'arish', name: 'العريش', gov: 'شمال سيناء', lat: 31.1316, lon: 33.7984 },
  { id: 'qena', name: 'قنا', gov: 'قنا', lat: 26.1551, lon: 32.716 },
  { id: 'luxor', name: 'الأقصر', gov: 'الأقصر', lat: 25.6872, lon: 32.6396 },
  { id: 'sohag', name: 'سوهاج', gov: 'سوهاج', lat: 26.5591, lon: 31.6957 },
]

export const DEFAULT_CITY_ID = 'cairo'

export function cityById(id: string): City {
  return CITIES.find((city) => city.id === id) ?? CITIES[0]
}
