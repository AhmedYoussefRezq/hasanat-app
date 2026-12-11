import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'
import type { CalculationParameters } from 'adhan'
import type { City } from './cities'

export const PRAYER_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export type PrayerKey = (typeof PRAYER_KEYS)[number]

export const PRAYER_NAMES: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
}

export const METHODS = [
  { key: 'Egyptian', label: 'الهيئة المصرية العامة للمساحة' },
  { key: 'MuslimWorldLeague', label: 'رابطة العالم الإسلامي' },
  { key: 'UmmAlQura', label: 'أم القرى — مكة' },
  { key: 'Karachi', label: 'جامعة العلوم الإسلامية — كراتشي' },
  { key: 'Dubai', label: 'دبي' },
  { key: 'Kuwait', label: 'الكويت' },
  { key: 'Qatar', label: 'قطر' },
  { key: 'Singapore', label: 'سنغافورة' },
  { key: 'NorthAmerica', label: 'أمريكا الشمالية (ISNA)' },
  { key: 'MoonsightingCommittee', label: 'لجنة رؤية الهلال' },
] as const

export type MethodKey = (typeof METHODS)[number]['key']

const METHOD_FACTORY: Record<MethodKey, () => CalculationParameters> = {
  Egyptian: () => CalculationMethod.Egyptian(),
  MuslimWorldLeague: () => CalculationMethod.MuslimWorldLeague(),
  UmmAlQura: () => CalculationMethod.UmmAlQura(),
  Karachi: () => CalculationMethod.Karachi(),
  Dubai: () => CalculationMethod.Dubai(),
  Kuwait: () => CalculationMethod.Kuwait(),
  Qatar: () => CalculationMethod.Qatar(),
  Singapore: () => CalculationMethod.Singapore(),
  NorthAmerica: () => CalculationMethod.NorthAmerica(),
  MoonsightingCommittee: () => CalculationMethod.MoonsightingCommittee(),
}

export type DayTimes = {
  key: string
  sunrise: Date
} & Record<PrayerKey, Date>

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

export function arNum(value: number): string {
  return String(value).replace(/\d/g, (digit) => AR_DIGITS[Number(digit)])
}

export function dayKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function computeDays(start: Date, count: number, city: City, method: MethodKey): DayTimes[] {
  const params = METHOD_FACTORY[method]()
  params.madhab = Madhab.Shafi
  const coordinates = new Coordinates(city.lat, city.lon)
  const days: DayTimes[] = []

  for (let i = 0; i < count; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12, 0, 0)
    const times = new PrayerTimes(coordinates, date, params)
    days.push({
      key: dayKey(date),
      fajr: times.fajr,
      sunrise: times.sunrise,
      dhuhr: times.dhuhr,
      asr: times.asr,
      maghrib: times.maghrib,
      isha: times.isha,
    })
  }

  return days
}

export type UpcomingPrayer = { prayer: PrayerKey; at: Date }

export function nextPrayer(days: DayTimes[], now: Date): UpcomingPrayer | null {
  for (const day of days) {
    for (const key of PRAYER_KEYS) {
      const at = day[key]
      if (at.getTime() > now.getTime()) return { prayer: key, at }
    }
  }
  return null
}

export function previousPrayer(days: DayTimes[], now: Date): Date | null {
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const day = days[i]
    for (let k = PRAYER_KEYS.length - 1; k >= 0; k -= 1) {
      const at = day[PRAYER_KEYS[k]]
      if (at.getTime() <= now.getTime()) return at
    }
  }
  return null
}

export function progressBetween(days: DayTimes[], now: Date): number {
  const next = nextPrayer(days, now)
  const previous = previousPrayer(days, now)
  if (!next || !previous) return 0
  const span = next.at.getTime() - previous.getTime()
  if (span <= 0) return 0
  const passed = now.getTime() - previous.getTime()
  return Math.min(100, Math.max(0, (passed / span) * 100))
}

export function formatClock(date: Date): string {
  const hours24 = date.getHours()
  let hours = hours24 % 12
  if (hours === 0) hours = 12
  const minutes = arNum(date.getMinutes()).padStart(2, '٠')
  const suffix = hours24 < 12 ? 'ص' : 'م'
  return `${arNum(hours)}:${minutes} ${suffix}`
}

function hoursLabel(value: number): string {
  if (value === 1) return 'ساعة'
  if (value === 2) return 'ساعتين'
  return `${arNum(value)} ${value <= 10 ? 'ساعات' : 'ساعة'}`
}

function minutesLabel(value: number): string {
  if (value === 1) return 'دقيقة'
  if (value === 2) return 'دقيقتين'
  if (value <= 10) return `${arNum(value)} دقايق`
  return `${arNum(value)} دقيقة`
}

export function formatRemaining(ms: number): string {
  if (ms <= 0) return 'حان وقت الصلاة'
  const totalMinutes = Math.ceil(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours > 0 && minutes > 0) return `باقي ${hoursLabel(hours)} و${minutesLabel(minutes)}`
  if (hours > 0) return `باقي ${hoursLabel(hours)}`
  if (minutes > 0) return `باقي ${minutesLabel(minutes)}`
  return 'باقي أقل من دقيقة'
}
